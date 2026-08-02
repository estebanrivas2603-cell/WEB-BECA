import { describe, expect, it } from "vitest";
import { id, makeArea } from "../../knowledge-space/domain/fixture.js";
import { requirementId, timestamp } from "../../knowledge-space/index.js";
import { evidenceRatio } from "./mastery.js";
import { type EvidenceSubmission, emptyProgress, type Progress } from "./types.js";

const area = makeArea();

const submission = (accepted: boolean): EvidenceSubmission => ({
  itemId: id("pronouns"),
  requirementId: requirementId("pronouns#exercises"),
  submittedAt: timestamp(1),
  artifact: { kind: "text", content: "x" },
  verification: accepted ? { outcome: "passed" } : { outcome: "pending" },
});

const withSubmission = (accepted: boolean): Progress => ({
  ...emptyProgress(area.id, "english@0.1.0"),
  submissions: [submission(accepted)],
});

describe("evidenceRatio", () => {
  it("is 1 when every requirement of an item has an accepted submission", () => {
    expect(evidenceRatio(area, withSubmission(true)).get(id("pronouns"))).toBe(1);
  });

  it("is 0 when the only submission is not accepted", () => {
    expect(evidenceRatio(area, withSubmission(false)).get(id("pronouns"))).toBe(0);
  });

  it("omits items with no submission at all", () => {
    expect(evidenceRatio(area, withSubmission(true)).has(id("to-be"))).toBe(false);
  });
});
