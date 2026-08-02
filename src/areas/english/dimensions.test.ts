import { describe, expect, it } from "vitest";
import { ENGLISH_REQUIRED_DIMENSIONS } from "./acceptance/policy.js";
import { ENGLISH } from "./index.js";

describe("ENGLISH dimensions", () => {
  it("declares every dimension required by the policy (six CEFR dimensions)", () => {
    const declared = new Set(ENGLISH.dimensions.map((dimension) => dimension.id));
    const missing = ENGLISH_REQUIRED_DIMENSIONS.filter((id) => !declared.has(id));

    expect(missing).toEqual([]);
  });

  it("names every dimension in Spanish (docs/interface convention)", () => {
    expect(ENGLISH.dimensions.every((dimension) => /^[A-ZÁÉÍÓÚÑ]/.test(dimension.name))).toBe(true);
  });
});
