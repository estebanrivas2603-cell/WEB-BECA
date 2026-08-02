import { describe, expect, it } from "vitest";
import { id, makeArea, skill } from "../../knowledge-space/domain/fixture.js";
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
});
