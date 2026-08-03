/**
 * "Qué estudiar ahora" panel. Consumes recommend() — the domain already knows how to rank
 * items into three lists (reinforce, advance, review), and describeReason() puts each
 * reason into Spanish. This component just presents them; it never scores or filters.
 *
 * The three lists are not merged. Merging forces the learner to infer why an item is on
 * top; keeping them separate makes the reason self-evident (docs/spec/recomendacion.md §5).
 */

import type { Area, Goal, ItemId, KnowledgeState } from "../../knowledge-space/index.js";
import type { RetentionReading } from "../../progress/index.js";
import type { Recommendation } from "../../recommendation/domain/ranking.js";
import { recommend } from "../../recommendation/domain/ranking.js";
import { describeReason } from "../../recommendation/domain/reasons.js";

type Props = {
  readonly area: Area;
  readonly state: KnowledgeState;
  readonly partial: ReadonlySet<ItemId>;
  readonly retention: ReadonlyMap<ItemId, RetentionReading>;
  readonly onSelect?: ((itemId: ItemId) => void) | undefined;
  readonly goal?: Goal | undefined;
};

const titleOf = (area: Area, itemId: ItemId): string =>
  area.items.find((item) => item.id === itemId)?.title ?? itemId;

const Section = ({
  heading,
  emptyLabel,
  entries,
  area,
  onSelect,
}: {
  readonly heading: string;
  readonly emptyLabel: string;
  readonly entries: readonly Recommendation[];
  readonly area: Area;
  // Explicit `| undefined` — a required-but-nullable prop, so `<Section onSelect={onSelect} />`
  // typechecks under `exactOptionalPropertyTypes: true` when the caller's prop is optional.
  readonly onSelect: ((itemId: ItemId) => void) | undefined;
}): React.ReactElement => (
  <section className="recommendation-section">
    <h3>{heading}</h3>
    {entries.length === 0 ? (
      <p className="recommendation-empty">{emptyLabel}</p>
    ) : (
      <ul>
        {entries.map((entry) => (
          <li key={entry.itemId}>
            <button type="button" onClick={() => onSelect?.(entry.itemId)}>
              <span className="recommendation-title">{titleOf(area, entry.itemId)}</span>
              {entry.reasons[0] !== undefined && (
                <span className="recommendation-reason">{describeReason(entry.reasons[0])}</span>
              )}
            </button>
          </li>
        ))}
      </ul>
    )}
  </section>
);

export const RecommendationPanel = ({
  area,
  state,
  partial,
  retention,
  onSelect,
  goal,
}: Props): React.ReactElement => {
  const recommendations = recommend({
    area,
    state,
    partial,
    retention,
    ...(goal === undefined ? {} : { goal }),
  });

  /*
   * An empty section means two different things and must not say the same sentence for both.
   *
   * With nothing mastered, "todo lo dominado está fresco" and "sin repasos pendientes" are
   * vacuously true and read as reassurance — the panel congratulating the reader on the upkeep
   * of an empty set. Two independent design reviews called it out as the one place the product
   * is polite instead of honest. Nothing is inflated here; the wording just stops implying a
   * standard has been met when none has been attempted.
   */
  const nothingMastered = state.size === 0;

  return (
    <aside className="recommendation-panel" aria-label="Qué estudiar ahora">
      <h2>Qué estudiar ahora</h2>
      <Section
        heading="Reforzar"
        emptyLabel={
          nothingMastered ? "Todavía no dominaste nada." : "Todo lo dominado está fresco."
        }
        entries={recommendations.reinforce}
        area={area}
        onSelect={onSelect}
      />
      <Section
        heading="Avanzar"
        emptyLabel="Sin ítems disponibles todavía."
        entries={recommendations.advance}
        area={area}
        onSelect={onSelect}
      />
      <Section
        heading="Repasar"
        emptyLabel={nothingMastered ? "Nada que repasar todavía." : "Sin repasos pendientes."}
        entries={recommendations.review}
        area={area}
        onSelect={onSelect}
      />
    </aside>
  );
};
