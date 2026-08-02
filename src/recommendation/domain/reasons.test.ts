import { describe, expect, it } from "vitest";
import { describeReason } from "./reasons.js";

describe("describeReason", () => {
  it("derives Spanish text from each reason's own data", () => {
    expect(describeReason({ kind: "unblocks", count: 3 })).toContain("3");
    expect(describeReason({ kind: "weakBottleneck", retention: 0.4, blocks: 12 })).toContain("12");
    expect(describeReason({ kind: "goalCritical", goalName: "MEXT 2028" })).toContain("MEXT 2028");
    expect(describeReason({ kind: "decaying", retention: 0.5, daysSinceReview: 30 })).toContain(
      "30",
    );
    expect(describeReason({ kind: "inProgress" })).toBe("En progreso");
  });

  it("uses a singular noun for a single unblocked item", () => {
    expect(describeReason({ kind: "unblocks", count: 1 })).toContain("1 ítem");
    expect(describeReason({ kind: "unblocks", count: 1 })).not.toContain("ítems");
  });
});
