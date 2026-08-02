/**
 * Logs a spaced-repetition review outcome. The three outcomes are distinct decisions, so
 * they are three buttons, not a slider — the learner states what happened, the system
 * folds it into retention.
 */

import type { ReviewOutcome } from "../../progress/index.js";

type Props = {
  readonly onReview: (outcome: ReviewOutcome) => void;
};

const OUTCOMES: readonly { readonly outcome: ReviewOutcome; readonly label: string }[] = [
  { outcome: "solid", label: "Sólido" },
  { outcome: "shaky", label: "Flojo" },
  { outcome: "failed", label: "Fallé" },
];

export const ReviewControl = ({ onReview }: Props): React.ReactElement => (
  <div className="review-control" role="group" aria-label="Registrar repaso">
    {OUTCOMES.map(({ outcome, label }) => (
      <button key={outcome} type="button" onClick={() => onReview(outcome)}>
        {label}
      </button>
    ))}
  </div>
);
