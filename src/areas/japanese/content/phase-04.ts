/**
 * Japanese — Phase 4: Independencia (N4 → N3).
 *
 * The plain-form cut (docs/investigacion/japones.md §4): the language stops being a set of
 * polite formulas and starts having system. All subordination depends on plain form. Phase 4
 * adds conditionals, potential, passive, causative and clause embedding — the whole family of
 * conjugations that share the group/plain-form skeleton (§6).
 *
 * Phase 4 carries TWO external milestones (§7): the MEXT Japanese exam (published prior year)
 * and JLPT N4. Verifiers hold §8: srsAccuracy for kanji/vocab, answerKey for grammar/reading,
 * pastExam for JLPT sections, and PERSON for speaking — selfAssessed still forbidden.
 */

import type { ExternalCheck, Item, ItemId, Verifier } from "../../../knowledge-space/index.js";
import {
  dimensionId,
  gridUnit,
  itemId,
  phaseId,
  requirementId,
} from "../../../knowledge-space/index.js";
import { WRITING_SYSTEM } from "./phase-01.js";
import { PHASE_3_CHALLENGE_ID } from "./phase-03.js";

export const PHASE_4 = phaseId("japanese.phase-4");
export const PHASE_4_CHALLENGE_ID = itemId("japanese.n4n3.challenge-4");
export const JLPT_N4_MILESTONE_ID = itemId("japanese.n4n3.jlpt-n4-milestone");
export const MEXT_JP_MILESTONE_ID = itemId("japanese.n4n3.mext-jp-milestone");

const GRAMMAR = dimensionId("grammar");
const VOCABULARY = dimensionId("vocabulary");
const LISTENING = dimensionId("listening");
const SPEAKING = dimensionId("speaking");
const READING = dimensionId("reading");

const ref = (suffix: string): ItemId => itemId(`japanese.n4n3.${suffix}`);

const answerKey: Verifier = {
  kind: "answerKey",
  reference: "clave de ejercicios de Genki II / Tobira",
};
const bunpro: Verifier = { kind: "answerKey", reference: "clave de Bunpro (path N3)" };
const wanikaniKanji: Verifier = {
  kind: "srsAccuracy",
  deck: "WaniKani niveles 11–25 (kanji N4 completo y N3)",
  minRate: 0.9,
};
const ankiVocab: Verifier = {
  kind: "srsAccuracy",
  deck: "Anki: Core 6K subset N4–N3",
  minRate: 0.9,
};
const competentSpeaker: Verifier = { kind: "person", who: "hablante nativo o tutor competente" };
const jlptN3Listening: Verifier = {
  kind: "pastExam",
  reference: "JLPT N3 — sección de comprensión auditiva",
  minScore: 60,
};

type Spec = {
  readonly slug: string;
  readonly dim: ReturnType<typeof dimensionId>;
  readonly type: string;
  readonly title: string;
  readonly statement: string;
  readonly prerequisites: readonly ItemId[];
  readonly x: number;
  readonly y: number;
  readonly source: string;
  readonly evidence: string;
  readonly verifier: Verifier;
};

const build = (spec: Spec): Item => ({
  id: ref(spec.slug),
  dimensionId: spec.dim,
  phaseId: PHASE_4,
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
  source: { kind: "genki", reference: spec.source },
  position: { x: gridUnit(spec.x), y: gridUnit(spec.y) },
  lifecycle: { state: "active" },
});

const SPECS: readonly Spec[] = [
  // Plain-past is the direct extension of plain-form and the root of the -tara conditional (§6).
  {
    slug: "plain-past",
    dim: GRAMMAR,
    type: "exerciseSet",
    title: "Forma llana pasada",
    statement:
      "Puedo conjugar cualquier verbo en forma llana pasada (afirmativo y negativo) sin errores de sonorización",
    prerequisites: [PHASE_3_CHALLENGE_ID],
    x: 4,
    y: 18,
    source: "Genki II lección 9 — plain-past",
    evidence: "Conjugar 30 verbos en forma llana pasada (aff/neg) y contrastarlos con la clave",
    verifier: answerKey,
  },
  // The four conditional forms.
  {
    slug: "conditional-tara",
    dim: GRAMMAR,
    type: "exerciseSet",
    title: "Condicional -tara",
    statement:
      "Puedo formar y usar el condicional -たら a partir de la forma llana pasada para expresar 'si / cuando'",
    prerequisites: [ref("plain-past")],
    x: 2,
    y: 19,
    source: "Genki II lección 17 — tara",
    evidence: "Resolver 20 ejercicios de -たら (condición y secuencia) contra la clave",
    verifier: answerKey,
  },
  {
    slug: "conditional-eba-to",
    dim: GRAMMAR,
    type: "exerciseSet",
    title: "Condicionales -ba / -to",
    statement:
      "Puedo formar y contrastar los condicionales -ば y -と, y elegir el correcto según el matiz",
    prerequisites: [ref("conditional-tara")],
    // (5,19) instead of (4,19) so the diagonal kanji-n3 (0,18) → reading-n3 (10,20) clears
    // this hex.
    x: 5,
    y: 19,
    source: "Bunpro N4 — conditionals ba/to",
    evidence:
      "Resolver 20 ejercicios de -ば y -と eligiendo el condicional correcto contra la clave",
    verifier: bunpro,
  },
  // Voice family: potential, passive, causative, causative-passive.
  {
    slug: "potential",
    dim: GRAMMAR,
    type: "exerciseSet",
    title: "Potencial",
    statement:
      "Puedo formar y usar la forma potencial de verbos godan e ichidan para expresar capacidad",
    prerequisites: [ref("plain-past")],
    // (8,19) instead of (6,19) so the kanji-n3 → reading-n3 diagonal clears this hex; passive
    // and causative stay at x=6 (their prereq edge to potential is a short diagonal, not a
    // collinear column any more).
    x: 8,
    y: 19,
    source: "Genki II lección 13 — potential",
    evidence: "Conjugar 25 verbos en potencial y usarlos en frases contextuales contra la clave",
    verifier: answerKey,
  },
  {
    slug: "passive",
    dim: GRAMMAR,
    type: "exerciseSet",
    title: "Pasiva",
    statement:
      "Puedo formar la pasiva de verbos godan e ichidan y usarla incluida la pasiva de sufrimiento",
    prerequisites: [ref("potential")],
    x: 6,
    y: 20,
    source: "Genki II lección 21 — passive",
    evidence: "Resolver 20 ejercicios de pasiva (directa y de sufrimiento) contra la clave",
    verifier: answerKey,
  },
  {
    slug: "causative",
    dim: GRAMMAR,
    type: "exerciseSet",
    title: "Causativa",
    statement:
      "Puedo formar la causativa (hacer que / dejar) para verbos godan e ichidan y distinguir sus dos usos",
    prerequisites: [ref("passive")],
    x: 6,
    y: 21,
    source: "Genki II lección 22 — causative",
    evidence:
      "Resolver 20 ejercicios de causativa distinguiendo forzar de permitir contra la clave",
    verifier: answerKey,
  },
  // Kanji and vocabulary at N3 level.
  {
    slug: "kanji-n3",
    dim: WRITING_SYSTEM,
    type: "srsDeck",
    title: "Kanji N3",
    statement:
      "Puedo leer y escribir los ~370 kanji del N3 acumulados hasta un total aproximado de 650",
    prerequisites: [PHASE_3_CHALLENGE_ID],
    // (0,17) instead of (0,18) — a shallower slope from kanji-n3 down to reading-n3 (10,20)
    // clears the y=19 row (conditional-eba-to and potential).
    x: 0,
    y: 17,
    source: "WaniKani — niveles 11–25",
    evidence: "Sostener ≥90% de acierto durante 30 días en los kanji WaniKani niveles 11–25",
    verifier: wanikaniKanji,
  },
  {
    slug: "vocab-n3",
    dim: VOCABULARY,
    type: "srsDeck",
    title: "Vocabulario N3",
    statement:
      "Puedo reconocer y usar ~3000 palabras acumuladas hasta N3 en contextos descriptivos y narrativos",
    prerequisites: [PHASE_3_CHALLENGE_ID],
    x: 0,
    y: 19,
    source: "Anki Core 6K subset N4–N3",
    evidence: "Sostener ≥90% de acierto durante 30 días en un mazo Anki de vocabulario N3",
    verifier: ankiVocab,
  },
  // Receptive and productive skills at N3 level.
  {
    slug: "listening-n3",
    dim: LISTENING,
    type: "comprehension",
    title: "Escuchar N3",
    statement:
      "Puedo entender conversaciones y monólogos del nivel N3 sobre temas cotidianos y descriptivos",
    prerequisites: [ref("plain-past")],
    // (10,19) instead of (8,20) — the diagonal plain-past (4,18) → listening-n3 (10,19)
    // clears both conditional-eba-to (5,19) and potential (6,19).
    x: 10,
    y: 19,
    source: "JLPT N3 — sección de comprensión auditiva (materiales oficiales)",
    evidence:
      "Aprobar la sección de comprensión auditiva de un examen JLPT N3 publicado con ≥ 60% contra la clave",
    verifier: jlptN3Listening,
  },
  {
    slug: "reading-n3",
    dim: READING,
    type: "comprehension",
    title: "Leer N3",
    statement:
      "Puedo leer textos descriptivos y narrativos de nivel N3 con kanji acumulados hasta N3",
    prerequisites: [ref("kanji-n3"), ref("conditional-eba-to")],
    // (10,20) instead of (8,21) — lifts reading-n3 off the vertical listening → MEXT edge and
    // gives the kanji-n3 → reading-n3 diagonal a shallower angle that clears conditional-tara.
    x: 10,
    y: 20,
    source: "Tobira — lecturas + JLPT N3 reading practice",
    evidence:
      "Contestar 20 preguntas de comprensión sobre pasajes de Tobira y JLPT N3 contra la clave",
    verifier: answerKey,
  },
  {
    slug: "conversation-n3",
    dim: SPEAKING,
    type: "audioProduction",
    title: "Conversación N3",
    statement:
      "Puedo mantener una conversación de 7 minutos sobre temas descriptivos usando potencial, pasiva y condicionales",
    prerequisites: [ref("causative"), ref("conditional-eba-to")],
    x: 2,
    y: 22,
    source: "Genki II — objetivos comunicativos avanzados",
    evidence:
      "Grabar una conversación de 7 minutos sobre un tema descriptivo, corregida por un hablante nativo o tutor",
    verifier: competentSpeaker,
  },
];

// External milestone 1: JLPT N4 official exam or a published mock (§7).
const JLPT_N4_CHECK: ExternalCheck = {
  name: "JLPT N4",
  description:
    "Examen JLPT N4 oficial o simulacro publicado por la Japan Foundation, aprobado con el puntaje mínimo oficial.",
};

const JLPT_N4_MILESTONE: Item = {
  id: JLPT_N4_MILESTONE_ID,
  dimensionId: GRAMMAR,
  phaseId: PHASE_4,
  kind: "milestone",
  externalCheck: JLPT_N4_CHECK,
  title: "Hito: JLPT N4",
  statement:
    "Puedo aprobar el examen JLPT N4 en sus cuatro secciones con el puntaje mínimo oficial",
  // Prereq is the tip of the voice family (causative), which transitively requires potential
  // and passive — a shorter diagonal that avoids running through the voice column at x=6.
  directPrerequisiteIds: [ref("conditional-eba-to"), ref("causative")],
  softPrerequisiteIds: [],
  subSkills: [],
  evidenceRequirements: [
    {
      id: requirementId("jlpt-n4-milestone#exam"),
      type: "exerciseSet",
      description:
        "Aprobar un examen JLPT N4 (oficial o simulacro publicado) con el puntaje mínimo oficial (≥ 90/180)",
      verifier: {
        kind: "pastExam",
        reference: "JLPT N4 — examen oficial o simulacro publicado por la Japan Foundation",
        minScore: 90,
      },
    },
  ],
  source: { kind: "jlpt", reference: "JLPT N4 — Japan Foundation" },
  position: { x: gridUnit(5), y: gridUnit(22) },
  lifecycle: { state: "active" },
};

// External milestone 2: the MEXT Japanese exam (§7). The scholarship's entrance exam sits
// between N4 and N3, per the design doc's placement.
const MEXT_JP_CHECK: ExternalCheck = {
  name: "Examen MEXT — Japonés",
  description:
    "Examen MEXT de Japonés publicado de un año anterior, corregido contra la clave publicada.",
};

const MEXT_JP_MILESTONE: Item = {
  id: MEXT_JP_MILESTONE_ID,
  dimensionId: GRAMMAR,
  phaseId: PHASE_4,
  kind: "milestone",
  externalCheck: MEXT_JP_CHECK,
  title: "Hito: MEXT Japonés",
  statement:
    "Puedo aprobar un examen MEXT de Japonés publicado con puntaje suficiente para la postulación",
  directPrerequisiteIds: [ref("reading-n3"), ref("listening-n3")],
  softPrerequisiteIds: [],
  subSkills: [],
  evidenceRequirements: [
    {
      id: requirementId("mext-jp-milestone#exam"),
      type: "exerciseSet",
      description:
        "Aprobar un examen MEXT de Japonés (publicado, año anterior) con ≥ 70% contra la clave publicada",
      verifier: {
        kind: "pastExam",
        reference: "MEXT — Japonés (examen publicado de un año anterior)",
        minScore: 70,
      },
    },
  ],
  source: { kind: "mextExam", reference: "MEXT — Japonés" },
  position: { x: gridUnit(8), y: gridUnit(22) },
  lifecycle: { state: "active" },
};

const CHALLENGE: Item = {
  id: PHASE_4_CHALLENGE_ID,
  dimensionId: SPEAKING,
  phaseId: PHASE_4,
  kind: "phaseChallenge",
  challengedPhaseId: PHASE_4,
  title: "Desafío: independencia",
  statement:
    "Puedo sostener una conversación descriptiva de 7 minutos combinando condicionales, potencial y pasiva sin cambiar de registro",
  directPrerequisiteIds: [],
  softPrerequisiteIds: [],
  subSkills: [
    { id: "conditionals", description: "Usar -tara, -ba y -to con el matiz correcto" },
    { id: "voice", description: "Alternar entre potencial, pasiva y activa sin errores" },
    { id: "coherence", description: "Mantener registro y coherencia narrativa" },
  ],
  evidenceRequirements: [
    {
      id: requirementId("challenge-4#assessment"),
      type: "audioProduction",
      description:
        "Conversación descriptiva grabada de 7 minutos con condicionales y voz, corregida por un hablante nativo o tutor",
      verifier: competentSpeaker,
    },
  ],
  source: { kind: "jlpt", reference: "JLPT N3 — objetivos comunicativos" },
  position: { x: gridUnit(5), y: gridUnit(23) },
  lifecycle: { state: "active" },
};

export const PHASE_4_ITEMS: readonly Item[] = [
  ...SPECS.map(build),
  JLPT_N4_MILESTONE,
  MEXT_JP_MILESTONE,
  CHALLENGE,
];
