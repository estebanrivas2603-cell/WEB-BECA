import { describe, expect, it } from "vitest";
import { id, makeArea, stateOf } from "../../knowledge-space/domain/fixture.js";
import type { ItemId } from "../../knowledge-space/index.js";
import type { RetentionReading, RetentionStatus } from "../../progress/index.js";
import { bottlenecks } from "./bottleneck.js";
import { DEFAULT_RANKING } from "./ranking.js";

const reading = (itemId: ItemId, retention: number, status: RetentionStatus): RetentionReading => ({
  itemId,
  retention,
  status,
  daysSinceReview: 30,
});

// The fixture is small, so lower the threshold to make bottlenecks observable.
const config = { ...DEFAULT_RANKING, bottleneckThreshold: 2 };

describe("bottlenecks", () => {
  const area = makeArea();
  const state = stateOf("pronouns");

  it("flags a high-criticality mastered item whose retention has decayed", () => {
    const retention = new Map([[id("pronouns"), reading(id("pronouns"), 0.4, "needsReview")]]);

    const result = bottlenecks(area, state, retention, config);

    expect(result.some((bottleneck) => bottleneck.itemId === id("pronouns"))).toBe(true);
  });

  it("ignores the same high-criticality item while its retention is still fresh", () => {
    const retention = new Map([[id("pronouns"), reading(id("pronouns"), 0.95, "fresh")]]);

    const result = bottlenecks(area, state, retention, config);

    expect(result.some((bottleneck) => bottleneck.itemId === id("pronouns"))).toBe(false);
  });
});
