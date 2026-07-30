# Exploration: Implement Content Acceptance Validators and Policies

Scope: the smallest implementation that enforces the archived
`learning-tree-content-acceptance` standard at runtime, without rebuilding English Phase 1.

## Current State

### What exists today

- `src/knowledge-space/domain/validation.ts` (405 lines) implements **E1–E16** errors and
  **A1–A5** warnings as an array of `Check = (area: Area) => readonly Issue[]`, folded by
  `validateArea(area): ValidationReport { errors, warnings, ok }`. `ok === errors.length === 0`.
  The module is pure and takes **no clock**.
- `src/knowledge-space/index.ts` is the module's only public surface. It exports
  `Area`, `Item`, `Verifier`, `EvidenceRequirement`, `Source`, `Lifecycle`, branded ids,
  `Timestamp`, graph helpers (`descendants`, `topologicalOrder`, `effectivePrerequisites`,
  `redundantEdges`), `validateArea`, and `Issue | Severity | ValidationReport`.
- `src/shared/clock.ts` already defines the port: `Clock = { now: () => Timestamp }`,
  `systemClock`, `fixedClock(at)`, `DAY_MS`, `daysBetween`, `addDays`.
- `scripts/validate-content.ts` (34 lines) iterates `AREAS = [ENGLISH]`, prints
  `✗ CODE message` for errors and `! CODE message` for warnings, and `process.exit(1)` only
  when `report.ok === false`. It is wired into `bun run gate` as step 4.
- `src/areas/english/index.ts` declares **2 dimensions** (`grammar`, `speaking`), **1 phase**,
  and an `AreaRegistry` with 5 `sourceKinds` and 5 `evidenceTypes`. `CONTENT_VERSION =
  "english@0.1.0"`.
- `src/areas/english/content/phase-01.ts` builds **22 grammar skills + 1 phase challenge = 23
  active Items**. Every skill shares the *same* generic evidence requirement shape
  (`exerciseSet`, "Resolver 20 ejercicios con al menos 18 correctas", `answerKey` verifier);
  the challenge uses `audioProduction` + `person`. Sources are `test-english.com` slugs only —
  no English Grammar Profile / CEFR corroboration is recorded anywhere in code.
- Tests: 5 Vitest files, 91 tests. `src/knowledge-space/domain/validation.test.ts` uses a
  local, **non-exported** builder `./fixture.js` (`makeArea`, `skill`, `challenge`, `id`).
- No coverage provider; integration and E2E layers are declared unavailable in
  `openspec/config.yaml`.

### What the archived standard already fixed as normative

- `openspec/specs/learning-tree-content-acceptance/spec.md` — 8 requirements / 8 scenarios.
- `docs/spec/validacion-arbol.md` §8 reserves **C1–C11** as stable editorial control codes,
  requires a per-control **UTC deadline**, states the warning→error rule as `now >= deadline`,
  quotes the fixed cutoff `2026-10-01T00:00:00Z`, and states the 23 English Phase 1 Items are
  **not grandfathered**.
- `docs/contexto/glosario.md` §6 defines `ContentTrust` (`provisional | trusted`),
  `ContentPolicy`, `AcceptanceDisposition`, `AcceptanceManifest`, and states editorial trust is
  neither `Lifecycle` nor learner progress. Line 173 fixes the six English dimensions:
  gramática, vocabulario, comprensión auditiva, expresión oral, lectura, escritura.
- The archived `design.md` fixed the boundary (`src/content-acceptance/domain/`), the trust
  vocabulary, per-area policy, and offline determinism. Nothing was implemented.

### The gap this change closes

The standard is normative text with **zero runtime enforcement**. `bun run gate` is green while
23 Items carry a single generic evidence requirement, no corroboration, no inventory
traceability, and no declared trust state. Today nothing distinguishes "structurally valid"
from "editorially trustworthy".

### The three unresolved warnings from the archived verify-report

They are inherited as **design obligations of this change**, not as new debt:

1. **Deadline precedence is ambiguous** — `ContentPolicy.migrationDeadlineUtc` (per area) vs the
   fixed `2026-10-01T00:00:00Z` in `docs/spec/validacion-arbol.md`.
2. **Spec is weaker than design on Phase trust** — spec requires *accepted evidence* for all
   active Items; design requires all active Items to be **`trusted`**.
3. **`untrusted` is outside the declared vocabulary** — spec says the 23 Items must be
   `untrusted`; the glossary declares only `provisional | trusted`.

## Affected Areas

| Path | Action | Why |
|---|---|---|
| `src/content-acceptance/domain/types.ts` | Create | `ContentTrust`, `AcceptanceCategory`, `AcceptanceDisposition`, `ContentPolicy`, `SourceManifest`, `InventoryEntry`, `ItemAcceptance`, `PhaseAcceptance`, `PhaseDimensionMeasure`, `ContentIssue`. |
| `src/content-acceptance/domain/codes.ts` | Create | Stable `C1`–`C11` registry + category↔code binding, so a category cannot silently lose its code. |
| `src/content-acceptance/domain/severity.ts` | Create | Single `now >= deadline ? "error" : "warning"` function — the only place time is read. |
| `src/content-acceptance/domain/validation.ts` | Create | The C checks over `(area, policy, manifest, clock)`. |
| `src/content-acceptance/domain/fixture.ts` | Create | Test-only builders for policy/manifest, mirroring `knowledge-space/domain/fixture.ts`. |
| `src/content-acceptance/domain/validation.test.ts` | Create | RED-first: one valid + one invalid fixture per implemented C code, plus three clock boundary tests. |
| `src/content-acceptance/index.ts` | Create | Public API; nothing outside imports `domain/*` directly. |
| `src/areas/english/acceptance/sources.ts` | Create | Offline, versioned source manifest + Phase 1 inventory entries. |
| `src/areas/english/acceptance/policy.ts` | Create | English canonical sources, corroboration rule, six required dimensions, 11 dispositions, `migrationDeadlineUtc`. |
| `src/areas/english/acceptance/phase-01.ts` | Create | 23 `ItemAcceptance` records, all `provisional`; published-ID baseline for C11. |
| `src/areas/english/acceptance/index.ts` | Create | Area-level acceptance bundle re-export. |
| `scripts/validate-content.ts` | Modify | Merge E/A and C reports, inject `systemClock`, keep exit semantics. |
| `scripts/validate-content.test.ts` (or `src/content-acceptance/domain/cli-report.test.ts`) | Create | Integration-level proof that E/A codes are unchanged and C severity flips at the deadline. |
| `docs/arquitectura/estructura.md` §2–3 | Modify | Add `content-acceptance/` to the tree and add its dependency row. |
| `docs/spec/validacion-arbol.md` §8 | Modify | Record which C codes became automated and the deadline precedence rule. |
| `docs/contexto/glosario.md` §6 | Modify (minimal) | Record that "untrusted" in prose means `provisional`. |
| `src/areas/english/content/phase-01.ts` | **Untouched** | Rebuild belongs to `rebuild-english-phase-01-all-at-once`. |
| `src/knowledge-space/**` | **Untouched** | Preserves E/A semantics and the zero-dependency rule. |

### Module boundary consequence (must be decided explicitly)

`docs/arquitectura/estructura.md` §3 currently states `areas` may import **only types from
`knowledge-space`**. Putting `policy.ts` under `src/areas/english/acceptance/` (the archived
design's choice) requires amending that row to:

| Module | May import |
|---|---|
| `content-acceptance/domain` | `knowledge-space` public API + `shared/clock` **type only** |
| `areas` | `knowledge-space` types + `content-acceptance` types |

`content-acceptance/domain` must **not** import `progress`, `recommendation`, React, or
`systemClock` — only the `Clock` type. `systemClock` is injected at the `scripts/` edge.

## Approaches

### 1. New `src/content-acceptance/domain` module, injected Clock, area-owned policy (archived design) — **recommended**

C checks live in a new pure module that consumes the `knowledge-space` public API and receives
`(area, policy, manifest, clock)`. English policy/manifest/acceptance data live under
`src/areas/english/acceptance/`.

- Pros: honours the archived architecture decision; `knowledge-space/domain` stays
  dependency-free and clock-free; E/A semantics provably unchanged; C checks are unit-testable
  with `fixedClock`; screaming architecture preserved (English editorial data sits with English).
- Cons: requires one documented amendment to the dependency table; introduces a fifth top-level
  module; two acceptance report types must be merged at the CLI.
- Effort: **High** (this is the real work, ~1,670 authored lines including tests and boundary enforcement).

### 2. Extend `knowledge-space/domain/validation.ts` with C checks

- Pros: one validator, one report, no CLI merge, no new module, smallest diff.
- Cons: **rejects the archived decision**; forces a clock into the zero-dependency core (or
  forces a non-deterministic `Date.now()`); mixes editorial trust with structural validity, so
  a C regression can no longer be reasoned about independently of E/A; grows a 405-line file
  past readability; `Check` signature must change, touching every existing E/A check.
- Effort: Medium — but the cost lands on the core's most protected invariant.

### 3. Script-only enforcement inside `scripts/`

- Pros: fastest to ship; zero architectural change.
- Cons: not reachable by `vitest run` as unit tests (config declares no integration layer);
  no reuse for a future UI trust badge; policy data drifts from typed content; C codes end up
  as string literals with no exhaustiveness guarantee. Fails the config rule "content
  requirements MUST be verifiable by an automated check" in spirit — untested automation.
- Effort: Low, with high long-term cost.

### 4. Extend `Item`/`EvidenceRequirement` in `knowledge-space` with artifact/threshold/criticality fields

Considered because C6 and C10 need artifact, quantity, pass threshold, and a review signal that
the current `EvidenceRequirement` does not carry.

- Pros: the data sits where the content is; no parallel record to keep in sync.
- Cons: forces a change to all 23 Items *now*, which is exactly the Phase 1 rebuild this change
  must not do; changes a published type consumed by `progress` and `recommendation`.
- Effort: High, and it collides with the non-grandfathering plan.
- **Rejected**: carry those fields in `ItemAcceptance` instead; migrate them into `Item` during
  the Phase 1 rebuild if still warranted.

## Recommendation

**Approach 1**, reduced to the smallest enforcing surface, with these concrete resolutions.

### C1–C11 map (English policy dispositions)

| Code | Category | Disposition | Minimal automated rule |
|---|---|---|---|
| C1 | Source authority / provenance | **Automated** | Every active Item has an `ItemAcceptance`; its `sourceIds` all resolve in the `SourceManifest`; at least one is in `policy.canonicalSourceIds`; the policy's `CorroborationRule` (English: ≥1 independent source of a *different* authority) is satisfied. |
| C2 | Traceability / coverage | **Automated** | Two-way closure: every active Item names ≥1 `inventoryRefs` entry that exists, and every in-scope `InventoryEntry` is referenced by ≥1 active Item. Reports orphans in both directions. |
| C3 | Prerequisite evidence | **Automated** | Every direct prerequisite edge has ≥1 `orderingEvidenceRefs` entry resolving in the manifest. Edges into Items whose `descendants(area, id).size >= 10` (the existing A5 criticality threshold, reused — no new notion invented) require ≥2 independent refs. |
| C4 | Granularity / statement | **Automated, deliberately narrow** | `statement` must start with the "I can" form (`Puedo `), must differ from `title`, and must not be a bare topic label. Nothing semantic. Everything subtler stays out. |
| C5 | Dimension completeness | **Automated** | For a language policy, each `policy.requiredDimensionIds` must exist in `area.dimensions` and have ≥1 active Item in the Phase. English will report 4 missing dimensions today — by design, as a warning. |
| C6 | Evidence / verifier quality | **Automated** | Each Item's `ItemAcceptance` declares artifact kind, quantity, and pass threshold per requirement; no two unrelated Items may share a byte-identical requirement description; criticality ≥ 10 must not be `selfAssessed`; `milestone` and `phaseChallenge` require `pastExam`, `person`, `service`, or `answerKey`. |
| C7 | Phase exit | **Automated** | Phase trust is derived, never authored: `trusted` only if every required dimension is covered, **every active Item of the Phase is `trusted`**, every Item has accepted evidence, and the Phase challenge is `trusted` and declares coverage of all required dimensions. |
| C8 | Milestone alignment | **External verifier** (named: published MEXT examination) | Automated part is only the debt guard: no `ItemAcceptance` may be `trusted` on the strength of an unmeasured MEXT/CEFR alignment claim. |
| C9 | Prior-knowledge diagnosis | **External verifier** | No diagnostics feature exists yet; a fabricated automated check would be theatre. Disposition names the external reviewer and stays declared. |
| C10 | Retention suitability | **Automated** | Each declared artifact must be retrievable (a locator string) and each requirement must name a repeatable review signal. |
| C11 | Lifecycle / versioning | **Automated** | A frozen `publishedItemIds` / `publishedRequirementIds` baseline; any published id absent from current content must appear as `retired` with a supersession record. Renames are unrepresentable. |

Nine automated codes, two external. Every one of the eleven categories carries an explicit
disposition, satisfying "Acceptance disposition is explicit". C8/C9 being external is a
*declared* disposition, not an omission.

### English policy and offline manifest minimum

- `canonicalSourceIds`: `english-grammar-profile@2015`, `english-vocabulary-profile@2015`.
- Corroboration: ≥1 independent source of a different authority — `test-english@2026-07`,
  `cefr-companion@2020`, or `mext-exam@<year>`.
- `requiredDimensionIds`: the six from `docs/contexto/glosario.md` line 173 and
  `docs/investigacion/ingles.md` §2 (`grammar`, `vocabulary`, `listening`, `speaking`,
  `reading`, `writing`).
- `SourceManifest` minimum per entry: `id`, `authority`, `title`, `locator`, `version`,
  `retrievedAt: Timestamp`. **No network access at validation time** — locators are recorded,
  never fetched.
- `InventoryEntry` minimum: `id`, `sourceId`, `label`, `phaseRef`. Seed from
  `docs/investigacion/ingles.md` §4 Fase 1 (18 ordered entries). The 18-entry inventory against
  22 grammar Items is exactly the kind of C2 mismatch this change is meant to surface as a
  warning — it must not be papered over by inventing entries.
- `migrationDeadlineUtc`: `timestamp(Date.UTC(2026, 9, 1))` = `2026-10-01T00:00:00Z`.

### Warning resolutions (the three inherited items)

1. **Deadline precedence** — `ContentPolicy.migrationDeadlineUtc` is the **single runtime
   authority**; the date in `docs/spec/validacion-arbol.md` is the project-wide **default that
   English adopts**, not a second source of truth. `migrationDeadlineUtc` is a required,
   non-optional field, so an omitted deadline is a type error rather than a runtime check.
   Recorded as a one-line amendment in `docs/spec/validacion-arbol.md` §8.
2. **Phase trust** — implement the **stronger design rule**: C7 requires every active Item of
   the Phase to be `trusted` *and* to have accepted evidence. The spec's wording is a subset,
   so the stronger rule cannot violate it. No spec edit needed.
3. **`untrusted` terminology** — the runtime vocabulary is exactly `provisional | trusted`
   (`const CONTENT_TRUST = { ... } as const`). The 23 English Phase 1 Items are enumerated as
   `provisional`, which is what the spec's prose "untrusted" denotes. Add one clarifying
   sentence to `docs/contexto/glosario.md` §6; do **not** widen `ContentTrust`.

### Clock warning→error cutoff

One function, one comparison, no other time read anywhere in the module:

```typescript
const severityAt = (clock: Clock, deadline: Timestamp): Severity =>
  clock.now() >= deadline ? "error" : "warning";
```

Boundary is `>=`, matching `docs/spec/validacion-arbol.md`. Tests inject `fixedClock` at
`deadline - 1`, exactly `deadline`, and `deadline + 1`. `systemClock` appears only in
`scripts/validate-content.ts`.

### CLI integration preserving E/A semantics

`validateArea(area)` is called unchanged; its `Issue[]` are printed with the existing `✗`/`!`
glyphs and unchanged codes and Spanish messages. C issues are produced by a separate
`validateAcceptance(area, policy, manifest, clock)` and printed in a clearly separated block.
Exit code becomes `1` when `structural.errors.length > 0 || acceptance.errors.length > 0`.
Pre-deadline, all C findings are warnings, so **`bun run gate` stays green on the day this
lands** — the behaviour change is scheduled, not immediate. C messages should stay Spanish for
parity with existing CLI output, while the code itself stays English per project convention.

### Testing strategy

| Layer | Content |
|---|---|
| Unit (RED first) | One failing valid-fixture and one failing invalid-fixture assertion per automated code (C1–C7, C10, C11), each written before its check. Plus three `fixedClock` boundary tests, plus an exhaustiveness test proving every `AcceptanceCategory` key has a disposition. |
| Integration | A test that runs the combined report over the **real** `ENGLISH` area with a fixed clock: asserts the exact E/A code multiset is byte-identical to `validateArea(ENGLISH)` today, asserts C findings are warnings before the deadline, and asserts the same defects are errors after it — with no network access. |
| E2E | N/A — no UI or learner-runtime behaviour changes. |

Note: `knowledge-space/domain/fixture.ts` is **not** exported from `index.ts`. Reaching into it
from `content-acceptance` tests would breach the module boundary the change is defending;
`content-acceptance` gets its own fixture builders instead.

### Review size and split

Single-PR estimate is **~1,670 authored lines**, more than 4× the 400-line budget. Delivery
strategy is `ask-on-risk`, so a delivery decision is required before apply.

| Slice | Content | Est. lines | Independently verifiable? |
|---|---|---|---|
| 1 | `content-acceptance` types, `codes.ts`, `severity.ts`, `index.ts`, fixtures + clock boundary tests | ~330 | Yes — `bun run test`, no gate change |
| 2 | C1–C4 + C11 checks + their unit tests | ~340 | Yes — unit tests only |
| 3 | C5–C7 phase/dimension measurement + C6/C10 evidence quality + tests | ~360 | Yes — unit tests only |
| 4 | English `sources.ts`, `policy.ts`, `acceptance/phase-01.ts` (23 provisional records) | ~300 | Yes — policy-completeness test |
| 5 | `scripts/validate-content.ts` wiring, integration test, three doc amendments | ~240 | Yes — full `bun run gate` |
| 6 | New Biome import-boundary rules and focused fixture | ~100 | Yes — `bun run check` |

Feature Branch Chain: slice 1 targets the feature branch, each later slice targets the previous
slice's branch. Every slice is green and rollback-safe on its own; the gate's behaviour only
changes in slice 5.

## Risks

- **Review-budget breach is certain in a single PR** (more than 4× budget). Without the chain above,
  `sdd-apply` must not start. This is the highest-probability blocker.
- **Scheduled gate breakage.** After `2026-10-01T00:00:00Z` every unresolved C finding blocks
  `bun run gate`, including on unrelated work. `rebuild-english-phase-01-all-at-once` must land
  before that date, or the deadline must be moved deliberately in `policy.ts` — not silently.
  Today is 2026-07-30: roughly a nine-week window.
- **C2 will report a real mismatch immediately** (18 documented inventory entries vs 22 grammar
  Items, and 4 of 6 required dimensions absent from `ENGLISH`). That is the validator working.
  The temptation to fabricate inventory entries or dimensions to silence it would defeat the
  change's purpose.
- **C4 heuristics can produce false positives** on legitimate statements. Mitigation: keep C4 to
  prefix + title-inequality only; push anything semantic to an external disposition.
- **Dependency-rule amendment.** Letting `areas` import `content-acceptance` types widens a rule
  that is currently enforced by Biome import rules. The amendment must be written into
  `docs/arquitectura/estructura.md` and reflected in lint config, or it becomes undocumented
  drift.
- **Two report shapes at the CLI.** If `ContentIssue` is not structurally compatible with
  `Issue`, the merge logic can silently drop a severity. Mitigation: reuse the existing
  `Severity` type and keep `ContentIssue` a superset with an explicit `category` field.
- **Duplicate-evidence detection (C6) will flag all 22 grammar Items** because they share one
  generated description. Correct, but it means C6 alone produces ~22 warnings; the CLI must
  group or cap output, otherwise the report becomes the unread noise
  `docs/spec/validacion-arbol.md` §2 explicitly forbids.

## Ready for Proposal

**Yes.** The boundary, the type surface, the C1–C11 dispositions, the English policy minimum,
the clock cutoff, the CLI merge, the test layers, and the resolutions to all three inherited
warnings are settled against real code — no open questions block a proposal.

Two decisions the orchestrator should surface to the user in the proposal phase:

1. **Delivery**: the work is more than 4× the 400-line review budget, so it needs the six-slice
   Feature Branch Chain above (or an explicit, recorded `size:exception`).
2. **Scope confirmation**: nine automated C codes with C8/C9 as declared external dispositions.
   If the user wants C8/C9 automated too, scope and estimate grow and a diagnostics feature
   becomes a prerequisite.
