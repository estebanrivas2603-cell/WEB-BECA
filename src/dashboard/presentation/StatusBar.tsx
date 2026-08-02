/**
 * Status bar — the thin header over the star map for the active area. Shows what matters at a
 * glance: area ▸ phase, completion, editorial trust, and the pace against the goal (the most
 * uncomfortable number, kept in view by design). Goal picker and backup fold into a menu so the
 * bar stays thin.
 */

import type { ContentTrust } from "../../content-acceptance/index.js";
import type { Goal, GoalId } from "../../knowledge-space/index.js";
import type { ProgressRepository } from "../../progress/data/progress-repository.js";
import type { Pace } from "../../recommendation/index.js";
import { ProgressBar } from "../../shared/ui/ProgressBar.js";
import { BackupControl } from "./BackupControl.js";
import { GoalSelector } from "./GoalSelector.js";
import { PaceWidget } from "./PaceWidget.js";
import { TrustBadge } from "./TrustBadge.js";

type Props = {
  readonly areaName: string;
  readonly phaseName: string;
  readonly phaseGoal: string;
  readonly mastered: number;
  readonly total: number;
  readonly trust: ContentTrust;
  readonly pace?: Pace | undefined;
  readonly repository: ProgressRepository;
  readonly goals?: readonly Goal[] | undefined;
  readonly activeGoalId?: GoalId | undefined;
  readonly onSelectGoal?: ((goal: Goal | undefined) => void) | undefined;
  readonly onGoalRestored?: ((goalId: string | undefined) => void) | undefined;
};

export const StatusBar = ({
  areaName,
  phaseName,
  phaseGoal,
  mastered,
  total,
  trust,
  pace,
  repository,
  goals,
  activeGoalId,
  onSelectGoal,
  onGoalRestored,
}: Props): React.ReactElement => (
  <header className="status-bar">
    <div className="status-identity">
      <p className="label">{areaName}</p>
      <h1>{phaseName}</h1>
      <p className="status-goal" title={phaseGoal}>
        {phaseGoal}
      </p>
    </div>

    <div className="status-metrics">
      <div className="status-progress">
        <ProgressBar value={mastered} max={total} label="ítems dominados" />
        <span className="numeric">
          {mastered}/{total}
        </span>
      </div>
      <TrustBadge trust={trust} />
      <PaceWidget pace={pace} />
      <details className="status-menu">
        <summary aria-label="Objetivo y respaldo">⚙</summary>
        <div className="status-menu-body">
          {goals !== undefined && onSelectGoal !== undefined ? (
            <GoalSelector goals={goals} activeGoalId={activeGoalId} onSelect={onSelectGoal} />
          ) : null}
          <BackupControl
            repository={repository}
            {...(activeGoalId !== undefined ? { activeGoalId } : {})}
            {...(onGoalRestored !== undefined ? { onGoalRestored } : {})}
          />
        </div>
      </details>
    </div>
  </header>
);
