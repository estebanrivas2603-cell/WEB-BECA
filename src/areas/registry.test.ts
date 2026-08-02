import { describe, expect, it } from "vitest";
import { areaId } from "../knowledge-space/index.js";
import { AREAS } from "./registry.js";

describe("AREAS registry", () => {
  it("is the single source of areas and includes English", () => {
    expect(AREAS.length).toBeGreaterThan(0);
    expect(AREAS.some((registration) => registration.area.id === areaId("english"))).toBe(true);
  });

  it("pairs each registered area with its acceptance bundle and content version", () => {
    for (const registration of AREAS) {
      expect(registration.area.items.length).toBeGreaterThan(0);
      expect(registration.acceptance.policy).toBeDefined();
      expect(registration.acceptance.manifest).toBeDefined();
      expect(registration.contentVersion).toContain("@");
    }
  });
});
