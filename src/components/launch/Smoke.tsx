import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

import { PAD_SMOKE, padSmokeFade } from "./smokeProfile";

// Feel constants
const BUOYANCY = 0.55;
const DRAG = 1.85;

export const smokeVertex = /* glsl */ `
  attribute float aSize;
  attribute float aAlpha;
  attribute float aHeat;
  attribute float aSeed;
  varying float vAlpha;
  varying float vHeat;
  varying float vSeed;
  uniform float uScale;
  void main() {
    vAlpha = aAlpha;
    vHeat = aHeat;
    vSeed = aSeed;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uScale / max(-mv.z, 0.1);
    gl_Position = projectionMatrix * mv;
  }
`;

export const smokeFragment = /* glsl */ `
  uniform vec3 uLit;
  uniform vec3 uShade;
  uniform vec3 uWarm;
  varying float vAlpha;
  varying float vHeat;
  varying float vSeed;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    // cauliflower edge: lumpy fbm boundary like a rising steam cloud
    vec2 q = c * 3.2 + vSeed * 17.0;
    float n = noise(q) * 0.6 + noise(q * 2.1) * 0.3 + noise(q * 4.3) * 0.1;
    float body = 1.0 - smoothstep(0.18, 0.5, d + (n - 0.5) * 0.32);
    if (body < 0.01) discard;
    // sun from upper left: bright tops, grey undersides, warm glow from the flame
    float lit = clamp(0.55 - c.y * 1.1 + c.x * -0.35 + (n - 0.5) * 0.5, 0.0, 1.0);
    vec3 col = mix(uShade, uLit, lit);
    col = mix(col, uWarm, vHeat * 0.85);
    gl_FragColor = vec4(col, body * vAlpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** weight (default 1) scales how often an emitter is picked when spawning. */
export type Emitter = { position: THREE.Vector3; direction: THREE.Vector3; weight?: number };

type SmokeProps = {
  emittersRef: { current: Emitter[] };
  rateRef: { current: number };
  /** Particle budget (~150 desktop, ~40 mobile). */
  count: number;
  /** Disable smoke simulation when prefers-reduced-motion is enabled. */
  disabled?: boolean;
};

/** Launch-pad and rocket-base exhaust puffs, strictly bounded around the pad. */
export function Smoke({ emittersRef, rateRef, count: COUNT, disabled = false }: SmokeProps) {
  const points = useRef<THREE.Points>(null);
  const sim = useMemo(() => {
    return {
      pos: new Float32Array(COUNT * 3),
      vel: new Float32Array(COUNT * 3),
      age: new Float32Array(COUNT).fill(999),
      life: new Float32Array(COUNT).fill(1),
      size: new Float32Array(COUNT),
      alpha: new Float32Array(COUNT),
      heat: new Float32Array(COUNT),
      base: new Float32Array(COUNT),
      seed: Float32Array.from({ length: COUNT }, () => Math.random()),
      cursor: 0,
      carry: 0,
    };
  }, [COUNT]);

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(sim.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute("aSize", new THREE.BufferAttribute(sim.size, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute("aAlpha", new THREE.BufferAttribute(sim.alpha, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute("aHeat", new THREE.BufferAttribute(sim.heat, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute("aSeed", new THREE.BufferAttribute(sim.seed, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 50, 0), 400);
    return g;
  }, [sim]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: smokeVertex,
        fragmentShader: smokeFragment,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uScale: { value: 420 },
          uLit: { value: new THREE.Color("#fbf8f2") },
          uShade: { value: new THREE.Color("#868c96") },
          uWarm: { value: new THREE.Color("#ffb779") },
        },
      }),
    [],
  );

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const { pos, vel, age, life, size, alpha, heat, base } = sim;
    if (disabled) {
      let dirty = false;
      for (let i = 0; i < COUNT; i++) {
        if ((alpha[i] ?? 0) > 0 || (size[i] ?? 0) > 0) {
          alpha[i] = 0;
          size[i] = 0;
          age[i] = 999;
          dirty = true;
        }
      }
      if (dirty) {
        geometry.getAttribute("aAlpha").needsUpdate = true;
        geometry.getAttribute("aSize").needsUpdate = true;
      }
      return;
    }

    // keep puff size consistent when the tracking camera zooms
    const fov = (state.camera as THREE.PerspectiveCamera).fov ?? 38;
    const scale = material.uniforms["uScale"];
    if (scale) scale.value = (state.size.height * 0.189) / Math.tan(THREE.MathUtils.degToRad(fov) / 2);
    const emitters = emittersRef.current;
    const rate = rateRef.current;
    // Spawn rate scales cleanly with the capped particle budget (~68/s desktop, ~18/s mobile)
    sim.carry += rate * dt * (COUNT * 0.45);
    let spawn = Math.floor(sim.carry);
    sim.carry -= spawn;
    spawn = Math.min(spawn, 8);
    let totalW = 0;
    for (const e of emitters) totalW += e.weight ?? 1;
    while (spawn-- > 0 && totalW > 0) {
      let r = Math.random() * totalW;
      let e = emitters[0];
      if (!e) break;
      for (const cand of emitters) {
        r -= cand.weight ?? 1;
        if (r <= 0) {
          e = cand;
          break;
        }
      }
      const i = sim.cursor;
      sim.cursor = (sim.cursor + 1) % COUNT;
      const j = i * 3;
      sim.pos[j] = e.position.x + (Math.random() - 0.5) * 0.25;
      sim.pos[j + 1] = e.position.y - Math.random() * 0.35;
      sim.pos[j + 2] = e.position.z + (Math.random() - 0.5) * 0.25;
      const speed = 3.2 + Math.random() * 2.4;
      sim.vel[j] = e.direction.x * speed + (Math.random() - 0.5) * 0.9;
      sim.vel[j + 1] = e.direction.y * speed + (Math.random() - 0.5) * 0.6;
      sim.vel[j + 2] = e.direction.z * speed + (Math.random() - 0.5) * 0.9;
      sim.age[i] = 0;
      sim.life[i] = 1.8 + Math.random() * 0.7;
      sim.base[i] = 0.75 + Math.random() * 0.65;
    }

    let anyAlive = false;
    for (let i = 0; i < COUNT; i++) {
      const a = (age[i] = (age[i] ?? 999) + dt);
      const l = life[i] ?? 1;
      if (a > l) {
        alpha[i] = 0;
        size[i] = 0;
        continue;
      }
      anyAlive = true;
      const j = i * 3;
      let x = pos[j] ?? 0;
      let y = pos[j + 1] ?? 0;
      let z = pos[j + 2] ?? 0;
      let vx = vel[j] ?? 0;
      let vy = vel[j + 1] ?? 0;
      let vz = vel[j + 2] ?? 0;
      // Tight deflection right along the flame trench and launch deck
      const onDeck = i % 6 === 0;
      // Keep visible steam above the solid platform, not buried in its geometry.
      const floor = 0.08;
      if (y < floor) {
        const down = Math.abs(vy);
        if (onDeck) {
          const side = i % 4 === 0 ? 1 : -1;
          vx = side * (down * 0.55 + 0.9 + Math.random() * 0.9);
          vz = (Math.random() - 0.5) * 0.8;
        } else {
          const side = i % 2 === 0 ? 1 : -1;
          vx = side * (down * 1.05 + 1.4 + Math.random() * 1.2);
          vz = (Math.random() - 0.5) * 1.3;
        }
        vy = 0.45 + Math.random() * 0.7;
        y = floor;
      }
      const drag = Math.exp(-DRAG * dt);
      vx *= drag;
      vy = vy * drag + BUOYANCY * dt;
      vz *= drag;
      x += vx * dt;
      y += vy * dt;
      z += vz * dt;
      // Keep particles tightly confined around the pad & rocket base; fade out beyond bounds
      const edgeFade = padSmokeFade(x, y, z);
      if (edgeFade <= 0) {
        age[i] = l + 1;
        alpha[i] = 0;
        size[i] = 0;
        continue;
      }
      pos[j] = x;
      pos[j + 1] = y;
      pos[j + 2] = z;
      vel[j] = vx;
      vel[j + 1] = vy;
      vel[j + 2] = vz;
      const t = a / l;
      size[i] = Math.min(PAD_SMOKE.maxSize, (base[i] ?? 1) * (0.7 + Math.min(a, 2.2) * 0.5));
      alpha[i] = Math.min(1, a * 4) * (1 - t * t) * edgeFade * 0.62;
      heat[i] = Math.max(0, 1 - a * 2.6) * 0.85;
    }

    if (anyAlive || rate > 0) {
      for (const name of ["position", "aSize", "aAlpha", "aHeat"]) {
        geometry.getAttribute(name).needsUpdate = true;
      }
    }
  });

  return <points ref={points} geometry={geometry} material={material} frustumCulled={false} renderOrder={5} />;
}
