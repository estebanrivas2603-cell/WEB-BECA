/**
 * Application shell.
 *
 * Progress persists through the IndexedDB repository; every axis (gate, retention,
 * recommendation) is derived from it in useAreaView — nothing stored, no placeholder maps.
 * Evidence submissions and review events accumulate and are saved as they happen.
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import { ENGLISH_GOALS } from "./areas/english/goals.js";
import { CONTENT_VERSION, ENGLISH } from "./areas/english/index.js";
import { Dashboard } from "./dashboard/presentation/Dashboard.js";
import type { Goal, GoalId, Item, ItemId, RequirementId } from "./knowledge-space/index.js";
import { phaseCompletion, goalId as toGoalId } from "./knowledge-space/index.js";
import { useAreaView } from "./learning-tree/hooks/useAreaView.js";
import { usePace } from "./learning-tree/hooks/usePace.js";
import { useProgress } from "./learning-tree/hooks/useProgress.js";
import type { EvidenceOutcome } from "./learning-tree/presentation/EvidenceControl.js";
import { ItemDetail } from "./learning-tree/presentation/ItemDetail.js";
import { RecommendationPanel } from "./learning-tree/presentation/RecommendationPanel.js";
import { TreeCanvas } from "./learning-tree/presentation/TreeCanvas.js";
import { makeIndexedDbProgressRepository } from "./progress/data/indexeddb-repository.js";
import type { ReviewOutcome } from "./progress/index.js";
import { systemClock } from "./shared/clock.js";
import { ProgressBar } from "./shared/ui/ProgressBar.js";

const area = ENGLISH;

const GOAL_STORAGE_KEY = "learning-os.activeGoal";
// Sample window for the "actual pace" figure. 30 days smooths day-to-day noise while staying
// reactive enough to catch a stall within a month.
const PACE_WINDOW_DAYS = 30;

export const App = (): React.ReactElement => {
  const [selectedId, setSelectedId] = useState<ItemId | undefined>(undefined);
  const repository = useMemo(
    () => makeIndexedDbProgressRepository((areaId) => (areaId === area.id ? area : undefined)),
    [],
  );
  const { progress, submit, review } = useProgress(area, CONTENT_VERSION, repository);
  const view = useAreaView(area, progress, systemClock);

  // Goal is a preference, not progress — kept out of the Progress schema so it does not
  // migrate (schemaVersion stays clean) and does not travel with the signed backup either.
  const [activeGoalId, setActiveGoalId] = useState<GoalId | undefined>(undefined);
  useEffect(() => {
    const stored = globalThis.localStorage?.getItem(GOAL_STORAGE_KEY);
    if (stored !== null && stored !== undefined && stored !== "") {
      setActiveGoalId(toGoalId(stored));
    }
  }, []);
  const activeGoal: Goal | undefined = ENGLISH_GOALS.find((goal) => goal.id === activeGoalId);
  const paceForGoal = usePace(area, activeGoal, progress, systemClock, PACE_WINDOW_DAYS);
  const onSelectGoal = useCallback((goal: Goal | undefined) => {
    setActiveGoalId(goal?.id);
    if (goal === undefined) globalThis.localStorage?.removeItem(GOAL_STORAGE_KEY);
    else globalThis.localStorage?.setItem(GOAL_STORAGE_KEY, goal.id);
  }, []);

  const phase = area.phases.find((candidate) => candidate.id === view.phaseId) ?? area.phases[0];
  const completion = useMemo(
    () => phaseCompletion(area, view.phaseId, view.mastered),
    [view.phaseId, view.mastered],
  );

  const selected: Item | undefined = area.items.find((item) => item.id === selectedId);

  const submitEvidence = (requirementId: RequirementId, outcome: EvidenceOutcome): void => {
    if (selected === undefined) return;
    submit({
      itemId: selected.id,
      requirementId,
      submittedAt: systemClock.now(),
      artifact: { kind: "text", content: "" },
      verification:
        outcome === "passed"
          ? { outcome: "passed" }
          : { outcome: "failed", detail: "registrado como fallido" },
    });
  };

  const registerReview = (outcome: ReviewOutcome): void => {
    if (selected === undefined) return;
    review({ itemId: selected.id, reviewedAt: systemClock.now(), outcome });
  };

  return (
    <div className="app-shell">
      <Dashboard
        repository={repository}
        goals={ENGLISH_GOALS}
        activeGoalId={activeGoalId}
        onSelectGoal={onSelectGoal}
        pace={paceForGoal}
      />

      <header className="phase-header">
        <p className="label">{area.name}</p>
        <h1>{phase.name}</h1>
        <p className="phase-goal">{phase.goal}</p>
        <div className="phase-progress">
          <ProgressBar value={completion.mastered} max={completion.total} label="ítems dominados" />
          <span className="numeric">
            {completion.mastered}/{completion.total}
          </span>
        </div>
      </header>

      <div className="app-body">
        <TreeCanvas
          area={area}
          phaseId={view.phaseId}
          state={view.mastered}
          partial={view.partial}
          retention={view.retention}
          progressRatios={view.progressRatios}
          selectedId={selectedId}
          newlyAvailable={view.newlyAvailable}
          onSelect={(item) => setSelectedId(item.id)}
        />
        {selected === undefined ? (
          <RecommendationPanel
            area={area}
            state={view.mastered}
            partial={view.partial}
            retention={view.retentionReadings}
            onSelect={(itemId) => setSelectedId(itemId)}
            goal={activeGoal}
          />
        ) : (
          <ItemDetail
            area={area}
            item={selected}
            onClose={() => setSelectedId(undefined)}
            onSubmitEvidence={submitEvidence}
            onReview={registerReview}
            retention={view.retentionReadings.get(selected.id)}
          />
        )}
      </div>
    </div>
  );
};
