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
    const phase = ENGLISH.phases[0];
    if (phase === undefined) throw new Error("English Phase 1 is missing");
    const currentIds = ENGLISH.items.map((item) => item.id);
    const trackedIds = new Set(ENGLISH_MANIFEST.inventory.flatMap((entry) => entry.itemIds));
    const untrackedIds = currentIds.filter((id) => !trackedIds.has(id));
    const duplicateDescriptionIds = ENGLISH.items
      .filter(
        (item) =>
          item.evidenceRequirements[0]?.description ===
          "Resolver 20 ejercicios con al menos 18 correctas",
      )
      .map((item) => item.id);
    const missingDimensions = ["listening", "reading", "vocabulary", "writing"].map(dimensionId);

    expect(ENGLISH_MANIFEST.inventory).toHaveLength(18);
    expect(untrackedIds).toHaveLength(5);

    const before = validateAcceptance(
      ENGLISH,
      ENGLISH_POLICY,
      ENGLISH_MANIFEST,
      fixedClock(timestamp(DEADLINE - 1)),
    );
    expect(before.ok).toBe(true);
    expect(before.warnings.map((issue) => issue.code)).toEqual(["C2", "C5", "C6", "C7"]);
    expect(issueFor(before, "C2").affectedIds).toEqual([...untrackedIds].sort());
    expect(issueFor(before, "C5").affectedIds).toEqual([...missingDimensions].sort());
    expect(issueFor(before, "C6").affectedIds).toEqual([...duplicateDescriptionIds].sort());
    expect(issueFor(before, "C7").affectedIds).toEqual(
      [...currentIds, ...missingDimensions].sort(),
    );
    expect(before.phases).toEqual([
      {
        phaseId: phase.id,
        coveredDimensionIds: [dimensionId("grammar"), dimensionId("speaking")],
        trust: "provisional",
      },
    ]);

    const atDeadline = validateAcceptance(
      ENGLISH,
      ENGLISH_POLICY,
      ENGLISH_MANIFEST,
      fixedClock(DEADLINE),
    );
    expect(atDeadline.ok).toBe(false);
    expect(atDeadline.errors.map((issue) => issue.code)).toEqual(["C2", "C5", "C6", "C7"]);
    expect(atDeadline.errors.map((issue) => issue.affectedIds)).toEqual(
      before.warnings.map((issue) => issue.affectedIds),
    );
  });
});
