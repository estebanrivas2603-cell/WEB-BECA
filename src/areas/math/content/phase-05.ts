/**
 * Mathematics — Phase 5: Discreta y análisis.
 *
 * The cut of discrete reasoning (docs/investigacion/matematicas.md §4): combinatorics and
 * probability use a different kind of thinking — counting without enumerating. Sequences and
 * statistics complete the exam's terminal scope.
 *
 * Phase 5 carries the terminal MEXT milestone (§6): the full published MEXT Matemática A
 * exam. This is the honest terminal node of the whole area — public, with an answer key,
 * producing a number that does not depend on anyone's opinion.
 */

import type { ExternalCheck, Item, ItemId, Verifier } from "../../../knowledge-space/index.js";
import { gridUnit, itemId, phaseId, requirementId } from "../../../knowledge-space/index.js";
import { CORE } from "./phase-01.js";
import { PHASE_4_CHALLENGE_ID } from "./phase-04.js";

export const PHASE_5 = phaseId("math.phase-5");
export const PHASE_5_CHALLENGE_ID = itemId("math.discrete.challenge-5");
export const MEXT_MILESTONE_ID = itemId("math.discrete.mext-milestone");

const ref = (suffix: string): ItemId => itemId(`math.discrete.${suffix}`);

const key: Verifier = { kind: "answerKey", reference: "clave de respuestas del set de práctica" };

type Spec = {
  readonly slug: string;
  readonly title: string;
  readonly statement: string;
  readonly prerequisites: readonly ItemId[];
  readonly x: number;
  readonly y: number;
  readonly source: string;
  readonly evidence: string;
};

const build = (spec: Spec): Item => ({
  id: ref(spec.slug),
  dimensionId: CORE,
  phaseId: PHASE_5,
  kind: "skill",
  title: spec.title,
  statement: spec.statement,
  directPrerequisiteIds: spec.prerequisites,
  softPrerequisiteIds: [],
  subSkills: [],
  evidenceRequirements: [
    {
      id: requirementId(`${spec.slug}#exercises`),
      type: "exerciseSet",
      description: spec.evidence,
      verifier: key,
    },
  ],
  source: { kind: "aleks", reference: spec.source },
  position: { x: gridUnit(spec.x), y: gridUnit(spec.y) },
  lifecycle: { state: "active" },
});

const SPECS: readonly Spec[] = [
  {
    slug: "sequences",
    title: "Sucesiones",
    statement:
      "Puedo identificar el patrón de una sucesión y escribir su término general a partir de los primeros términos",
    prerequisites: [PHASE_4_CHALLENGE_ID],
    x: 2,
    y: 27,
    source: "ALEKS — Sequences and patterns",
    evidence:
      "Resolver 15 ejercicios de identificación de patrón y término general de sucesiones contra la clave",
  },
  {
    slug: "arithmetic-progressions",
    title: "Prog. aritméticas",
    statement:
      "Puedo calcular término general y suma de una progresión aritmética a partir de datos parciales",
    prerequisites: [ref("sequences")],
    x: 1,
    y: 28,
    source: "ALEKS — Arithmetic sequences",
    evidence:
      "Resolver 15 problemas de progresiones aritméticas (término y suma) y contrastarlos con la clave",
  },
  {
    slug: "geometric-progressions",
    title: "Prog. geométricas",
    statement:
      "Puedo calcular término general y suma finita de una progresión geométrica identificando la razón",
    prerequisites: [ref("sequences")],
    x: 3,
    y: 28,
    source: "ALEKS — Geometric sequences",
    evidence:
      "Resolver 15 problemas de progresiones geométricas (término y suma) y contrastarlos con la clave",
  },
  {
    slug: "counting-principles",
    title: "Principios de conteo",
    statement:
      "Puedo aplicar el principio de multiplicación y de suma para contar configuraciones sin enumerar",
    prerequisites: [PHASE_4_CHALLENGE_ID],
    x: 6,
    y: 27,
    source: "ALEKS — Fundamental counting principle",
    evidence:
      "Resolver 15 problemas de conteo aplicando principios de multiplicación y suma contra la clave",
  },
  {
    slug: "permutations",
    title: "Permutaciones",
    statement:
      "Puedo contar permutaciones (con y sin repetición) usando la fórmula adecuada al caso",
    prerequisites: [ref("counting-principles")],
    x: 5,
    y: 28,
    source: "ALEKS — Permutations",
    evidence:
      "Resolver 15 problemas de permutaciones (con y sin repetición) y contrastarlos con la clave",
  },
  {
    slug: "combinations",
    title: "Combinaciones",
    statement:
      "Puedo distinguir combinaciones de permutaciones y aplicar la fórmula adecuada según el caso",
    prerequisites: [ref("permutations")],
    x: 7,
    y: 28,
    source: "ALEKS — Combinations",
    evidence:
      "Resolver 15 problemas de combinaciones distinguiéndolas de permutaciones contra la clave",
  },
  {
    slug: "probability-basic",
    title: "Probabilidad",
    statement:
      "Puedo calcular probabilidad como cociente de conteos favorables sobre casos totales",
    prerequisites: [ref("combinations")],
    x: 6,
    y: 29,
    source: "ALEKS — Basic probability",
    evidence:
      "Resolver 20 problemas de probabilidad clásica (dados, cartas, urnas) contra la clave",
  },
  {
    slug: "conditional-probability",
    title: "Prob. condicional",
    statement:
      "Puedo calcular probabilidad condicional y aplicar el teorema de la probabilidad total y de Bayes",
    prerequisites: [ref("probability-basic")],
    x: 6,
    y: 30,
    source: "ALEKS — Conditional probability",
    evidence: "Resolver 15 problemas de probabilidad condicional, total y Bayes contra la clave",
  },
  {
    slug: "descriptive-statistics",
    title: "Estad. descriptiva",
    statement:
      "Puedo calcular media, mediana, moda, varianza y desviación estándar de un conjunto de datos",
    prerequisites: [PHASE_4_CHALLENGE_ID],
    x: 10,
    y: 27,
    source: "ALEKS — Descriptive statistics",
    evidence:
      "Resolver 15 ejercicios de estadísticos de tendencia central y dispersión contra la clave",
  },
  {
    slug: "data-representation",
    title: "Repr. de datos",
    statement:
      "Puedo leer y construir histogramas, diagramas de caja y de dispersión respondiendo preguntas de contexto",
    prerequisites: [ref("descriptive-statistics")],
    x: 10,
    y: 28,
    source: "ALEKS — Data displays",
    evidence:
      "Contestar 15 preguntas sobre histogramas, diagramas de caja y dispersión contra la clave",
  },
];

// Terminal milestone: the full published MEXT Matemática A exam (§6). This is the honest
// terminal node of the whole area — public, has an answer key, produces a number that does
// not depend on anyone's opinion.
const MEXT_CHECK: ExternalCheck = {
  name: "Examen MEXT — Matemática A",
  description:
    "Examen MEXT Matemática A publicado, corregido contra la clave publicada y puntuado.",
};

const MEXT_MILESTONE: Item = {
  id: MEXT_MILESTONE_ID,
  dimensionId: CORE,
  phaseId: PHASE_5,
  kind: "milestone",
  externalCheck: MEXT_CHECK,
  title: "Hito: examen MEXT",
  statement:
    "Puedo aprobar un examen MEXT Matemática A publicado con un puntaje suficiente para la postulación",
  directPrerequisiteIds: [
    ref("conditional-probability"),
    ref("data-representation"),
    ref("arithmetic-progressions"),
    ref("geometric-progressions"),
  ],
  softPrerequisiteIds: [],
  subSkills: [],
  evidenceRequirements: [
    {
      id: requirementId("mext-milestone#exam"),
      type: "exerciseSet",
      description:
        "Aprobar un examen MEXT Matemática A publicado completo con ≥ 80% de puntaje contra la clave",
      verifier: {
        kind: "pastExam",
        reference: "MEXT Matemática A — examen publicado completo",
        minScore: 80,
      },
    },
  ],
  source: { kind: "mextExam", reference: "MEXT Matemática A — examen publicado" },
  position: { x: gridUnit(6), y: gridUnit(31) },
  lifecycle: { state: "active" },
};

const CHALLENGE: Item = {
  id: PHASE_5_CHALLENGE_ID,
  dimensionId: CORE,
  phaseId: PHASE_5,
  kind: "phaseChallenge",
  challengedPhaseId: PHASE_5,
  title: "Desafío: discreta y análisis",
  statement:
    "Puedo resolver problemas de conteo, probabilidad y estadística conectando principios de las tres fases anteriores",
  directPrerequisiteIds: [],
  softPrerequisiteIds: [],
  subSkills: [
    { id: "count", description: "Contar sin enumerar aplicando el principio adecuado" },
    { id: "compute", description: "Calcular probabilidades y estadísticos sin errores" },
    { id: "interpret", description: "Interpretar el resultado en los términos del problema" },
  ],
  evidenceRequirements: [
    {
      id: requirementId("challenge-5#assessment"),
      type: "exerciseSet",
      description:
        "Aprobar un set integrador de 20 problemas de discreta y análisis con ≥ 90% de aciertos contra la clave",
      verifier: {
        kind: "pastExam",
        reference: "set integrador de discreta y análisis con clave",
        minScore: 90,
      },
    },
  ],
  source: { kind: "mextExam", reference: "MEXT Matemática A — discreta y análisis" },
  position: { x: gridUnit(6), y: gridUnit(32) },
  lifecycle: { state: "active" },
};

export const PHASE_5_ITEMS: readonly Item[] = [...SPECS.map(build), MEXT_MILESTONE, CHALLENGE];
