import { describe, expect, it } from "vitest";
import {
  challenge,
  id,
  makeArea,
  PHASE_1,
  PHASE_2,
  skill,
} from "../../knowledge-space/domain/fixture.js";
import { areaId, requirementId, timestamp } from "../../knowledge-space/index.js";
import { addDays, DAY_MS, fixedClock } from "../../shared/clock.js";
import { checkIntegrity } from "./integrity.js";
import { deriveMastery, failedAttempts, masteredAt } from "./mastery.js";
import {
  computeRetentionState,
  DEFAULT_RETENTION,
  initialStability,
  readRetention,
  retentionAt,
  retentionStatus,
} from "./retention.js";
import {
  type EvidenceSubmission,
  emptyProgress,
  type Progress,
  type ReviewEvent,
} from "./types.js";

const T0 = timestamp(1_700_000_000_000);
const area = makeArea();
const base = emptyProgress(areaId("english"), "v1");

const submission = (
  name: string,
  outcome: "passed" | "failed" | "pending" = "passed",
  at = T0,
): EvidenceSubmission => ({
  itemId: id(name),
  requirementId: requirementId(`${name}#exercises`),
  submittedAt: at,
  artifact: { kind: "text", content: "trabajo" },
  verification: outcome === "failed" ? { outcome, detail: "3 errores" } : { outcome },
});

const withSubmissions = (...submissions: readonly EvidenceSubmission[]): Progress => ({
  ...base,
  submissions,
});

describe("deriveMastery", () => {
  it("treats an item with no submissions as untouched", () => {
    const { mastered, partial } = deriveMastery(area, base);
    expect(mastered.size).toBe(0);
    expect(partial.size).toBe(0);
  });

  it("masters an item once every requirement passed", () => {
    const { mastered } = deriveMastery(area, withSubmissions(submission("pronouns")));
    expect(mastered.has(id("pronouns"))).toBe(true);
  });

  it("marks an item partial while a submission is pending", () => {
    const progress = withSubmissions(submission("pronouns", "pending"));
    const { mastered, partial } = deriveMastery(area, progress);
    expect(mastered.has(id("pronouns"))).toBe(false);
    expect(partial.has(id("pronouns"))).toBe(true);
  });

  it("keeps an item partial after a failed attempt rather than locking it", () => {
    const progress = withSubmissions(submission("pronouns", "failed"));
    const { partial } = deriveMastery(area, progress);
    expect(partial.has(id("pronouns"))).toBe(true);
  });

  it("masters on retry without discarding the failure", () => {
    const progress = withSubmissions(
      submission("pronouns", "failed"),
      submission("pronouns", "passed", addDays(T0, 2)),
    );
    expect(deriveMastery(area, progress).mastered.has(id("pronouns"))).toBe(true);
    expect(failedAttempts(progress, id("pronouns"))).toBe(1);
  });
});

describe("masteredAt", () => {
  it("is undefined while the item is not mastered", () => {
    expect(
      masteredAt(area, withSubmissions(submission("pronouns", "pending")), id("pronouns")),
    ).toBeUndefined();
  });

  it("is the moment the last requirement first passed", () => {
    const later = addDays(T0, 5);
    const progress = withSubmissions(submission("pronouns", "passed", later));
    expect(masteredAt(area, progress, id("pronouns"))).toBe(later);
  });
});

describe("initialStability", () => {
  it("starts at the base value with no failures", () => {
    expect(initialStability(0)).toBe(DEFAULT_RETENTION.baseStability);
  });

  it("shortens the first interval for an item that was hard", () => {
    expect(initialStability(3)).toBeCloseTo(7 / 1.9, 5);
    expect(initialStability(3)).toBeLessThan(initialStability(0));
  });
});

describe("computeRetentionState", () => {
  const review = (outcome: ReviewEvent["outcome"], days: number): ReviewEvent => ({
    itemId: id("pronouns"),
    reviewedAt: addDays(T0, days),
    outcome,
  });

  it("grows stability on a solid review", () => {
    const state = computeRetentionState(id("pronouns"), T0, [review("solid", 7)], 0);
    expect(state.stability).toBeCloseTo(17.5, 5);
    expect(state.repetitions).toBe(1);
  });

  it("grows it only slightly on a shaky review", () => {
    const state = computeRetentionState(id("pronouns"), T0, [review("shaky", 7)], 0);
    expect(state.stability).toBeCloseTo(8.4, 5);
  });

  it("resets stability and repetitions on failure", () => {
    const reviews = [review("solid", 7), review("solid", 30), review("failed", 60)];
    const state = computeRetentionState(id("pronouns"), T0, reviews, 0);
    expect(state.stability).toBe(DEFAULT_RETENTION.baseStability);
    expect(state.repetitions).toBe(0);
  });

  it("compounds across a review history rather than overwriting it", () => {
    const once = computeRetentionState(id("pronouns"), T0, [review("solid", 7)], 0);
    const twice = computeRetentionState(
      id("pronouns"),
      T0,
      [review("solid", 7), review("solid", 30)],
      0,
    );
    expect(twice.stability).toBeGreaterThan(once.stability);
  });
});

describe("retentionAt and status", () => {
  it("is full on the day of review", () => {
    const state = computeRetentionState(id("pronouns"), T0, [], 0);
    expect(retentionAt(state, T0)).toBe(1);
  });

  it("decays with elapsed time", () => {
    const state = computeRetentionState(id("pronouns"), T0, [], 0);
    const early = retentionAt(state, addDays(T0, 1));
    const late = retentionAt(state, addDays(T0, 10));
    expect(late).toBeLessThan(early);
  });

  it("maps to fresh, fading and needsReview", () => {
    expect(retentionStatus(0.95)).toBe("fresh");
    expect(retentionStatus(0.8)).toBe("fading");
    expect(retentionStatus(0.5)).toBe("needsReview");
  });
});

describe("readRetention", () => {
  it("reports notApplicable for an unmastered item", () => {
    const reading = readRetention(id("pronouns"), undefined, base, 0, fixedClock(T0));
    expect(reading.status).toBe("notApplicable");
  });

  it("needs review after enough silence", () => {
    const clock = fixedClock(timestamp(T0 + 30 * DAY_MS));
    const reading = readRetention(id("pronouns"), T0, base, 0, clock);
    expect(reading.status).toBe("needsReview");
    expect(reading.daysSinceReview).toBeCloseTo(30, 5);
  });

  it("is deterministic under a fixed clock", () => {
    const clock = fixedClock(addDays(T0, 3));
    const first = readRetention(id("pronouns"), T0, base, 0, clock);
    const second = readRetention(id("pronouns"), T0, base, 0, clock);
    expect(first.retention).toBe(second.retention);
  });
});

describe("checkIntegrity", () => {
  it("passes on clean progress", () => {
    const report = checkIntegrity(area, withSubmissions(submission("pronouns")));
    expect(report.issues).toEqual([]);
    expect(report.loadable).toBe(true);
  });

  it("P1: reports a submission against an unknown item", () => {
    const orphan: EvidenceSubmission = { ...submission("pronouns"), itemId: id("ghost") };
    const codes = checkIntegrity(area, withSubmissions(orphan)).issues.map((i) => i.code);
    expect(codes).toContain("P1");
  });

  it("P2: reports a submission against an unknown requirement", () => {
    const wrong: EvidenceSubmission = {
      ...submission("pronouns"),
      requirementId: requirementId("pronouns#ghost"),
    };
    const codes = checkIntegrity(area, withSubmissions(wrong)).issues.map((i) => i.code);
    expect(codes).toContain("P2");
  });

  it("P3: keeps mastery when a prerequisite is unmet, and flags it", () => {
    // to-be mastered without pronouns: the state stopped being downward closed.
    const report = checkIntegrity(area, withSubmissions(submission("to-be")));
    expect(report.issues.map((i) => i.code)).toContain("P3");
    expect(report.relaxed).toContain(id("to-be"));
    expect(report.loadable).toBe(true);
  });

  it("P4: refuses to load an unknown schema version", () => {
    const stale = { ...base, schemaVersion: 1 as never };
    const report = checkIntegrity(area, stale);
    expect(report.issues.map((i) => i.code)).toContain("P4");
    expect(report.loadable).toBe(false);
  });

  it("P5: preserves progress recorded against a retired item", () => {
    const retiredArea = makeArea([
      skill("pronouns", { retired: true }),
      challenge("challenge-1", PHASE_1, 5, 5),
      challenge("challenge-2", PHASE_2, 5, 6),
    ]);
    const report = checkIntegrity(retiredArea, withSubmissions(submission("pronouns")));
    expect(report.issues.map((i) => i.code)).toContain("P5");
    expect(report.loadable).toBe(true);
  });
});
