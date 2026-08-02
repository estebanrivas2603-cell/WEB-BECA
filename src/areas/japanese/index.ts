/**
 * Japanese area — the second MEXT subject.
 *
 * Proves the "un área nueva no toca el núcleo" claim: everything lives here, and the area
 * plugs into the same registry the scripts and dashboard already iterate. All five phases
 * are authored (docs/investigacion/japones.md §4): Sistema de escritura (kana + kana-completo
 * milestone) → Estructura básica (N5 parcial) → Sistema verbal (N5→N4, JLPT N5 milestone) →
 * Independencia (N4→N3, JLPT N4 + MEXT Japonés milestones) → Nivel académico (N3→N2, JLPT N3
 * milestone). Verifiers hold §8 strictly — selfAssessed never appears; speaking/writing use
 * PERSON only.
 */

import type {
  AcceptanceBundle,
  AcceptanceDispositionMap,
  AcceptanceSource,
} from "../../content-acceptance/index.js";
import { buildManifest } from "../../content-acceptance/index.js";
import type { Area } from "../../knowledge-space/index.js";
import { areaId, dimensionId, timestamp } from "../../knowledge-space/index.js";
import { PHASE_1, PHASE_1_CHALLENGE_ID, PHASE_1_ITEMS } from "./content/phase-01.js";
import { PHASE_2, PHASE_2_CHALLENGE_ID, PHASE_2_ITEMS } from "./content/phase-02.js";
import { PHASE_3, PHASE_3_CHALLENGE_ID, PHASE_3_ITEMS } from "./content/phase-03.js";
import { PHASE_4, PHASE_4_CHALLENGE_ID, PHASE_4_ITEMS } from "./content/phase-04.js";
import { PHASE_5, PHASE_5_CHALLENGE_ID, PHASE_5_ITEMS } from "./content/phase-05.js";

export const JAPANESE: Area = {
  id: areaId("japanese"),
  name: "Japonés",
  dimensions: [
    { id: dimensionId("writing-system"), name: "Sistema de escritura" },
    { id: dimensionId("grammar"), name: "Gramática" },
    { id: dimensionId("vocabulary"), name: "Vocabulario" },
    { id: dimensionId("listening"), name: "Comprensión auditiva" },
    { id: dimensionId("speaking"), name: "Expresión oral" },
    { id: dimensionId("reading"), name: "Comprensión lectora" },
  ],
  phases: [
    {
      id: PHASE_1,
      name: "Sistema de escritura",
      goal: "Leer y escribir hiragana y katakana con fluidez",
      challengeItemId: PHASE_1_CHALLENGE_ID,
    },
    {
      id: PHASE_2,
      name: "Estructura básica",
      goal: "Formar oraciones simples en forma cortés con partículas correctas",
      challengeItemId: PHASE_2_CHALLENGE_ID,
    },
    {
      id: PHASE_3,
      name: "Sistema verbal",
      goal: "Conjugar en forma-te y sus derivados; leer texto simple del nivel N5→N4",
      challengeItemId: PHASE_3_CHALLENGE_ID,
    },
    {
      id: PHASE_4,
      name: "Independencia",
      goal: "Usar forma llana, condicionales, potencial, pasiva y causativa (N4→N3)",
      challengeItemId: PHASE_4_CHALLENGE_ID,
    },
    {
      id: PHASE_5,
      name: "Nivel académico",
      goal: "Leer texto no adaptado y sostener discurso formal (N3→N2)",
      challengeItemId: PHASE_5_CHALLENGE_ID,
    },
  ],
  items: [...PHASE_1_ITEMS, ...PHASE_2_ITEMS, ...PHASE_3_ITEMS, ...PHASE_4_ITEMS, ...PHASE_5_ITEMS],
  registry: {
    sourceKinds: ["genki", "waniKani", "bunpro", "jlpt", "mextExam"],
    evidenceTypes: [
      "exerciseSet",
      "audioProduction",
      "comprehension",
      "writtenProduction",
      "srsDeck",
    ],
  },
};

export const CONTENT_VERSION = "japanese@0.1.0";

const canonicalSources: readonly AcceptanceSource[] = [
  {
    id: "genki-i@2020",
    authority: "Genki I/II (The Japan Times)",
    locator: "https://genki3.japantimes.co.jp/en/",
    version: "3rd edition",
  },
  {
    id: "jlpt@official",
    authority: "Japan Foundation JLPT",
    locator: "https://www.jlpt.jp/e/",
    version: "documented",
  },
  {
    id: "mext-jp@published",
    authority: "MEXT — Japonés (exámenes publicados)",
    locator: "https://www.studyinjapan.go.jp/en/",
    version: "published",
  },
];

// Corroborating sources — from authorities distinct from the canonical set, so every item
// is anchored in at least two independent voices (C1). WaniKani is the doc's designated
// third source for kanji/vocab order (§5), and Bunpro for grammar order.
const corroboratingSources: readonly AcceptanceSource[] = [
  {
    id: "wanikani@v3",
    authority: "WaniKani (Tofugu)",
    locator: "https://www.wanikani.com/",
    version: "v3",
  },
  {
    id: "bunpro@2024",
    authority: "Bunpro",
    locator: "https://bunpro.jp/",
    version: "2024",
  },
];

const dispositions: AcceptanceDispositionMap = {
  C1: { kind: "automated", code: "C1" },
  C2: { kind: "automated", code: "C2" },
  C3: { kind: "automated", code: "C3" },
  C4: { kind: "automated", code: "C4" },
  C5: { kind: "automated", code: "C5" },
  C6: { kind: "automated", code: "C6" },
  C7: { kind: "automated", code: "C7" },
  C8: {
    kind: "external",
    code: "C8",
    verifier: "MEXT examination reviewer",
    reference: "docs/investigacion/japones.md#7-hitos",
  },
  C9: {
    kind: "external",
    code: "C9",
    verifier: "JLPT N5 diagnostic",
    reference: "docs/investigacion/japones.md#7-hitos",
  },
  C10: { kind: "automated", code: "C10" },
  C11: { kind: "automated", code: "C11" },
};

const REQUIRED_DIMENSIONS = [
  dimensionId("writing-system"),
  dimensionId("grammar"),
  dimensionId("vocabulary"),
  dimensionId("listening"),
  dimensionId("speaking"),
  dimensionId("reading"),
] as const;

export const JAPANESE_ACCEPTANCE: AcceptanceBundle = {
  policy: {
    areaId: areaId("japanese"),
    migrationDeadlineUtc: timestamp(Date.UTC(2027, 3, 1)),
    canonicalSources,
    corroboration: corroboratingSources,
    requiredDimensionIds: REQUIRED_DIMENSIONS,
    dispositions,
  },
  // Manifest derived from the authored items. Every item resolves to a canonical source
  // (genki/jlpt/mext) plus a corroborating one (WaniKani or Bunpro). The two-source rule is
  // the anti-oracle guarantee for Japanese too.
  manifest: buildManifest({
    areaId: areaId("japanese"),
    items: JAPANESE.items,
    sources: [...canonicalSources, ...corroboratingSources],
    requiredDimensionIds: REQUIRED_DIMENSIONS,
    sourceIdByKind: {
      genki: ["genki-i@2020", "bunpro@2024"],
      jlpt: ["jlpt@official", "bunpro@2024"],
      // MEXT items must corroborate with an authority DISTINCT from the canonical MEXT/JLPT
      // pair — Bunpro (independent grammar authority) plays that role.
      mextExam: ["mext-jp@published", "bunpro@2024"],
    },
  }),
};
