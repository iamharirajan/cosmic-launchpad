import { Environment, Lightformer, PerformanceMonitor, Stars } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, BrightnessContrast, EffectComposer, HueSaturation, Noise, ToneMapping, Vignette } from "@react-three/postprocessing";
import { BlendFunction, ToneMappingMode } from "postprocessing";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import { Earth, SUN_DIR } from "./Earth";
import { LaunchPad, buildSkyEnvCanvas, createSkyMaterial, loadSkyPhoto } from "./LaunchPad";
import skyPhoto from "@/assets/textures/cumulus_sky_4k.jpg.asset.json";
import { ShuttleStack, createStackLayout } from "./Shuttle";
import { QUALITY, QUALITY_MODE, readDeviceHints, selectTier, type QualitySettings } from "./quality";
import { Smoke, type Emitter } from "./Smoke";
import { padSmokeRate } from "./smokeProfile";
import { Trail } from "./Trail";
import {
  IGNITION_AT,
  LIFTOFF_AT,
  PHASE_SWITCH,
  ascent,
  launchState,
  orbital,
  smooth,
} from "./timeline";

// Feel constants
const ASCENT_HEIGHT = 75;
const MAX_TILT = 0.55;
const BASE_FOV = 38;
const MIN_FOV = 6;
/** Half-height (world units) the tracking camera keeps framed around the stack. */
const FRAME_HALF = 5.2;
/** Ground tracking camera: far across the marsh on the land side, ocean horizon behind the pad. */
const CAM_DIST = 115;
const CAM_HEIGHT = 8.5;
const CAM_ANGLE = 0.62;
/** Framing half-heights before liftoff: wide establishing shot, easing in to the pad at liftoff. */
const OPEN_HALF = 9;
const LIFTOFF_HALF = 7.5;
const SCROLL_DAMP = 4.5;

const PAD_SUN = new THREE.Vector3(-0.55, 0.32, 0.78).normalize();

const SKY = {
  zenithLow: new THREE.Color("#1d56b4"),
  zenithHigh: new THREE.Color("#02040c"),
  horizonLow: new THREE.Color("#9db6d3"),
  horizonHigh: new THREE.Color("#1d3d78"),
};

const tmpV = new THREE.Vector3();
const tmpV2 = new THREE.Vector3();
const lookTarget = new THREE.Vector3();

function Scene({
  onReady,
  quality,
  reducedMotion,
}: {
  onReady: () => void;
  quality: QualitySettings;
  reducedMotion: boolean;
}) {
  const { camera, scene, gl, invalidate } = useThree();
  // reflections of the photographed sky while on the ground; the studio Lightformer env stays for space
  const skyEnv = useRef<THREE.Texture | null>(null);
  const studioEnv = useRef<THREE.Texture | null>(null);
  const smoothP = useRef(launchState.progress);

  // When reduced-motion uses frameloop="demand", render a fresh frame on scroll updates
  useEffect(() => {
    if (!reducedMotion) return;
    const onScroll = () => invalidate();
    invalidate();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [reducedMotion, invalidate]);

  const stack = useRef<THREE.Group>(null);
  const srbL = useRef<THREE.Group>(null);
  const srbR = useRef<THREE.Group>(null);
  const tank = useRef<THREE.Group>(null);
  const ground = useRef<THREE.Group>(null);
  const space = useRef<THREE.Group>(null);
  const sky = useRef<THREE.Mesh>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const engineLight = useRef<THREE.PointLight>(null);
  const layout = useMemo(createStackLayout, []);

  const srbThrust = useRef(0);
  const ssmeThrust = useRef(0);
  const smokeRate = useRef(0);
  const trailSource = useRef(new THREE.Vector3());
  const trailActive = useRef(0);
  const emitters = useRef<Emitter[]>([
    { position: new THREE.Vector3(), direction: new THREE.Vector3(0, -1, 0) },
    { position: new THREE.Vector3(), direction: new THREE.Vector3(0, -1, 0) },
    // main-engine start: steam from the sound-suppression water under the orbiter
    { position: new THREE.Vector3(), direction: new THREE.Vector3(0, -1, 0), weight: 0 },
    // Lateral steam outlets clear the solid MLP deck instead of disappearing inside it.
    { position: new THREE.Vector3(-2.85, 0.12, 1.7), direction: new THREE.Vector3(-1, 0.08, 0.15), weight: 2 },
    { position: new THREE.Vector3(2.85, 0.12, 1.7), direction: new THREE.Vector3(1, 0.08, 0.15), weight: 2 },
  ]);

  const skyMat = useMemo(createSkyMaterial, []);
  useEffect(() => {
    let rt: THREE.WebGLRenderTarget | null = null;
    loadSkyPhoto(skyMat, skyPhoto.url, (tex) => {
      const img = tex.image as HTMLImageElement;
      const canvasTex = new THREE.CanvasTexture(buildSkyEnvCanvas(img, skyMat.uniforms["uPhotoOffset"]!.value as number));
      canvasTex.mapping = THREE.EquirectangularReflectionMapping;
      canvasTex.colorSpace = THREE.SRGBColorSpace;
      const pmrem = new THREE.PMREMGenerator(gl);
      rt = pmrem.fromEquirectangular(canvasTex);
      pmrem.dispose();
      canvasTex.dispose();
      skyEnv.current = rt.texture;
    });
    return () => {
      rt?.dispose();
      skyEnv.current = null;
    };
  }, [skyMat, gl]);
  const fog = useMemo(() => new THREE.Fog("#9fb9d2", 140, 2600), []);

  useEffect(() => {
    scene.fog = fog;
    return () => {
      scene.fog = null;
    };
  }, [scene, fog]);

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const t = state.clock.elapsedTime;
    smoothP.current += (launchState.progress - smoothP.current) * (1 - Math.exp(-SCROLL_DAMP * dt));
    if (launchState.snap || reducedMotion) smoothP.current = launchState.progress;
    const p = smoothP.current;
    const inSpace = p >= PHASE_SWITCH;
    const a = ascent(p);
    const b = orbital(p);

    if (ground.current) ground.current.visible = !inSpace;
    if (space.current) space.current.visible = inSpace;
    if (sky.current) sky.current.visible = !inSpace;
    scene.fog = inSpace ? null : fog;
    if (skyEnv.current) {
      if (scene.environment && scene.environment !== skyEnv.current) studioEnv.current = scene.environment;
      const want = inSpace ? studioEnv.current : skyEnv.current;
      if (want && scene.environment !== want) scene.environment = want;
    }

    // --- Engine state -------------------------------------------------------
    const srbSep = smooth(0.06, 0.4, b);
    const etSep = smooth(0.48, 0.8, b);
    const ssmeOn = smooth(IGNITION_AT - 0.01, IGNITION_AT + 0.015, p) * (1 - smooth(0.46, 0.49, b));
    const srbOn = smooth(LIFTOFF_AT - 0.02, LIFTOFF_AT, p) * (1 - smooth(0.04, 0.08, b));
    ssmeThrust.current = ssmeOn;
    srbThrust.current = srbOn * (inSpace ? 0.75 : 1);
    const steam = ssmeOn * (1 - smooth(0, 0.12, a));
    // pad clouds only near the launch pad and rocket base; off when reduced motion is active
    smokeRate.current = padSmokeRate(p, reducedMotion);
    emitters.current[2]!.weight = steam * (1 - srbOn * 0.6);

    // --- Stack transform ----------------------------------------------------
    const st = stack.current;
    if (st) {
      if (!inSpace) {
        const lift = Math.pow(a, 2.2) * ASCENT_HEIGHT;
        const tilt = -MAX_TILT * Math.pow(a, 1.5);
        const shake = reducedMotion ? 0 : srbOn * (1 - a) * 0.012;
        st.position.set(Math.pow(a, 3) * 14 + (Math.random() - 0.5) * shake, lift, 0);
        st.rotation.order = "ZYX";
        // no roll program: it read as a sudden left-to-right spin, and space keeps the same heading
        st.rotation.set(0, 0, tilt);
      } else {
        const turn = -MAX_TILT - (Math.PI / 2 - 0.2 - MAX_TILT) * smooth(0.15, 0.95, b);
        st.position.set(b * 3, Math.sin(t * 0.4) * 0.05, 0);
        st.rotation.set(0, 0, turn);
      }
      st.updateMatrixWorld(true);

      // boosters & tank separation (only meaningful in space)
      const sepK = inSpace ? srbSep : 0;
      const etK = inSpace ? etSep : 0;
      if (srbL.current && srbR.current) {
        srbL.current.position.copy(layout.srbL).add(tmpV.set(-2.6 * sepK, -4.5 * Math.pow(sepK, 1.4), 0.4 * sepK));
        srbL.current.rotation.set(0, 0, 0.9 * sepK);
        srbR.current.position.copy(layout.srbR).add(tmpV.set(2.6 * sepK, -4.5 * Math.pow(sepK, 1.4), -0.4 * sepK));
        srbR.current.rotation.set(0, 0, -0.9 * sepK);
        srbL.current.visible = srbR.current.visible = sepK < 0.995;
      }
      if (tank.current) {
        tank.current.position.copy(layout.tank).add(tmpV.set(0, -2.2 * etK, -3.2 * etK));
        tank.current.rotation.set(-0.5 * etK, 0, 0.2 * etK);
        tank.current.visible = etK < 0.995;
      }

      // smoke emitters at the booster nozzles in world space
      const dir = tmpV2.set(0, -1, 0).applyQuaternion(st.quaternion);
      emitters.current[0]!.position.copy(layout.srbL).setY(layout.srbL.y - 0.1).applyMatrix4(st.matrixWorld);
      emitters.current[1]!.position.copy(layout.srbR).setY(layout.srbR.y - 0.1).applyMatrix4(st.matrixWorld);
      emitters.current[2]!.position.set(0, layout.srbL.y + 0.25, 0.55).applyMatrix4(st.matrixWorld);
      emitters.current.slice(0, 3).forEach((e) => e.direction.copy(dir));
      trailSource.current.copy(emitters.current[0]!.position).add(emitters.current[1]!.position).multiplyScalar(0.5);
      trailActive.current = inSpace || reducedMotion ? 0 : srbOn;

      if (engineLight.current) {
        engineLight.current.position.set(0, -1.2, 0).applyMatrix4(st.matrixWorld);
        engineLight.current.intensity = (srbThrust.current * 10 + ssmeOn * 3) * (0.85 + Math.random() * 0.3);
      }
    }

    // --- Sky & light by altitude -------------------------------------------
    if (!inSpace) {
      const alt = smooth(0.05, 1, a);
      const zen = skyMat.uniforms["uZenith"]!.value as THREE.Color;
      const hor = skyMat.uniforms["uHorizon"]!.value as THREE.Color;
      // seen from the ground the sky only deepens a little; the full fade to black happens in the haze switch
      zen.copy(SKY.zenithLow).lerp(SKY.zenithHigh, alt * 0.45);
      hor.copy(SKY.horizonLow).lerp(SKY.horizonHigh, Math.pow(alt, 0.8) * 0.35);
      skyMat.uniforms["uStars"]!.value = smooth(0.55, 1, a);
      skyMat.uniforms["uPhotoDim"]!.value = 1 - alt * 0.3;
      fog.color.copy(hor);
      // the camera sits far out across the marsh, so haze starts past the pad and thickens toward the horizon
      fog.near = 140 + alt * 200;
      fog.far = 2600 + alt * 1400;
      if (sun.current) {
        sun.current.intensity = 2.6;
        sun.current.position.copy(PAD_SUN).multiplyScalar(30).add(tmpV.set(0, st ? st.position.y : 0, 0));
        sun.current.target.position.set(0, st ? st.position.y : 0, 0);
        sun.current.target.updateMatrixWorld();
      }
      if (hemi.current) hemi.current.intensity = 0.9 - alt * 0.5;
    } else {
      if (sun.current) {
        sun.current.intensity = 3.2;
        sun.current.position.copy(SUN_DIR).multiplyScalar(60);
        sun.current.target.position.set(0, 0, 0);
        sun.current.target.updateMatrixWorld();
      }
      if (hemi.current) hemi.current.intensity = 0.15;
    }

    // --- Camera -------------------------------------------------------------
    const px = state.pointer.x * 0.6;
    const py = state.pointer.y * 0.3;
    const sp = st ? st.position : tmpV.set(0, 0, 0);
    const cam = camera as THREE.PerspectiveCamera;
    let fov = BASE_FOV;
    if (!inSpace) {
      // Distant long-lens tracking camera, like broadcast launch footage shot from across the marsh:
      // it never moves, only tilts up to follow the stack and zooms so the vehicle stays a similar size in frame.
      camera.position.set(Math.sin(CAM_ANGLE) * CAM_DIST + px * 3, CAM_HEIGHT + py * 1.5, Math.cos(CAM_ANGLE) * CAM_DIST);
      const shake = reducedMotion ? 0 : srbThrust.current * (1 - smooth(0, 0.3, a)) * 0.04;
      camera.position.x += (Math.random() - 0.5) * shake;
      camera.position.y += (Math.random() - 0.5) * shake;
      lookTarget.set(sp.x, sp.y + 2.4 - smooth(0.02, 0.3, a) * 0.4, 0);
      const d = camera.position.distanceTo(lookTarget);
      // wide on the pad (tower, steam clouds, ocean horizon), tighter once the stack climbs
      const padHalf = OPEN_HALF + (LIFTOFF_HALF - OPEN_HALF) * smooth(0, LIFTOFF_AT, p);
      const climbHalf = FRAME_HALF * (1 + smooth(0.05, 0.6, a) * 0.7); // leave room for the exhaust column
      const half = padHalf + (climbHalf - padHalf) * smooth(0.02, 0.3, a);
      fov = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(2 * Math.atan(half / d)), MIN_FOV * 0.25, BASE_FOV);
    } else {
      const back = smooth(0.4, 1, b);
      const close = tmpV.set(sp.x + 5.5, sp.y - 0.5, 10);
      const far = tmpV2.set(sp.x + 6, 7, 52);
      camera.position.copy(close).lerp(far, back);
      camera.position.x += px * (1 + back * 3);
      camera.position.y += py * (1 + back * 3);
      lookTarget.set(sp.x, sp.y + 1.5 * (1 - back), 0).lerp(tmpV.set(sp.x * 0.5 - 5, -10, -6), back * 0.55);
    }
    if (launchState.inspect) {
      const [ix, iy, iz] = launchState.inspect;
      camera.position.set(sp.x + ix, sp.y + iy, sp.z + iz);
      lookTarget.set(sp.x, sp.y + 2.4, sp.z);
    }
    camera.lookAt(lookTarget);
    // portrait phones: widen the view so the stack and tower still fit across the narrow screen
    const portrait = cam.aspect < 1 ? THREE.MathUtils.clamp(0.8 / cam.aspect, 1, 2.2) : 1;
    if (portrait > 1) fov = Math.min(80, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(fov) / 2) * portrait)));
    // far ground camera: a larger near plane keeps depth precision so the layered ground (apron, roads) doesn't flicker
    const near = inSpace ? 0.1 : 2;
    if (Math.abs(cam.fov - fov) > 0.01 || cam.near !== near) {
      cam.fov = fov;
      cam.near = near;
      cam.updateProjectionMatrix();
    }
  });

  return (
    <>
      <mesh ref={sky} material={skyMat} renderOrder={-1}>
        <sphereGeometry args={[1800, 48, 32]} />
      </mesh>
      <hemisphereLight ref={hemi} args={["#cfe0ff", "#7a6046", 0.9]} />
      <directionalLight
        ref={sun}
        castShadow
        intensity={2.6}
        color="#fff1dc"
        shadow-mapSize={[quality.shadowMapSize, quality.shadowMapSize]}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-bias={-0.0004}
      />
      <pointLight ref={engineLight} color="#ffb366" distance={22} decay={1.8} intensity={0} />
      <Environment resolution={256}>
        <Lightformer intensity={2.2} position={[0, 6, 4]} scale={[12, 6, 1]} color="#fff4e6" />
        <Lightformer intensity={1.2} position={[-6, 2, -2]} rotation-y={Math.PI / 2} scale={[16, 3, 1]} color="#9fc0ff" />
        <Lightformer intensity={0.8} position={[6, 1, 2]} rotation-y={-Math.PI / 2} scale={[16, 3, 1]} color="#ffc89a" />
      </Environment>

      <group ref={ground}>
        <LaunchPad trees={quality.trees} />
        <Smoke emittersRef={emitters} rateRef={smokeRate} count={quality.smokeParticles} disabled={reducedMotion} />
        <Trail sourceRef={trailSource} activeRef={trailActive} count={quality.trailParticles} disabled={reducedMotion} />
      </group>

      <group ref={space} visible={false}>
        <Stars radius={300} depth={120} count={5000} factor={5} saturation={0} fade speed={0.4} />
        <Suspense fallback={null}>
          <Earth radius={28} position={[0, -36, -8]} />
        </Suspense>
        <ambientLight intensity={0.08} />
      </group>

      <group ref={stack}>
        <Suspense fallback={null}>
          <ShuttleStack
            tankRef={tank}
            srbLRef={srbL}
            srbRRef={srbR}
            layout={layout}
            srbThrust={srbThrust}
            ssmeThrust={ssmeThrust}
          />
          <ReadyMarker onReady={onReady} />
        </Suspense>
      </group>
    </>
  );
}

function ReadyMarker({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(onReady));
    return () => cancelAnimationFrame(id);
  }, [onReady]);
  return null;
}

export default function LaunchCanvas({
  active = true,
  reducedMotion = false,
}: {
  active?: boolean;
  reducedMotion?: boolean;
}) {
  const wrapper = useRef<HTMLDivElement>(null);
  const markReady = () => wrapper.current?.setAttribute("data-scene-ready", "true");
  // Mobile & weak devices get the light tier (40 smoke particles, no multi-pass blur/bloom); desktop gets 150.
  const quality = useMemo(() => QUALITY[selectTier(QUALITY_MODE, readDeviceHints())], []);
  const deviceDpr = typeof window === "undefined" ? 1 : window.devicePixelRatio || 1;
  const [dpr, setDpr] = useState(() => Math.min(deviceDpr, quality.maxDpr));
  useEffect(() => {
    if (import.meta.env.DEV) (window as unknown as { __launch: typeof launchState }).__launch = launchState;
  }, []);

  const frameloop = !active ? "never" : reducedMotion ? "demand" : "always";

  return (
    <div ref={wrapper} className="absolute inset-0">
      <Canvas
        frameloop={frameloop}
        shadows="soft"
        dpr={dpr}
        camera={{ fov: 38, near: 0.1, far: 4000, position: [10, 3, 16] }}
        gl={{
          antialias: !quality.postProcessing,
          powerPreference: "high-performance",
          stencil: false,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
      >
        <PerformanceMonitor
          onDecline={() => setDpr((d) => Math.max(quality.minDpr, +(d * 0.8).toFixed(2)))}
          onIncline={() => setDpr((d) => Math.min(Math.min(deviceDpr, quality.maxDpr), +(d * 1.15).toFixed(2)))}
          flipflops={4}
          onFallback={() => setDpr(quality.minDpr)}
        />
        <color attach="background" args={["#000000"]} />
        <Scene onReady={markReady} quality={quality} reducedMotion={reducedMotion} />
        {quality.postProcessing && (
          <EffectComposer multisampling={quality.msaa} enableNormalPass={false}>
            {/* only HDR highlights (engine plumes, sun glint) cross the threshold */}
            <Bloom mipmapBlur luminanceThreshold={1.08} luminanceSmoothing={0.25} intensity={0.72} radius={0.5} />
            <HueSaturation saturation={0.08} />
            <BrightnessContrast contrast={0.06} />
            <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
            <Vignette offset={0.32} darkness={0.48} />
            <Noise premultiply blendFunction={BlendFunction.SCREEN} opacity={0.18} />
          </EffectComposer>
        )}
      </Canvas>
    </div>
  );
}
