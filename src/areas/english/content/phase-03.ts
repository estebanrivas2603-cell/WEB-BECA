/**
 * English — Phase 3: Comprensión independiente (A2 → B1).
 *
 * The pedagogical cut is aspect: the present perfect is where English stops mapping to
 * Spanish. Past participles get their own node (very high criticality — they gate the
 * present perfect, past perfect and the whole passive; docs/investigacion/ingles.md §5).
 * The MEXT milestone lands in this band (§6), authored as an external-check milestone.
 *
 * Content, not code: real Verifiers, item-specific evidence, sources from EGP/CEFR. Phase 3
 * rows sit below Phase 2 in the shared grid (Y_OFFSET).
 */

import type { ExternalCheck, Item, ItemId, Verifier } from "../../../knowledge-space/index.js";
import {
  dimensionId,
  gridUnit,
  itemId,
  phaseId,
  requirementId,
} from "../../../knowledge-space/index.js";

export const GRAMMAR = dimensionId("grammar");
export const SPEAKING = dimensionId("speaking");
export const PHASE_3 = phaseId("english.phase-3");
export const PHASE_3_CHALLENGE_ID = itemId("english.grammar.challenge-3");

const ref = (suffix: string): ItemId => itemId(`english.grammar.${suffix}`);

const exercises: Verifier = { kind: "answerKey", reference: "test-english.com B1" };
const tutor: Verifier = { kind: "person", who: "hablante competente (tutor)" };
const mextReviewer: Verifier = {
  kind: "pastExam",
  reference: "MEXT English past paper",
  minScore: 60,
};

// Phase 3 rows are offset below Phase 1 (0–5) and Phase 2 (7–12).
const Y_OFFSET = 20;

type Spec = {
  readonly slug: string;
  readonly title: string;
  readonly statement: string;
  readonly prerequisites: readonly ItemId[];
  readonly x: number;
  readonly y: number;
  readonly source: string;
};

const build = ({ slug, title, statement, prerequisites, x, y, source }: Spec): Item => ({
  id: ref(slug),
  dimensionId: GRAMMAR,
  phaseId: PHASE_3,
  kind: "skill",
  title,
  statement,
  directPrerequisiteIds: prerequisites,
  softPrerequisiteIds: [],
  subSkills: [],
  evidenceRequirements: [
    {
      id: requirementId(`${slug}#exercises`),
      type: "exerciseSet",
      description: `Resolver 20 ejercicios de "${title}" en test-english.com (nivel B1) con al menos 18 correctas`,
      verifier: exercises,
    },
  ],
  source: {
    kind: "englishGrammarProfile",
    reference: source,
    url: `https://www.englishprofile.org/english-grammar-profile/${source}`,
  },
  position: { x: gridUnit(x), y: gridUnit(y + Y_OFFSET) },
  lifecycle: { state: "active" },
});

const SPECS: readonly Spec[] = [
  {
    slug: "past-participles",
    title: "Participios",
    statement: "Puedo formar y reconocer los participios pasados de los verbos frecuentes",
    prerequisites: [ref("past-simple-irregular")],
    x: 5,
    y: 0,
    source: "EGP-B1-PARTICIPLES",
  },
  {
    slug: "present-perfect",
    title: "Present perfect",
    statement: "Puedo hablar de experiencias y resultados presentes con have + participio",
    // past-simple-irregular is reached transitively via past-participles — a direct edge
    // here would be redundant (A1) and would cut through the participles node.
    prerequisites: [ref("past-participles")],
    x: 5,
    y: 1,
    source: "EGP-B1-PRESPERF",
  },
  {
    slug: "present-perfect-vs-past",
    title: "Perfect o pasado",
    statement: "Puedo elegir entre present perfect y pasado simple según tiempo terminado o no",
    prerequisites: [ref("present-perfect")],
    x: 5,
    y: 2,
    source: "EGP-B1-PERF-CONTRAST",
  },
  {
    slug: "past-perfect",
    title: "Past perfect",
    statement: "Puedo ordenar dos hechos pasados con had + participio",
    prerequisites: [ref("present-perfect")],
    x: 3,
    y: 2,
    source: "EGP-B1-PASTPERF",
  },
  {
    slug: "first-conditional",
    title: "1º condicional",
    statement: "Puedo hablar de consecuencias reales futuras con if + presente, will",
    prerequisites: [ref("will")],
    x: 9,
    y: 1,
    source: "EGP-B1-COND1",
  },
  {
    slug: "second-conditional",
    title: "2º condicional",
    statement: "Puedo hablar de situaciones hipotéticas con if + pasado, would",
    prerequisites: [ref("past-simple-irregular"), ref("first-conditional")],
    // x8 clears the first-conditional column (x9) so the past-simple-irregular edge does
    // not cut through it.
    x: 8,
    y: 2,
    source: "EGP-B1-COND2",
  },
  {
    slug: "passive-present-past",
    title: "Pasiva",
    statement: "Puedo formar la pasiva en presente y pasado con be + participio",
    prerequisites: [ref("past-participles")],
    x: 7,
    y: 2,
    source: "EGP-B1-PASSIVE",
  },
  {
    slug: "reported-speech",
    title: "Estilo indirecto",
    statement: "Puedo reportar lo que otro dijo retrocediendo el tiempo verbal",
    prerequisites: [ref("past-perfect")],
    // x=4 (was x=3) so the cross-phase diagonal past-perfect → narrative-tenses (Phase 4)
    // clears this hex — see layout.ts.
    x: 4,
    y: 3,
    source: "EGP-B1-REPORTED",
  },
  {
    slug: "relative-clauses",
    title: "Relativas",
    statement: "Puedo unir información con who, which, that en cláusulas especificativas",
    prerequisites: [ref("present-perfect")],
    x: 11,
    y: 2,
    source: "EGP-B1-RELATIVE",
  },
  {
    slug: "gerund-infinitive",
    title: "Ger./infinitivo",
    statement: "Puedo elegir entre gerundio e infinitivo tras verbos frecuentes",
    prerequisites: [ref("present-perfect")],
    x: 13,
    y: 2,
    source: "EGP-B1-GERINF",
  },
  {
    slug: "so-neither",
    title: "So / neither",
    statement: "Puedo expresar acuerdo y coincidencia con so do I y neither do I",
    prerequisites: [ref("present-perfect-vs-past")],
    x: 6,
    y: 3,
    source: "EGP-B1-SONEITHER",
  },
  {
    slug: "verb-preposition",
    title: "Verbo + prep.",
    statement: "Puedo usar combinaciones frecuentes de verbo y preposición",
    prerequisites: [ref("gerund-infinitive")],
    x: 13,
    y: 3,
    source: "EGP-B1-VERBPREP",
  },
  {
    slug: "question-tags",
    title: "Question tags",
    statement: "Puedo cerrar una afirmación pidiendo confirmación con la coletilla correcta",
    prerequisites: [ref("present-perfect")],
    x: 15,
    y: 2,
    source: "EGP-B1-TAGS",
  },
];

const CHALLENGE: Item = {
  id: PHASE_3_CHALLENGE_ID,
  dimensionId: SPEAKING,
  phaseId: PHASE_3,
  kind: "phaseChallenge",
  challengedPhaseId: PHASE_3,
  title: "Desafío B1",
  statement:
    "Puedo comprender un texto o audio no adaptado y responder usando perfectos, condicionales y pasiva de forma coherente",
  directPrerequisiteIds: [],
  softPrerequisiteIds: [],
  subSkills: [
    { id: "comprehend-authentic", description: "Entender material no adaptado de nivel B1" },
    { id: "use-aspect", description: "Usar el aspecto perfecto con precisión" },
    { id: "hypothesise", description: "Formular hipótesis con condicionales" },
  ],
  evidenceRequirements: [
    {
      id: requirementId("challenge-3#assessment"),
      type: "comprehension",
      description:
        "Prueba de comprensión de texto/audio no adaptado + producción con perfectos y condicionales, corregida por un hablante competente",
      verifier: tutor,
    },
  ],
  source: {
    kind: "cefr",
    reference: "CEFR B1 comprehension descriptors",
    url: "https://www.coe.int/en/web/common-european-framework-reference-languages",
  },
  position: { x: gridUnit(8), y: gridUnit(4 + Y_OFFSET) },
  lifecycle: { state: "active" },
};

// External milestone: the MEXT English examination lands in the B1 band.
const MEXT_CHECK: ExternalCheck = {
  name: "Examen de inglés MEXT",
  description: "Punto de verificación externo comprobable del nivel de inglés para la beca MEXT.",
  url: "https://www.studyinjapan.go.jp/en/",
};

const MEXT_MILESTONE: Item = {
  id: ref("mext-english-milestone"),
  dimensionId: GRAMMAR,
  phaseId: PHASE_3,
  kind: "milestone",
  externalCheck: MEXT_CHECK,
  title: "Hito MEXT (inglés)",
  statement: "Puedo aprobar la sección de inglés del examen MEXT al nivel requerido",
  directPrerequisiteIds: [ref("present-perfect-vs-past"), ref("second-conditional")],
  softPrerequisiteIds: [],
  subSkills: [],
  evidenceRequirements: [
    {
      id: requirementId("mext-english-milestone#exam"),
      type: "comprehension",
      description: "Aprobar la sección de inglés de un examen MEXT publicado con el puntaje mínimo",
      verifier: mextReviewer,
    },
  ],
  source: {
    kind: "mextExam",
    reference: "MEXT published English examination",
    url: "https://www.studyinjapan.go.jp/en/",
  },
  position: { x: gridUnit(10), y: gridUnit(4 + Y_OFFSET) },
  lifecycle: { state: "active" },
};

export const PHASE_3_ITEMS: readonly Item[] = [...SPECS.map(build), MEXT_MILESTONE, CHALLENGE];
