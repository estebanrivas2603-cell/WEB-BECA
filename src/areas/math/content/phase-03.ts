/**
 * Mathematics — Phase 3: Álgebra y funciones.
 *
 * The cut of degree two (docs/investigacion/matematicas.md §4): the quadratic is the first
 * content that cannot be solved by mechanical procedure — factorisation, completing the square
 * and understanding roots demand real reasoning. It is also where equations meet functions,
 * so the axis of representation shifts (§4 cut Fase 3/Fase 4).
 *
 * Phase 3 carries the milestone "Álgebra funcional" (§6): the algebra section of a published
 * MEXT exam. Root prerequisite is the Phase-2 challenge.
 */

import type { ExternalCheck, Item, ItemId, Verifier } from "../../../knowledge-space/index.js";
import { gridUnit, itemId, phaseId, requirementId } from "../../../knowledge-space/index.js";
import { CORE } from "./phase-01.js";
import { PHASE_2_CHALLENGE_ID } from "./phase-02.js";

export const PHASE_3 = phaseId("math.phase-3");
export const PHASE_3_CHALLENGE_ID = itemId("math.functions.challenge-3");
export const ALGEBRA_MILESTONE_ID = itemId("math.functions.algebra-milestone");

const ref = (suffix: string): ItemId => itemId(`math.functions.${suffix}`);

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
  phaseId: PHASE_3,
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
    slug: "polynomials",
    title: "Polinomios",
    statement:
      "Puedo sumar, restar y multiplicar polinomios y reconocer productos notables sin errores",
    prerequisites: [PHASE_2_CHALLENGE_ID],
    x: 2,
    y: 12,
    source: "ALEKS — Polynomial operations",
    evidence:
      "Resolver 20 ejercicios de suma, resta y multiplicación de polinomios (incluidos productos notables) contra la clave",
  },
  {
    slug: "factoring-common",
    title: "Factor común",
    statement:
      "Puedo factorizar sacando factor común y por agrupación en polinomios de varios términos",
    prerequisites: [ref("polynomials")],
    x: 1,
    y: 13,
    source: "ALEKS — Factoring by grouping",
    evidence:
      "Factorizar 20 polinomios sacando factor común o por agrupación y verificarlos contra la clave",
  },
  {
    slug: "factoring-quadratic",
    title: "Factorizar trinomio",
    statement:
      "Puedo factorizar trinomios de la forma ax²+bx+c usando el método adecuado para cada caso",
    prerequisites: [ref("factoring-common")],
    x: 3,
    y: 13,
    source: "ALEKS — Factoring quadratics",
    evidence:
      "Factorizar 20 trinomios cuadráticos (con y sin coeficiente principal distinto de 1) contra la clave",
  },
  {
    slug: "quadratic-equations",
    title: "Ec. cuadrática",
    statement:
      "Puedo resolver una ecuación cuadrática por factorización, completando el cuadrado y con la fórmula general",
    prerequisites: [ref("factoring-quadratic")],
    x: 3,
    y: 14,
    source: "ALEKS — Solving quadratic equations",
    evidence:
      "Resolver 20 ecuaciones cuadráticas con al menos dos métodos distintos y contrastarlas con la clave",
  },
  {
    slug: "cartesian-plane",
    title: "Plano cartesiano",
    statement:
      "Puedo ubicar puntos, calcular distancia y punto medio en el plano cartesiano con precisión",
    prerequisites: [PHASE_2_CHALLENGE_ID],
    x: 6,
    y: 12,
    source: "ALEKS — Cartesian plane",
    evidence:
      "Resolver 15 ejercicios de ubicación de puntos, distancia y punto medio contra la clave",
  },
  {
    slug: "linear-function",
    title: "Función lineal",
    statement:
      "Puedo identificar pendiente e intercepto, y graficar una función lineal a partir de su ecuación",
    prerequisites: [ref("cartesian-plane")],
    x: 6,
    y: 13,
    source: "ALEKS — Linear functions",
    evidence:
      "Graficar 15 funciones lineales dadas y leer pendiente e intercepto en su gráfica contra la clave",
  },
  {
    slug: "quadratic-function",
    title: "Función cuadrática",
    statement:
      "Puedo graficar una parábola identificando vértice, eje de simetría y raíces a partir de su ecuación",
    prerequisites: [ref("quadratic-equations"), ref("linear-function")],
    x: 5,
    y: 15,
    source: "ALEKS — Quadratic functions",
    evidence:
      "Graficar 15 parábolas identificando vértice, eje y raíces, y contrastarlas con la clave",
  },
  {
    slug: "function-basics",
    title: "Concepto de función",
    statement:
      "Puedo evaluar una función, leer su dominio y rango, y distinguir función de relación con una prueba de línea vertical",
    prerequisites: [ref("linear-function")],
    x: 8,
    y: 13,
    source: "ALEKS — Introduction to functions",
    evidence:
      "Resolver 15 ejercicios de evaluación, dominio, rango y prueba de línea vertical contra la clave",
  },
  {
    slug: "systems-quadratic-linear",
    title: "Sistemas no lineales",
    statement:
      "Puedo resolver un sistema formado por una ecuación lineal y una cuadrática por sustitución",
    prerequisites: [ref("quadratic-function")],
    x: 5,
    y: 16,
    source: "ALEKS — Systems with a linear and a quadratic equation",
    evidence:
      "Resolver 12 sistemas de una lineal y una cuadrática por sustitución y verificarlos contra la clave",
  },
  {
    slug: "graph-reading",
    title: "Lectura de gráfica",
    statement:
      "Puedo leer intersecciones, crecimiento y decrecimiento en la gráfica de una función",
    prerequisites: [ref("quadratic-function"), ref("function-basics")],
    x: 8,
    y: 15,
    source: "ALEKS — Reading graphs of functions",
    evidence:
      "Contestar 15 preguntas de lectura de gráfica (intersecciones, monotonía, extremos) contra la clave",
  },
];

// External milestone: the algebra section of a published MEXT exam (§6). This is the honest
// verification the area's design promises — a public exam with an answer key, no opinion.
const ALGEBRA_CHECK: ExternalCheck = {
  name: "Álgebra funcional",
  description:
    "Sección de álgebra de un examen MEXT publicado, corregida contra la clave publicada.",
};

const ALGEBRA_MILESTONE: Item = {
  id: ALGEBRA_MILESTONE_ID,
  dimensionId: CORE,
  phaseId: PHASE_3,
  kind: "milestone",
  externalCheck: ALGEBRA_CHECK,
  title: "Hito: álgebra funcional",
  statement:
    "Puedo aprobar la sección de álgebra de un examen MEXT publicado, incluidas cuadráticas y funciones",
  // quadratic-function is dropped: graph-reading already requires it, so naming both
  // gated nothing extra and drew a line that said nothing.
  directPrerequisiteIds: [ref("graph-reading")],
  softPrerequisiteIds: [],
  subSkills: [],
  evidenceRequirements: [
    {
      id: requirementId("algebra-milestone#exam"),
      type: "exerciseSet",
      description:
        "Aprobar la sección de álgebra de un examen MEXT publicado con ≥ 80% contra la clave",
      verifier: {
        kind: "pastExam",
        reference: "MEXT Matemática A — sección de álgebra",
        minScore: 80,
      },
    },
  ],
  source: { kind: "mextExam", reference: "MEXT Matemática A — álgebra funcional" },
  position: { x: gridUnit(6), y: gridUnit(17) },
  lifecycle: { state: "active" },
};

const CHALLENGE: Item = {
  id: PHASE_3_CHALLENGE_ID,
  dimensionId: CORE,
  phaseId: PHASE_3,
  kind: "phaseChallenge",
  challengedPhaseId: PHASE_3,
  title: "Desafío: álgebra y funciones",
  statement:
    "Puedo modelar una situación con una función lineal o cuadrática y responder preguntas sobre su gráfica",
  directPrerequisiteIds: [],
  softPrerequisiteIds: [],
  subSkills: [
    { id: "model", description: "Modelar la situación con la función adecuada" },
    { id: "solve", description: "Resolver la ecuación asociada al problema" },
    { id: "graph", description: "Leer la gráfica y responder preguntas de contexto" },
  ],
  evidenceRequirements: [
    {
      id: requirementId("challenge-3#assessment"),
      type: "exerciseSet",
      description:
        "Aprobar un set integrador de 20 problemas de álgebra y funciones con ≥ 90% de aciertos contra la clave",
      verifier: {
        kind: "pastExam",
        reference: "set integrador de álgebra y funciones con clave",
        minScore: 90,
      },
    },
  ],
  source: { kind: "mextExam", reference: "MEXT Matemática A — álgebra y funciones" },
  position: { x: gridUnit(6), y: gridUnit(18) },
  lifecycle: { state: "active" },
};

export const PHASE_3_ITEMS: readonly Item[] = [...SPECS.map(build), ALGEBRA_MILESTONE, CHALLENGE];
