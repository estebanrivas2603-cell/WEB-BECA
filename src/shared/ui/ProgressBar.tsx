/**
 * Accessible progress bar primitive. A plain `<div class="progress-bar">` conveys progress
 * visually only; this exposes it to assistive tech via `role="progressbar"` and aria values.
 * Visual primitive with no domain — belongs in shared/ui.
 */

type Props = {
  readonly value: number;
  readonly max: number;
  readonly label: string;
};

export const ProgressBar = ({ value, max, label }: Props): React.ReactElement => {
  const ratio = max === 0 ? 0 : value / max;
  return (
    <div
      className="progress-bar"
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuetext={`${value} de ${max} ${label}`}
    >
      <span style={{ width: `${ratio * 100}%` }} />
    </div>
  );
};
