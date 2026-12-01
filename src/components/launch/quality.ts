// Device quality tiers for the launch scene. Pure module (no React / three.js) so it can be unit-tested.

export type Tier = "low" | "high";

export type DeviceHints = {
  /** Touch-first device (phones, most tablets). */
  coarsePointer: boolean;
  /** Smallest screen side in CSS px. */
  minScreenSide: number;
  /** Current viewport width in CSS px (for mobile detection). */
  viewportWidth?: number;
  /** navigator.hardwareConcurrency (0 when unknown). */
  cores: number;
  /** navigator.deviceMemory in GB (0 when unknown). */
  memoryGb: number;
};

export type QualitySettings = {
  /** Max device pixel ratio the canvas renders at. */
  maxDpr: number;
  /** Lowest DPR the adaptive monitor may step down to. */
  minDpr: number;
  shadowMapSize: number;
  /** Capped smoke particle count (~150 desktop, ~40 mobile). */
  smokeParticles: number;
  trees: number;
  /** Puffs in the exhaust column left behind during the climb. */
  trailParticles: number;
  /** Post-processing MSAA samples (0 = off). */
  msaa: number;
  /** Enable post-processing composer (disabled on mobile to avoid heavy blur/bloom passes). */
  postProcessing: boolean;
  oceanSegments: number;
};

export const QUALITY: Record<Tier, QualitySettings> = {
  low: { maxDpr: 1.5, minDpr: 0.75, shadowMapSize: 1024, smokeParticles: 40, trees: 350, trailParticles: 40, msaa: 0, postProcessing: false, oceanSegments: 1 },
  high: { maxDpr: 2, minDpr: 1, shadowMapSize: 2048, smokeParticles: 150, trees: 900, trailParticles: 150, msaa: 2, postProcessing: true, oceanSegments: 1 },
};

/** Phones and weak machines get the light tier; laptops and desktops the full one. */
export function pickTier(h: DeviceHints): Tier {
  const narrowViewport = (h.viewportWidth ?? h.minScreenSide) < 768;
  const phoneSized = h.coarsePointer && h.minScreenSide < 820;
  const weakCpu = h.cores > 0 && h.cores <= 4;
  const lowMemory = h.memoryGb > 0 && h.memoryGb <= 4;
  if (narrowViewport || phoneSized) return "low";
  if (weakCpu && lowMemory) return "low";
  return "high";
}

/** "auto" = mobile and weak devices automatically get the light tier (40 smoke particles, no blur/bloom passes). */
export type QualityMode = "auto" | "high";
export const QUALITY_MODE: QualityMode = "auto";

export function selectTier(mode: QualityMode, h: DeviceHints): Tier {
  return mode === "high" ? "high" : pickTier(h);
}

export function readDeviceHints(): DeviceHints {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const narrowQuery = window.matchMedia?.("(max-width: 767px)").matches ?? false;
  return {
    coarsePointer: (window.matchMedia?.("(pointer: coarse)").matches ?? false) || narrowQuery,
    minScreenSide: Math.min(window.screen?.width ?? window.innerWidth, window.screen?.height ?? window.innerHeight),
    viewportWidth: window.innerWidth,
    cores: nav.hardwareConcurrency ?? 0,
    memoryGb: nav.deviceMemory ?? 0,
  };
}
