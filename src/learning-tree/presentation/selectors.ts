/**
 * Pure selectors over an area for the tree view. No React, no DOM.
 *
 * Extracted from TreeCanvas so the graph-derivation logic can be asserted without
 * mounting the component.
 */

import type { Area, Item, ItemId, KnowledgeState, PhaseId } from "../../knowledge-space/index.js";
import { effectivePrerequisites, isActive } from "../../knowledge-space/index.js";
import { linePath } from "./geometry.js";

export type Edge = {
  readonly key: string;
  readonly path: string;
  /** The dependent item (the line's destination); used to draw the line in when it opens. */
  readonly target: ItemId;
  readonly satisfied: boolean;
  readonly soft: boolean;
  readonly touchesSelection: boolean;
};

/** Items of the current phase, plus earlier-phase prerequisites drawn as anchors. */
export const visibleItems = (area: Area, phaseId: PhaseId): readonly Item[] => {
  const active = area.items.filter(isActive);
  const inPhaseIds = new Set(active.filter((item) => item.phaseId === phaseId).map((i) => i.id));

  const anchorIds = new Set<ItemId>();
  for (const item of active) {
    if (!inPhaseIds.has(item.id)) continue;
    for (const id of effectivePrerequisites(item, area)) {
      if (!inPhaseIds.has(id)) anchorIds.add(id);
    }
  }
  return active.filter((item) => inPhaseIds.has(item.id) || anchorIds.has(item.id));
};

export const edgesFor = (
  area: Area,
  shown: readonly Item[],
  state: KnowledgeState,
  selectedId: ItemId | undefined,
  /** Drawn plate half-size per item, so an edge stops at the plate rather than inside it. */
  radiusOf?: (id: ItemId) => number,
): readonly Edge[] => {
  const byId = new Map(shown.map((item) => [item.id, item]));

  /*
   * Everything the selection opens, not just its first step.
   *
   * Highlighting only direct children put the map and the panel in open disagreement: the
   * detail said "habilita 79 ítems" while two edges lit up. Two design reviews raised it as
   * the same complaint from opposite ends — the number reads as a vanity metric when nothing
   * on the chart corroborates it, and the tech-tree feel dies when you cannot see the
   * territory a choice opens. Lighting the whole descendancy makes the count checkable by eye.
   */
  const inSelectionPath = new Set<ItemId>();
  if (selectedId !== undefined) {
    inSelectionPath.add(selectedId);
    let frontier: readonly ItemId[] = [selectedId];
    while (frontier.length > 0) {
      const next: ItemId[] = [];
      for (const item of shown) {
        if (inSelectionPath.has(item.id)) continue;
        const opensFromFrontier = effectivePrerequisites(item, area).some((id) =>
          frontier.includes(id),
        );
        if (!opensFromFrontier) continue;
        inSelectionPath.add(item.id);
        next.push(item.id);
      }
      frontier = next;
    }
  }

  const build = (item: Item, id: ItemId, soft: boolean): readonly Edge[] => {
    const from = byId.get(id);
    if (from === undefined) return [];
    return [
      {
        key: `${soft ? "soft:" : ""}${id}->${item.id}`,
        path: linePath(
          from.position,
          item.position,
          radiusOf === undefined ? undefined : { from: radiusOf(from.id), to: radiusOf(item.id) },
        ),
        target: item.id,
        satisfied: !soft && state.has(id),
        soft,
        touchesSelection: inSelectionPath.has(id) && inSelectionPath.has(item.id),
      },
    ];
  };

  return shown.flatMap((item) => {
    // A phase challenge depends on every item of its phase. Drawing that is dozens of
    // lines converging on one node, which turns the tree into noise — the relationship
    // is real, it just is not readable as edges. It is stated in the side panel instead.
    // This only became obvious once the tree was actually rendered.
    if (item.kind === "phaseChallenge") return [];
    return [
      ...effectivePrerequisites(item, area).flatMap((id) => build(item, id, false)),
      ...item.softPrerequisiteIds.flatMap((id) => build(item, id, true)),
    ];
  });
};
