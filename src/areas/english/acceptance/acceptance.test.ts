import { describe, expect, it } from "vitest";
import { validateAcceptance } from "../../../content-acceptance/index.js";
import { dimensionId, timestamp } from "../../../knowledge-space/index.js";
import { fixedClock } from "../../../shared/clock.js";
import { ENGLISH } from "../index.js";
import { ENGLISH_MANIFEST, ENGLISH_POLICY, ENGLISH_SOURCES } from "./index.js";

const DEADLINE = ENGLISH_POLICY.migrationDeadlineUtc;
const issueFor = (report: ReturnType<typeof validateAcceptance>, code: string) => {
  const issue = [...report.errors, ...report.warnings].find((entry) => entry.code === code);
  if (issue === undefined) throw new Error(`Expected ${code} to be reported`);
  return issue;
};

describe("English acceptance policy data", () => {
  it("declares five documented sources and the six English dimensions", () => {
    expect(ENGLISH_SOURCES).toHaveLength(5);
    expect(ENGLISH_SOURCES.map((source) => source.id)).toEqual([
      "english-grammar-profile@2015",
      "english-vocabulary-profile@2015",
      "test-english@2026-07",
      "cefr-companion@2020",
      "mext-exam@documented",
    ]);
    expect(ENGLISH_SOURCES.every((source) => source.locator !== "" && source.version !== "")).toBe(
      true,
    );
    expect(ENGLISH_POLICY.requiredDimensionIds).toEqual([
      dimensionId("grammar"),
      dimensionId("vocabulary"),
      dimensionId("listening"),
      dimensionId("speaking"),
      dimensionId("reading"),
      dimensionId("writing"),
    ]);
    expect(ENGLISH_POLICY.migrationDeadlineUtc).toBe(timestamp(Date.UTC(2026, 9, 1)));
    expect(ENGLISH_POLICY.dispositions.C8.kind).toBe("external");
    expect(ENGLISH_POLICY.dispositions.C9.kind).toBe("external");
  });

  it("represents each current Phase 1 Item once as provisional acceptance", () => {
    const currentIds = ENGLISH.items.map((item) => item.id);
    const acceptanceIds = ENGLISH_MANIFEST.acceptance.map((record) => record.itemId);

    expect(new Set(acceptanceIds).size).toBe(currentIds.length);
    expect(acceptanceIds).toEqual(currentIds);
    expect(ENGLISH_MANIFEST.acceptance.every((record) => record.trust === "provisional")).toBe(
      true,
    );

    const phase = ENGLISH.phases[0];
    if (phase === undefined) throw new Error("English Phase 1 is missing");
    const challenge = ENGLISH_MANIFEST.acceptance.find(
      (record) => record.itemId === phase.challengeItemId,
    );
    if (challenge === undefined || challenge.itemKind !== "phaseChallenge") {
      throw new Error("English Phase 1 challenge acceptance is missing");
    }
    expect(challenge.coveredDimensionIds).toEqual([
      dimensionId("grammar"),
      dimensionId("speaking"),
    ]);
  });

  it("exposes documented coverage and trust debt before and at the deadline", () => {
    // Robust against curriculum growth: instead of pinning exact affected-id lists (which
    // legitimately expand every time a phase is authored), this asserts the invariants that
    // matter — which codes are open, that they are warnings before the deadline and errors
    // at it, and that every phase's trust stays provisional until its evidence closes.
    const missingDimensions = ["listening", "reading", "vocabulary", "writing"].map(dimensionId);

    const before = validateAcceptance(
      ENGLISH,
      ENGLISH_POLICY,
      ENGLISH_MANIFEST,
      fixedClock(timestamp(DEADLINE - 1)),
    );
    expect(before.ok).toBe(true);
    // C6 dropped out once each item carried an item-specific evidence description; C2 (some
    // items not yet in the inventory), C5 (four dimensions uncovered) and C7 (phase trust)
    // remain open until later authoring closes them.
    expect(before.warnings.map((issue) => issue.code)).toEqual(["C2", "C5", "C7"]);
    expect(issueFor(before, "C5").affectedIds).toEqual([...missingDimensions].sort());
    // Every phase is provisional (evidence-debt / dimension coverage still open).
    expect(before.phases.length).toBe(ENGLISH.phases.length);
    expect(before.phases.every((measure) => measure.trust === "provisional")).toBe(true);

    const atDeadline = validateAcceptance(
      ENGLISH,
      ENGLISH_POLICY,
      ENGLISH_MANIFEST,
      fixedClock(DEADLINE),
    );
    expect(atDeadline.ok).toBe(false);
    expect(atDeadline.errors.map((issue) => issue.code)).toEqual(["C2", "C5", "C7"]);
    // Same findings, same affected ids — only the severity flips at the deadline.
    expect(atDeadline.errors.map((issue) => issue.affectedIds)).toEqual(
      before.warnings.map((issue) => issue.affectedIds),
    );
  });
});
