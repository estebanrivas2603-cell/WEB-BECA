/**
 * Bottlenecks: the layer that answers "reforzá esto porque está bloqueando otras cosas".
 * An item is a bottleneck when it blocks many still-unmastered items (high effective
 * criticality) and its own retention has decayed. Deterministic and explainable — every
 * entry carries the derived reason, never an oracle.
 *
 * See docs/spec/recomendacion.md §2.
 */

import type { Area, ItemId, KnowledgeState } from "../../knowledge-space/index.js";
import { isActive } from "../../knowledge-space/index.js";
import type { RetentionReading } from "../../progress/index.js";
import { effectiveCriticality } from "./criticality.js";
import { DEFAULT_RANKING, type RankingConfig, type Reason } from "./ranking.js";

export type Bottleneck = {
  readonly itemId: ItemId;
  readonly blocks: number;
  readonly retention: number;
  readonly reason: Reason;
};

export const bottlenecks = (
  area: Area,
  state: KnowledgeState,
  retention: ReadonlyMap<ItemId, RetentionReading>,
  config: RankingConfig = DEFAULT_RANKING,
): readonly Bottleneck[] => {
  const found = area.items.filter(isActive).flatMap((item): readonly Bottleneck[] => {
    const reading = retention.get(item.id);
    if (reading === undefined) return [];

    const decaying = reading.status === "needsReview" || reading.status === "fading";
    const blocks = effectiveCriticality(area, item.id, state);
    if (blocks < config.bottleneckThreshold || !decaying) return [];

    return [
      {
        itemId: item.id,
        blocks,
        retention: reading.retention,
        reason: { kind: "weakBottleneck", retention: reading.retention, blocks },
      },
    ];
  });

  return [...found].sort((left, right) => right.blocks - left.blocks);
};
