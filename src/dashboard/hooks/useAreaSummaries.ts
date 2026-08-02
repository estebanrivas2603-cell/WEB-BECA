/**
 * Per-area glance summary for the rail: current-phase completion + editorial trust, loaded
 * from each registered area's progress. Trust is a property of the content (clock-independent);
 * systemClock only affects warning-vs-error severity, which the rail ignores.
 */

import { useEffect, useState } from "react";
import { AREAS } from "../../areas/registry.js";
import {
  type ContentTrust,
  phaseTrust,
  validateAcceptance,
} from "../../content-acceptance/index.js";
import type { AreaId } from "../../knowledge-space/index.js";
import { currentPhase, phaseCompletion } from "../../knowledge-space/index.js";
import type { ProgressRepository } from "../../progress/data/progress-repository.js";
import { deriveMastery, emptyProgress } from "../../progress/index.js";
import { systemClock } from "../../shared/clock.js";

export type AreaSummary = {
  readonly areaId: AreaId;
  readonly name: string;
  readonly phaseName: string;
  readonly mastered: number;
  readonly total: number;
  readonly trust: ContentTrust;
};

export const useAreaSummaries = (repository: ProgressRepository): readonly AreaSummary[] => {
  const [summaries, setSummaries] = useState<readonly AreaSummary[]>([]);

  useEffect(() => {
    let active = true;
    void Promise.all(
      AREAS.map(async ({ area, contentVersion, acceptance }): Promise<AreaSummary> => {
        const loaded = await repository.load(area.id);
        const progress = loaded.ok ? loaded.value : emptyProgress(area.id, contentVersion);
        const { mastered } = deriveMastery(area, progress);
        const phaseId = currentPhase(area, mastered);
        const phase = area.phases.find((candidate) => candidate.id === phaseId) ?? area.phases[0];
        const completion = phaseCompletion(area, phaseId, mastered);
        const report = validateAcceptance(
          area,
          acceptance.policy,
          acceptance.manifest,
          systemClock,
        );
        return {
          areaId: area.id,
          name: area.name,
          phaseName: phase.name,
          mastered: completion.mastered,
          total: completion.total,
          trust: phaseTrust(report, phase.id),
        };
      }),
    ).then((result) => {
      if (active) setSummaries(result);
    });
    return () => {
      active = false;
    };
  }, [repository]);

  return summaries;
};
