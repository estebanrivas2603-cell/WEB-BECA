/**
 * Decorative background starfield for the sky.
 *
 * This is the one openly decorative element in the map, so it is fenced off hard: every dot is
 * tiny (r ≤ 1) and faint (opacity ≤ 0.25), never glows, never carries a label and is never
 * interactive. A data star is ≥ 5 px with glow/label and is focusable — the two can never be
 * confused (lenguaje-visual.md §2). Positions are deterministic (a seeded LCG, no Math.random)
 * so the sky does not shimmer or jump on re-render.
 */

export type BackgroundStar = {
  readonly x: number;
  readonly y: number;
  readonly r: number;
  readonly opacity: number;
};

/** Hard ceilings that keep decoration from ever masquerading as a data star. */
export const MAX_BACKGROUND_STAR_R = 1;
export const MAX_BACKGROUND_STAR_OPACITY = 0.25;

export const starfield = (width: number, height: number, seed = 1): readonly BackgroundStar[] => {
  if (width <= 0 || height <= 0) return [];
  const count = Math.max(24, Math.min(160, Math.floor((width * height) / 12000)));

  let state = (seed * 9301 + 49297) % 233280;
  const next = (): number => {
    state = (state * 9301 + 49297) % 233280;
    return state / 233280;
  };

  const stars: BackgroundStar[] = [];
  for (let index = 0; index < count; index += 1) {
    stars.push({
      x: next() * width,
      y: next() * height,
      r: 0.4 + next() * 0.6,
      opacity: 0.06 + next() * 0.16,
    });
  }
  return stars;
};
