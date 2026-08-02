/**
 * Editorial trust badge. Says out loud whether a phase's content has been reviewed
 * (`trusted`) or is still provisional — the honesty principle made visible on the home
 * screen, so the learner never mistakes an unreviewed phase for a vetted one.
 */

import type { ContentTrust } from "../../content-acceptance/index.js";

// A check glyph on "confiable" so trust is not carried by the green hue alone (which also names
// the listening dimension) — design-review r6.
const LABEL: Record<ContentTrust, string> = {
  trusted: "✓ Confiable",
  provisional: "Provisional",
};

const TITLE: Record<ContentTrust, string> = {
  trusted:
    "Contenido revisado: verificadores reales, fuentes corroboradas y las seis dimensiones cubiertas.",
  provisional: "Contenido aún sin revisar al mismo nivel; tratalo con reservas.",
};

export const TrustBadge = ({ trust }: { readonly trust: ContentTrust }): React.ReactElement => (
  <span className="trust-badge" data-trust={trust} title={TITLE[trust]}>
    {LABEL[trust]}
  </span>
);
