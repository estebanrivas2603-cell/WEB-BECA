import { describe, expect, it } from "vitest";
import { challenge, id, makeArea, PHASE_1, PHASE_2, skill } from "./fixture.js";
import {
  ancestors,
  descendants,
  effectivePrerequisites,
  findCycle,
  redundantEdges,
  topologicalOrder,
} from "./graph.js";

describe("findCycle", () => {
  it("returns null for an acyclic area", () => {
    expect(findCycle(makeArea())).toBeNull();
  });

  it("detects a cycle and reports the closing path", () => {
    const area = makeArea([
      skill("a", { prerequisites: [id("c")] }),
      skill("b", { prerequisites: [id("a")], y: 1 }),
      skill("c", { prerequisites: [id("b")], y: 2 }),
      challenge("challenge-1", PHASE_1, 0, 3),
      challenge("challenge-2", PHASE_2, 0, 4),
    ]);
    const cycle = findCycle(area);
    expect(cycle).not.toBeNull();
    expect(cycle?.[0]).toBe(cycle?.[cycle.length - 1]);
  });
});

describe("topologicalOrder", () => {
  it("places every prerequisite before its dependants", () => {
    const area = makeArea();
    const order = topologicalOrder(area);
    expect(order).not.toBeNull();
    if (order === null) return;

    const position = new Map(order.map((itemId, i) => [itemId, i]));
    for (const item of area.items) {
      for (const prerequisiteId of effectivePrerequisites(item, area)) {
        const before = position.get(prerequisiteId) ?? -1;
        const after = position.get(item.id) ?? -1;
        expect(before).toBeLessThan(after);
      }
    }
  });

  it("returns null when the graph has a cycle", () => {
    const area = makeArea([
      skill("a", { prerequisites: [id("b")] }),
      skill("b", { prerequisites: [id("a")], y: 1 }),
      challenge("challenge-1", PHASE_1, 0, 2),
      challenge("challenge-2", PHASE_2, 0, 3),
    ]);
    expect(topologicalOrder(area)).toBeNull();
  });
});

describe("effectivePrerequisites", () => {
  it("computes a phase challenge's prerequisites from its phase", () => {
    const area = makeArea();
    const challengeItem = area.items.find((item) => item.id === id("challenge-1"));
    expect(challengeItem).toBeDefined();
    if (challengeItem === undefined) return;

    const prerequisites = effectivePrerequisites(challengeItem, area);
    expect(new Set(prerequisites)).toEqual(
      new Set([id("pronouns"), id("to-be"), id("present-simple")]),
    );
  });

  it("excludes retired items from a challenge's prerequisites", () => {
    const area = makeArea([
      skill("pronouns"),
      skill("dropped", { y: 1, retired: true }),
      challenge("challenge-1", PHASE_1, 0, 2),
      challenge("challenge-2", PHASE_2, 0, 3),
    ]);
    const challengeItem = area.items.find((item) => item.id === id("challenge-1"));
    if (challengeItem === undefined) throw new Error("fixture");

    expect(effectivePrerequisites(challengeItem, area)).toEqual([id("pronouns")]);
  });
});

describe("descendants and ancestors", () => {
  it("finds everything blocked by an item, transitively", () => {
    const area = makeArea();
    const blocked = descendants(area, id("pronouns"));
    expect(blocked.has(id("to-be"))).toBe(true);
    expect(blocked.has(id("present-simple"))).toBe(true);
    expect(blocked.has(id("past-simple"))).toBe(true);
  });

  it("finds every prerequisite, transitively", () => {
    const area = makeArea();
    const required = ancestors(area, id("present-simple"));
    expect(required).toEqual(new Set([id("to-be"), id("pronouns")]));
  });
});

describe("redundantEdges", () => {
  it("finds none in a clean chain", () => {
    expect(redundantEdges(makeArea())).toEqual([]);
  });

  it("flags an edge already reachable through another prerequisite", () => {
    const area = makeArea([
      skill("a"),
      skill("b", { prerequisites: [id("a")], y: 1 }),
      skill("c", { prerequisites: [id("a"), id("b")], y: 2 }),
      challenge("challenge-1", PHASE_1, 0, 3),
      challenge("challenge-2", PHASE_2, 0, 4),
    ]);
    const redundant = redundantEdges(area);
    expect(redundant).toHaveLength(1);
    expect(redundant[0]?.from).toBe(id("a"));
    expect(redundant[0]?.to).toBe(id("c"));
  });

  it("never flags phase challenges, whose prerequisites are computed", () => {
    const flagged = redundantEdges(makeArea()).filter((edge) => edge.to === id("challenge-1"));
    expect(flagged).toEqual([]);
  });
});
