/**
 * Area registry: the single source of the list of areas.
 *
 * Scripts and validators iterate this instead of importing one area by hand, so adding
 * an area (Japanese, Math, …) needs no edit to the gate scripts. The name `AreaRegistration`
 * avoids colliding with `Area.registry` (per-area source/evidence vocabulary).
 */

import type { AcceptanceBundle } from "../content-acceptance/index.js";
import type { Area } from "../knowledge-space/index.js";
import { ENGLISH_ACCEPTANCE } from "./english/acceptance/index.js";
import { CONTENT_VERSION, ENGLISH } from "./english/index.js";
import {
  ENGLISH_TREE_V1,
  ENGLISH_TREE_V1_ACCEPTANCE,
  ENGLISH_TREE_V1_CONTENT_VERSION,
} from "./english-tree-v1/index.js";
import {
  JAPANESE,
  JAPANESE_ACCEPTANCE,
  CONTENT_VERSION as JAPANESE_CONTENT_VERSION,
} from "./japanese/index.js";
import { MATH, MATH_ACCEPTANCE, CONTENT_VERSION as MATH_CONTENT_VERSION } from "./math/index.js";

export type AreaRegistration = {
  readonly area: Area;
  readonly contentVersion: string;
  readonly acceptance: AcceptanceBundle;
  /**
   * `curated`: positions are authored by hand and must survive the check-layout gate.
   * `generated`: positions are synthesised from a payload (e.g. tree-v1 has no `position`
   * in its JSON), so check-layout skips this area — an approximate auto-layout is not the
   * contract that check-layout measures. Adding this flag keeps honest what each area
   * promises.
   */
  readonly layoutStatus: "curated" | "generated";
};

export const AREAS: readonly AreaRegistration[] = [
  {
    area: ENGLISH,
    contentVersion: CONTENT_VERSION,
    acceptance: ENGLISH_ACCEPTANCE,
    layoutStatus: "curated",
  },
  {
    area: ENGLISH_TREE_V1,
    contentVersion: ENGLISH_TREE_V1_CONTENT_VERSION,
    acceptance: ENGLISH_TREE_V1_ACCEPTANCE,
    layoutStatus: "generated",
  },
  {
    area: JAPANESE,
    contentVersion: JAPANESE_CONTENT_VERSION,
    acceptance: JAPANESE_ACCEPTANCE,
    layoutStatus: "curated",
  },
  {
    area: MATH,
    contentVersion: MATH_CONTENT_VERSION,
    acceptance: MATH_ACCEPTANCE,
    layoutStatus: "curated",
  },
];
