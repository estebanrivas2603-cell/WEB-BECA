/**
 * Application shell — the star map is the screen.
 *
 * Left: a thin area rail (switcher). Top: a thin status bar for the active area. The rest is
 * the tree/star map at full bleed; the detail / "qué estudiar ahora" panel floats over it as a
 * glass overlay so the map never reflows. Progress persists through the IndexedDB repository;
 * every axis (gate, retention, recommendation, pace) is derived from it — nothing stored.
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import { ENGLISH_GOALS } from "./areas/english/goals.js";
import { ENGLISH } from "./areas/english/index.js";
import { AREAS } from "./areas/registry.js";
import { useAreaSummaries } from "./dashboard/hooks/useAreaSummaries.js";
import { AreaRail } from "./dashboard/presentation/AreaRail.js";
import { StatusBar } from "./dashboard/presentation/StatusBar.js";
import type { AreaId, Goal, GoalId, Item, ItemId, RequirementId } from "./knowledge-space/index.js";
import { phaseCompletion, goalId as toGoalId } from "./knowledge-space/index.js";
import { useAreaView } from "./learning-tree/hooks/useAreaView.js";
import { usePace } from "./learning-tree/hooks/usePace.js";
import { useProgress } from "./learning-tree/hooks/useProgress.js";
import type { EvidenceOutcome } from "./learning-tree/presentation/EvidenceControl.js";
import { ItemDetail } from "./learning-tree/presentation/ItemDetail.js";
import { MapLegend } from "./learning-tree/presentation/MapLegend.js";
import { RecommendationPanel } from "./learning-tree/presentation/RecommendationPanel.js";
import { TreeCanvas } from "./learning-tree/presentation/TreeCanvas.js";
import { makeIndexedDbProgressRepository } from "./progress/data/indexeddb-repository.js";
import type { ReviewOutcome } from "./progress/index.js";
import { recommend } from "./recommendation/domain/ranking.js";
import { systemClock } from "./shared/clock.js";

const GOAL_STORAGE_KEY = "learning-os.activeGoal";
// Sample window for the "actual pace" figure: 30 days smooths noise while catching a stall.
const PACE_WINDOW_DAYS = 30;

const resolveArea = (areaId: AreaId) => AREAS.find((entry) => entry.area.id === areaId)?.area;

export const App = (): React.ReactElement => {
  const [selectedId, setSelectedId] = useState<ItemId | undefined>(undefined);
  const [activeAreaId, setActiveAreaId] = useState<AreaId>(ENGLISH.id);

  const repository = useMemo(() => makeIndexedDbProgressRepository(resolveArea), []);

  const englishRegistration = AREAS.find((entry) => entry.area.id === ENGLISH.id);
  const registration = AREAS.find((entry) => entry.area.id === activeAreaId) ?? englishRegistration;
  const area = registration?.area ?? ENGLISH;
  const contentVersion = registration?.contentVersion ?? englishRegistration?.contentVersion ?? "";
  /*
   * Per-item trust, read straight off the acceptance manifest the area already registers.
   * Nothing is computed and nothing is inferred: the manifest states, item by item, whether
   * anyone could stand behind that item's provenance.
   *
   * An item the manifest does not mention is provisional, not trusted — the same default
   * `phaseTrust` already applies, and for the same reason: absence of measured trust is not
   * evidence of trust. It matters here rather than in theory, because tree-v1 ships an EMPTY
   * manifest, so a first pass that only read declared entries left all 78 of its items
   * rendering as verified.
   */
  const itemTrust = useMemo(() => {
    const declared = new Map(
      (registration?.acceptance.manifest.acceptance ?? []).map((entry) => [
        String(entry.itemId),
        entry.trust,
      ]),
    );
    return new Map(
      (registration?.area.items ?? []).map((item) => [
        String(item.id),
        declared.get(String(item.id)) ?? ("provisional" as const),
      ]),
    );
  }, [registration]);

  const { progress, submit, review } = useProgress(area, contentVersion, repository);
  const view = useAreaView(area, progress, systemClock);
  const summaries = useAreaSummaries(repository);

  // Goal is a preference (App state / localStorage), not domain Progress — but it now rides
  // alongside Progress in the signed backup so restoring on another machine also restores the
  // objective. See file-export.ts and progress-repository.ts::RestoredBackup.
  const [activeGoalId, setActiveGoalId] = useState<GoalId | undefined>(undefined);
  useEffect(() => {
    const stored = globalThis.localStorage?.getItem(GOAL_STORAGE_KEY);
    if (stored !== null && stored !== undefined && stored !== "") {
      setActiveGoalId(toGoalId(stored));
    }
  }, []);
  const activeGoal: Goal | undefined = ENGLISH_GOALS.find((goal) => goal.id === activeGoalId);
  const onSelectGoal = useCallback((goal: Goal | undefined) => {
    setActiveGoalId(goal?.id);
    if (goal === undefined) globalThis.localStorage?.removeItem(GOAL_STORAGE_KEY);
    else globalThis.localStorage?.setItem(GOAL_STORAGE_KEY, goal.id);
  }, []);
  /** Sync App state + localStorage when a restored backup carries a goalId. */
  const onGoalRestored = useCallback((goalId: string | undefined) => {
    if (goalId === undefined || goalId === "") {
      setActiveGoalId(undefined);
      globalThis.localStorage?.removeItem(GOAL_STORAGE_KEY);
      return;
    }
    setActiveGoalId(toGoalId(goalId));
    globalThis.localStorage?.setItem(GOAL_STORAGE_KEY, goalId);
  }, []);
  const paceForGoal = usePace(area, activeGoal, progress, systemClock, PACE_WINDOW_DAYS);

  // The single "Avanzar" pick the panel points to; its star breathes on the map.
  const recommendedIds = useMemo(() => {
    const recommendations = recommend({
      area,
      state: view.mastered,
      partial: view.partial,
      retention: view.retentionReadings,
      ...(activeGoal === undefined ? {} : { goal: activeGoal }),
    });
    return new Set(recommendations.advance.slice(0, 1).map((entry) => entry.itemId));
  }, [area, view.mastered, view.partial, view.retentionReadings, activeGoal]);

  const phase = area.phases.find((candidate) => candidate.id === view.phaseId) ?? area.phases[0];
  const phaseName = phase?.name ?? area.name;
  const phaseGoal = phase?.goal ?? "";
  const completion = useMemo(
    () => phaseCompletion(area, view.phaseId, view.mastered),
    [area, view.phaseId, view.mastered],
  );
  const activeTrust =
    summaries.find((summary) => summary.areaId === activeAreaId)?.trust ?? "provisional";

  const selected: Item | undefined = area.items.find((item) => item.id === selectedId);

  const onSelectArea = useCallback((areaId: AreaId) => {
    setActiveAreaId(areaId);
    setSelectedId(undefined); // selection belongs to the previous area's tree
  }, []);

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
      <AreaRail summaries={summaries} activeAreaId={activeAreaId} onSelect={onSelectArea} />

      <div className="app-main">
        <StatusBar
          areaName={area.name}
          phaseName={phaseName}
          phaseGoal={phaseGoal}
          mastered={completion.mastered}
          total={completion.total}
          trust={activeTrust}
          pace={paceForGoal}
          repository={repository}
          goals={ENGLISH_GOALS}
          activeGoalId={activeGoalId}
          onSelectGoal={onSelectGoal}
          onGoalRestored={onGoalRestored}
        />

        <div className="tree-stage">
          <TreeCanvas
            area={area}
            phaseId={view.phaseId}
            itemTrust={itemTrust}
            state={view.mastered}
            partial={view.partial}
            retention={view.retention}
            progressRatios={view.progressRatios}
            selectedId={selectedId}
            newlyAvailable={view.newlyAvailable}
            recommendedIds={recommendedIds}
            onSelect={(item) => setSelectedId(item.id)}
          />
          <MapLegend dimensions={area.dimensions} />
          <div className="tree-overlay">
            {/*
              Both, stacked — never one INSTEAD of the other.
              
              Inspecting a candidate used to replace "Qué estudiar ahora" outright, so the
              app's single daily question was erased by the most natural action in it, and
              comparing the two things it had just recommended meant two round trips through
              a list that was no longer on screen. All five design reviews ranked this above
              every other outstanding defect. The column had the room: it measured between 60
              and 96 percent empty.
            */}
            {selected === undefined ? null : (
              <ItemDetail
                area={area}
                item={selected}
                onClose={() => setSelectedId(undefined)}
                onSubmitEvidence={submitEvidence}
                onReview={registerReview}
                retention={view.retentionReadings.get(selected.id)}
              />
            )}
            <RecommendationPanel
              area={area}
              state={view.mastered}
              partial={view.partial}
              retention={view.retentionReadings}
              onSelect={(itemId) => setSelectedId(itemId)}
              goal={activeGoal}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
