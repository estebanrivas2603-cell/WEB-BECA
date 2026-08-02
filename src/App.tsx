/**
 * Application shell.
 *
 * Wires the pure domain to the tree. All state derivation happens in the domain
 * modules; this file only decides what to draw.
 */

import { useMemo, useState } from "react";
import { CONTENT_VERSION, ENGLISH } from "./areas/english/index.js";
import type { Item, ItemId } from "./knowledge-space/index.js";
import { currentPhase, phaseCompletion } from "./knowledge-space/index.js";
import { ItemDetail } from "./learning-tree/presentation/ItemDetail.js";
import { TreeCanvas } from "./learning-tree/presentation/TreeCanvas.js";
import type { RetentionStatus } from "./progress/index.js";
import { deriveMastery, emptyProgress } from "./progress/index.js";
import { ProgressBar } from "./shared/ui/ProgressBar.js";

const area = ENGLISH;

export const App = (): React.ReactElement => {
  const [selectedId, setSelectedId] = useState<ItemId | undefined>(undefined);
  const [progress] = useState(() => emptyProgress(area.id, CONTENT_VERSION));

  const { mastered, partial } = useMemo(() => deriveMastery(area, progress), [progress]);
  const phaseId = useMemo(() => currentPhase(area, mastered), [mastered]);
  const phase = area.phases.find((candidate) => candidate.id === phaseId) ?? area.phases[0];
  const completion = useMemo(() => phaseCompletion(area, phaseId, mastered), [phaseId, mastered]);

  const retention = useMemo(() => new Map<ItemId, RetentionStatus>(), []);
  const progressRatios = useMemo(() => new Map<ItemId, number>(), []);
  const newlyAvailable = useMemo(() => new Set<ItemId>(), []);

  const selected: Item | undefined = area.items.find((item) => item.id === selectedId);

  return (
    <div className="app-shell">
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
          phaseId={phaseId}
          state={mastered}
          partial={partial}
          retention={retention}
          progressRatios={progressRatios}
          selectedId={selectedId}
          newlyAvailable={newlyAvailable}
          onSelect={(item) => setSelectedId(item.id)}
        />
        <ItemDetail area={area} item={selected} onClose={() => setSelectedId(undefined)} />
      </div>
    </div>
  );
};
