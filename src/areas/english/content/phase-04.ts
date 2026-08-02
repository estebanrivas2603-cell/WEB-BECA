/**
 * English — Phase 4: Comunicación avanzada (B1+ → B2).
 *
 * The pedagogical cut is subordination: full conditionals, reported speech and
 * gerund/infinitive patterns require holding two clauses at once with agreement between
 * them (docs/investigacion/ingles.md §3). Content, not code: real Verifiers, item-specific
 * evidence, EGP/CEFR sources. Phase 4 rows sit below Phase 3 in the shared grid.
 */

import type { Item, ItemId, Verifier } from "../../../knowledge-space/index.js";
import {
  dimensionId,
  gridUnit,
  itemId,
  phaseId,
  requirementId,
} from "../../../knowledge-space/index.js";

export const GRAMMAR = dimensionId("grammar");
export const SPEAKING = dimensionId("speaking");
export const PHASE_4 = phaseId("english.phase-4");
export const PHASE_4_CHALLENGE_ID = itemId("english.grammar.challenge-4");

const ref = (suffix: string): ItemId => itemId(`english.grammar.${suffix}`);

const exercises: Verifier = { kind: "answerKey", reference: "test-english.com B2" };
const tutor: Verifier = { kind: "person", who: "hablante competente (tutor)" };

// Below Phase 1 (0–5), Phase 2 (7–12) and Phase 3 (14–18).
const Y_OFFSET = 21;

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
  phaseId: PHASE_4,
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
      description: `Resolver 20 ejercicios de "${title}" en test-english.com (nivel B2) con al menos 18 correctas`,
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
    slug: "narrative-tenses",
    title: "T. narrativos",
    statement: "Puedo combinar pasado simple, continuo y perfecto para narrar con matiz temporal",
    prerequisites: [ref("past-perfect")],
    // x4 keeps the past-perfect edge clear of the reported-speech anchor (x3).
    x: 4,
    y: 0,
    source: "EGP-B2-NARRATIVE",
  },
  {
    slug: "present-perfect-continuous",
    title: "Perfect cont.",
    statement: "Puedo contrastar present perfect simple y continuo según duración o resultado",
    prerequisites: [ref("present-perfect-vs-past")],
    x: 5,
    y: 0,
    source: "EGP-B2-PERFCONT",
  },
  {
    slug: "future-continuous-perfect",
    title: "Futuro cont./perf.",
    statement: "Puedo hablar de acciones futuras en curso o completadas con will be/have + verbo",
    prerequisites: [ref("first-conditional")],
    x: 9,
    y: 0,
    source: "EGP-B2-FUTPERF",
  },
  {
    slug: "third-conditional",
    title: "3º condicional",
    statement: "Puedo hablar de situaciones pasadas irreales con if + had, would have",
    prerequisites: [ref("second-conditional"), ref("past-perfect")],
    x: 8,
    y: 1,
    source: "EGP-B2-COND3",
  },
  {
    slug: "mixed-conditionals",
    title: "Cond. mixtos",
    statement: "Puedo mezclar tiempos condicionales según cuándo ocurren causa y consecuencia",
    prerequisites: [ref("third-conditional")],
    x: 8,
    y: 2,
    source: "EGP-B2-CONDMIX",
  },
  {
    slug: "passive-all-tenses",
    title: "Pasiva completa",
    statement: "Puedo formar la pasiva en todos los tiempos, incluidos perfectos y continuos",
    prerequisites: [ref("passive-present-past"), ref("present-perfect-continuous")],
    x: 6,
    y: 1,
    source: "EGP-B2-PASSIVE-ALL",
  },
  {
    slug: "reporting-verbs",
    title: "V. de reporte",
    statement: "Puedo reportar con verbos como suggest, admit, warn y su estructura propia",
    prerequisites: [ref("reported-speech")],
    x: 2,
    y: 1,
    source: "EGP-B2-REPORTVERBS",
  },
  {
    slug: "passive-reporting",
    title: "Pasiva de reporte",
    statement: "Puedo usar it is said that y he is thought to para reportar impersonalmente",
    prerequisites: [ref("passive-all-tenses"), ref("reporting-verbs")],
    x: 4,
    y: 2,
    source: "EGP-B2-PASSIVE-REPORT",
  },
  {
    slug: "have-something-done",
    title: "Have sth done",
    statement: "Puedo expresar servicios recibidos con have/get + objeto + participio",
    prerequisites: [ref("passive-present-past")],
    // x7 aligns with the passive-present-past anchor so its edge is a clean vertical
    // instead of cutting through passive-all-tenses (x6).
    x: 7,
    y: 2,
    source: "EGP-B2-CAUSATIVE",
  },
  {
    slug: "relative-clauses-full",
    title: "Relativas expl.",
    statement: "Puedo usar relativas explicativas con comas y con preposición antepuesta",
    prerequisites: [ref("relative-clauses")],
    x: 11,
    y: 1,
    source: "EGP-B2-RELATIVE-FULL",
  },
  {
    slug: "gerund-infinitive-full",
    title: "Ger./inf. avanz.",
    statement: "Puedo elegir gerundio o infinitivo cuando el cambio altera el significado",
    prerequisites: [ref("gerund-infinitive")],
    x: 13,
    y: 1,
    source: "EGP-B2-GERINF-FULL",
  },
  {
    slug: "modals-deduction",
    title: "Modales deduc.",
    statement: "Puedo deducir en presente y pasado con must have, can't have, might have",
    prerequisites: [ref("present-perfect")],
    x: 14,
    y: 1,
    source: "EGP-B2-MODAL-DEDUCT",
  },
  {
    slug: "wish-if-only",
    title: "Wish / if only",
    statement: "Puedo expresar deseos y arrepentimientos con wish e if only y el tiempo correcto",
    prerequisites: [ref("mixed-conditionals")],
    x: 8,
    y: 3,
    source: "EGP-B2-WISH",
  },
  {
    slug: "indirect-questions",
    title: "Preg. indirectas",
    statement: "Puedo preguntar con cortesía con do you know if y could you tell me",
    prerequisites: [ref("reported-speech")],
    x: 1,
    y: 2,
    source: "EGP-B2-INDIRECT-Q",
  },
];

const CHALLENGE: Item = {
  id: PHASE_4_CHALLENGE_ID,
  dimensionId: SPEAKING,
  phaseId: PHASE_4,
  kind: "phaseChallenge",
  challengedPhaseId: PHASE_4,
  title: "Desafío B2",
  statement:
    "Puedo argumentar, matizar y reportar sobre temas abstractos usando patrones verbales complejos con precisión",
  directPrerequisiteIds: [],
  softPrerequisiteIds: [],
  subSkills: [
    { id: "argue", description: "Sostener y defender una postura con matices" },
    { id: "report-complex", description: "Reportar y atribuir con verbos de reporte" },
    {
      id: "hypothesise-past",
      description: "Especular sobre lo irreal con condicionales avanzados",
    },
  ],
  evidenceRequirements: [
    {
      id: requirementId("challenge-4#assessment"),
      type: "writtenProduction",
      description:
        "Ensayo argumentativo B2 + interacción hablada, corregidos por un hablante competente por precisión y registro",
      verifier: tutor,
    },
  ],
  source: {
    kind: "cefr",
    reference: "CEFR B2 production descriptors",
    url: "https://www.coe.int/en/web/common-european-framework-reference-languages",
  },
  position: { x: gridUnit(7), y: gridUnit(4 + Y_OFFSET) },
  lifecycle: { state: "active" },
};

export const PHASE_4_ITEMS: readonly Item[] = [...SPECS.map(build), CHALLENGE];
