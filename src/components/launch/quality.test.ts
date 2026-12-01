import { describe, expect, it } from "vitest";

import { QUALITY, QUALITY_MODE, pickTier, selectTier } from "./quality";

describe("launch scene quality tier", () => {
  it("gives phones the light tier", () => {
    expect(pickTier({ coarsePointer: true, minScreenSide: 390, cores: 8, memoryGb: 8 })).toBe("low");
  });

  it("gives laptops and desktops the full tier", () => {
    expect(pickTier({ coarsePointer: false, minScreenSide: 900, cores: 8, memoryGb: 8 })).toBe("high");
  });

  it("drops weak machines (≤4 cores and ≤4 GB) to the light tier", () => {
    expect(pickTier({ coarsePointer: false, minScreenSide: 768, cores: 4, memoryGb: 4 })).toBe("low");
  });

  it("keeps the light tier within the phone budget", () => {
    expect(QUALITY.low.maxDpr).toBeLessThanOrEqual(1.5);
    expect(QUALITY.low.shadowMapSize).toBeLessThanOrEqual(1024);
    expect(QUALITY.low.smokeParticles).toBe(40);
    expect(QUALITY.low.postProcessing).toBe(false);
  });

  it("caps desktop smoke at 150 and reduces effects on mobile automatically", () => {
    expect(QUALITY.high.smokeParticles).toBe(150);
    expect(QUALITY_MODE).toBe("auto");
    expect(selectTier(QUALITY_MODE, { coarsePointer: true, minScreenSide: 390, viewportWidth: 390, cores: 8, memoryGb: 8 })).toBe("low");
    expect(selectTier(QUALITY_MODE, { coarsePointer: false, minScreenSide: 1080, viewportWidth: 640, cores: 8, memoryGb: 8 })).toBe("low");
    expect(selectTier(QUALITY_MODE, { coarsePointer: false, minScreenSide: 1080, viewportWidth: 1440, cores: 8, memoryGb: 8 })).toBe("high");
  });
});
