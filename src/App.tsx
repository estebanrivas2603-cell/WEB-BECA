/**
 * Application shell.
 *
 * Progress persists through the IndexedDB repository; every axis (gate, retention,
 * recommendation) is derived from it in useAreaView — nothing stored, no placeholder maps.
 * Evidence submissions and review events accumulate and are saved as they happen.
 */

import { useMemo, useState } from "react";
import { CONTENT_VERSION, ENGLISH } from "./areas/english/index.js";
import { Dashboard } from "./dashboard/presentation/Dashboard.js";
import type { Item, ItemId, RequirementId } from "./knowledge-space/index.js";
import { phaseCompletion } from "./knowledge-space/index.js";
import { useAreaView } from "./learning-tree/hooks/useAreaView.js";
import { useProgress } from "./learning-tree/hooks/useProgress.js";
import type { EvidenceOutcome } from "./learning-tree/presentation/EvidenceControl.js";
import { ItemDetail } from "./learning-tree/presentation/ItemDetail.js";
import { TreeCanvas } from "./learning-tree/presentation/TreeCanvas.js";
import { makeIndexedDbProgressRepository } from "./progress/data/indexeddb-repository.js";
import type { ReviewOutcome } from "./progress/index.js";
import { systemClock } from "./shared/clock.js";
import { ProgressBar } from "./shared/ui/ProgressBar.js";

const area = ENGLISH;

export const App = (): React.ReactElement => {
  const [selectedId, setSelectedId] = useState<ItemId | undefined>(undefined);
  const repository = useMemo(
    () => makeIndexedDbProgressRepository((areaId) => (areaId === area.id ? area : undefined)),
    [],
  );
  const { progress, submit, review } = useProgress(area, CONTENT_VERSION, repository);
  const view = useAreaView(area, progress, systemClock);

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
      <Dashboard repository={repository} />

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
        <ItemDetail
          area={area}
          item={selected}
          onClose={() => setSelectedId(undefined)}
          onSubmitEvidence={submitEvidence}
          onReview={registerReview}
        />
      </div>
    </div>
  );
};
