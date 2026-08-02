import { describe, expect, it } from "vitest";
import { gateLabel, retentionLabel } from "./labels.js";

describe("gateLabel", () => {
  it("translates every gate state to Spanish", () => {
    expect(gateLabel("locked")).toBe("Bloqueado");
    expect(gateLabel("available")).toBe("Disponible");
    expect(gateLabel("inProgress")).toBe("En progreso");
    expect(gateLabel("mastered")).toBe("Dominado");
  });
});

describe("retentionLabel", () => {
  it("translates every retention status to Spanish", () => {
    expect(retentionLabel("notApplicable")).toBe("No aplica");
    expect(retentionLabel("fresh")).toBe("Fresco");
    expect(retentionLabel("fading")).toBe("Debilitándose");
    expect(retentionLabel("needsReview")).toBe("Necesita repaso");
  });
});
