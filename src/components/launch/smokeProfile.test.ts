import { describe, expect, it } from "vitest";
import { PAD_SMOKE, padSmokeFade, padSmokeRate } from "./smokeProfile";
import { PHASE_SWITCH } from "./timeline";

describe("modest launch smoke", () => {
  it("creates steam at ignition and visible smoke through the early climb", () => {
    expect(padSmokeRate(0)).toBe(0);
    expect(padSmokeRate(0.08)).toBeGreaterThan(0);
    expect(padSmokeRate(0.11)).toBe(1);
    expect(padSmokeRate(0.17)).toBeGreaterThan(0.5);
  });
  it("keeps clouds low enough to leave the rocket body clear", () => {
    expect(padSmokeFade(3, 0.2, 1.7)).toBe(1);
    expect(padSmokeFade(0, 1.6, 0)).toBe(0);
    expect(PAD_SMOKE.maxSize).toBe(1.7);
  });
  it("fades out outside the small pad area", () => {
    expect(padSmokeFade(6.2, 0, 0)).toBe(0);
    expect(padSmokeFade(0, 0, 3.8)).toBe(0);
  });
  it("stops emission after the early climb and respects reduced motion", () => {
    expect(padSmokeRate(0.23)).toBe(0);
    expect(padSmokeRate(PHASE_SWITCH)).toBe(0);
    expect(padSmokeRate(0.11, true)).toBe(0);
  });
});