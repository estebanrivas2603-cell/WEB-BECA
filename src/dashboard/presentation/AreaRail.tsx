/**
 * Area rail — the thin switcher on the left. Each area is one control: a short code, a
 * completion ring, and a trust dot. The active area is highlighted. Clicking switches the
 * star map to that area. Full name/phase live in the accessible label and tooltip.
 */

import type { CSSProperties } from "react";
import type { AreaId } from "../../knowledge-space/index.js";
import type { AreaSummary } from "../hooks/useAreaSummaries.js";

type Props = {
  readonly summaries: readonly AreaSummary[];
  readonly activeAreaId: AreaId;
  readonly onSelect: (areaId: AreaId) => void;
};

/** Two-letter code from the area name: initials of the first two words, else first two letters. */
const codeOf = (name: string): string => {
  const words = name.split(/[^\p{L}\p{N}]+/u).filter((word) => word.length > 0);
  const first = words[0] ?? name;
  const second = words[1];
  return (second ? first.slice(0, 1) + second.slice(0, 1) : first.slice(0, 2)).toUpperCase();
};

export const AreaRail = ({ summaries, activeAreaId, onSelect }: Props): React.ReactElement => (
  <nav className="area-rail" aria-label="Áreas">
    {summaries.map((summary) => {
      const ratio = summary.total === 0 ? 0 : summary.mastered / summary.total;
      const trustLabel = summary.trust === "trusted" ? "confiable" : "provisional";
      return (
        <button
          key={summary.areaId}
          type="button"
          className="area-rail-item"
          data-active={summary.areaId === activeAreaId}
          aria-pressed={summary.areaId === activeAreaId}
          onClick={() => onSelect(summary.areaId)}
          title={`${summary.name} · ${summary.phaseName} · ${summary.mastered}/${summary.total}`}
          aria-label={`${summary.name}: ${summary.phaseName}, ${summary.mastered} de ${summary.total}, ${trustLabel}`}
        >
          <span
            className="area-rail-ring"
            aria-hidden="true"
            style={{ "--ratio": ratio } as CSSProperties}
          >
            <span className="area-rail-code">{codeOf(summary.name)}</span>
          </span>
          <span className="area-rail-trust" aria-hidden="true" data-trust={summary.trust} />
        </button>
      );
    })}
  </nav>
);
