import type { ContentPolicy } from "../../../content-acceptance/index.js";
import { areaId, dimensionId, timestamp } from "../../../knowledge-space/index.js";
import {
  ENGLISH_CEFR_COMPANION,
  ENGLISH_GRAMMAR_PROFILE,
  ENGLISH_MEXT_EXAM,
  ENGLISH_TEST_ENGLISH,
  ENGLISH_VOCABULARY_PROFILE,
} from "./sources.js";

export const ENGLISH_REQUIRED_DIMENSIONS = [
  dimensionId("grammar"),
  dimensionId("vocabulary"),
  dimensionId("listening"),
  dimensionId("speaking"),
  dimensionId("reading"),
  dimensionId("writing"),
] as const;

const dispositions = {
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
    reference: "docs/investigacion/ingles.md#6-hitos",
  },
  C9: {
    kind: "external",
    code: "C9",
    verifier: "MEXT prior-knowledge diagnostic",
    reference: "docs/investigacion/ingles.md#8-qué-falta-verificar",
  },
  C10: { kind: "automated", code: "C10" },
  C11: { kind: "automated", code: "C11" },
} as const;

export const ENGLISH_POLICY: ContentPolicy = {
  areaId: areaId("english"),
  migrationDeadlineUtc: timestamp(Date.UTC(2026, 9, 1)),
  canonicalSources: [ENGLISH_GRAMMAR_PROFILE, ENGLISH_VOCABULARY_PROFILE],
  corroboration: [ENGLISH_TEST_ENGLISH, ENGLISH_CEFR_COMPANION, ENGLISH_MEXT_EXAM],
  requiredDimensionIds: ENGLISH_REQUIRED_DIMENSIONS,
  dispositions,
};
