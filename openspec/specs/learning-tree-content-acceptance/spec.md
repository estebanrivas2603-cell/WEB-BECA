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
trust state. The current 23 English Phase 1 Items MUST be untrusted, not grandfathered, and
rebuilt together in one later change. New controls MUST warn until a declared deadline, then
become blocking errors; an omitted deadline is invalid.

#### Scenario: Migration changes severity

- GIVEN a control has a declared deadline
- WHEN it is evaluated before and after that deadline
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
