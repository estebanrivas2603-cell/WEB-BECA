/**
 * Graph algorithms over the direct-prerequisite relation.
 *
 * Pure functions. No clock, no persistence, no framework.
 *
 * See docs/spec/validacion-arbol.md §3.
 */

import type { ItemId } from "./identifiers.js";
import { type Area, type Item, isActive } from "./types.js";

export type ItemIndex = ReadonlyMap<ItemId, Item>;

export const buildIndex = (area: Area): ItemIndex =>
  new Map(area.items.map((item) => [item.id, item]));

/**
 * Prerequisites actually in force for an item.
 *
 * A phase challenge's prerequisites are *computed* — every other active item of its
 * phase — rather than authored. Authoring them by hand meant that adding an item to a
 * phase silently invalidated progress already recorded against that phase's challenge.
 */
export const effectivePrerequisites = (item: Item, area: Area): readonly ItemId[] => {
  if (item.kind !== "phaseChallenge") return item.directPrerequisiteIds;
  return area.items
    .filter((other) => other.phaseId === item.phaseId && other.id !== item.id && isActive(other))
    .map((other) => other.id);
};

/** Adjacency from prerequisite to dependants, over active items only. */
export const buildDependants = (area: Area): ReadonlyMap<ItemId, readonly ItemId[]> => {
  const dependants = new Map<ItemId, ItemId[]>();
  for (const item of area.items) {
    if (!isActive(item)) continue;
    for (const prerequisiteId of effectivePrerequisites(item, area)) {
      const existing = dependants.get(prerequisiteId);
      if (existing) existing.push(item.id);
      else dependants.set(prerequisiteId, [item.id]);
    }
  }
  return dependants;
};

/**
 * First cycle found, as the path that closes it, or null when the graph is acyclic.
 *
 * Acyclicity is what makes the prerequisite relation a partial order, and that
 * antisymmetry is what guarantees well-gradedness (T1). Everything rests on this.
 */
export const findCycle = (area: Area): readonly ItemId[] | null => {
  const index = buildIndex(area);
  const state = new Map<ItemId, "visiting" | "done">();
  const stack: ItemId[] = [];

  const visit = (id: ItemId): readonly ItemId[] | null => {
    const status = state.get(id);
    if (status === "done") return null;
    if (status === "visiting") {
      const start = stack.indexOf(id);
      return [...stack.slice(start), id];
    }

    const item = index.get(id);
    if (item === undefined || !isActive(item)) {
      state.set(id, "done");
      return null;
    }

    state.set(id, "visiting");
    stack.push(id);
    for (const prerequisiteId of effectivePrerequisites(item, area)) {
      const cycle = visit(prerequisiteId);
      if (cycle) return cycle;
    }
    stack.pop();
    state.set(id, "done");
    return null;
  };

  for (const item of area.items) {
    if (!isActive(item)) continue;
    const cycle = visit(item.id);
    if (cycle) return cycle;
  }
  return null;
};

/**
 * Active items ordered so every prerequisite precedes its dependants.
 * Returns null when the graph has a cycle.
 */
export const topologicalOrder = (area: Area): readonly ItemId[] | null => {
  if (findCycle(area) !== null) return null;

  const index = buildIndex(area);
  const ordered: ItemId[] = [];
  const seen = new Set<ItemId>();

  const visit = (id: ItemId): void => {
    if (seen.has(id)) return;
    const item = index.get(id);
    if (item === undefined || !isActive(item)) return;
    seen.add(id);
    for (const prerequisiteId of effectivePrerequisites(item, area)) visit(prerequisiteId);
    ordered.push(id);
  };

  for (const item of area.items) {
    if (isActive(item)) visit(item.id);
  }
  return ordered;
};

/** Every item that depends on the given one, directly or transitively. */
export const descendants = (area: Area, id: ItemId): ReadonlySet<ItemId> => {
  const dependants = buildDependants(area);
  const found = new Set<ItemId>();
  const queue: ItemId[] = [id];

  while (queue.length > 0) {
    const current = queue.pop();
    if (current === undefined) break;
    for (const dependantId of dependants.get(current) ?? []) {
      if (found.has(dependantId)) continue;
      found.add(dependantId);
      queue.push(dependantId);
    }
  }
  return found;
};

/** Every prerequisite of the given item, directly or transitively. */
export const ancestors = (area: Area, id: ItemId): ReadonlySet<ItemId> => {
  const index = buildIndex(area);
  const found = new Set<ItemId>();
  const queue: ItemId[] = [id];

  while (queue.length > 0) {
    const current = queue.pop();
    if (current === undefined) break;
    const item = index.get(current);
    if (item === undefined) continue;
    for (const prerequisiteId of effectivePrerequisites(item, area)) {
      if (found.has(prerequisiteId)) continue;
      found.add(prerequisiteId);
      queue.push(prerequisiteId);
    }
  }
  return found;
};

export type RedundantEdge = {
  readonly from: ItemId;
  readonly to: ItemId;
  readonly via: ItemId;
};

/**
 * Edges implied by transitivity: `a -> c` when `a -> b -> c` already exists.
 *
 * Harmless behaviourally, but they clutter the drawing and hide the real structure.
 * Phase challenges are excluded — their prerequisites are computed from the whole
 * phase, so a transitive reduction would flag nearly all of them and drown the channel.
 */
const redundantEdgesOf = (area: Area, item: Item): readonly RedundantEdge[] => {
  const direct = effectivePrerequisites(item, area);
  if (direct.length < 2) return [];

  const reachableFrom = new Map(direct.map((id) => [id, ancestors(area, id)]));

  return direct.flatMap((candidate) => {
    const via = direct.find(
      (other) => other !== candidate && (reachableFrom.get(other)?.has(candidate) ?? false),
    );
    return via === undefined ? [] : [{ from: candidate, to: item.id, via }];
  });
};

export const redundantEdges = (area: Area): readonly RedundantEdge[] =>
  area.items
    .filter((item) => isActive(item) && item.kind !== "phaseChallenge")
    .flatMap((item) => redundantEdgesOf(area, item));
