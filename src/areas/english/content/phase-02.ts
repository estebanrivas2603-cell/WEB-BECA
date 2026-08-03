/**
 * English — Phase 2: Comunicación básica (A1 pleno → A2).
 *
 * The pedagogical cut is the past simple: the first system with irregular morphology and
 * its own auxiliary (`did`). Up to Phase 1 everything was built on `to be` and the present.
 *
 * Content, not code: every item carries the source it was transcribed from, an item-specific
 * evidence description, and a real verifier — no evidence-debt placeholder. Inventory and
 * ordering: docs/investigacion/ingles.md §4 (Fase 2).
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
export const PHASE_2 = phaseId("english.phase-2");
export const PHASE_2_CHALLENGE_ID = itemId("english.grammar.challenge-2");

const ref = (suffix: string): ItemId => itemId(`english.grammar.${suffix}`);
/** Cross-phase prerequisites reference Phase 1 items by their existing ids. */
const p1 = (suffix: string): ItemId => itemId(`english.grammar.${suffix}`);

const exercises: Verifier = { kind: "answerKey", reference: "test-english.com A2" };
const tutor: Verifier = { kind: "person", who: "hablante competente (tutor)" };

// Phase 2 sits below Phase 1 in the shared grid. Phase 1 occupies rows 0–5, so Phase 2
// rows are offset by this amount to avoid E13 position collisions across the area.
const Y_OFFSET = 13;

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
  phaseId: PHASE_2,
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
      description: `Resolver 20 ejercicios de "${title}" en test-english.com (nivel A2) con al menos 18 correctas`,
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
    slug: "was-were",
    title: "Was / were",
    statement: "Puedo usar was y were para hablar de estados y ubicaciones en el pasado",
    prerequisites: [p1("to-be-affirmative")],
    x: 5,
    y: 0,
    source: "EGP-A2-PAST-BE",
  },
  {
    slug: "past-simple-regular",
    title: "Pasado regular",
    statement: "Puedo narrar hechos completados con verbos regulares terminados en -ed",
    prerequisites: [p1("present-simple-affirmative"), ref("was-were")],
    x: 4,
    y: 2,
    source: "EGP-A2-PAST-REG",
  },
  {
    slug: "past-simple-irregular",
    title: "Pasado irregular",
    statement: "Puedo usar las formas de pasado de 20 verbos irregulares frecuentes",
    prerequisites: [ref("past-simple-regular")],
    x: 0,
    y: 4,
    source: "EGP-A2-PAST-IRREG",
  },
  {
    slug: "past-simple-negative-questions",
    title: "Pasado − / ?",
    statement: "Puedo negar y preguntar en pasado con didn't y did devolviendo el verbo a su base",
    prerequisites: [ref("past-simple-irregular"), p1("present-simple-questions")],
    // x7 aligns with the present-simple-questions anchor so its incoming edge is a clean
    // vertical instead of cutting down through the x5 past-tense stack.
    x: 0,
    y: 6,
    source: "EGP-A2-PAST-NEG-Q",
  },
  {
    slug: "past-continuous",
    title: "Pasado continuo",
    statement: "Puedo describir acciones en curso en el pasado con was/were + -ing",
    prerequisites: [ref("was-were"), p1("present-continuous")],
    // x2 keeps the present-continuous→past-continuous edge clear of the x3 was-were node.
    x: 3,
    y: 2,
    source: "EGP-A2-PAST-CONT",
  },
  {
    slug: "going-to",
    title: "Be going to",
    statement: "Puedo hablar de planes e intenciones con be going to",
    // to-be-affirmative is dropped: present-continuous already requires it, so the
    // direct edge gated nothing and only added a line to follow.
    prerequisites: [p1("present-continuous")],
    x: 2,
    y: 0,
    source: "EGP-A2-FUT-GOINGTO",
  },
  {
    slug: "will",
    title: "Will / shall",
    statement: "Puedo hacer predicciones, ofertas y decisiones espontáneas con will",
    prerequisites: [p1("present-simple-affirmative")],
    // x11 clears the adjectives anchor (x10), which is drawn because comparatives needs it.
    x: 6,
    y: 0,
    source: "EGP-A2-FUT-WILL",
  },
  {
    slug: "will-vs-going-to",
    title: "Will o going to",
    statement: "Puedo elegir entre will y be going to según predicción, plan o decisión",
    prerequisites: [ref("will"), ref("going-to")],
    x: 2,
    y: 2,
    source: "EGP-A2-FUT-CONTRAST",
  },
  {
    slug: "comparatives",
    title: "Comparativos",
    statement: "Puedo comparar dos cosas con -er than y more ... than",
    prerequisites: [p1("adjectives")],
    x: 0,
    y: 0,
    source: "EGP-A2-COMP",
  },
  {
    slug: "superlatives",
    title: "Superlativos",
    statement: "Puedo expresar el grado máximo con the -est y the most",
    prerequisites: [ref("comparatives")],
    x: 0,
    y: 2,
    source: "EGP-A2-SUPER",
  },
  {
    slug: "countable-uncountable",
    title: "Contables",
    statement: "Puedo distinguir contables de incontables y usar a, some y any",
    prerequisites: [p1("articles-plurals")],
    x: 1,
    y: 0,
    source: "EGP-A2-COUNT",
  },
  {
    slug: "quantifiers",
    title: "Cuantificadores",
    statement: "Puedo cuantificar con much, many, a lot of, little y few",
    prerequisites: [ref("countable-uncountable")],
    x: 1,
    y: 2,
    source: "EGP-A2-QUANT",
  },
  {
    slug: "have-to-must",
    title: "Have to / must",
    statement: "Puedo expresar obligación y necesidad con have to y must",
    prerequisites: [p1("can")],
    x: 4,
    y: 0,
    source: "EGP-A2-MODAL-OBL",
  },
  {
    slug: "should",
    title: "Should",
    statement: "Puedo dar consejos y recomendaciones con should y shouldn't",
    prerequisites: [p1("can")],
    x: 3,
    y: 0,
    source: "EGP-A2-MODAL-ADVICE",
  },
  {
    slug: "used-to",
    title: "Used to",
    statement: "Puedo hablar de hábitos y estados pasados que ya no ocurren con used to",
    prerequisites: [ref("past-simple-irregular")],
    x: 1,
    y: 6,
    source: "EGP-A2-USEDTO",
  },
];

const CHALLENGE: Item = {
  id: PHASE_2_CHALLENGE_ID,
  dimensionId: SPEAKING,
  phaseId: PHASE_2,
  kind: "phaseChallenge",
  challengedPhaseId: PHASE_2,
  title: "Desafío A2",
  statement:
    "Puedo narrar una historia de 5 minutos en pasado y hablar de mis planes futuros usando pasado simple, be going to, will y comparativos",
  // Computed from the phase — never authored by hand.
  directPrerequisiteIds: [],
  softPrerequisiteIds: [],
  subSkills: [
    { id: "narrate-past", description: "Narrar una experiencia pasada con secuencia coherente" },
    { id: "future-plans", description: "Describir planes con be going to y will" },
    { id: "compare", description: "Comparar opciones con comparativos y superlativos" },
  ],
  evidenceRequirements: [
    {
      id: requirementId("challenge-2#recording"),
      type: "audioProduction",
      description:
        "Grabación de una narración en pasado de 5 minutos + planes futuros, corregida por un hablante competente",
      verifier: tutor,
    },
  ],
  source: {
    kind: "cefr",
    reference: "CEFR A2 spoken production descriptors",
    url: "https://www.coe.int/en/web/common-european-framework-reference-languages",
  },
  position: { x: gridUnit(7), y: gridUnit(5 + Y_OFFSET) },
  lifecycle: { state: "active" },
};

export const PHASE_2_ITEMS: readonly Item[] = [...SPECS.map(build), CHALLENGE];
