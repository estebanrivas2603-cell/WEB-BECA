/**
 * Mathematics — Phase 4: Geometría y trigonometría.
 *
 * The cut of representation change (docs/investigacion/matematicas.md §4): trigonometry
 * forces the learner to move between geometry, algebra and functions in a single problem.
 * Root prerequisites bridge two Phase-3 tracks: the challenge (algebra + functions solid)
 * plus polynomials/quadratic-equations feed the trig-identity work.
 *
 * Every skill still verifies with an answerKey; the phase carries no external milestone
 * (the terminal MEXT milestone sits in Phase 5).
 */

import type { Item, ItemId, Verifier } from "../../../knowledge-space/index.js";
import { gridUnit, itemId, phaseId, requirementId } from "../../../knowledge-space/index.js";
import { CORE } from "./phase-01.js";
import { PHASE_3_CHALLENGE_ID } from "./phase-03.js";

export const PHASE_4 = phaseId("math.phase-4");
export const PHASE_4_CHALLENGE_ID = itemId("math.geometry.challenge-4");

const ref = (suffix: string): ItemId => itemId(`math.geometry.${suffix}`);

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
  phaseId: PHASE_4,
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
    slug: "plane-figures",
    title: "Figuras planas",
    statement:
      "Puedo calcular perímetro y área de triángulos, cuadriláteros y círculos combinando figuras",
    prerequisites: [PHASE_3_CHALLENGE_ID],
    x: 2,
    y: 20,
    source: "ALEKS — Perimeter and area of plane figures",
    evidence:
      "Resolver 20 problemas de perímetro y área de figuras compuestas y verificarlos contra la clave",
  },
  {
    slug: "similar-triangles",
    title: "Semejanza",
    statement:
      "Puedo identificar triángulos semejantes y usar la razón de semejanza para calcular lados desconocidos",
    prerequisites: [ref("plane-figures")],
    x: 1,
    y: 21,
    source: "ALEKS — Similar triangles",
    evidence:
      "Resolver 15 problemas de semejanza calculando lados desconocidos y contrastarlos con la clave",
  },
  {
    slug: "pythagoras",
    title: "Pitágoras",
    statement:
      "Puedo aplicar el teorema de Pitágoras para calcular lados desconocidos en triángulos rectángulos",
    prerequisites: [ref("plane-figures")],
    x: 3,
    y: 21,
    source: "ALEKS — Pythagorean theorem",
    evidence:
      "Resolver 15 problemas de Pitágoras (directos y de aplicación) y contrastarlos con la clave",
  },
  {
    slug: "solid-figures",
    title: "Figuras sólidas",
    statement:
      "Puedo calcular área lateral, área total y volumen de prismas, cilindros, pirámides y esferas",
    prerequisites: [ref("plane-figures")],
    x: 5,
    y: 21,
    source: "ALEKS — Surface area and volume",
    evidence:
      "Resolver 15 problemas de área y volumen de figuras sólidas (incluidas compuestas) contra la clave",
  },
  {
    slug: "trig-ratios",
    title: "Razones trig.",
    statement:
      "Puedo calcular seno, coseno y tangente en un triángulo rectángulo y usarlos para hallar lados o ángulos",
    prerequisites: [ref("similar-triangles"), ref("pythagoras")],
    x: 2,
    y: 22,
    source: "ALEKS — Trigonometric ratios in right triangles",
    evidence:
      "Resolver 20 problemas de razones trigonométricas (calcular lados y ángulos) contra la clave",
  },
  {
    slug: "unit-circle",
    title: "Círculo unitario",
    statement:
      "Puedo ubicar ángulos en el círculo unitario y leer seno y coseno en cualquier cuadrante",
    prerequisites: [ref("trig-ratios")],
    x: 4,
    y: 22,
    source: "ALEKS — Unit circle",
    evidence:
      "Resolver 15 ejercicios de ubicación de ángulos y lectura de seno y coseno en el círculo unitario contra la clave",
  },
  {
    slug: "trig-identities",
    title: "Identidades",
    statement:
      "Puedo demostrar y usar identidades trigonométricas fundamentales (pitagórica, cociente, suma y resta)",
    prerequisites: [ref("unit-circle")],
    x: 6,
    y: 22,
    source: "ALEKS — Trigonometric identities",
    evidence:
      "Resolver 15 ejercicios de demostración y uso de identidades trigonométricas contra la clave",
  },
  {
    slug: "trig-equations",
    title: "Ec. trigonométricas",
    statement:
      "Puedo resolver ecuaciones trigonométricas simples en un intervalo dado usando el círculo y las identidades",
    prerequisites: [ref("trig-identities")],
    x: 6,
    y: 23,
    source: "ALEKS — Trigonometric equations",
    evidence:
      "Resolver 15 ecuaciones trigonométricas en [0, 2π) usando el círculo unitario contra la clave",
  },
  {
    slug: "sine-cosine-rules",
    title: "Ley senos/cosenos",
    statement:
      "Puedo aplicar la ley de senos y la ley de cosenos para resolver triángulos no rectángulos",
    prerequisites: [ref("trig-ratios")],
    x: 0,
    y: 23,
    source: "ALEKS — Law of sines and cosines",
    evidence:
      "Resolver 15 problemas de triángulos no rectángulos aplicando ley de senos o de cosenos contra la clave",
  },
  {
    slug: "trig-applications",
    title: "Aplicaciones",
    statement:
      "Puedo resolver problemas de aplicación (elevación, depresión, navegación) planteando el triángulo correcto",
    prerequisites: [ref("trig-equations"), ref("sine-cosine-rules")],
    x: 3,
    y: 24,
    source: "ALEKS — Trigonometry applications",
    evidence:
      "Resolver 15 problemas de aplicación (elevación, depresión, navegación) contra la clave",
  },
];

const CHALLENGE: Item = {
  id: PHASE_4_CHALLENGE_ID,
  dimensionId: CORE,
  phaseId: PHASE_4,
  kind: "phaseChallenge",
  challengedPhaseId: PHASE_4,
  title: "Desafío: geometría y trigonometría",
  statement:
    "Puedo resolver un problema de aplicación planteando el triángulo, aplicando la razón adecuada y verificando el resultado",
  directPrerequisiteIds: [],
  softPrerequisiteIds: [],
  subSkills: [
    { id: "set-up", description: "Plantear el triángulo o figura del problema" },
    { id: "solve", description: "Aplicar la ley/identidad adecuada sin errores" },
    { id: "check", description: "Verificar coherencia de la respuesta con el contexto" },
  ],
  evidenceRequirements: [
    {
      id: requirementId("challenge-4#assessment"),
      type: "exerciseSet",
      description:
        "Aprobar un set integrador de 20 problemas de geometría y trigonometría con ≥ 90% de aciertos contra la clave",
      verifier: {
        kind: "pastExam",
        reference: "set integrador de geometría y trigonometría con clave",
        minScore: 90,
      },
    },
  ],
  source: { kind: "mextExam", reference: "MEXT Matemática A — geometría y trigonometría" },
  position: { x: gridUnit(3), y: gridUnit(25) },
  lifecycle: { state: "active" },
};

export const PHASE_4_ITEMS: readonly Item[] = [...SPECS.map(build), CHALLENGE];
