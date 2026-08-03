/**
 * Map legend. Teaches the map's language on screen, so a newcomer never has to guess what a
 * star's brightness or tint means. States are universal; dimensions are those of the active
 * area (their tint doubles as the colour key, closing the "hue with no key" gap). Collapsible
 * so it never competes with the map.
 */

import type { DimensionId } from "../../knowledge-space/index.js";
import { DIMENSION_GLYPH } from "./ItemNode.js";

type Props = {
  readonly dimensions: readonly { readonly id: DimensionId; readonly name: string }[];
};

const STATES: readonly { readonly gate: string; readonly label: string }[] = [
  { gate: "locked", label: "Bloqueado" },
  { gate: "available", label: "Disponible" },
  { gate: "inProgress", label: "En progreso" },
  { gate: "mastered", label: "Dominado" },
];

export const MapLegend = ({ dimensions }: Props): React.ReactElement => (
  /*
   * Open by default.
   *
   * The glyph set is the vocabulary that makes every plate readable, and it sat closed behind
   * a corner button — the most repeated symbol on the screen was the least explained, and a
   * reader had to hold eight arbitrary marks in memory. Four reviews raised it. It stays a
   * <details> so it can still be collapsed once the vocabulary is learned; what changes is
   * which state a newcomer meets.
   */
  <details className="map-legend" open>
    <summary>Leyenda</summary>
    <div className="map-legend-body">
      <div className="map-legend-group">
        <p className="label">Estado</p>
        <ul>
          {STATES.map((state) => (
            <li key={state.gate}>
              <span className="legend-star" data-gate={state.gate} aria-hidden="true" />
              {state.label}
            </li>
          ))}
          <li>
            <span className="legend-star" data-review="true" aria-hidden="true" />
            Necesita repaso
          </li>
        </ul>
      </div>
      <div className="map-legend-group">
        <p className="label">Forma</p>
        <ul>
          <li>
            <span className="legend-shape" data-shape="milestone" aria-hidden="true" />
            Hito
          </li>
          <li>
            <span className="legend-shape" data-shape="challenge" aria-hidden="true" />
            Desafío de fase
          </li>
        </ul>
      </div>
      <div className="map-legend-group">
        <p className="label">Dimensión</p>
        <ul>
          {dimensions.map((dimension) => (
            <li key={dimension.id}>
              <span className="legend-dim" data-dimension={dimension.id} aria-hidden="true">
                {DIMENSION_GLYPH[dimension.id] ?? "•"}
              </span>
              {dimension.name}
            </li>
          ))}
        </ul>
      </div>
    </div>
  </details>
);
