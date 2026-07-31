import { describe, expect, it } from "vitest";
import type { Area, Item, ItemId, RequirementId } from "../../knowledge-space/index.js";
import {
  areaId,
  dimensionId,
  gridUnit,
  itemId,
  phaseId,
  requirementId,
  timestamp,
} from "../../knowledge-space/index.js";
import { fixedClock } from "../../shared/clock.js";
import { validateAcceptance } from "../index.js";
import {
  ACCEPTANCE_CODES,
  ACCEPTANCE_CONTROL_REGISTRY,
  type AcceptanceCode,
  AUTOMATED_ACCEPTANCE_CODES,
  EXTERNAL_ACCEPTANCE_CODES,
} from "./codes.js";
import { makePolicy } from "./fixture.js";
import { severityAt } from "./severity.js";
import type {
  AcceptanceDispositionMap,
  AcceptanceInventoryEntry,
  AcceptanceManifest,
  AcceptanceSource,
  ContentPolicy,
  ContentTrust,
  ItemAcceptance,
  SupersessionRecord,
} from "./types.js";

const CODES: readonly AcceptanceCode[] = [
  "C1",
  "C2",
  "C3",
  "C4",
  "C5",
  "C6",
  "C7",
  "C8",
  "C9",
  "C10",
  "C11",
];

const dispositions: AcceptanceDispositionMap = {
  C1: { kind: "automated", code: "C1" },
  C2: { kind: "automated", code: "C2" },
  C3: { kind: "automated", code: "C3" },
  C4: { kind: "automated", code: "C4" },
  C5: { kind: "automated", code: "C5" },
  C6: { kind: "automated", code: "C6" },
  C7: { kind: "automated", code: "C7" },
  C8: { kind: "external", code: "C8", verifier: "MEXT examiner", reference: "recorded:mext" },
  C9: {
    kind: "external",
    code: "C9",
    verifier: "MEXT prior-knowledge diagnostic",
    reference: "recorded:diagnostic",
  },
  C10: { kind: "automated", code: "C10" },
  C11: { kind: "automated", code: "C11" },
};

describe("acceptance control registry", () => {
  it("keeps all C codes stable and exhaustive", () => {
    expect(ACCEPTANCE_CODES).toEqual(CODES);
    expect(Object.keys(ACCEPTANCE_CONTROL_REGISTRY)).toEqual(CODES);
    expect(Object.values(ACCEPTANCE_CONTROL_REGISTRY)).toHaveLength(CODES.length);
  });

  it("keeps C8 and C9 external while all other controls are automated", () => {
    expect(AUTOMATED_ACCEPTANCE_CODES).toEqual([
      "C1",
      "C2",
      "C3",
      "C4",
      "C5",
      "C6",
      "C7",
      "C10",
      "C11",
    ]);
    expect(EXTERNAL_ACCEPTANCE_CODES).toEqual(["C8", "C9"]);
    expect(dispositions.C8.kind).toBe("external");
    expect(dispositions.C9.kind).toBe("external");
    expect(dispositions.C1.kind).toBe("automated");
    expect(dispositions.C11.kind).toBe("automated");
  });

  it("requires a migration deadline on the policy fixture", () => {
    const deadline = timestamp(Date.UTC(2026, 9, 1));
    expect(makePolicy(deadline).migrationDeadlineUtc).toBe(deadline);
  });
});

describe("severityAt", () => {
  const deadline = timestamp(1_800_000_000_000);

  it("returns a warning one millisecond before the deadline", () => {
    expect(severityAt(fixedClock(timestamp(deadline - 1)), deadline)).toBe("warning");
  });

  it("returns an error at the exact deadline", () => {
    expect(severityAt(fixedClock(deadline), deadline)).toBe("error");
  });

  it("returns an error one millisecond after the deadline", () => {
    expect(severityAt(fixedClock(timestamp(deadline + 1)), deadline)).toBe("error");
  });
});

const AREA_ID = areaId("fixture");
const DIMENSION_ID = dimensionId("fixture.dimension");
const SECOND_DIMENSION = dimensionId("fixture.second-dimension");
const PHASE_ID = phaseId("fixture.phase");
const DEADLINE = timestamp(1_800_000_000_000);
const CANONICAL = "fixture-canonical";
const CORROBORATING = "fixture-corroborating";
const SECOND_CORROBORATING = "fixture-second-corroborating";
const source = (id: string, authority: string): AcceptanceSource => ({
  id,
  authority,
  locator: `fixture://${id}`,
  version: "1",
});
const SOURCES = [
  source(CANONICAL, "canonical"),
  source(CORROBORATING, "independent"),
  source(SECOND_CORROBORATING, "canonical"),
] as const;

type ItemOptions = {
  readonly dimensionId?: Item["dimensionId"];
  readonly kind?: "skill" | "phaseChallenge";
  readonly prerequisites?: readonly ItemId[];
  readonly title?: string;
  readonly statement?: string;
  readonly requirementDescription?: string;
  readonly verifier?: Item["evidenceRequirements"][number]["verifier"];
};
const makeItem = (name: string, options: ItemOptions = {}): Item => {
  const id = itemId(`fixture.${name}`);
  const base = {
    id,
    dimensionId: options.dimensionId ?? DIMENSION_ID,
    phaseId: PHASE_ID,
    title: options.title ?? name,
    statement: options.statement ?? `Puedo ${name}`,
    directPrerequisiteIds: options.prerequisites ?? [],
    softPrerequisiteIds: [],
    subSkills: [],
    evidenceRequirements: [
      {
        id: requirementId(`fixture.${name}#evidence`),
        type: "exerciseSet",
        description: options.requirementDescription ?? `${name} evidence`,
        verifier: options.verifier ?? { kind: "answerKey", reference: "fixture://key" },
      },
    ] as const,
    source: { kind: "fixture", reference: `fixture://${name}` },
    position: { x: gridUnit(0), y: gridUnit(0) },
    lifecycle: { state: "active" as const },
  };
  return options.kind === "phaseChallenge"
    ? { ...base, kind: "phaseChallenge" as const, challengedPhaseId: PHASE_ID }
    : { ...base, kind: "skill" as const };
};
const makeArea = (
  items: readonly Item[],
  dimensions: readonly [
    { id: Item["dimensionId"]; name: string },
    ...{ id: Item["dimensionId"]; name: string }[],
  ] = [{ id: DIMENSION_ID, name: "Fixture" }],
): Area => ({
  id: AREA_ID,
  name: "Fixture",
  dimensions,
  phases: [
    {
      id: PHASE_ID,
      name: "Fixture",
      goal: "Fixture",
      challengeItemId: itemId("fixture.challenge"),
    },
  ],
  items,
  registry: { sourceKinds: ["fixture"], evidenceTypes: ["exerciseSet"] },
});
const inventoryEntry = (id: string, itemIds: readonly ItemId[]): AcceptanceInventoryEntry => ({
  id,
  itemIds,
  phaseId: PHASE_ID,
  dimensionIds: [DIMENSION_ID],
  sourceIds: [CANONICAL],
});

type AcceptanceOptions = {
  readonly sourceIds?: readonly string[];
  readonly orderingEvidence?: readonly AcceptanceSource[];
  readonly trust?: ContentTrust;
  readonly accepted?: boolean;
  readonly coveredDimensionIds?: readonly Item["dimensionId"][];
  readonly requirementArtifact?: string;
  readonly quantity?: number;
  readonly passThreshold?: string;
  readonly evidenceLocator?: string;
  readonly reviewSignal?: string;
};
const makeAcceptance = (item: Item, options: AcceptanceOptions = {}): ItemAcceptance => {
  const base = {
    itemId: item.id,
    trust: options.trust ?? "provisional",
    sourceIds: options.sourceIds ?? [CANONICAL, CORROBORATING],
    orderingEvidence: options.orderingEvidence ?? [SOURCES[1]],
    requirementArtifact: options.requirementArtifact ?? `artifact://${item.id}`,
    quantity: options.quantity ?? 1,
    passThreshold: options.passThreshold ?? "1/1",
    accepted: options.accepted ?? true,
    evidenceLocator: options.evidenceLocator ?? `evidence://${item.id}`,
    reviewSignal: options.reviewSignal ?? "repeat monthly",
  };
  return item.kind === "phaseChallenge"
    ? {
        ...base,
        itemKind: "phaseChallenge",
        coveredDimensionIds: options.coveredDimensionIds ?? [DIMENSION_ID],
      }
    : { ...base, itemKind: item.kind };
};

type ManifestOptions = {
  readonly acceptance?: (item: Item) => AcceptanceOptions;
  readonly inventory?: readonly AcceptanceInventoryEntry[];
  readonly publishedItemIds?: readonly ItemId[];
  readonly publishedRequirementIds?: readonly RequirementId[];
  readonly supersessions?: readonly SupersessionRecord[];
};
const policy = (
  requiredDimensionIds: readonly Item["dimensionId"][] = [DIMENSION_ID],
): ContentPolicy => ({
  ...makePolicy(DEADLINE),
  canonicalSources: [SOURCES[0]],
  corroboration: [SOURCES[1], SOURCES[2]],
  requiredDimensionIds,
});
const makeManifest = (
  items: readonly Item[],
  options: ManifestOptions = {},
): AcceptanceManifest => ({
  areaId: AREA_ID,
  sources: SOURCES,
  inventory:
    options.inventory ?? items.map((item) => inventoryEntry(`inventory:${item.id}`, [item.id])),
  acceptance: items.map((item) => makeAcceptance(item, options.acceptance?.(item))),
  publishedItemIds: options.publishedItemIds ?? items.map((item) => item.id),
  publishedRequirementIds:
    options.publishedRequirementIds ??
    items.flatMap((item) => item.evidenceRequirements.map((requirement) => requirement.id)),
  supersessions: options.supersessions ?? [],
});
const validateFixture = (
  items: readonly Item[],
  options: ManifestOptions = {},
  at: number = DEADLINE - 1,
  dimensions?: readonly [
    { id: Item["dimensionId"]; name: string },
    ...{ id: Item["dimensionId"]; name: string }[],
  ],
  requiredDimensionIds?: readonly Item["dimensionId"][],
) =>
  validateAcceptance(
    makeArea(items, dimensions),
    policy(requiredDimensionIds),
    makeManifest(items, options),
    fixedClock(timestamp(at)),
  );
const issuesFor = (report: ReturnType<typeof validateFixture>, code: string) =>
  [...report.errors, ...report.warnings].filter((issue) => issue.code === code);

const withVerifier = (
  item: Item,
  verifier: Item["evidenceRequirements"][number]["verifier"],
): Item => ({
  ...item,
  evidenceRequirements: [
    { ...item.evidenceRequirements[0], verifier },
    ...item.evidenceRequirements.slice(1),
  ],
});
const withMalformedVerifier = (item: Item): Item =>
  ({
    ...item,
    evidenceRequirements: [
      { ...item.evidenceRequirements[0], verifier: undefined },
      ...item.evidenceRequirements.slice(1),
    ],
  }) as unknown as Item;

describe("C6 evidence quality", () => {
  it("rejects non-specific requirement artifact, quantity, threshold, and locator metadata", () => {
    const item = makeItem("c6-metadata");
    const report = validateFixture([item], {
      acceptance: () => ({
        requirementArtifact: "generic artifact",
        quantity: 0,
        passThreshold: "",
        evidenceLocator: "generic evidence",
      }),
    });

    expect(issuesFor(report, "C6")).toMatchObject([
      { code: "C6", severity: "warning", affectedIds: [item.id] },
    ]);
  });

  it("rejects duplicate requirement descriptions across unrelated Items", () => {
    const first = makeItem("c6-first", { requirementDescription: "generic requirement" });
    const second = makeItem("c6-second", { requirementDescription: "generic requirement" });
    const report = validateFixture([first, second]);

    expect(issuesFor(report, "C6")).toMatchObject([
      { code: "C6", affectedIds: [first.id, second.id].sort() },
    ]);
  });

  it("rejects missing or weak verifier signals", () => {
    const chain = makeChain(12);
    const critical = chain.find((item) => item.id === itemId("fixture.chain-1"));
    if (critical === undefined) throw new Error("fixture critical Item is missing");
    const missing = withMalformedVerifier(makeItem("c6-missing-verifier"));
    const weakCritical = withVerifier(critical, {
      kind: "selfAssessed",
      justification: "felt ready",
    });
    const weakChallenge = withVerifier(makeItem("c6-weak-challenge", { kind: "phaseChallenge" }), {
      kind: "selfAssessed",
      justification: "felt ready",
    });
    const report = validateFixture([
      ...chain.map((item) => (item.id === critical.id ? weakCritical : item)),
      missing,
      weakChallenge,
    ]);

    expect(issuesFor(report, "C6")).toMatchObject([
      { code: "C6", affectedIds: [missing.id, weakCritical.id, weakChallenge.id].sort() },
    ]);
  });
});

describe("C10 retention suitability", () => {
  it("rejects missing review signals and unsuitable review artifacts", () => {
    const missingLocator = makeItem("c10-locator");
    const missingReview = makeItem("c10-review");
    const report = validateFixture([missingLocator, missingReview], {
      acceptance: (item) =>
        item.id === missingLocator.id
          ? { evidenceLocator: "" }
          : { reviewSignal: "generic review" },
    });

    expect(issuesFor(report, "C10")).toMatchObject([
      {
        code: "C10",
        severity: "warning",
        affectedIds: [missingLocator.id, missingReview.id].sort(),
      },
    ]);
  });

  it("accepts retrievable artifacts with repeatable review signals", () => {
    const report = validateFixture([makeItem("c10-valid")]);

    expect(issuesFor(report, "C10")).toEqual([]);
  });
});

it("C5 reports undeclared required dimensions and missing active-item coverage", () => {
  const missingDeclaration = dimensionId("fixture.missing-declaration");
  const missingCoverage = dimensionId("fixture.missing-coverage");
  const report = validateFixture(
    [makeItem("c5-covered")],
    {},
    DEADLINE - 1,
    [
      { id: DIMENSION_ID, name: "Fixture" },
      { id: missingCoverage, name: "Missing coverage" },
    ],
    [DIMENSION_ID, missingDeclaration, missingCoverage],
  );
  expect(issuesFor(report, "C5")).toMatchObject([
    { code: "C5", severity: "warning", affectedIds: [missingCoverage, missingDeclaration].sort() },
  ]);
});

it("C5 accepts declared dimensions covered by active items", () => {
  const report = validateFixture(
    [makeItem("c5-grammar"), makeItem("c5-vocabulary", { dimensionId: SECOND_DIMENSION })],
    {},
    DEADLINE - 1,
    [
      { id: DIMENSION_ID, name: "Fixture" },
      { id: SECOND_DIMENSION, name: "Second" },
    ],
    [DIMENSION_ID, SECOND_DIMENSION],
  );
  expect(issuesFor(report, "C5")).toEqual([]);
});

it.each([
  ["provisional", { trust: "provisional" as const }],
  ["rejected", { trust: "trusted" as const, accepted: false }],
] as const)("C7 keeps a phase provisional when an active Item is %s", (_, acceptance) => {
  const item = makeItem("c7-item");
  const challenge = makeItem("challenge", { kind: "phaseChallenge" });
  const report = validateFixture([item, challenge], {
    acceptance: (target) => (target.id === item.id ? acceptance : { trust: "trusted" }),
  });
  expect(issuesFor(report, "C7")).toMatchObject([
    { code: "C7", severity: "warning", affectedIds: [item.id] },
  ]);
  expect(report.phases).toEqual([
    { phaseId: PHASE_ID, coveredDimensionIds: [DIMENSION_ID], trust: "provisional" },
  ]);
});

it("C7 keeps a trusted phase provisional when its challenge misses a required dimension", () => {
  const item = makeItem("c7-complete");
  const challenge = makeItem("challenge", { kind: "phaseChallenge" });
  const report = validateFixture([item, challenge], {
    acceptance: (target) =>
      target.id === challenge.id
        ? { trust: "trusted", coveredDimensionIds: [] }
        : { trust: "trusted" },
  });
  expect(issuesFor(report, "C7")).toMatchObject([
    { code: "C7", severity: "warning", affectedIds: [DIMENSION_ID, challenge.id].sort() },
  ]);
  expect(report.phases[0]).toEqual({
    phaseId: PHASE_ID,
    coveredDimensionIds: [DIMENSION_ID],
    trust: "provisional",
  });
});

it("C7 derives trusted only when Items, dimensions, and challenge are complete", () => {
  const item = makeItem("c7-trusted");
  const challenge = makeItem("challenge", { kind: "phaseChallenge" });
  const report = validateFixture([item, challenge], {
    acceptance: () => ({ trust: "trusted", coveredDimensionIds: [DIMENSION_ID] }),
  });
  expect(issuesFor(report, "C7")).toEqual([]);
  expect(report.phases).toEqual([
    { phaseId: PHASE_ID, coveredDimensionIds: [DIMENSION_ID], trust: "trusted" },
  ]);
});

it("C7 reports a required dimension absent from active phase Items", () => {
  const item = makeItem("c7-only-dimension");
  const challenge = makeItem("challenge", { kind: "phaseChallenge" });
  const report = validateFixture(
    [item, challenge],
    {
      acceptance: (target) =>
        target.id === challenge.id
          ? { trust: "trusted", coveredDimensionIds: [DIMENSION_ID, SECOND_DIMENSION] }
          : { trust: "trusted" },
    },
    DEADLINE - 1,
    [
      { id: DIMENSION_ID, name: "Fixture" },
      { id: SECOND_DIMENSION, name: "Second" },
    ],
    [DIMENSION_ID, SECOND_DIMENSION],
  );
  expect(issuesFor(report, "C7")).toMatchObject([{ code: "C7", affectedIds: [SECOND_DIMENSION] }]);
  expect(report.phases[0]?.trust).toBe("provisional");
});

it.each(["valid", "invalid"] as const)("C1 %s provenance fixture", (kind) => {
  const canonicalMissing = makeItem("c1-canonical-missing");
  const corroborationMissing = makeItem("c1-corroboration-missing");
  const invalid = [canonicalMissing, corroborationMissing];
  const report = validateFixture(
    kind === "valid" ? [makeItem("c1-valid")] : invalid,
    kind === "valid"
      ? {}
      : {
          acceptance: (item) =>
            item.id === canonicalMissing.id
              ? { sourceIds: [CANONICAL, CORROBORATING, "missing-source"] }
              : { sourceIds: [CANONICAL] },
        },
  );
  expect(issuesFor(report, "C1")).toHaveLength(kind === "valid" ? 0 : 1);
  if (kind === "invalid")
    expect(issuesFor(report, "C1")[0]).toMatchObject({
      code: "C1",
      affectedIds: invalid.map((item) => item.id),
    });
});

it.each([
  ["canonical source is absent", [CORROBORATING, SECOND_CORROBORATING]],
  ["corroborating authority matches canonical", [CANONICAL, SECOND_CORROBORATING]],
] as const)("C1 rejects provenance when %s", (_, sourceIds) => {
  const item = makeItem("c1-resolved-authorities");
  const report = validateFixture([item], { acceptance: () => ({ sourceIds }) });
  expect(issuesFor(report, "C1")).toMatchObject([{ code: "C1", affectedIds: [item.id] }]);
});

it("C1 rejects policy and manifest area IDs that do not match the area", () => {
  const item = makeItem("c1-area");
  const report = validateAcceptance(
    makeArea([item]),
    { ...policy(), areaId: areaId("wrong-policy-area") },
    { ...makeManifest([item]), areaId: areaId("wrong-manifest-area") },
    fixedClock(timestamp(DEADLINE - 1)),
  );
  expect(issuesFor(report, "C1")).toMatchObject([
    { code: "C1", affectedIds: ["wrong-manifest-area", "wrong-policy-area"] },
  ]);
});
it.each(["valid", "invalid"] as const)("C2 %s bidirectional inventory fixture", (kind) => {
  const itemOrphan = makeItem("item-orphan");
  const covered = makeItem("covered");
  const orphanInventory = inventoryEntry("fixture.inventory-orphan", []);
  const inventory = [inventoryEntry(`inventory:${covered.id}`, [covered.id]), orphanInventory];
  const report = validateFixture(
    kind === "valid" ? [makeItem("c2-valid")] : [itemOrphan, covered],
    kind === "valid" ? {} : { inventory },
  );
  expect(issuesFor(report, "C2")).toHaveLength(kind === "valid" ? 0 : 1);
  if (kind === "invalid")
    expect(issuesFor(report, "C2")[0]).toMatchObject({
      code: "C2",
      affectedIds: [orphanInventory.id, itemOrphan.id].sort(),
    });
});

const makeChain = (length: number): readonly Item[] =>
  Array.from({ length }, (_, index) =>
    makeItem(
      `chain-${index}`,
      index === 0 ? {} : { prerequisites: [itemId(`fixture.chain-${index - 1}`)] },
    ),
  );

it.each(["valid", "invalid"] as const)("C3 %s critical-edge fixture", (kind) => {
  const items = makeChain(12);
  const criticalTarget = itemId("fixture.chain-1");
  const report = validateFixture(items, {
    acceptance: (item) =>
      item.id === criticalTarget
        ? {
            orderingEvidence: kind === "valid" ? [SOURCES[1], SOURCES[2]] : [SOURCES[1]],
          }
        : {},
  });
  expect(issuesFor(report, "C3")).toHaveLength(kind === "valid" ? 0 : 1);
  if (kind === "invalid")
    expect(issuesFor(report, "C3")[0]).toMatchObject({
      code: "C3",
      affectedIds: [`fixture.chain-0->${criticalTarget}`],
    });
});

it("C3 rejects distinct source IDs sharing one authority on a critical edge", () => {
  const items = makeChain(12);
  const criticalTarget = itemId("fixture.chain-1");
  const report = validateFixture(items, {
    acceptance: (item) =>
      item.id === criticalTarget ? { orderingEvidence: [SOURCES[0], SOURCES[2]] } : {},
  });
  expect(issuesFor(report, "C3")).toMatchObject([
    { code: "C3", affectedIds: [`fixture.chain-0->${criticalTarget}`] },
  ]);
});

it.each(["valid", "invalid"] as const)("C4 %s narrow-statement fixture", (kind) => {
  const valid = makeItem("c4-valid", { title: "Use present", statement: "Puedo usar presente" });
  const sameAsTitle = makeItem("c4-same", { title: "same", statement: "same" });
  const wrongPrefix = makeItem("c4-prefix", { title: "prefix", statement: "Usar prefix" });
  const invalid = [sameAsTitle, wrongPrefix];
  const report = validateFixture(kind === "valid" ? [valid] : invalid);
  expect(issuesFor(report, "C4")).toHaveLength(kind === "valid" ? 0 : 1);
  if (kind === "invalid")
    expect(issuesFor(report, "C4")[0]).toMatchObject({
      code: "C4",
      affectedIds: invalid.map((item) => item.id).sort(),
    });
});

it.each(["valid", "invalid"] as const)("C11 %s lifecycle baseline fixture", (kind) => {
  const current = makeItem("c11", kind === "invalid" ? { title: "same", statement: "same" } : {});
  const retired = itemId("fixture.c11-retired");
  const retiredRequirement = requirementId("fixture.c11-retired#evidence");
  const record: SupersessionRecord = {
    retiredItemId: retired,
    reason: "replaced",
    supersededBy: current.id,
  };
  const options: ManifestOptions =
    kind === "valid"
      ? { publishedItemIds: [current.id, retired], supersessions: [record] }
      : {
          acceptance: () => ({ sourceIds: [CANONICAL] }),
          publishedItemIds: [current.id, retired],
          publishedRequirementIds: [requirementId("fixture.c11#evidence"), retiredRequirement],
        };
  const before = validateFixture([current], options);
  expect(issuesFor(before, "C11")).toHaveLength(kind === "valid" ? 0 : 1);
  if (kind === "invalid") {
    const atDeadline = validateFixture([current], options, DEADLINE);
    expect(before.warnings.map((issue) => issue.code)).toEqual(["C1", "C4", "C7", "C11"]);
    expect(atDeadline.errors.map((issue) => issue.code)).toEqual(["C1", "C4", "C7", "C11"]);
    expect(atDeadline.errors.map((issue) => issue.affectedIds)).toEqual(
      before.warnings.map((issue) => issue.affectedIds),
    );
    expect(issuesFor(before, "C11")[0]).toMatchObject({
      code: "C11",
      affectedIds: [retired, retiredRequirement].sort(),
    });
  }
});

it("C2 rejects mixed stale references and invalid inventory metadata", () => {
  const item = makeItem("c2-truthful");
  const invalid = {
    ...inventoryEntry("c2-invalid", [item.id, itemId("fixture.stale")]),
    phaseId: phaseId("fixture.missing-phase"),
    dimensionIds: [SECOND_DIMENSION],
    sourceIds: ["missing-source"],
  };
  const report = validateFixture([item], { inventory: [invalid] });
  expect(issuesFor(report, "C2")).toMatchObject([{ code: "C2", affectedIds: [invalid.id] }]);
});
it.each(["absent", "self-referential", "missing"] as const)(
  "C11 rejects a %s successor target",
  (kind) => {
    const current = makeItem("c11-current");
    const retired = itemId("fixture.c11-retired-target");
    const record: SupersessionRecord =
      kind === "absent"
        ? { retiredItemId: retired, reason: "replaced" }
        : {
            retiredItemId: retired,
            reason: "replaced",
            supersededBy:
              kind === "self-referential" ? retired : itemId("fixture.c11-missing-successor"),
          };
    const report = validateFixture([current], {
      publishedItemIds: [current.id, retired],
      supersessions: [record],
    });
    expect(issuesFor(report, "C11")).toMatchObject([{ code: "C11", affectedIds: [retired] }]);
  },
);
