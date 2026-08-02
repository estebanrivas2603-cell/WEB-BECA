/**
 * Mathematics — Phase 1: Aritmética.
 *
 * The cleanest area of the three (docs/investigacion/matematicas.md): a single `core`
 * dimension and a free, perfect verifier — every exercise has an answer key, so `answerKey`
 * covers the whole area with no human corrector and no ambiguity. `selfAssessed` must never
 * appear here: if you cannot produce the key, the item is ill-defined.
 *
 * Phase 1 is arithmetic. Per §5, fractions are the highest-criticality node of the area — a
 * gap there surfaces four phases later as "I don't understand trigonometry" and nobody makes
 * the connection. So the tree makes fractions an explicit, gated node, not an afterthought.
 */

import type { ExternalCheck, Item, ItemId, Verifier } from "../../../knowledge-space/index.js";
import {
  dimensionId,
  gridUnit,
  itemId,
  phaseId,
  requirementId,
} from "../../../knowledge-space/index.js";

export const CORE = dimensionId("core");
export const PHASE_1 = phaseId("math.phase-1");
export const PHASE_1_CHALLENGE_ID = itemId("math.arithmetic.challenge-1");

const ref = (suffix: string): ItemId => itemId(`math.arithmetic.${suffix}`);

// The area's verifier is the answer key — free, deterministic, unambiguous (§7).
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
  phaseId: PHASE_1,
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
    slug: "integer-operations",
    title: "Operaciones",
    statement: "Puedo sumar, restar, multiplicar y dividir enteros con y sin signo sin calculadora",
    prerequisites: [],
    x: 4,
    y: 0,
    source: "ALEKS — Whole numbers and integers",
    evidence:
      "Resolver 30 operaciones combinadas con enteros con signo y verificarlas contra la clave",
  },
  {
    slug: "fractions",
    title: "Fracciones",
    statement: "Puedo operar con fracciones (sumar, restar, multiplicar, dividir, simplificar)",
    prerequisites: [ref("integer-operations")],
    x: 1,
    y: 1,
    source: "ALEKS — Fractions",
    evidence:
      "Resolver 25 operaciones con fracciones de distinto denominador y contrastarlas con la clave",
  },
  {
    slug: "decimals",
    title: "Decimales",
    statement: "Puedo operar con decimales y convertirlos a y desde fracciones",
    prerequisites: [ref("integer-operations")],
    x: 3,
    y: 1,
    source: "ALEKS — Decimals",
    evidence:
      "Resolver 20 operaciones con decimales y 10 conversiones fracción↔decimal contra la clave",
  },
  {
    slug: "order-of-operations",
    title: "Jerarquía",
    statement: "Puedo aplicar la jerarquía de operaciones (paréntesis, potencias, producto, suma)",
    prerequisites: [ref("integer-operations")],
    x: 5,
    y: 1,
    source: "ALEKS — Order of operations",
    evidence:
      "Resolver 20 expresiones con paréntesis y potencias anidadas y verificar el orden contra la clave",
  },
  {
    slug: "powers",
    title: "Potencias",
    statement: "Puedo operar con potencias de exponente entero y aplicar sus propiedades",
    prerequisites: [ref("integer-operations")],
    x: 7,
    y: 1,
    source: "ALEKS — Exponents",
    evidence:
      "Resolver 20 ejercicios de propiedades de potencias (producto, cociente, potencia de potencia) contra la clave",
  },
  {
    slug: "percentages",
    title: "Porcentajes",
    statement: "Puedo calcular porcentajes, aumentos, descuentos y el todo a partir de una parte",
    prerequisites: [ref("fractions"), ref("decimals")],
    x: 2,
    y: 2,
    source: "ALEKS — Percents",
    evidence:
      "Resolver 20 problemas de porcentaje (parte, todo, variación) y verificarlos contra la clave",
  },
  {
    slug: "roots",
    title: "Raíces",
    statement: "Puedo calcular raíces cuadradas y cúbicas exactas y estimar las inexactas",
    prerequisites: [ref("powers")],
    x: 7,
    y: 2,
    source: "ALEKS — Roots and radicals",
    evidence:
      "Resolver 15 ejercicios de raíces exactas y 5 estimaciones de raíces inexactas contra la clave",
  },
];

// External milestone: a timed self-administered exam with answer key (§6). The verifier is a
// past-exam-style score, not self-assessment — arithmetic is where the learner CAN be their
// own verifier without risk, because a wrong answer is caught by the key.
const SOLID_CHECK: ExternalCheck = {
  name: "Aritmética sólida",
  description: "Examen propio cronometrado de aritmética, corregido contra la clave de respuestas.",
};

const SOLID_MILESTONE: Item = {
  id: ref("solid-arithmetic"),
  dimensionId: CORE,
  phaseId: PHASE_1,
  kind: "milestone",
  externalCheck: SOLID_CHECK,
  title: "Hito: aritmética sólida",
  statement: "Puedo operar con números racionales sin calculadora, con seguridad y en tiempo",
  directPrerequisiteIds: [ref("percentages"), ref("order-of-operations"), ref("roots")],
  softPrerequisiteIds: [],
  subSkills: [],
  evidenceRequirements: [
    {
      id: requirementId("solid-arithmetic#exam"),
      type: "exerciseSet",
      description:
        "Aprobar un examen cronometrado de 40 ítems de aritmética con ≥ 90% contra la clave",
      verifier: {
        kind: "pastExam",
        reference: "examen propio de aritmética con clave",
        minScore: 90,
      },
    },
  ],
  source: { kind: "mextExam", reference: "MEXT Matemática A — sección de aritmética" },
  position: { x: gridUnit(4), y: gridUnit(3) },
  lifecycle: { state: "active" },
};

const CHALLENGE: Item = {
  id: PHASE_1_CHALLENGE_ID,
  dimensionId: CORE,
  phaseId: PHASE_1,
  kind: "phaseChallenge",
  challengedPhaseId: PHASE_1,
  title: "Desafío: aritmética completa",
  statement:
    "Puedo resolver problemas de aritmética de varios pasos mezclando fracciones, porcentajes y potencias",
  directPrerequisiteIds: [],
  softPrerequisiteIds: [],
  subSkills: [
    {
      id: "mixed-problems",
      description: "Resolver problemas que combinan varias operaciones en un solo enunciado",
    },
    { id: "no-calculator", description: "Operar sin calculadora manteniendo la precisión" },
  ],
  evidenceRequirements: [
    {
      id: requirementId("challenge-1#assessment"),
      type: "exerciseSet",
      description:
        "Resolver 15 problemas de aritmética de varios pasos con ≥ 90% de aciertos contra la clave",
      verifier: {
        kind: "pastExam",
        reference: "set integrador de aritmética con clave",
        minScore: 90,
      },
    },
  ],
  source: { kind: "mextExam", reference: "MEXT Matemática A — aritmética integrada" },
  position: { x: gridUnit(4), y: gridUnit(4) },
  lifecycle: { state: "active" },
};

export const PHASE_1_ITEMS: readonly Item[] = [...SPECS.map(build), SOLID_MILESTONE, CHALLENGE];
