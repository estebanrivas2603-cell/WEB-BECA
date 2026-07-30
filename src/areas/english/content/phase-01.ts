/**
 * English — Phase 1: Fundamentos.
 *
 * Content, not code: every item carries the source it was transcribed from. An item
 * without a source fails validation, which is what turns "nothing is placed
 * arbitrarily" into a structural guarantee.
 *
 * Inventory and ordering: docs/investigacion/ingles.md §4.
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
export const PHASE_1 = phaseId("english.phase-1");

const ref = (suffix: string): ItemId => itemId(`english.grammar.${suffix}`);

const exercises: Verifier = { kind: "answerKey", reference: "test-english.com A1" };
const tutor: Verifier = { kind: "person", who: "tutor o hablante competente" };

type Spec = {
  readonly slug: string;
  readonly title: string;
  readonly statement: string;
  readonly prerequisites: readonly string[];
  readonly x: number;
  readonly y: number;
  readonly source: string;
};

const build = ({ slug, title, statement, prerequisites, x, y, source }: Spec): Item => ({
  id: ref(slug),
  dimensionId: GRAMMAR,
  phaseId: PHASE_1,
  kind: "skill",
  title,
  statement,
  directPrerequisiteIds: prerequisites.map(ref),
  softPrerequisiteIds: [],
  subSkills: [],
  evidenceRequirements: [
    {
      id: requirementId(`${slug}#exercises`),
      type: "exerciseSet",
      description: "Resolver 20 ejercicios con al menos 18 correctas",
      verifier: exercises,
    },
  ],
  source: {
    kind: "testEnglish",
    reference: source,
    url: `https://test-english.com/grammar-points/a1/${source}/`,
  },
  position: { x: gridUnit(x), y: gridUnit(y) },
  lifecycle: { state: "active" },
});

const SPECS: readonly Spec[] = [
  {
    slug: "pronouns",
    title: "Pronombres sujeto",
    statement: "Puedo identificar y usar I, you, he, she, it, we, they como sujeto",
    prerequisites: [],
    x: 2,
    y: 0,
    source: "possessive-adjectives",
  },
  {
    slug: "word-order",
    title: "Orden de la oración",
    statement: "Puedo ordenar sujeto, verbo y complemento en una oración simple",
    prerequisites: ["pronouns"],
    x: 2,
    y: 1,
    source: "basic-word-order-in-english",
  },
  {
    slug: "object-pronouns",
    title: "Pronombres objeto",
    statement: "Puedo distinguir me de I, him de he, y usarlos como objeto",
    prerequisites: ["pronouns"],
    x: 0,
    y: 2,
    source: "object-pronouns",
  },
  {
    slug: "to-be-affirmative",
    title: "To be: afirmativo",
    statement: "Puedo formar afirmaciones con am, is y are según el sujeto",
    prerequisites: ["word-order"],
    x: 1,
    y: 2,
    source: "present-simple-forms-of-to-be",
  },
  {
    slug: "articles-plurals",
    title: "Artículos y plurales",
    statement: "Puedo elegir entre a, an, the o ningún artículo, y formar plurales",
    prerequisites: ["word-order"],
    x: 3,
    y: 2,
    source: "a-an-plurals",
  },
  {
    slug: "to-be-negative",
    title: "To be: negativo",
    statement: "Puedo negar con am not, isn't y aren't",
    prerequisites: ["to-be-affirmative"],
    x: 0,
    y: 3,
    source: "present-simple-forms-of-to-be",
  },
  {
    slug: "to-be-questions",
    title: "To be: preguntas",
    statement: "Puedo invertir sujeto y verbo para preguntar con to be",
    prerequisites: ["to-be-affirmative"],
    x: 1,
    y: 3,
    source: "present-simple-forms-of-to-be",
  },
  {
    slug: "demonstratives",
    title: "This, that, these, those",
    statement: "Puedo señalar objetos cercanos y lejanos, en singular y plural",
    prerequisites: ["articles-plurals"],
    x: 3,
    y: 3,
    source: "this-that-these-those",
  },
  {
    slug: "adjectives",
    title: "Adjetivos",
    statement: "Puedo colocar adjetivos antes del sustantivo y después de to be",
    prerequisites: ["articles-plurals"],
    x: 4,
    y: 3,
    source: "adjectives",
  },
  {
    slug: "present-continuous",
    title: "Presente continuo",
    statement: "Puedo describir lo que ocurre ahora con to be + verbo terminado en -ing",
    prerequisites: ["to-be-affirmative"],
    x: 1,
    y: 4,
    source: "present-continuous",
  },
  {
    slug: "have-got",
    title: "Have got",
    statement: "Puedo expresar posesión con have got y has got",
    prerequisites: ["to-be-affirmative"],
    x: 2,
    y: 4,
    source: "have-got",
  },
  {
    slug: "there-is-are",
    title: "There is, there are",
    statement: "Puedo afirmar la existencia de algo en singular y plural",
    prerequisites: ["to-be-affirmative", "articles-plurals"],
    x: 3,
    y: 4,
    source: "there-is-there-are",
  },
  {
    slug: "prepositions",
    title: "Preposiciones de tiempo y lugar",
    statement: "Puedo elegir entre at, in y on según el tiempo o el lugar",
    prerequisites: ["articles-plurals"],
    x: 4,
    y: 4,
    source: "at-in-on-prepositions-time",
  },
  {
    slug: "can",
    title: "Can y can't",
    statement: "Puedo expresar habilidad y permiso con can y can't",
    prerequisites: ["word-order"],
    x: 0,
    y: 5,
    source: "can-cant",
  },
  {
    slug: "present-simple-affirmative",
    title: "Presente simple: afirmativo",
    statement: "Puedo formar afirmaciones en presente simple con la -s de tercera persona",
    prerequisites: ["word-order"],
    x: 2,
    y: 5,
    source: "present-simple",
  },
  {
    slug: "conjunctions",
    title: "Conjunciones",
    statement: "Puedo unir ideas con and, but, or, so y because",
    prerequisites: ["word-order"],
    x: 5,
    y: 5,
    source: "conjunctions_and-but-or-so-because",
  },
  {
    slug: "imperative",
    title: "Imperativo",
    statement: "Puedo dar instrucciones y órdenes en afirmativo y negativo",
    prerequisites: ["word-order"],
    x: 0,
    y: 6,
    source: "imperative-sit-dont-talk",
  },
  {
    slug: "present-simple-negative",
    title: "Presente simple: negativo",
    statement: "Puedo negar con don't y doesn't devolviendo el verbo a su forma base",
    prerequisites: ["present-simple-affirmative"],
    x: 1,
    y: 6,
    source: "present-simple",
  },
  {
    slug: "present-simple-questions",
    title: "Presente simple: preguntas",
    statement: "Puedo preguntar con do y does en el orden correcto",
    prerequisites: ["present-simple-affirmative"],
    x: 2,
    y: 6,
    source: "present-simple",
  },
  {
    slug: "frequency-adverbs",
    title: "Adverbios de frecuencia",
    statement: "Puedo colocar always, usually y never en la posición correcta",
    prerequisites: ["present-simple-affirmative"],
    x: 3,
    y: 6,
    source: "adverbs-frequency",
  },
  {
    slug: "question-words",
    title: "Palabras interrogativas",
    statement: "Puedo preguntar con what, where, when, who, why y how",
    prerequisites: ["to-be-questions", "present-simple-questions"],
    x: 2,
    y: 7,
    source: "questions",
  },
  {
    slug: "present-simple-vs-continuous",
    title: "Simple o continuo",
    statement: "Puedo elegir entre presente simple y continuo según rutina o momento",
    prerequisites: ["present-simple-affirmative", "present-continuous"],
    x: 4,
    y: 7,
    source: "present-simple-present-continuous",
  },
];

const CHALLENGE: Item = {
  id: ref("challenge"),
  dimensionId: SPEAKING,
  phaseId: PHASE_1,
  kind: "phaseChallenge",
  challengedPhaseId: PHASE_1,
  title: "Desafío: conversación de 5 minutos",
  statement:
    "Puedo sostener una conversación de 5 minutos sobre mi rutina y mi entorno usando presente simple, presente continuo, preguntas y negaciones",
  // Computed from the phase. Authoring these by hand is what used to break progress
  // whenever a new item joined the phase.
  directPrerequisiteIds: [],
  softPrerequisiteIds: [],
  subSkills: [
    { id: "routine", description: "Describir mi rutina diaria" },
    { id: "surroundings", description: "Describir lo que ocurre a mi alrededor ahora" },
    { id: "ask", description: "Hacer al menos cinco preguntas" },
    { id: "deny", description: "Negar y corregir información" },
  ],
  evidenceRequirements: [
    {
      id: requirementId("challenge#recording"),
      type: "audioProduction",
      description: "Grabación de 5 minutos de conversación, corregida por un hablante competente",
      verifier: tutor,
    },
  ],
  source: {
    kind: "other",
    reference: "diseño propio",
    note: "Desafío integrador definido en docs/investigacion/ingles.md §4",
  },
  position: { x: gridUnit(2), y: gridUnit(8) },
  lifecycle: { state: "active" },
};

export const PHASE_1_ITEMS: readonly Item[] = [...SPECS.map(build), CHALLENGE];
export const PHASE_1_CHALLENGE_ID = CHALLENGE.id;
