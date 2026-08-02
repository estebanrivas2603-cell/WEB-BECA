/**
 * Pace widget — the most uncomfortable number, on the first screen by design (goal.ts).
 * A tree that shows progress without showing whether it is *enough* is a tree that consoles;
 * this widget refuses to. Renders nothing when no goal is active.
 */

import type { Pace } from "../../recommendation/index.js";

type State = {
  readonly tone: "done" | "passed" | "on-track" | "behind";
  readonly headline: string;
};

const stateOf = (pace: Pace): State => {
  if (pace.remaining === 0) return { tone: "done", headline: "Objetivo completo" };
  if (pace.daysLeft === 0) return { tone: "passed", headline: "Fecha límite alcanzada" };
  if (pace.onTrack) return { tone: "on-track", headline: "Vas al día" };
  return { tone: "behind", headline: "Vas atrasado" };
};

const round = (value: number): string => (Number.isFinite(value) ? value.toFixed(2) : "—");

export const PaceWidget = ({
  pace,
}: {
  readonly pace: Pace | undefined;
}): React.ReactElement | null => {
  if (pace === undefined) return null;
  const state = stateOf(pace);

  return (
    <div className="pace-widget" data-tone={state.tone}>
      <p className="pace-headline">{state.headline}</p>
      <dl className="pace-figures">
        <div>
          <dt>Restan</dt>
          <dd>{pace.remaining} ítems</dd>
        </div>
        <div>
          <dt>Faltan</dt>
          <dd>{Math.floor(pace.daysLeft)} días</dd>
        </div>
        <div>
          <dt>Ítems/día</dt>
          <dd>
            {round(pace.actualPerDay)} real · {round(pace.requiredPerDay)} meta
          </dd>
        </div>
      </dl>
    </div>
  );
};
