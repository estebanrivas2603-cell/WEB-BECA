/**
 * English — Phase 1: the five non-grammar dimensions.
 *
 * Phase 1's grammar items live in phase-01.ts. C5 stays open until every required dimension
 * is covered by active items in the phase, so this file adds vocabulary, listening,
 * speaking, reading and writing items for A1.
 *
 * The receptive→productive asymmetry (docs/investigacion/ingles.md §2) is honoured: receptive
 * items (listening, reading) come first and productive ones (speaking, writing) depend on
 * their grammar and receptive counterparts. Verifiers are real and dimension-appropriate:
 * vocabulary → srsAccuracy on an EVP deck; listening/reading → pastExam (Cambridge YLE);
 * speaking/writing → a competent speaker. These items form a self-contained cluster to the
 * right of the grammar tree (x ≥ 16) so their edges stay local.
 */

import type { DimensionId, Item, ItemId, Verifier } from "../../../knowledge-space/index.js";
import {
  dimensionId,
  gridUnit,
  itemId,
  phaseId,
  requirementId,
} from "../../../knowledge-space/index.js";

const PHASE_1 = phaseId("english.phase-1");
const ref = (suffix: string): ItemId => itemId(`english.${suffix}`);

const evpDeck: Verifier = {
  kind: "srsAccuracy",
  deck: "English Vocabulary Profile A1",
  minRate: 0.9,
};
const yleReading: Verifier = {
  kind: "pastExam",
  reference: "Cambridge YLE Starters — Reading",
  minScore: 6,
};
const yleListening: Verifier = {
  kind: "pastExam",
  reference: "Cambridge YLE Starters — Listening",
  minScore: 6,
};
const speaker: Verifier = { kind: "person", who: "hablante competente (tutor)" };

type Spec = {
  readonly slug: string;
  readonly dimension: DimensionId;
  readonly type: string;
  readonly title: string;
  readonly statement: string;
  readonly prerequisites: readonly ItemId[];
  readonly x: number;
  readonly y: number;
  readonly verifier: Verifier;
  readonly evidence: string;
};

const build = (spec: Spec): Item => ({
  id: ref(spec.slug),
  dimensionId: spec.dimension,
  phaseId: PHASE_1,
  kind: "skill",
  title: spec.title,
  statement: spec.statement,
  directPrerequisiteIds: spec.prerequisites,
  softPrerequisiteIds: [],
  subSkills: [],
  evidenceRequirements: [
    {
      id: requirementId(`${spec.slug}#evidence`),
      type: spec.type,
      description: spec.evidence,
      verifier: spec.verifier,
    },
  ],
  source: {
    kind: "cefr",
    reference: `CEFR A1 ${spec.dimension} descriptors`,
    url: "https://www.coe.int/en/web/common-european-framework-reference-languages",
  },
  position: { x: gridUnit(spec.x), y: gridUnit(spec.y) },
  lifecycle: { state: "active" },
});

const VO = dimensionId("vocabulary");
const LI = dimensionId("listening");
const SP = dimensionId("speaking");
const RE = dimensionId("reading");
const WR = dimensionId("writing");

const SPECS: readonly Spec[] = [
  // Vocabulary
  {
    slug: "vocab.personal-info",
    dimension: VO,
    type: "srsDeck",
    title: "Léxico personal",
    statement: "Puedo reconocer y usar el vocabulario de datos personales, familia y números",
    prerequisites: [],
    x: 16,
    y: 0,
    verifier: evpDeck,
    evidence: "Sostener ≥90% de acierto 7 días en un mazo EVP A1 de datos personales y números",
  },
  {
    slug: "vocab.everyday",
    dimension: VO,
    type: "srsDeck",
    title: "Léxico cotidiano",
    statement: "Puedo reconocer y usar el vocabulario de objetos, lugares y rutina diaria",
    prerequisites: [ref("vocab.personal-info")],
    x: 16,
    y: 1,
    verifier: evpDeck,
    evidence: "Sostener ≥90% de acierto 7 días en un mazo EVP A1 de objetos y rutina",
  },
  // Listening (receptive)
  {
    slug: "listening.greetings",
    dimension: LI,
    type: "comprehension",
    title: "Escuchar saludos",
    statement: "Puedo entender saludos, presentaciones y preguntas personales habladas despacio",
    prerequisites: [ref("vocab.personal-info")],
    x: 18,
    y: 1,
    verifier: yleListening,
    evidence:
      "Superar una tarea de comprensión auditiva YLE Starters de saludos y datos personales",
  },
  {
    slug: "listening.instructions",
    dimension: LI,
    type: "comprehension",
    title: "Escuchar instrucciones",
    statement: "Puedo seguir instrucciones y descripciones simples habladas con apoyo",
    prerequisites: [ref("listening.greetings")],
    x: 18,
    y: 2,
    verifier: yleListening,
    evidence: "Superar una tarea de comprensión auditiva YLE Starters de instrucciones simples",
  },
  // Reading (receptive)
  {
    slug: "reading.signs",
    dimension: RE,
    type: "comprehension",
    title: "Leer carteles",
    statement: "Puedo entender palabras, carteles y avisos frecuentes en contexto",
    prerequisites: [ref("vocab.everyday")],
    x: 20,
    y: 2,
    verifier: yleReading,
    evidence: "Superar una tarea de comprensión lectora YLE Starters de carteles y avisos",
  },
  {
    slug: "reading.simple-text",
    dimension: RE,
    type: "comprehension",
    title: "Leer texto simple",
    statement: "Puedo entender oraciones simples aisladas sobre temas familiares",
    prerequisites: [ref("reading.signs")],
    x: 20,
    y: 3,
    verifier: yleReading,
    evidence: "Superar una tarea de comprensión lectora YLE Starters de oraciones simples",
  },
  // Speaking (productive)
  {
    slug: "speaking.introduce",
    dimension: SP,
    type: "audioProduction",
    title: "Presentarse",
    statement: "Puedo presentarme y dar datos personales básicos hablando de forma inteligible",
    prerequisites: [ref("listening.greetings")],
    x: 22,
    y: 2,
    verifier: speaker,
    evidence:
      "Grabación de una presentación personal de 1 minuto, corregida por un hablante competente",
  },
  {
    slug: "speaking.needs",
    dimension: SP,
    type: "audioProduction",
    title: "Expresar necesidades",
    statement: "Puedo pedir cosas y expresar necesidades inmediatas con frases simples",
    prerequisites: [ref("speaking.introduce")],
    x: 22,
    y: 3,
    verifier: speaker,
    evidence: "Interacción hablada breve pidiendo cosas, corregida por un hablante competente",
  },
  // Writing (productive)
  {
    slug: "writing.form",
    dimension: WR,
    type: "writtenProduction",
    title: "Completar formulario",
    statement: "Puedo completar un formulario con mis datos personales por escrito",
    prerequisites: [ref("reading.signs")],
    x: 24,
    y: 3,
    verifier: speaker,
    evidence: "Formulario completado con datos personales, corregido por un hablante competente",
  },
  {
    slug: "writing.sentences",
    dimension: WR,
    type: "writtenProduction",
    title: "Escribir oraciones",
    statement: "Puedo escribir oraciones simples aisladas sobre mí y mi entorno",
    prerequisites: [ref("writing.form")],
    x: 24,
    y: 4,
    verifier: speaker,
    evidence:
      "Cinco oraciones simples escritas sobre uno mismo, corregidas por un hablante competente",
  },
];

export const PHASE_1_DIMENSION_ITEMS: readonly Item[] = SPECS.map(build);
