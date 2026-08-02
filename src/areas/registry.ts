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

export type AreaRegistration = {
  readonly area: Area;
  readonly contentVersion: string;
  readonly acceptance: AcceptanceBundle;
};

export const AREAS: readonly AreaRegistration[] = [
  { area: ENGLISH, contentVersion: CONTENT_VERSION, acceptance: ENGLISH_ACCEPTANCE },
];
