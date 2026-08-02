import { describe, expect, it } from "vitest";
import { MAX_BACKGROUND_STAR_OPACITY, MAX_BACKGROUND_STAR_R, starfield } from "./starfield.js";

describe("starfield", () => {
  it("is deterministic: the same size and seed yield the same sky", () => {
    expect(starfield(1200, 600)).toEqual(starfield(1200, 600));
  });

  it("keeps every decorative star below the data-star thresholds, so decoration never lies", () => {
    for (const star of starfield(1600, 900)) {
      expect(star.r).toBeLessThanOrEqual(MAX_BACKGROUND_STAR_R);
      expect(star.opacity).toBeLessThanOrEqual(MAX_BACKGROUND_STAR_OPACITY);
      expect(star.x).toBeGreaterThanOrEqual(0);
      expect(star.x).toBeLessThanOrEqual(1600);
      expect(star.y).toBeGreaterThanOrEqual(0);
      expect(star.y).toBeLessThanOrEqual(900);
    }
  });

  it("scales density with area, within bounds, and is empty for a degenerate canvas", () => {
    expect(starfield(0, 500)).toHaveLength(0);
    expect(starfield(100, 100).length).toBeGreaterThanOrEqual(40);
    expect(starfield(4000, 4000).length).toBeLessThanOrEqual(240);
  });
});
