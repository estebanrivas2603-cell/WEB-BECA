/**
 * English — Phases 2–5: the five non-grammar dimensions.
 *
 * Grammar for Phases 2–5 lives in phase-02..05.ts. C5 ("required dimensions covered by active
 * phase Items") stays open for those phases until each also carries vocabulary, listening,
 * speaking, reading and writing items — this file supplies them, closing C5 area-wide.
 *
 * Each phase reuses the proven Phase-1 dimension layout (a self-contained cluster at x ≥ 16,
 * offset down by the phase's Y_OFFSET so it never collides with grammar or with another
 * phase). Verifiers are real and dimension-appropriate: vocabulary → srsAccuracy on an EVP
 * deck; listening/reading → pastExam (the level's Cambridge exam); speaking/writing → a
 * competent speaker. The receptive→productive order (docs/investigacion/ingles.md §2) holds:
 * productive items depend on their receptive counterparts.
 */

import type { DimensionId, Item, ItemId, Verifier } from "../../../knowledge-space/index.js";
import {
  dimensionId,
  gridUnit,
  itemId,
  phaseId,
  requirementId,
} from "../../../knowledge-space/index.js";

const VO = dimensionId("vocabulary");
const LI = dimensionId("listening");
const SP = dimensionId("speaking");
const RE = dimensionId("reading");
const WR = dimensionId("writing");

const CEFR_URL = "https://www.coe.int/en/web/common-european-framework-reference-languages";

// The Phase-1 dimension skeleton, reused per phase. Positions match phase-01-dimensions.ts
// (0 crossings); `y` is relative and shifted by the phase offset. `prereq` names in-cluster
// slots; `vo1` additionally takes the phase's cross-phase root prerequisite.
type Slot = {
  readonly slot: "vo1" | "vo2" | "li1" | "li2" | "re1" | "re2" | "sp1" | "sp2" | "wr1" | "wr2";
  readonly dim: DimensionId;
  readonly type: string;
  readonly x: number;
  readonly y: number;
  readonly prereq: readonly string[];
};

const SKELETON: readonly Slot[] = [
  { slot: "vo1", dim: VO, type: "srsDeck", x: 16, y: 0, prereq: [] },
  { slot: "vo2", dim: VO, type: "srsDeck", x: 16, y: 1, prereq: ["vo1"] },
  { slot: "li1", dim: LI, type: "comprehension", x: 18, y: 1, prereq: ["vo1"] },
  { slot: "li2", dim: LI, type: "comprehension", x: 18, y: 2, prereq: ["li1"] },
  { slot: "re1", dim: RE, type: "comprehension", x: 20, y: 2, prereq: ["vo2"] },
  { slot: "re2", dim: RE, type: "comprehension", x: 20, y: 3, prereq: ["re1"] },
  { slot: "sp1", dim: SP, type: "audioProduction", x: 22, y: 2, prereq: ["li1"] },
  { slot: "sp2", dim: SP, type: "audioProduction", x: 22, y: 3, prereq: ["sp1"] },
  { slot: "wr1", dim: WR, type: "writtenProduction", x: 24, y: 3, prereq: ["re1"] },
  { slot: "wr2", dim: WR, type: "writtenProduction", x: 24, y: 4, prereq: ["wr1"] },
];

type PhaseConfig = {
  readonly level: "a2" | "b1" | "b2" | "c1";
  readonly levelLabel: string;
  readonly phase: string;
  readonly offset: number;
  readonly exam: string;
  readonly root: ItemId; // cross-phase prerequisite for this phase's vocabulary root
  readonly themes: Record<"vo" | "li" | "re" | "sp" | "wr", readonly [string, string]>;
};

const speaker: Verifier = { kind: "person", who: "hablante competente (tutor)" };

const verifierFor = (dim: DimensionId, cfg: PhaseConfig, receptiveExam: string): Verifier => {
  if (dim === VO) {
    return {
      kind: "srsAccuracy",
      deck: `English Vocabulary Profile ${cfg.levelLabel}`,
      minRate: 0.9,
    };
  }
  if (dim === LI || dim === RE) {
    return { kind: "pastExam", reference: `${cfg.exam} — ${receptiveExam}`, minScore: 60 };
  }
  return speaker;
};

// Two-item themes per dimension distinguish the pair and keep every statement/evidence unique
// across the area (avoids C6 duplicate-description grouping).
const themeFor = (slot: Slot["slot"], cfg: PhaseConfig): string => {
  const pick = (pair: readonly [string, string]) => (slot.endsWith("1") ? pair[0] : pair[1]);
  if (slot.startsWith("vo")) return pick(cfg.themes.vo);
  if (slot.startsWith("li")) return pick(cfg.themes.li);
  if (slot.startsWith("re")) return pick(cfg.themes.re);
  if (slot.startsWith("sp")) return pick(cfg.themes.sp);
  return pick(cfg.themes.wr);
};

const contentFor = (
  slot: Slot,
  theme: string,
  cfg: PhaseConfig,
): { title: string; statement: string; evidence: string } => {
  const L = cfg.levelLabel;
  if (slot.dim === VO) {
    return {
      title: `Léxico ${L}: ${theme}`,
      statement: `Puedo reconocer y usar vocabulario de nivel ${L} sobre ${theme}`,
      evidence: `Sostener ≥90% de acierto durante 7 días en un mazo EVP ${L} de ${theme}`,
    };
  }
  if (slot.dim === LI) {
    return {
      title: `Escuchar ${theme} (${L})`,
      statement: `Puedo entender ${theme} en inglés hablado a nivel ${L}`,
      evidence: `Superar una tarea de comprensión auditiva de ${cfg.exam} sobre ${theme}`,
    };
  }
  if (slot.dim === RE) {
    return {
      title: `Leer ${theme} (${L})`,
      statement: `Puedo entender ${theme} escritos a nivel ${L}`,
      evidence: `Superar una tarea de comprensión lectora de ${cfg.exam} sobre ${theme}`,
    };
  }
  if (slot.dim === SP) {
    return {
      title: `${theme} (${L})`,
      statement: `Puedo ${theme} hablando de forma inteligible a nivel ${L}`,
      evidence: `Producción oral sobre ${theme} (${L}), corregida por un hablante competente`,
    };
  }
  return {
    title: `${theme} (${L})`,
    statement: `Puedo ${theme} por escrito con la corrección esperada a nivel ${L}`,
    evidence: `Texto escrito sobre ${theme} (${L}), corregido por un hablante competente`,
  };
};

const buildPhase = (cfg: PhaseConfig): readonly Item[] => {
  const phaseId_ = phaseId(`english.phase-${cfg.phase}`);
  const id = (slot: string): ItemId => itemId(`english.${cfg.level}.${slot}`);
  const receptiveExam = (dim: DimensionId) => (dim === LI ? "Listening" : "Reading");

  return SKELETON.map((slot) => {
    const theme = themeFor(slot.slot, cfg);
    const c = contentFor(slot, theme, cfg);
    const prereqs: ItemId[] = slot.prereq.map(id);
    if (slot.slot === "vo1") prereqs.push(cfg.root);
    return {
      id: id(slot.slot),
      dimensionId: slot.dim,
      phaseId: phaseId_,
      kind: "skill",
      title: c.title,
      statement: c.statement,
      directPrerequisiteIds: prereqs,
      softPrerequisiteIds: [],
      subSkills: [],
      evidenceRequirements: [
        {
          id: requirementId(`${cfg.level}.${slot.slot}#evidence`),
          type: slot.type,
          description: c.evidence,
          verifier: verifierFor(slot.dim, cfg, receptiveExam(slot.dim)),
        },
      ],
      source: {
        kind: "cefr",
        reference: `CEFR ${cfg.levelLabel} descriptors`,
        url: CEFR_URL,
      },
      position: { x: gridUnit(slot.x), y: gridUnit(slot.y + cfg.offset) },
      lifecycle: { state: "active" },
    } satisfies Item;
  });
};

const CONFIGS: readonly PhaseConfig[] = [
  {
    level: "a2",
    levelLabel: "A2",
    phase: "2",
    offset: 13,
    exam: "Cambridge A2 Key",
    root: itemId("english.vocab.everyday"),
    themes: {
      vo: ["trabajo y tiempo libre", "viajes y salud"],
      li: ["conversaciones cotidianas", "anuncios y mensajes grabados"],
      re: ["correos y mensajes personales", "textos informativos breves"],
      sp: ["describir experiencias pasadas", "resolver situaciones de servicio"],
      wr: ["escribir un correo personal", "narrar una experiencia breve"],
    },
  },
  {
    level: "b1",
    levelLabel: "B1",
    phase: "3",
    offset: 20,
    exam: "Cambridge B1 Preliminary",
    root: itemId("english.a2.vo2"),
    themes: {
      vo: ["educación y trabajo", "medios y opiniones"],
      li: ["noticias y reportajes", "entrevistas"],
      re: ["artículos divulgativos", "reseñas y opiniones"],
      sp: ["expresar y justificar opiniones", "narrar hechos con detalle"],
      wr: ["escribir una carta formal", "escribir un artículo corto"],
    },
  },
  {
    level: "b2",
    levelLabel: "B2",
    phase: "4",
    offset: 27,
    exam: "Cambridge B2 First",
    root: itemId("english.b1.vo2"),
    themes: {
      vo: ["ciencia y sociedad", "economía y cultura"],
      li: ["conferencias", "debates"],
      re: ["ensayos", "artículos de opinión"],
      sp: ["argumentar con matices", "presentar un tema en público"],
      wr: ["escribir un ensayo argumentativo", "escribir un informe"],
    },
  },
  {
    level: "c1",
    levelLabel: "C1",
    phase: "5",
    offset: 34,
    exam: "Cambridge C1 Advanced",
    root: itemId("english.b2.vo2"),
    themes: {
      vo: ["registro académico", "expresiones idiomáticas"],
      li: ["material académico", "registros y acentos variados"],
      re: ["textos complejos y abstractos", "textos literarios"],
      sp: ["exponer con discurso académico", "debatir con precisión"],
      wr: ["escribir un ensayo académico", "escribir un resumen crítico"],
    },
  },
];

export const PHASE_2_5_DIMENSION_ITEMS: readonly Item[] = CONFIGS.flatMap(buildPhase);
