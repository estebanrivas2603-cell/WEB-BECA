/**
 * Multi-area overview. Walks the area registry, loads each area's progress and shows its
 * current-phase completion — the home screen that answers "dónde estoy" across every area.
 */

import { useEffect, useState } from "react";
import { AREAS } from "../../areas/registry.js";
import type { AreaId, Goal, GoalId } from "../../knowledge-space/index.js";
import { currentPhase, phaseCompletion } from "../../knowledge-space/index.js";
import type { ProgressRepository } from "../../progress/data/progress-repository.js";
import { deriveMastery, emptyProgress } from "../../progress/index.js";
import { AreaCard } from "./AreaCard.js";
import { BackupControl } from "./BackupControl.js";
import { GoalSelector } from "./GoalSelector.js";

type AreaSummary = {
  readonly areaId: AreaId;
  readonly name: string;
  readonly phaseName: string;
  readonly mastered: number;
  readonly total: number;
};

type Props = {
  readonly repository: ProgressRepository;
  readonly goals?: readonly Goal[];
  readonly activeGoalId?: GoalId | undefined;
  readonly onSelectGoal?: (goal: Goal | undefined) => void;
};

export const Dashboard = ({
  repository,
  goals,
  activeGoalId,
  onSelectGoal,
}: Props): React.ReactElement => {
  const [summaries, setSummaries] = useState<readonly AreaSummary[]>([]);

  useEffect(() => {
    let active = true;
    void Promise.all(
      AREAS.map(async ({ area, contentVersion }): Promise<AreaSummary> => {
        const loaded = await repository.load(area.id);
        const progress = loaded.ok ? loaded.value : emptyProgress(area.id, contentVersion);
        const { mastered } = deriveMastery(area, progress);
        const phaseId = currentPhase(area, mastered);
        const phase = area.phases.find((candidate) => candidate.id === phaseId) ?? area.phases[0];
        const completion = phaseCompletion(area, phaseId, mastered);
        return {
          areaId: area.id,
          name: area.name,
          phaseName: phase.name,
          mastered: completion.mastered,
          total: completion.total,
        };
      }),
    ).then((result) => {
      if (active) setSummaries(result);
    });
    return () => {
      active = false;
    };
  }, [repository]);

  return (
    <section className="dashboard" aria-label="Áreas">
      <BackupControl repository={repository} />
      {goals !== undefined && onSelectGoal !== undefined ? (
        <GoalSelector goals={goals} activeGoalId={activeGoalId} onSelect={onSelectGoal} />
      ) : null}
      {summaries.map((summary) => (
        <AreaCard
          key={summary.areaId}
          name={summary.name}
          phaseName={summary.phaseName}
          mastered={summary.mastered}
          total={summary.total}
        />
      ))}
    </section>
  );
};
