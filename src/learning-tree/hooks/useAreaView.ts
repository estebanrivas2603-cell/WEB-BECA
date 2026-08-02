import { useMemo, useRef } from "react";
import type { Area, ItemId, KnowledgeState, PhaseId } from "../../knowledge-space/index.js";
import { currentPhase, newlyAvailable as newlyOpened } from "../../knowledge-space/index.js";
import type { Progress, RetentionReading, RetentionStatus } from "../../progress/index.js";
import {
  deriveMastery,
  evidenceRatio,
  failedAttempts,
  masteredAt,
  readRetention,
} from "../../progress/index.js";
import type { Clock } from "../../shared/clock.js";

export type AreaView = {
  readonly mastered: KnowledgeState;
  readonly partial: ReadonlySet<ItemId>;
  readonly phaseId: PhaseId;
  readonly retention: ReadonlyMap<ItemId, RetentionStatus>;
  /** Full readings for consumers that need retention, days, and status (e.g. recommend()). */
  readonly retentionReadings: ReadonlyMap<ItemId, RetentionReading>;
  readonly progressRatios: ReadonlyMap<ItemId, number>;
  readonly newlyAvailable: ReadonlySet<ItemId>;
};

/**
 * Assembles the computed axes for the tree from real progress — replacing the empty maps
 * App used to pass. Every axis is derived, nothing stored; the clock enters as a port.
 */
export const useAreaView = (area: Area, progress: Progress, clock: Clock): AreaView => {
  const previousMastered = useRef<KnowledgeState>(new Set());

  return useMemo(() => {
    const { mastered, partial } = deriveMastery(area, progress);

    const readings = area.items.map((item) => {
      const at = masteredAt(area, progress, item.id);
      const reading = readRetention(
        item.id,
        at,
        progress,
        failedAttempts(progress, item.id),
        clock,
      );
      return [item.id, reading] as const;
    });
    const retentionReadings = new Map<ItemId, RetentionReading>(readings);
    const retention = new Map<ItemId, RetentionStatus>(
      readings.map(([itemId, reading]) => [itemId, reading.status]),
    );

    const opened = new Set(newlyOpened(area, previousMastered.current, mastered));
    previousMastered.current = mastered;

    return {
      mastered,
      partial,
      phaseId: currentPhase(area, mastered),
      retention,
      retentionReadings,
      progressRatios: evidenceRatio(area, progress),
      newlyAvailable: opened,
    };
  }, [area, progress, clock]);
};
