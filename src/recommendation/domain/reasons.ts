/**
 * Explainability: turns a Reason into Spanish interface text. A score without a reason is
 * an oracle, and an oracle cannot be argued with — so the reason is always derived from
 * the very data that produced it, never written by hand.
 */

import type { Reason } from "./ranking.js";

const percent = (retention: number): number => Math.round(retention * 100);

export const describeReason = (reason: Reason): string => {
  switch (reason.kind) {
    case "unblocks":
      return `Habilita ${reason.count} ${reason.count === 1 ? "ítem" : "ítems"}`;
    case "weakBottleneck":
      // State the retention, do not claim it "fell" — for a fresh bottleneck it can be 100%.
      return `Cuello de botella: bloquea ${reason.blocks} ítems · retención ${percent(reason.retention)}%`;
    case "goalCritical":
      return `Cuenta para el objetivo "${reason.goalName}"`;
    case "decaying":
      return `Se está olvidando: retención ${percent(reason.retention)}%, ${reason.daysSinceReview} días sin repasar`;
    case "inProgress":
      return "En progreso";
  }
};
