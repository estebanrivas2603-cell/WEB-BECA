/**
 * English — Phase 5: Nivel académico (B2 → C1).
 *
 * The pedagogical cut is register: inversion, cleft sentences, participle clauses and
 * ellipsis add precision and formality rather than new communicative functions — the
 * difference between "me hago entender" and "escribo como un académico"
 * (docs/investigacion/ingles.md §3). Content, not code: real Verifiers, item-specific
 * evidence, EGP/CEFR sources. Phase 5 rows sit below Phase 4 in the shared grid.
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
export const PHASE_5 = phaseId("english.phase-5");
export const PHASE_5_CHALLENGE_ID = itemId("english.grammar.challenge-5");

const ref = (suffix: string): ItemId => itemId(`english.grammar.${suffix}`);

const exercises: Verifier = { kind: "answerKey", reference: "test-english.com C1" };
const tutor: Verifier = { kind: "person", who: "hablante competente (tutor)" };

// Below Phase 1 (0–5), Phase 2 (7–12), Phase 3 (14–18) and Phase 4 (21–25).
const Y_OFFSET = 28;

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
  phaseId: PHASE_5,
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
      description: `Resolver 20 ejercicios de "${title}" en test-english.com (nivel C1) con al menos 18 correctas`,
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
    slug: "inversion",
    title: "Inversión",
    statement: "Puedo enfatizar con inversión tras adverbios negativos como never y rarely",
    prerequisites: [ref("narrative-tenses")],
    x: 3,
    y: 0,
    source: "EGP-C1-INVERSION",
  },
  {
    slug: "cleft-sentences",
    title: "Cleft",
    statement: "Puedo focalizar información con it is ... that y what ... is",
    prerequisites: [ref("relative-clauses-full")],
    x: 6,
    y: 0,
    source: "EGP-C1-CLEFT",
  },
  {
    slug: "participle-clauses",
    title: "Cl. participio",
    statement: "Puedo condensar cláusulas con participios presentes y pasados",
    prerequisites: [ref("narrative-tenses"), ref("passive-all-tenses")],
    // x5 clears the passive-reporting anchor (x4) that both incoming edges would cross.
    x: 5,
    y: 1,
    source: "EGP-C1-PARTICIPLE-CL",
  },
  {
    slug: "ellipsis-substitution",
    title: "Elipsis",
    statement: "Puedo evitar repetición con elipsis y sustitución con so, one y do",
    prerequisites: [ref("cleft-sentences")],
    x: 7,
    y: 1,
    source: "EGP-C1-ELLIPSIS",
  },
  {
    slug: "discourse-markers",
    title: "Marcadores",
    statement: "Puedo organizar el discurso con marcadores como nevertheless y consequently",
    prerequisites: [ref("cleft-sentences")],
    x: 9,
    y: 1,
    source: "EGP-C1-DISCOURSE",
  },
  {
    slug: "distancing",
    title: "Distancing",
    statement:
      "Puedo matizar y tomar distancia con apparently, it seems y la voz pasiva de reporte",
    prerequisites: [ref("passive-reporting")],
    x: 2,
    y: 1,
    source: "EGP-C1-DISTANCING",
  },
  {
    slug: "preparatory-subjects",
    title: "It / there prep.",
    statement: "Puedo reordenar la oración con sujetos preparatorios it y there para fluidez",
    prerequisites: [ref("cleft-sentences")],
    x: 11,
    y: 1,
    source: "EGP-C1-PREP-SUBJ",
  },
  {
    slug: "unreal-past",
    title: "Pasado irreal",
    statement: "Puedo usar el pasado con valor irreal tras it's time, would rather y as if",
    prerequisites: [ref("wish-if-only")],
    x: 8,
    y: 2,
    source: "EGP-C1-UNREAL-PAST",
  },
  {
    slug: "complex-gerund-infinitive",
    title: "Ger./inf. complejo",
    statement: "Puedo usar formas perfectas y pasivas de gerundio e infinitivo",
    prerequisites: [ref("gerund-infinitive-full")],
    x: 13,
    y: 2,
    source: "EGP-C1-GERINF-COMPLEX",
  },
  {
    slug: "noun-preposition-collocations",
    title: "Colocaciones",
    statement: "Puedo usar colocaciones frecuentes de sustantivo más preposición",
    prerequisites: [ref("modals-deduction")],
    x: 14,
    y: 2,
    source: "EGP-C1-COLLOCATIONS",
  },
];

const CHALLENGE: Item = {
  id: PHASE_5_CHALLENGE_ID,
  dimensionId: SPEAKING,
  phaseId: PHASE_5,
  kind: "phaseChallenge",
  challengedPhaseId: PHASE_5,
  title: "Desafío C1",
  statement:
    "Puedo escribir y hablar con precisión y registro académico, usando inversión, cleft y cláusulas de participio con naturalidad",
  directPrerequisiteIds: [],
  softPrerequisiteIds: [],
  subSkills: [
    { id: "academic-register", description: "Sostener el registro académico por escrito" },
    { id: "cohesion", description: "Cohesionar el discurso con marcadores y elipsis" },
    { id: "precision", description: "Focalizar con cleft e inversión sin forzar" },
  ],
  evidenceRequirements: [
    {
      id: requirementId("challenge-5#assessment"),
      type: "writtenProduction",
      description:
        "Texto académico C1 + defensa oral, corregidos por un hablante competente por precisión, cohesión y registro",
      verifier: tutor,
    },
  ],
  source: {
    kind: "cefr",
    reference: "CEFR C1 production descriptors",
    url: "https://www.coe.int/en/web/common-european-framework-reference-languages",
  },
  position: { x: gridUnit(8), y: gridUnit(3 + Y_OFFSET) },
  lifecycle: { state: "active" },
};

export const PHASE_5_ITEMS: readonly Item[] = [...SPECS.map(build), CHALLENGE];
