# Learning Tree Content Acceptance Specification

## Purpose

Defines when active Learning Tree content may be trusted. This is requirements-only.

## Requirements

### Requirement: Source authority and provenance

Each active Item MUST name its area policy and precise provenance (authority and location/version).
English MUST use a primary authority plus independent corroboration;
Japanese MUST use canonical transcription; Mathematics MUST use a canonical source anchored in
published MEXT examinations and answer keys.

#### Scenario: Policy-backed source passes

- GIVEN an Item is proposed for an area
- WHEN its provenance is reviewed
- THEN the policy, source claim, and required corroboration are identifiable

### Requirement: Traceability, coverage, and prerequisite evidence

Research inventories and Items MUST map in both directions, with declared area/Phase coverage.
Every direct prerequisite edge MUST have ordering evidence; ordering-critical edges
and high-criticality Items MUST have stronger, policy-appropriate corroboration.

#### Scenario: Orphan or weak edge fails

- GIVEN a mapping is missing or a high-criticality edge lacks corroboration
- WHEN acceptance is evaluated
- THEN the affected content remains untrusted

### Requirement: Atomic Items and observable statements

Each Item MUST be an independently demonstrable competence. Its `statement` MUST describe one
observable “I can…” action, not a title, broad subject, or unrelated bundle.

#### Scenario: Title-only content fails

- GIVEN the statement says only “Present Simple” or combines unrelated actions
- WHEN granularity is reviewed
- THEN acceptance fails

### Requirement: Language-phase completeness and exit

A trusted language Phase MUST cover grammar, vocabulary, listening, speaking, reading, and
writing with active Items and suitable evidence. Exit MUST require accepted evidence for all
active Items plus an integrated challenge with a pass criterion and Verifier; it MUST add
integration rather than repeat isolated drills.

#### Scenario: Complete Phase exits

- GIVEN all six dimensions and Item evidence are present
- WHEN the integrated challenge passes verification
- THEN the Phase may become trusted

### Requirement: Specific evidence and verifier strength

Every Item MUST declare an Evidence Requirement with an artifact, quantity, pass threshold, and
named Verifier. High-criticality Items MUST NOT rely solely on self-assessment; milestones and
phase challenges MUST use an appropriate external measurement, qualified person, or answer key.

#### Scenario: Weak evidence fails

- GIVEN unrelated Items share a generic requirement or a critical Item is self-assessed
- WHEN evidence quality is evaluated
- THEN acceptance fails or remains untrusted

### Requirement: Honest milestones, diagnosis, and retention

MEXT or target-language alignment MUST remain declared debt until externally measured under
relevant conditions. Prior-knowledge diagnostics MAY inform recommendations but MUST NOT delete
foundational Items or bypass their evidence. Evidence MUST leave a retrievable artifact and a
repeatable review signal suitable for retention decisions.

#### Scenario: Diagnosis preserves foundations

- GIVEN a diagnostic indicates prior knowledge
- WHEN recommendations are produced
- THEN foundational evidence remains required and unmeasured alignment remains declared debt

### Requirement: Lifecycle, trust, versioning, and migration

Published ItemIds and Evidence Requirement identifiers MUST NOT be renamed. Invalid content MUST
be retired, not deleted or recycled, while preserving history. Existing content MUST expose a
`ContentTrust` value of only `provisional` or `trusted`. The current 23 English Phase 1 Items MUST
be `provisional`, not grandfathered, and rebuilt together in one later change. New controls MUST
warn until a declared deadline, then become blocking errors; an omitted deadline is invalid.
(Previously: prose called the current Items “untrusted” without defining the runtime vocabulary.)

#### Scenario: Migration changes severity

- GIVEN a control has a declared deadline
- WHEN it is evaluated before and at or after that deadline
- THEN it is a warning first and a blocking error afterward, without renaming published IDs

### Requirement: Acceptance disposition is explicit

The acceptance plan MUST list source authority/provenance, traceability/coverage, prerequisite
evidence, granularity/statement, dimension completeness, evidence/verifier quality, Phase exit,
milestone alignment, prior-knowledge diagnosis, retention suitability, and lifecycle/versioning.
Each category MUST declare either automated validation or a named external-verifier disposition.

#### Scenario: Unowned category blocks readiness

- GIVEN a category is marked reviewed without either disposition
- WHEN readiness is evaluated
- THEN the specification is incomplete

### Requirement: Derived Phase trust

C7 MUST derive a language Phase as `trusted` only when every active Item is trusted with accepted
evidence, all six required dimensions are covered, and an integrated challenge is trusted and
covers those dimensions.

#### Scenario: Phase trust requires complete evidence

- GIVEN one active Item is provisional or lacks accepted evidence
- WHEN C7 evaluates the Phase
- THEN the Phase remains provisional

### Requirement: Automated controls and dispositions

Every area policy MUST bind all categories to a disposition and declare a required
`migrationDeadlineUtc`. C1–C7, C10, and C11 MUST be automated; C8 milestone alignment and C9
prior-knowledge diagnosis MUST remain named external-verifier dispositions. The automated codes
MUST cover provenance, coverage, prerequisites, statements, dimensions, evidence, Phase exit,
retention, and lifecycle. Validation MUST be pure, offline, and MUST NOT fetch locators; the
policy deadline is the single runtime authority.

#### Scenario: Complete offline policy is accepted

- GIVEN a policy lists C1–C11, names C8/C9 external verifiers, and supplies recorded locators
- WHEN validation runs
- THEN exactly nine codes are automated and no network request occurs

### Requirement: Deadline severity

Each C finding MUST be a warning before the policy deadline and an error at the exact deadline
and afterward (`now >= deadline`). The validator MUST receive an injected `Clock`.

#### Scenario: Clock boundary is deterministic

- GIVEN the same finding and clocks immediately before, exactly at, and after the deadline
- WHEN validation runs
- THEN severities are warning, error, and error respectively

### Requirement: Combined report compatibility

The combined CLI report MUST preserve E1–E16, A1–A5, and P1–P5 codes, messages, and results. It
MUST add C findings without changing structural validation and MUST fail on E or C errors;
warnings alone MUST NOT fail it. Equivalent findings MAY be grouped or capped, but total count
and every affected ID MUST remain available.

#### Scenario: C errors fail without changing E/A/P output

- GIVEN the structural baseline report, a post-deadline C finding, and repeated affected IDs
- WHEN the combined CLI report is produced
- THEN E/A/P entries are unchanged, the count and IDs remain available, and it exits nonzero

### Requirement: Manifest traceability and honest migration

Acceptance manifests MUST preserve bidirectional Item↔inventory traceability and published-ID
baselines. A missing published ID MUST have a retirement and supersession record; IDs MUST NOT be
renamed or recycled. Policy and manifest data MUST use documented sources and real mismatches;
validation MUST NOT fabricate records to silence warnings.

#### Scenario: Orphans and retired IDs remain visible

- GIVEN an inventory orphan, a missing published ItemId, or a documented coverage mismatch
- WHEN acceptance is evaluated
- THEN the affected ID or mismatch remains visible and retirement/supersession is required
