/**
 * Mathematics — Phase 2: Álgebra elemental.
 *
 * The first conceptual discontinuity of the area (docs/investigacion/matematicas.md §4):
 * operating with letters instead of numbers. Same arithmetic laws, new object. Everything
 * here still has an answer key — the area's honesty guarantee holds (§7).
 *
 * Root prerequisite is the Phase-1 challenge (math.arithmetic.challenge-1): a learner
 * enters algebra only after arithmetic is solid.
 */

import type { Item, ItemId, Verifier } from "../../../knowledge-space/index.js";
import { gridUnit, itemId, phaseId, requirementId } from "../../../knowledge-space/index.js";
import { CORE, PHASE_1_CHALLENGE_ID } from "./phase-01.js";

export const PHASE_2 = phaseId("math.phase-2");
export const PHASE_2_CHALLENGE_ID = itemId("math.algebra.challenge-2");

const ref = (suffix: string): ItemId => itemId(`math.algebra.${suffix}`);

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
  phaseId: PHASE_2,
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
    slug: "algebraic-expressions",
    title: "Expresiones",
    statement: "Puedo sumar, restar y evaluar expresiones algebraicas sustituyendo variables",
    prerequisites: [PHASE_1_CHALLENGE_ID],
    x: 2,
    y: 6,
    source: "ALEKS — Algebraic expressions",
    evidence:
      "Resolver 25 ejercicios de simplificación y evaluación de expresiones algebraicas contra la clave",
  },
  {
    slug: "distributive-property",
    title: "Distributiva",
    statement:
      "Puedo aplicar la propiedad distributiva y agrupar términos semejantes correctamente",
    prerequisites: [ref("algebraic-expressions")],
    x: 4,
    y: 6,
    source: "ALEKS — Distributive property",
    evidence:
      "Resolver 20 ejercicios de distribución y agrupación de términos semejantes contra la clave",
  },
  {
    slug: "linear-equations-simple",
    title: "Ecuación ax=b",
    statement:
      "Puedo resolver una ecuación lineal de la forma ax = b transponiendo términos correctamente",
    prerequisites: [ref("algebraic-expressions")],
    x: 2,
    y: 7,
    source: "ALEKS — One-step and two-step linear equations",
    evidence:
      "Resolver 20 ecuaciones lineales de una y dos operaciones y contrastarlas con la clave",
  },
  {
    slug: "linear-equations-with-parens",
    title: "Ec. con paréntesis",
    statement:
      "Puedo resolver ecuaciones lineales que requieren aplicar la distributiva antes de despejar",
    prerequisites: [ref("distributive-property"), ref("linear-equations-simple")],
    x: 4,
    y: 7,
    source: "ALEKS — Linear equations with parentheses",
    evidence: "Resolver 20 ecuaciones con paréntesis en ambos miembros contra la clave",
  },
  {
    slug: "linear-inequalities",
    title: "Desigualdades",
    statement:
      "Puedo resolver desigualdades lineales cambiando el sentido al multiplicar por un negativo",
    prerequisites: [ref("linear-equations-simple")],
    x: 6,
    y: 7,
    source: "ALEKS — Linear inequalities",
    evidence:
      "Resolver 15 desigualdades lineales, incluidas las que requieren invertir el sentido, contra la clave",
  },
  {
    slug: "linear-equations-general",
    title: "Ec. ax+b=cx+d",
    statement:
      "Puedo resolver ecuaciones lineales con incógnita en ambos miembros llevándola a un lado",
    prerequisites: [ref("linear-equations-with-parens")],
    x: 3,
    y: 8,
    source: "ALEKS — Linear equations with variables on both sides",
    evidence:
      "Resolver 20 ecuaciones lineales con incógnita en ambos miembros y verificarlas contra la clave",
  },
  {
    slug: "linear-equations-with-fractions",
    title: "Ec. con fracciones",
    statement:
      "Puedo resolver ecuaciones lineales con denominadores multiplicando por el mínimo común múltiplo",
    // Fracciones son el nodo crítico del área (§5). La ecuación con denominadores es donde
    // se recogen los huecos de aritmética que se manifiestan como "no entiendo álgebra".
    // Pedagógicamente depende de fractions (§5: fracciones son el nodo crítico del área),
    // pero la dependencia queda impuesta por transitividad: linear-equations-general → …
    // → math.arithmetic.challenge-1 → aprobar Fase 1 = dominar fractions. Un edge directo
    // cross-phase sería redundante (A1) y agrega cruces al layout.
    prerequisites: [ref("linear-equations-general")],
    x: 5,
    y: 8,
    source: "ALEKS — Linear equations with fractions",
    evidence:
      "Resolver 15 ecuaciones lineales con denominadores multiplicando por el m.c.m., contra la clave",
  },
  {
    slug: "systems-of-equations-substitution",
    title: "Sistemas — sustitución",
    statement:
      "Puedo resolver un sistema lineal 2×2 por sustitución despejando una variable primero",
    prerequisites: [ref("linear-equations-general")],
    x: 7,
    y: 8,
    source: "ALEKS — Systems of linear equations by substitution",
    evidence: "Resolver 15 sistemas 2×2 por sustitución y verificarlos contra la clave",
  },
  {
    slug: "systems-of-equations-elimination",
    title: "Sistemas — eliminación",
    statement:
      "Puedo resolver un sistema lineal 2×2 por eliminación multiplicando las ecuaciones cuando hace falta",
    prerequisites: [ref("systems-of-equations-substitution")],
    x: 7,
    y: 9,
    source: "ALEKS — Systems of linear equations by elimination",
    evidence: "Resolver 15 sistemas 2×2 por eliminación y verificarlos contra la clave",
  },
  {
    slug: "word-problems-linear",
    title: "Problemas de aplicación",
    statement:
      "Puedo traducir un enunciado a ecuación o sistema lineal y resolverlo interpretando la respuesta",
    // linear-equations-general is dropped: systems-of-equations-substitution already
    // requires it, so the direct edge was redundant.
    prerequisites: [ref("systems-of-equations-substitution")],
    x: 4,
    y: 9,
    source: "ALEKS — Word problems with linear equations",
    evidence:
      "Resolver 15 problemas verbales de aplicación traduciendo a ecuación o sistema contra la clave",
  },
];

const CHALLENGE: Item = {
  id: PHASE_2_CHALLENGE_ID,
  dimensionId: CORE,
  phaseId: PHASE_2,
  kind: "phaseChallenge",
  challengedPhaseId: PHASE_2,
  title: "Desafío: álgebra elemental",
  statement:
    "Puedo traducir un problema a ecuación o sistema lineal y resolverlo con precisión aritmética",
  directPrerequisiteIds: [],
  softPrerequisiteIds: [],
  subSkills: [
    { id: "translate", description: "Traducir el enunciado a una ecuación o sistema" },
    { id: "solve", description: "Resolver el sistema sin errores aritméticos" },
    { id: "interpret", description: "Interpretar la solución en los términos del problema" },
  ],
  evidenceRequirements: [
    {
      id: requirementId("challenge-2#assessment"),
      type: "exerciseSet",
      description:
        "Aprobar un set integrador de 20 problemas de álgebra elemental con ≥ 90% de aciertos contra la clave",
      verifier: {
        kind: "pastExam",
        reference: "set integrador de álgebra elemental con clave",
        minScore: 90,
      },
    },
  ],
  source: { kind: "mextExam", reference: "MEXT Matemática A — álgebra elemental" },
  position: { x: gridUnit(4), y: gridUnit(10) },
  lifecycle: { state: "active" },
};

export const PHASE_2_ITEMS: readonly Item[] = [...SPECS.map(build), CHALLENGE];
