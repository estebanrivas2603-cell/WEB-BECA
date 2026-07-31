import type { AcceptanceBundle } from "../../../content-acceptance/index.js";
import { ENGLISH_MANIFEST, ENGLISH_PHASE_1_ACCEPTANCE } from "./phase-01.js";
import { ENGLISH_POLICY } from "./policy.js";
import { ENGLISH_SOURCES } from "./sources.js";

export { ENGLISH_MANIFEST, ENGLISH_PHASE_1_ACCEPTANCE, ENGLISH_POLICY, ENGLISH_SOURCES };

export const ENGLISH_ACCEPTANCE = {
  policy: ENGLISH_POLICY,
  manifest: ENGLISH_MANIFEST,
} satisfies AcceptanceBundle;
