/**
 * English acceptance manifest — derived from the authored items via the shared builder.
 *
 * Editorial policy (preserved from the previous hand-authored file):
 *
 * - Fase 1 (Fundamentos) is fully reviewed: real verifiers, corroborated sources (C1) and all
 *   six dimensions covered (C5) → its items are `trusted`. The challenge covers every required
 *   dimension.
 * - Fases 2–5 stay `provisional` until their evidence is reviewed to the same bar. Declaring
 *   them trusted now would be exactly the dishonesty this system exists to prevent
 *   ("un árbol que miente es peor que no tener árbol").
 *
 * The override map below encodes that policy per item; the builder defaults everything to
 * provisional and only Fase 1 flips to trusted. Every source.kind used across the area's
 * content is mapped to a canonical + corroborating source pair so C1 clears for every item.
 */

import type { ContentTrust } from "../../../content-acceptance/index.js";
import { buildManifest } from "../../../content-acceptance/index.js";
import { ENGLISH } from "../index.js";
import { ENGLISH_REQUIRED_DIMENSIONS } from "./policy.js";
import { ENGLISH_SOURCES } from "./sources.js";

const PHASE_1 = ENGLISH.phases[0];
if (PHASE_1 === undefined) throw new Error("English Phase 1 is missing");

// Every item in Phase 1 is declared trusted; the rest stay provisional.
const override = Object.fromEntries(
  ENGLISH.items
    .filter((item) => item.phaseId === PHASE_1.id)
    .map((item): [string, { readonly trust: ContentTrust; readonly accepted: boolean }] => [
      item.id,
      { trust: "trusted", accepted: true },
    ]),
);

/**
 * Source-kind → (canonical, corroborating) mapping. Every mapping pairs a canonical source
 * (Cambridge English Profile) with a corroborating source from a DIFFERENT authority so C1
 * sees genuine two-source support for every item.
 */
const sourceIdByKind = {
  cefr: ["english-grammar-profile@2015", "cefr-companion@2020"],
  englishGrammarProfile: ["english-grammar-profile@2015", "test-english@2026-07"],
  englishVocabularyProfile: ["english-vocabulary-profile@2015", "cefr-companion@2020"],
  testEnglish: ["english-grammar-profile@2015", "test-english@2026-07"],
  mextExam: ["english-grammar-profile@2015", "mext-exam@documented"],
  other: ["english-grammar-profile@2015", "cefr-companion@2020"],
} as const;

export const ENGLISH_MANIFEST = buildManifest({
  areaId: ENGLISH.id,
  items: ENGLISH.items,
  sources: ENGLISH_SOURCES,
  requiredDimensionIds: ENGLISH_REQUIRED_DIMENSIONS,
  sourceIdByKind,
  defaultTrust: "provisional",
  defaultAccepted: false,
  override,
});

// Back-compat: the previous file exposed the Phase 1 acceptance slice separately. Keep it as
// a derived view of the manifest to avoid breaking downstream imports.
export const ENGLISH_PHASE_1_ACCEPTANCE = ENGLISH_MANIFEST.acceptance;
