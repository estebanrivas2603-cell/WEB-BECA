/**
 * State derivation: fringes, access gate, phase reveal.
 *
 * Nothing here is persisted. Access, retention and visibility are three independent
 * axes; collapsing them into one label is what made v1 of the spec contradict itself.
 *
 * See docs/spec/reglas-arbol.md.
 */

import { buildIndex, effectivePrerequisites } from "./graph.js";
import type { ItemId, PhaseId } from "./identifiers.js";
import { type Area, type Item, isActive } from "./types.js";

/** The subset of the knowledge domain the learner has mastered. */
export type KnowledgeState = ReadonlySet<ItemId>;

/**
 * Minimal progress view the core needs.
 *
 * Deliberately not the persisted `Progress` shape: the core must not know how
 * mastery was derived, only which items reached it.
 */
export type MasteryView = {
  readonly mastered: ReadonlyMap<ItemId, boolean>;
  /** Items with some, but not all, evidence submitted. */
  readonly partial: ReadonlySet<ItemId>;
};

export type Gate = "locked" | "available" | "inProgress" | "mastered";

const isMastered = (id: ItemId, state: KnowledgeState): boolean => state.has(id);

/** All direct prerequisites mastered. Soft prerequisites never participate. */
export const isEnabled = (item: Item, area: Area, state: KnowledgeState): boolean =>
  effectivePrerequisites(item, area).every((id) => isMastered(id, state));

export const gate = (
  item: Item,
  area: Area,
  state: KnowledgeState,
  partial: ReadonlySet<ItemId>,
): Gate => {
  if (isMastered(item.id, state)) return "mastered";
  if (!isEnabled(item, area, state)) return "locked";
  return partial.has(item.id) ? "inProgress" : "available";
};

/**
 * Items that can be added while keeping a valid state — "what the learner is ready
 * to learn". Depends on the state: being in the outer fringe is never a permanent
 * property of an item.
 */
export const outerFringe = (area: Area, state: KnowledgeState): readonly ItemId[] =>
  area.items
    .filter((item) => isActive(item) && !isMastered(item.id, state) && isEnabled(item, area, state))
    .map((item) => item.id);

/**
 * Items that can be removed while keeping a valid state.
 *
 * Structural, not temporal: these are the items that *could* have been the last step
 * along *some* path, not the ones recently mastered. Treating this as history was a
 * defect in v1 of the glossary.
 */
export const innerFringe = (area: Area, state: KnowledgeState): readonly ItemId[] => {
  const index = buildIndex(area);
  const result: ItemId[] = [];

  for (const id of state) {
    const item = index.get(id);
    if (item === undefined || !isActive(item)) continue;

    const withoutIt = new Set(state);
    withoutIt.delete(id);

    const stillClosed = area.items.every((other) => {
      if (!isActive(other) || !withoutIt.has(other.id)) return true;
      return effectivePrerequisites(other, area).every((p) => withoutIt.has(p));
    });
    if (stillClosed) result.push(id);
  }
  return result;
};

/** What opened up between two states. This is what gets shown after mastering something. */
export const newlyAvailable = (
  area: Area,
  before: KnowledgeState,
  after: KnowledgeState,
): readonly ItemId[] => {
  const previous = new Set(outerFringe(area, before));
  return outerFringe(area, after).filter((id) => !previous.has(id));
};

/**
 * Phase 1 is always revealed; each subsequent phase opens when the previous phase's
 * challenge is mastered.
 *
 * Revealing is not enabling. An item in an unrevealed phase can be `available` — it
 * simply is not drawn yet. Keeping this a pure function of progress is what stops
 * progressive reveal from living in the presentation layer.
 */
export const revealedPhases = (area: Area, state: KnowledgeState): readonly PhaseId[] => {
  const revealed: PhaseId[] = [];
  for (const phase of area.phases) {
    revealed.push(phase.id);
    if (!isMastered(phase.challengeItemId, state)) break;
  }
  return revealed;
};

/** The lowest-order revealed phase whose challenge is not yet mastered. */
export const currentPhase = (area: Area, state: KnowledgeState): PhaseId => {
  for (const phase of area.phases) {
    if (!isMastered(phase.challengeItemId, state)) return phase.id;
  }
  const last = area.phases[area.phases.length - 1];
  return last === undefined ? area.phases[0].id : last.id;
};

export type PhaseCompletion = {
  readonly mastered: number;
  readonly total: number;
  readonly ratio: number;
};

/**
 * Denominator is active items of the phase excluding the challenge, which is shown
 * separately as a binary. Items needing review still count as mastered — otherwise the
 * bar walks backwards on its own, which demoralises without adding information the
 * visual marker does not already carry.
 */
export const phaseCompletion = (
  area: Area,
  phaseId: PhaseId,
  state: KnowledgeState,
): PhaseCompletion => {
  const items = area.items.filter(
    (item) => item.phaseId === phaseId && isActive(item) && item.kind !== "phaseChallenge",
  );
  const mastered = items.filter((item) => isMastered(item.id, state)).length;
  const total = items.length;
  return { mastered, total, ratio: total === 0 ? 0 : mastered / total };
};
