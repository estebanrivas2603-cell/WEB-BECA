import { useCallback, useEffect, useState } from "react";
import type { Area } from "../../knowledge-space/index.js";
import type { ProgressRepository } from "../../progress/data/progress-repository.js";
import type { EvidenceSubmission, Progress, ReviewEvent } from "../../progress/index.js";
import { emptyProgress } from "../../progress/index.js";

export type ProgressActions = {
  readonly progress: Progress;
  readonly submit: (submission: EvidenceSubmission) => void;
  readonly review: (event: ReviewEvent) => void;
};

/**
 * Holds the learner's progress and persists every change. Evidence submissions and review
 * events accumulate — nothing is overwritten — and mastery/retention are derived from them
 * elsewhere (useAreaView), never stored here.
 */
export const useProgress = (
  area: Area,
  contentVersion: string,
  repository: ProgressRepository,
): ProgressActions => {
  const [progress, setProgress] = useState<Progress>(() => emptyProgress(area.id, contentVersion));

  useEffect(() => {
    let active = true;
    void repository.load(area.id).then((result) => {
      if (active && result.ok) setProgress(result.value);
    });
    return () => {
      active = false;
    };
  }, [area.id, repository]);

  const submit = useCallback(
    (submission: EvidenceSubmission) =>
      setProgress((current) => {
        const next = { ...current, submissions: [...current.submissions, submission] };
        void repository.save(next);
        return next;
      }),
    [repository],
  );

  const review = useCallback(
    (event: ReviewEvent) =>
      setProgress((current) => {
        const next = { ...current, reviews: [...current.reviews, event] };
        void repository.save(next);
        return next;
      }),
    [repository],
  );

  return { progress, submit, review };
};
