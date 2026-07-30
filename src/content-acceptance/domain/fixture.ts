import type { ItemId } from "../../knowledge-space/index.js";
import { areaId, dimensionId, itemId, timestamp } from "../../knowledge-space/index.js";
import type { AcceptanceDispositionMap, AcceptanceSource, ContentPolicy } from "./types.js";

const FIXTURE_AREA_ID = areaId("fixture");
const FIXTURE_SOURCE: AcceptanceSource = {
  id: "fixture-source",
  authority: "fixture authority",
  locator: "fixture://source",
  version: "1",
};

const dispositions: AcceptanceDispositionMap = {
  C1: { kind: "automated", code: "C1" },
  C2: { kind: "automated", code: "C2" },
  C3: { kind: "automated", code: "C3" },
  C4: { kind: "automated", code: "C4" },
  C5: { kind: "automated", code: "C5" },
  C6: { kind: "automated", code: "C6" },
  C7: { kind: "automated", code: "C7" },
  C8: { kind: "external", code: "C8", verifier: "fixture verifier", reference: "fixture://c8" },
  C9: { kind: "external", code: "C9", verifier: "fixture verifier", reference: "fixture://c9" },
  C10: { kind: "automated", code: "C10" },
  C11: { kind: "automated", code: "C11" },
};

export const makePolicy = (
  migrationDeadlineUtc = timestamp(Date.UTC(2026, 9, 1)),
): ContentPolicy => ({
  areaId: FIXTURE_AREA_ID,
  migrationDeadlineUtc,
  canonicalSources: [FIXTURE_SOURCE],
  corroboration: [FIXTURE_SOURCE],
  requiredDimensionIds: [dimensionId("fixture.dimension")],
  dispositions,
});

export const makeItemId = (value: string): ItemId => itemId(`fixture.${value}`);
