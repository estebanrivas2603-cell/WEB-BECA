/**
 * One area's progress at a glance — the "command center" row from the vision. An item
 * needing review still counts as mastered here so the bar never walks backwards on its own.
 */

import { ProgressBar } from "../../shared/ui/ProgressBar.js";

type Props = {
  readonly name: string;
  readonly phaseName: string;
  readonly mastered: number;
  readonly total: number;
};

export const AreaCard = ({ name, phaseName, mastered, total }: Props): React.ReactElement => (
  <article className="area-card">
    <h3>{name}</h3>
    <p className="label">{phaseName}</p>
    <ProgressBar value={mastered} max={total} label={`${name}: ítems dominados`} />
    <span className="numeric">
      {mastered}/{total}
    </span>
  </article>
);
