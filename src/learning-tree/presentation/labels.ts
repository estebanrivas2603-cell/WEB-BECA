/**
 * Spanish labels for the computed state axes. The domain speaks in English enums
 * (`gate`, `retentionStatus`); the interface speaks Spanish (glosario §5). This is the
 * single translation point, so no raw enum ever reaches the screen or a screen reader.
 */

import type { Gate } from "../../knowledge-space/index.js";
import type { RetentionStatus } from "../../progress/index.js";

export const gateLabel = (gate: Gate): string => {
  switch (gate) {
    case "locked":
      return "Bloqueado";
    case "available":
      return "Disponible";
    case "inProgress":
      return "En progreso";
    case "mastered":
      return "Dominado";
  }
};

export const retentionLabel = (status: RetentionStatus): string => {
  switch (status) {
    case "notApplicable":
      return "No aplica";
    case "fresh":
      return "Fresco";
    case "fading":
      return "Debilitándose";
    case "needsReview":
      return "Necesita repaso";
  }
};
