# Delta for Learning Tree Content Acceptance

## MODIFIED Requirements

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

## ADDED Requirements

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

## Out of Scope

Content rebuild; C8/C9 automation; UI; diagnostics; Japanese or Mathematics content.
