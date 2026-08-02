/**
 * Goal picker. The learner can pin an objective (e.g. MEXT 2028) or clear it; recommend()
 * re-ranks accordingly. Persisted in-memory + localStorage at the App level — the goal is
 * a preference, not a fact about progress, so it does not migrate through Progress schema.
 */

import type { Goal, GoalId } from "../../knowledge-space/index.js";

type Props = {
  readonly goals: readonly Goal[];
  readonly activeGoalId: GoalId | undefined;
  readonly onSelect: (goal: Goal | undefined) => void;
};

const NO_GOAL = "";

export const GoalSelector = ({ goals, activeGoalId, onSelect }: Props): React.ReactElement => (
  <label className="goal-selector">
    <span>Objetivo</span>
    <select
      value={activeGoalId ?? NO_GOAL}
      onChange={(event) => {
        const value = event.target.value;
        if (value === NO_GOAL) return onSelect(undefined);
        const goal = goals.find((candidate) => candidate.id === value);
        onSelect(goal);
      }}
    >
      <option value={NO_GOAL}>Sin objetivo</option>
      {goals.map((goal) => (
        <option key={goal.id} value={goal.id}>
          {goal.name}
        </option>
      ))}
    </select>
  </label>
);
