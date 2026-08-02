/**
 * One area's progress at a glance — the "command center" row from the vision. An item
 * needing review still counts as mastered here so the bar never walks backwards on its own.
 */

import type { ContentTrust } from "../../content-acceptance/index.js";
import { ProgressBar } from "../../shared/ui/ProgressBar.js";
import { TrustBadge } from "./TrustBadge.js";

type Props = {
  readonly name: string;
  readonly phaseName: string;
  readonly mastered: number;
  readonly total: number;
  /** Editorial trust of the area's current phase; omitted when not measured. */
  readonly trust?: ContentTrust | undefined;
};

export const AreaCard = ({
  name,
  phaseName,
  mastered,
  total,
  trust,
}: Props): React.ReactElement => (
  <article className="area-card">
    <div className="area-card-head">
      <h3>{name}</h3>
      {trust !== undefined ? <TrustBadge trust={trust} /> : null}
    </div>
    <p className="label">{phaseName}</p>
    <ProgressBar value={mastered} max={total} label={`${name}: ítems dominados`} />
    <span className="numeric">
      {mastered}/{total}
    </span>
  </article>
);
