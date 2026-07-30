import { describe, expect, it } from "vitest";
import { id, makeArea, PHASE_1, PHASE_2, stateOf } from "./fixture.js";
import { topologicalOrder } from "./graph.js";
import {
  currentPhase,
  gate,
  innerFringe,
  newlyAvailable,
  outerFringe,
  phaseCompletion,
  revealedPhases,
} from "./state.js";

const area = makeArea();
const itemOf = (name: string) => {
  const found = area.items.find((item) => item.id === id(name));
  if (found === undefined) throw new Error(`fixture missing ${name}`);
  return found;
};

describe("gate", () => {
  it("locks an item whose prerequisites are unmet", () => {
    expect(gate(itemOf("to-be"), area, stateOf(), new Set())).toBe("locked");
  });

  it("makes a root available from the start", () => {
    expect(gate(itemOf("pronouns"), area, stateOf(), new Set())).toBe("available");
  });

  it("reports inProgress when evidence is partial", () => {
    const partial = new Set([id("pronouns")]);
    expect(gate(itemOf("pronouns"), area, stateOf(), partial)).toBe("inProgress");
  });

  it("reports mastered regardless of partial evidence", () => {
    const partial = new Set([id("pronouns")]);
    expect(gate(itemOf("pronouns"), area, stateOf("pronouns"), partial)).toBe("mastered");
  });
});

describe("outerFringe", () => {
  it("starts at the roots", () => {
    expect(outerFringe(area, stateOf())).toEqual([id("pronouns")]);
  });

  it("opens dependants once a prerequisite is mastered", () => {
    expect(outerFringe(area, stateOf("pronouns"))).toEqual([id("to-be")]);
  });

  it("opens several branches at once", () => {
    const fringe = new Set(outerFringe(area, stateOf("pronouns", "to-be")));
    expect(fringe).toEqual(new Set([id("present-simple"), id("past-simple")]));
  });

  // This is theorem T1 turned into a test: with an acyclic graph and conjunctive
  // prerequisites, progress is always possible one item at a time.
  it("is never empty while active items remain unmastered", () => {
    const order = topologicalOrder(area);
    expect(order).not.toBeNull();
    if (order === null) return;

    const state = new Set<ReturnType<typeof id>>();
    for (let step = 0; step < order.length; step += 1) {
      const fringe = outerFringe(area, state);
      expect(fringe.length).toBeGreaterThan(0);
      const next = fringe[0];
      if (next === undefined) break;
      state.add(next);
    }
    expect(state.size).toBe(order.length);
  });
});

describe("innerFringe", () => {
  it("is structural, not a history of recent mastery", () => {
    // Both are mastered, but removing `pronouns` would leave `to-be` without its
    // prerequisite, so only `to-be` can be removed.
    expect(innerFringe(area, stateOf("pronouns", "to-be"))).toEqual([id("to-be")]);
  });

  it("is empty for the empty state", () => {
    expect(innerFringe(area, stateOf())).toEqual([]);
  });
});

describe("newlyAvailable", () => {
  it("reports what a mastery opened up", () => {
    const opened = newlyAvailable(area, stateOf("pronouns"), stateOf("pronouns", "to-be"));
    expect(new Set(opened)).toEqual(new Set([id("present-simple"), id("past-simple")]));
  });
});

describe("revealedPhases", () => {
  it("reveals only the first phase initially", () => {
    expect(revealedPhases(area, stateOf())).toEqual([PHASE_1]);
  });

  it("reveals the next phase once the challenge is mastered", () => {
    expect(revealedPhases(area, stateOf("challenge-1"))).toEqual([PHASE_1, PHASE_2]);
  });

  it("keeps a phase hidden even when its items are available", () => {
    // past-simple only needs to-be, so it is available — but phase 2 stays hidden.
    const state = stateOf("pronouns", "to-be");
    expect(outerFringe(area, state)).toContain(id("past-simple"));
    expect(revealedPhases(area, state)).toEqual([PHASE_1]);
  });
});

describe("currentPhase", () => {
  it("is the first phase whose challenge is unmastered", () => {
    expect(currentPhase(area, stateOf())).toBe(PHASE_1);
    expect(currentPhase(area, stateOf("challenge-1"))).toBe(PHASE_2);
  });
});

describe("phaseCompletion", () => {
  it("excludes the challenge from the denominator", () => {
    expect(phaseCompletion(area, PHASE_1, stateOf())).toEqual({
      mastered: 0,
      total: 3,
      ratio: 0,
    });
  });

  it("counts mastered items", () => {
    const result = phaseCompletion(area, PHASE_1, stateOf("pronouns", "to-be"));
    expect(result.mastered).toBe(2);
    expect(result.total).toBe(3);
  });
});
