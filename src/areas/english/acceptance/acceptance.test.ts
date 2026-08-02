import { describe, expect, it } from "vitest";
import { validateAcceptance } from "../../../content-acceptance/index.js";
import { dimensionId, timestamp } from "../../../knowledge-space/index.js";
import { fixedClock } from "../../../shared/clock.js";
import { ENGLISH } from "../index.js";
import { ENGLISH_MANIFEST, ENGLISH_POLICY, ENGLISH_SOURCES } from "./index.js";

const DEADLINE = ENGLISH_POLICY.migrationDeadlineUtc;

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

  it("represents each Item once, with Phase 1 trusted and later phases provisional", () => {
    const currentIds = ENGLISH.items.map((item) => item.id);
    const acceptanceIds = ENGLISH_MANIFEST.acceptance.map((record) => record.itemId);

    expect(new Set(acceptanceIds).size).toBe(currentIds.length);
    expect(acceptanceIds).toEqual(currentIds);

    const phase = ENGLISH.phases[0];
    if (phase === undefined) throw new Error("English Phase 1 is missing");
    const phase1ItemIds = new Set(
      ENGLISH.items.filter((item) => item.phaseId === phase.id).map((item) => item.id),
    );
    // Phase 1 is the reviewed foundation → trusted; every later phase stays provisional.
    expect(
      ENGLISH_MANIFEST.acceptance.every((record) =>
        phase1ItemIds.has(record.itemId)
          ? record.trust === "trusted"
          : record.trust === "provisional",
      ),
    ).toBe(true);

    const challenge = ENGLISH_MANIFEST.acceptance.find(
      (record) => record.itemId === phase.challengeItemId,
    );
    if (challenge === undefined || challenge.itemKind !== "phaseChallenge") {
      throw new Error("English Phase 1 challenge acceptance is missing");
    }
    // A trusted phase's challenge covers every required dimension.
    expect(challenge.coveredDimensionIds).toEqual([
      dimensionId("grammar"),
      dimensionId("vocabulary"),
      dimensionId("listening"),
      dimensionId("speaking"),
      dimensionId("reading"),
      dimensionId("writing"),
    ]);
  });

  it("exposes documented coverage and trust debt before and at the deadline", () => {
    // Robust against curriculum growth: instead of pinning exact affected-id lists (which
    // legitimately expand every time a phase is authored), this asserts the invariants that
    // matter — which codes are open, that they are warnings before the deadline and errors
    // at it, and that Phase 1 is trusted while every later phase stays provisional.
    const phase1Id = ENGLISH.phases[0]?.id;
    if (phase1Id === undefined) throw new Error("English Phase 1 is missing");

    const before = validateAcceptance(
      ENGLISH,
      ENGLISH_POLICY,
      ENGLISH_MANIFEST,
      fixedClock(timestamp(DEADLINE - 1)),
    );
    expect(before.ok).toBe(true);
    // C6/C5 dropped when items carried item-specific evidence and every phase covered its
    // six dimensions. C2 cleared once the manifest was derived from the authored items via
    // buildManifest — the inventory now covers every active item. C7 stays open by editorial
    // choice: phases 2–5 are provisional.
    expect(before.warnings.map((issue) => issue.code)).toEqual(["C7"]);
    // Phase 1 is trusted; every later phase is still provisional.
    expect(before.phases.length).toBe(ENGLISH.phases.length);
    expect(before.phases.find((measure) => measure.phaseId === phase1Id)?.trust).toBe("trusted");
    expect(
      before.phases
        .filter((measure) => measure.phaseId !== phase1Id)
        .every((measure) => measure.trust === "provisional"),
    ).toBe(true);

    const atDeadline = validateAcceptance(
      ENGLISH,
      ENGLISH_POLICY,
      ENGLISH_MANIFEST,
      fixedClock(DEADLINE),
    );
    expect(atDeadline.ok).toBe(false);
    expect(atDeadline.errors.map((issue) => issue.code)).toEqual(["C7"]);
    // Same findings, same affected ids — only the severity flips at the deadline.
    expect(atDeadline.errors.map((issue) => issue.affectedIds)).toEqual(
      before.warnings.map((issue) => issue.affectedIds),
    );
  });
});
