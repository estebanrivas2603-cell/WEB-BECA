import { describe, expect, it } from "vitest";
import { areaId, itemId, requirementId, timestamp } from "../../knowledge-space/index.js";
import type { EvidenceSubmission } from "../domain/types.js";
import { emptyProgress } from "../domain/types.js";
import { deserializeProgress, serializeProgress } from "./serialization.js";

const sampleProgress = () => {
  const submission: EvidenceSubmission = {
    itemId: itemId("english.grammar.pronouns"),
    requirementId: requirementId("english.grammar.pronouns#exercises"),
    submittedAt: timestamp(1000),
    artifact: { kind: "text", content: "hecho" },
    verification: { outcome: "passed" },
  };
  return { ...emptyProgress(areaId("english"), "english@0.1.0"), submissions: [submission] };
};

describe("progress serialization", () => {
  it("round-trips progress through JSON without loss (arrays, never Map)", () => {
    const progress = sampleProgress();

    const restored = deserializeProgress(serializeProgress(progress));

    expect(restored).toEqual(progress);
  });
});
