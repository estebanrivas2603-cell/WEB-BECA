/**
 * Public API of the knowledge-space module.
 *
 * This module depends on nothing: no React, no clock, no persistence. If one of its
 * tests ever needs a mock, the dependency rule was broken somewhere.
 *
 * See docs/arquitectura/estructura.md §3.
 */

export type { ItemIndex, RedundantEdge } from "./domain/graph.js";
export {
  ancestors,
  buildDependants,
  buildIndex,
  descendants,
  effectivePrerequisites,
  findCycle,
  redundantEdges,
  topologicalOrder,
} from "./domain/graph.js";
export type {
  AreaId,
  Branded,
  DimensionId,
  GoalId,
  GridUnit,
  ItemId,
  NonEmpty,
  PhaseId,
  RequirementId,
  Timestamp,
} from "./domain/identifiers.js";
export {
  areaId,
  dimensionId,
  goalId,
  gridUnit,
  itemId,
  phaseId,
  requirementId,
  timestamp,
} from "./domain/identifiers.js";
export type { Gate, KnowledgeState, MasteryView, PhaseCompletion } from "./domain/state.js";
export {
  currentPhase,
  gate,
  innerFringe,
  isEnabled,
  newlyAvailable,
  outerFringe,
  phaseCompletion,
  revealedPhases,
} from "./domain/state.js";
export type {
  Area,
  AreaRegistry,
  Dimension,
  EvidenceRequirement,
  ExternalCheck,
  Goal,
  GridPosition,
  Item,
  Lifecycle,
  Phase,
  Source,
  SubSkill,
  Verifier,
} from "./domain/types.js";
export { isActive, isRetired } from "./domain/types.js";

export type { Issue, Severity, ValidationReport } from "./domain/validation.js";

export { validateArea } from "./domain/validation.js";
