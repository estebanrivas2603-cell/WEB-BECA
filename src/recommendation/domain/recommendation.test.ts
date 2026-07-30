import { describe, expect, it } from "vitest";
import {
  challenge,
  id,
  makeArea,
  PHASE_1,
  PHASE_2,
  skill,
  stateOf,
} from "../../knowledge-space/domain/fixture.js";
import { type Goal, goalId, timestamp } from "../../knowledge-space/index.js";
import type { RetentionReading } from "../../progress/index.js";
import { addDays, fixedClock } from "../../shared/clock.js";
import { criticalityOf, effectiveCriticality, normalise } from "./criticality.js";
import { areaWeight, goalScope, pace } from "./goal.js";
import { DEFAULT_RANKING, recommend } from "./ranking.js";

const T0 = timestamp(1_700_000_000_000);
const area = makeArea();

const reading = (name: string, retention: number, days = 30): RetentionReading => ({
  itemId: id(name),
  retention,
  status: retention > 0.85 ? "fresh" : retention > 0.7 ? "fading" : "needsReview",
  daysSinceReview: days,
});

describe("criticalityOf", () => {
  it("counts transitive descendants", () => {
    const criticality = criticalityOf(area);
    // pronouns -> to-be -> {present-simple, past-simple}, plus both challenges.
    expect(criticality.get(id("pronouns"))).toBe(5);
    expect(criticality.get(id("present-simple"))).toBe(1);
  });

  it("gives leaves zero", () => {
    expect(criticalityOf(area).get(id("challenge-2"))).toBe(0);
  });
});

describe("effectiveCriticality", () => {
  it("ignores descendants already mastered", () => {
    const full = effectiveCriticality(area, id("pronouns"), stateOf());
    const partial = effectiveCriticality(area, id("pronouns"), stateOf("to-be", "present-simple"));
    expect(partial).toBeLessThan(full);
  });

  it("drops to zero once everything downstream is mastered", () => {
    const state = stateOf("to-be", "present-simple", "past-simple", "challenge-1", "challenge-2");
    expect(effectiveCriticality(area, id("pronouns"), state)).toBe(0);
  });
});

describe("normalise", () => {
  it("scales the highest value to one", () => {
    const normalised = normalise(criticalityOf(area));
    expect(normalised.get(id("pronouns"))).toBe(1);
  });

  it("handles an area with no edges", () => {
    const flat = makeArea([
      skill("a"),
      challenge("challenge-1", PHASE_1, 8, 8),
      challenge("challenge-2", PHASE_2, 8, 9),
    ]);
    const normalised = normalise(criticalityOf(flat));
    expect([...normalised.values()].every((value) => value >= 0)).toBe(true);
  });
});

describe("goalScope", () => {
  const goal: Goal = {
    id: goalId("mext"),
    name: "MEXT 2028",
    deadline: addDays(T0, 300),
    weights: { english: 1 },
    targetItems: [id("present-simple")],
  };

  it("includes the target and everything preceding it", () => {
    expect(goalScope(area, goal)).toEqual(
      new Set([id("present-simple"), id("to-be"), id("pronouns")]),
    );
  });

  it("excludes branches the goal does not need", () => {
    expect(goalScope(area, goal).has(id("past-simple"))).toBe(false);
  });
});

describe("pace", () => {
  const goal: Goal = {
    id: goalId("mext"),
    name: "MEXT 2028",
    deadline: addDays(T0, 100),
    weights: { english: 1 },
    targetItems: [id("present-simple")],
  };

  it("computes what is required per day", () => {
    const result = pace(area, goal, stateOf(), 0, 30, fixedClock(T0));
    expect(result.remaining).toBe(3);
    expect(result.daysLeft).toBeCloseTo(100, 5);
    expect(result.requiredPerDay).toBeCloseTo(0.03, 5);
  });

  it("is off track when the actual rate is below the required one", () => {
    const result = pace(area, goal, stateOf(), 0, 30, fixedClock(T0));
    expect(result.onTrack).toBe(false);
  });

  it("is on track once nothing remains", () => {
    const state = stateOf("pronouns", "to-be", "present-simple");
    expect(pace(area, goal, state, 3, 30, fixedClock(T0)).onTrack).toBe(true);
  });
});

describe("areaWeight", () => {
  it("is one without a goal", () => {
    expect(areaWeight(undefined, area)).toBe(1);
  });

  it("is zero for an area the goal ignores", () => {
    const goal: Goal = {
      id: goalId("g"),
      name: "g",
      deadline: T0,
      weights: { japanese: 1 },
      targetItems: [id("pronouns")],
    };
    expect(areaWeight(goal, area)).toBe(0);
  });
});

describe("recommend", () => {
  const empty = new Map<ReturnType<typeof id>, RetentionReading>();

  it("advances along the outer fringe", () => {
    const result = recommend({ area, state: stateOf(), partial: new Set(), retention: empty });
    expect(result.advance.map((r) => r.itemId)).toEqual([id("pronouns")]);
  });

  it("never advances a locked item", () => {
    const result = recommend({ area, state: stateOf(), partial: new Set(), retention: empty });
    expect(result.advance.map((r) => r.itemId)).not.toContain(id("present-simple"));
  });

  it("reinforces a decayed bottleneck ahead of advancing", () => {
    const state = stateOf("pronouns", "to-be");
    const retention = new Map([[id("pronouns"), reading("pronouns", 0.2)]]);
    const config = { ...DEFAULT_RANKING, bottleneckThreshold: 3 };

    const result = recommend({ area, state, partial: new Set(), retention, config });
    expect(result.reinforce.map((r) => r.itemId)).toContain(id("pronouns"));
  });

  it("leaves reinforce empty when nothing is decaying", () => {
    const state = stateOf("pronouns", "to-be");
    const retention = new Map([[id("pronouns"), reading("pronouns", 0.99)]]);
    const result = recommend({ area, state, partial: new Set(), retention });
    expect(result.reinforce).toEqual([]);
  });

  it("orders review by criticality before retention", () => {
    const state = stateOf("pronouns", "to-be", "present-simple");
    const retention = new Map([
      [id("pronouns"), reading("pronouns", 0.5)],
      [id("present-simple"), reading("present-simple", 0.1)],
    ]);
    const result = recommend({ area, state, partial: new Set(), retention });
    // present-simple is more decayed, but pronouns holds up more.
    expect(result.review[0]?.itemId).toBe(id("pronouns"));
  });

  it("respects the list limits", () => {
    const result = recommend({ area, state: stateOf(), partial: new Set(), retention: empty });
    expect(result.advance.length).toBeLessThanOrEqual(DEFAULT_RANKING.advanceLimit);
    expect(result.reinforce.length).toBeLessThanOrEqual(DEFAULT_RANKING.reinforceLimit);
    expect(result.review.length).toBeLessThanOrEqual(DEFAULT_RANKING.reviewLimit);
  });

  it("sinks items outside the goal scope", () => {
    const goal: Goal = {
      id: goalId("mext"),
      name: "MEXT 2028",
      deadline: addDays(T0, 300),
      weights: { english: 1 },
      targetItems: [id("present-simple")],
    };
    const state = stateOf("pronouns", "to-be");

    const withGoal = recommend({ area, state, partial: new Set(), retention: empty, goal });
    const first = withGoal.advance[0];
    expect(first?.itemId).toBe(id("present-simple"));
  });
});

describe("reasons", () => {
  const empty = new Map<ReturnType<typeof id>, RetentionReading>();

  it("always accompanies a recommendation", () => {
    const result = recommend({ area, state: stateOf(), partial: new Set(), retention: empty });
    for (const recommendation of result.advance) {
      expect(recommendation.reasons.length).toBeGreaterThan(0);
    }
  });

  it("reports how much an item unblocks", () => {
    const result = recommend({ area, state: stateOf(), partial: new Set(), retention: empty });
    const unblocks = result.advance[0]?.reasons.find((r) => r.kind === "unblocks");
    expect(unblocks).toEqual({ kind: "unblocks", count: 5 });
  });

  it("reports a weak bottleneck with its retention and blast radius", () => {
    const state = stateOf("pronouns", "to-be");
    const retention = new Map([[id("pronouns"), reading("pronouns", 0.2)]]);
    const config = { ...DEFAULT_RANKING, bottleneckThreshold: 3 };

    const result = recommend({ area, state, partial: new Set(), retention, config });
    const reason = result.reinforce[0]?.reasons.find((r) => r.kind === "weakBottleneck");
    // Effective, not raw: `to-be` is already mastered, so it is no longer blocked.
    // The learner is told "blocks 4 unmastered items", which is the actionable number.
    expect(reason).toMatchObject({ kind: "weakBottleneck", blocks: 4 });
  });

  it("names the goal when the item serves it", () => {
    const goal: Goal = {
      id: goalId("mext"),
      name: "MEXT 2028",
      deadline: addDays(T0, 300),
      weights: { english: 1 },
      targetItems: [id("present-simple")],
    };
    const result = recommend({
      area,
      state: stateOf(),
      partial: new Set(),
      retention: empty,
      goal,
    });
    const reason = result.advance[0]?.reasons.find((r) => r.kind === "goalCritical");
    expect(reason).toEqual({ kind: "goalCritical", goalName: "MEXT 2028" });
  });
});
