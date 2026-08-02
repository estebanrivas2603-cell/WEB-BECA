/**
 * Mathematics area — the third MEXT subject.
 *
 * The area with the cleanest destination: MEXT publishes real exams with answer keys, so the
 * terminal node is read, not estimated (docs/investigacion/matematicas.md §1). A single `core`
 * dimension — maths is solved or not solved; receptive/productive axes would be complexity
 * without information (§3). All five phases are authored (§4): Aritmética → Álgebra elemental
 * → Álgebra y funciones (with the 'Álgebra funcional' milestone) → Geometría y trigonometría
 * → Discreta y análisis (with the terminal 'Examen MEXT — Matemática A' milestone, §6). Every
 * skill verifies with an answerKey; selfAssessed is forbidden by design (§7).
 */

import type {
  AcceptanceBundle,
  AcceptanceDispositionMap,
  AcceptanceSource,
} from "../../content-acceptance/index.js";
import { buildManifest } from "../../content-acceptance/index.js";
import type { Area } from "../../knowledge-space/index.js";
import { areaId, dimensionId, timestamp } from "../../knowledge-space/index.js";
import { PHASE_1, PHASE_1_CHALLENGE_ID, PHASE_1_ITEMS } from "./content/phase-01.js";
import { PHASE_2, PHASE_2_CHALLENGE_ID, PHASE_2_ITEMS } from "./content/phase-02.js";
import { PHASE_3, PHASE_3_CHALLENGE_ID, PHASE_3_ITEMS } from "./content/phase-03.js";
import { PHASE_4, PHASE_4_CHALLENGE_ID, PHASE_4_ITEMS } from "./content/phase-04.js";
import { PHASE_5, PHASE_5_CHALLENGE_ID, PHASE_5_ITEMS } from "./content/phase-05.js";

export const MATH: Area = {
  id: areaId("math"),
  name: "Matemáticas",
  // One dimension only, by design (§3). The model permitting several does not oblige using them.
  dimensions: [{ id: dimensionId("core"), name: "Núcleo" }],
  phases: [
    {
      id: PHASE_1,
      name: "Aritmética",
      goal: "Operar con números racionales sin calculadora, con seguridad",
      challengeItemId: PHASE_1_CHALLENGE_ID,
    },
    {
      id: PHASE_2,
      name: "Álgebra elemental",
      goal: "Traducir un problema a ecuación o sistema y resolverlo",
      challengeItemId: PHASE_2_CHALLENGE_ID,
    },
    {
      id: PHASE_3,
      name: "Álgebra y funciones",
      goal: "Modelar con funciones y leer sus gráficas",
      challengeItemId: PHASE_3_CHALLENGE_ID,
    },
    {
      id: PHASE_4,
      name: "Geometría y trigonometría",
      goal: "Resolver triángulos y problemas de aplicación con razones trigonométricas",
      challengeItemId: PHASE_4_CHALLENGE_ID,
    },
    {
      id: PHASE_5,
      name: "Discreta y análisis",
      goal: "Aprobar el examen MEXT Matemática A completo",
      challengeItemId: PHASE_5_CHALLENGE_ID,
    },
  ],
  items: [...PHASE_1_ITEMS, ...PHASE_2_ITEMS, ...PHASE_3_ITEMS, ...PHASE_4_ITEMS, ...PHASE_5_ITEMS],
  registry: {
    sourceKinds: ["aleks", "khanAcademy", "mextExam"],
    evidenceTypes: ["exerciseSet", "srsDeck"],
  },
};

export const CONTENT_VERSION = "math@0.1.0";

const canonicalSources: readonly AcceptanceSource[] = [
  {
    id: "mext-math-a@published",
    authority: "MEXT — Matemática A (exámenes publicados)",
    locator: "https://www.studyinjapan.go.jp/en/",
    version: "published",
  },
  {
    id: "aleks@kst",
    authority: "ALEKS (Knowledge Space Theory)",
    locator: "https://www.aleks.com/",
    version: "documented",
  },
];

// Corroborating sources — must come from a DIFFERENT authority than the canonical ones so a
// C1 check confirms every item is anchored in at least two independent voices. Khan Academy
// is the third source docs/investigacion/matematicas.md §2 already lists as a coverage cross-
// check for topic order.
const corroboratingSources: readonly AcceptanceSource[] = [
  {
    id: "khan-academy@2020",
    authority: "Khan Academy",
    locator: "https://www.khanacademy.org/math",
    version: "documented",
  },
];

const dispositions: AcceptanceDispositionMap = {
  C1: { kind: "automated", code: "C1" },
  C2: { kind: "automated", code: "C2" },
  C3: { kind: "automated", code: "C3" },
  C4: { kind: "automated", code: "C4" },
  C5: { kind: "automated", code: "C5" },
  C6: { kind: "automated", code: "C6" },
  C7: { kind: "automated", code: "C7" },
  C8: {
    kind: "external",
    code: "C8",
    verifier: "MEXT examination reviewer",
    reference: "docs/investigacion/matematicas.md#6-hitos",
  },
  C9: {
    kind: "external",
    code: "C9",
    verifier: "Answer key of published MEXT Matemática A exam",
    reference: "docs/investigacion/matematicas.md#6-hitos",
  },
  C10: { kind: "automated", code: "C10" },
  C11: { kind: "automated", code: "C11" },
};

export const MATH_ACCEPTANCE: AcceptanceBundle = {
  policy: {
    areaId: areaId("math"),
    migrationDeadlineUtc: timestamp(Date.UTC(2027, 3, 1)),
    canonicalSources,
    corroboration: corroboratingSources,
    requiredDimensionIds: [dimensionId("core")],
    dispositions,
  },
  // Manifest derived from the authored items. Editorial declaration: every authored item
  // is trusted and accepted — the answerKey/pastExam verifiers make trust checkable, not a
  // claim of taste. sourceIdByKind maps every source.kind used by items in this area to the
  // canonical source id declared above; a missing mapping throws at load time.
  manifest: buildManifest({
    areaId: areaId("math"),
    items: MATH.items,
    // Manifest carries BOTH canonical and corroborating sources so ItemAcceptance can resolve
    // its sourceIds against the full set (C1 requires at least one from each).
    sources: [...canonicalSources, ...corroboratingSources],
    requiredDimensionIds: [dimensionId("core")],
    // Every item is anchored in a canonical source + Khan Academy as an independent
    // corroboration. Editorial: the two-source rule is the anti-oracle guarantee.
    sourceIdByKind: {
      aleks: ["aleks@kst", "khan-academy@2020"],
      mextExam: ["mext-math-a@published", "khan-academy@2020"],
      khanAcademy: ["khan-academy@2020", "aleks@kst"],
    },
  }),
};
