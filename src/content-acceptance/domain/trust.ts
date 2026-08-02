/**
 * Phase-level editorial trust.
 *
 * Delgados sobre `validateAcceptance`, cuya `AcceptanceReport.phases` ya calcula
 * `PhaseDimensionMeasure.trust` (regla del design.md §Fase 3: `trusted` solo si todos
 * los ítems activos son `trusted` y aceptados, las seis dimensiones están cubiertas,
 * y el desafío está aceptado y las cubre; en otro caso `provisional`).
 *
 * Confianza editorial ≠ ciclo de vida (active/retired) ≠ progreso del aprendiz. Estas
 * tres viven en ejes independientes; unificarlas destruye información — la fase se
 * puede estar aprendiendo mientras el contenido queda `provisional`, sin contradicción.
 */

import type { PhaseId } from "../../knowledge-space/index.js";
import type { AcceptanceReport, ContentTrust } from "./types.js";

/** Default is `provisional`: any absence of measured trust is dishonest to claim as trusted. */
export const phaseTrust = (report: AcceptanceReport, phaseId: PhaseId): ContentTrust =>
  report.phases.find((measure) => measure.phaseId === phaseId)?.trust ?? "provisional";

export const areaTrust = (report: AcceptanceReport): ReadonlyMap<PhaseId, ContentTrust> =>
  new Map(report.phases.map((measure) => [measure.phaseId, measure.trust]));
