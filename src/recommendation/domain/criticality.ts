/**
 * Criticality: how much an item holds up.
 *
 * Pure graph theory. This is the part of the "intelligence" the vision asked for, and
 * it needs no language model: a deterministic count is faster, free, testable, and —
 * crucially — explainable. A generative answer would sound right and be unverifiable.
 *
 * See docs/spec/recomendacion.md §2.
 */

import type { Area, ItemId, KnowledgeState } from "../../knowledge-space/index.js";
import { descendants, isActive } from "../../knowledge-space/index.js";

export type CriticalityMap = ReadonlyMap<ItemId, number>;

/**
 * Transitive descendants per item. Depends only on content, so it is computed once per
 * content version rather than on every progress change.
 */
export const criticalityOf = (area: Area): CriticalityMap =>
  new Map(area.items.filter(isActive).map((item) => [item.id, descendants(area, item.id).size]));

/**
 * Descendants the learner has not mastered yet.
 *
 * A prerequisite of all of phase 5 is critical today and irrelevant once phase 5 is
 * done. Raw criticality would keep counting items that no longer block anything.
 */
export const effectiveCriticality = (area: Area, id: ItemId, state: KnowledgeState): number => {
  let count = 0;
  for (const descendantId of descendants(area, id)) {
    if (!state.has(descendantId)) count += 1;
  }
  return count;
};

export const effectiveCriticalityOf = (area: Area, state: KnowledgeState): CriticalityMap =>
  new Map(
    area.items
      .filter(isActive)
      .map((item) => [item.id, effectiveCriticality(area, item.id, state)]),
  );

/** Scales criticality to 0..1 against the highest value in the area. */
export const normalise = (values: CriticalityMap): ReadonlyMap<ItemId, number> => {
  const max = Math.max(0, ...values.values());
  if (max === 0) return new Map([...values.keys()].map((id) => [id, 0]));
  return new Map([...values].map(([id, value]) => [id, value / max]));
};
