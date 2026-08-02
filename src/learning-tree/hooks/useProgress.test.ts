import "fake-indexeddb/auto";
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { id, makeArea } from "../../knowledge-space/domain/fixture.js";
import { type AreaId, requirementId, timestamp } from "../../knowledge-space/index.js";
import { makeIndexedDbProgressRepository } from "../../progress/data/indexeddb-repository.js";
import type { EvidenceSubmission } from "../../progress/index.js";
import { useProgress } from "./useProgress.js";

const area = makeArea();
const resolveArea = (aid: AreaId) => (aid === area.id ? area : undefined);

const submission: EvidenceSubmission = {
  itemId: id("pronouns"),
  requirementId: requirementId("pronouns#exercises"),
  submittedAt: timestamp(1),
  artifact: { kind: "text", content: "x" },
  verification: { outcome: "passed" },
};

describe("useProgress", () => {
  beforeEach(async () => {
    await new Promise<void>((resolve) => {
      const request = indexedDB.deleteDatabase("learning-os");
      request.onsuccess = () => resolve();
      request.onblocked = () => resolve();
      request.onerror = () => resolve();
    });
  });

  it("appends a submission to the learner's progress", async () => {
    const repo = makeIndexedDbProgressRepository(resolveArea);
    const { result } = renderHook(() => useProgress(area, "english@0.1.0", repo));

    await act(async () => {
      result.current.submit(submission);
    });

    expect(result.current.progress.submissions).toHaveLength(1);
  });

  it("appends a review event to the learner's progress", async () => {
    const repo = makeIndexedDbProgressRepository(resolveArea);
    const { result } = renderHook(() => useProgress(area, "english@0.1.0", repo));

    await act(async () => {
      result.current.review({ itemId: id("pronouns"), reviewedAt: timestamp(2), outcome: "solid" });
    });

    expect(result.current.progress.reviews).toHaveLength(1);
  });
});
