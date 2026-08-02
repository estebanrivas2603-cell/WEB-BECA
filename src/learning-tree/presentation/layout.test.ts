import { describe, expect, it } from "vitest";
import { id, makeArea, PHASE_2, skill } from "../../knowledge-space/domain/fixture.js";
import { check } from "./layout.js";

describe("check (edge-through-node collisions)", () => {
  it("finds no collisions in a cleanly authored area (valid case)", () => {
    expect(check(makeArea())).toEqual([]);
  });

  it("flags an edge that runs through an intervening node (invalid case)", () => {
    const area = makeArea([
      skill("a", { x: 0, y: 0 }),
      skill("c", { x: 0, y: 1 }), // sits directly between a and b
      skill("b", { prerequisites: [id("a")], x: 0, y: 2 }),
    ]);

    const problems = check(area);

    expect(problems.length).toBeGreaterThan(0);
    expect(problems.some((problem) => problem.includes(id("c")))).toBe(true);
  });

  it("ignores a geometric crossing when the crossed node never co-renders with the edge", () => {
    // The tree draws one phase at a time (current phase + earlier-phase anchors). `c` sits
    // in Phase 1 and is not a prerequisite of the Phase 2 item `b`, so it is never drawn
    // together with the a→b edge — a crossing that no learner ever sees is not a defect.
    const area = makeArea([
      skill("a", { x: 0, y: 0 }),
      skill("c", { x: 0, y: 1 }),
      skill("b", { phase: PHASE_2, prerequisites: [id("a")], x: 0, y: 2 }),
    ]);

    const problems = check(area);

    expect(problems.some((problem) => problem.includes(id("c")))).toBe(false);
  });
});
