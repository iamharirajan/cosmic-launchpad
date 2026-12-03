import { IGNITION_AT, LIFTOFF_AT, PHASE_SWITCH, ascent, smooth } from "./timeline";

// Low, short-lived steam banks leave the shuttle's upper body unobscured.
export const PAD_SMOKE = { maxX: 6.2, maxZ: 3.8, maxY: 1.6, maxSize: 1.7 };

export function padSmokeRate(progress: number, reducedMotion = false): number {
  if (reducedMotion || progress >= PHASE_SWITCH) return 0;
  const ignition = smooth(IGNITION_AT - 0.01, IGNITION_AT + 0.015, progress);
  const boosters = smooth(LIFTOFF_AT - 0.02, LIFTOFF_AT, progress);
  return (ignition * 0.3 + boosters * 0.7) * (1 - smooth(0.12, 0.32, ascent(progress)));
}

export function padSmokeFade(x: number, y: number, z: number): number {
  const horizontal = Math.max(Math.abs(x) / PAD_SMOKE.maxX, Math.abs(z) / PAD_SMOKE.maxZ);
  return (1 - smooth(0.65, 1, horizontal)) * (1 - smooth(0.65, PAD_SMOKE.maxY, y));
}