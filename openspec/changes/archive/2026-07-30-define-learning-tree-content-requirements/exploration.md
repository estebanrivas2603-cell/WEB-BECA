## Exploration: Learning Tree Content Requirements

### Current State

English Phase 1 exists as typed data in `src/areas/english/content/phase-01.ts`: 22 `skill`
items in the `grammar` dimension plus 1 `phaseChallenge` in `speaking`. Both content gates
are green today:

```
Inglés — 23 ítems
  ✓ sin problemas
Inglés — cruces de arista sobre nodo: 0
```

Zero errors AND zero warnings. That green is the problem: it certifies structure, and the
project has no artifact that states what makes content *acceptable*. `openspec/specs/`
contains only a README — there is no capability spec for content, so nothing to verify
against.

**Why the content is not trustworthy — concrete, verified findings**

| # | Finding | Evidence | Which rule *should* have caught it |
|---|---|---|---|
| 1 | Source presence ≠ source fidelity | `pronouns` states "I, you, he, she…" (subject pronouns) but cites `possessive-adjectives`; possessive adjectives (research §4 item 1) have no item at all | E7 only checks the field is non-empty |
| 2 | Source mapping is page-level, not item-level | `to-be-affirmative/-negative/-questions` all cite `present-simple-forms-of-to-be`; the three `present-simple-*` items all cite `present-simple` | Nothing. A 3:1 mapping means the source cannot arbitrate the split it is credited for |
| 3 | Evidence is a template, not a specification | All 22 skills carry the byte-identical requirement "Resolver 20 ejercicios con al menos 18 correctas" with the same verifier `answerKey / "test-english.com A1"` | E9 checks a verifier exists; nothing checks it resolves to a *specific* answer key |
| 4 | Source URLs are derived, never verified | `url` is built as `https://test-english.com/grammar-points/a1/${source}/` at line 60; several slugs (`adjectives`, `questions`, `adverbs-frequency`) are asserted A1 paths with no check | No rule covers link integrity |
| 5 | Cross-dimension balance is unmeasured | Research §2 declares 6 dimensions; the area declares 2 (`grammar`, `speaking`); 22/23 items are grammar; `listening`, `reading`, `writing`, `vocabulary` items = 0. The research §2 rule "receptive before productive" has zero representation | E4 passes precisely *because* the missing dimensions are never referenced |
| 6 | The warning channel is effectively dead at this shape | A3 can never fire: `effectivePrerequisites` gives the phase challenge an edge from every active item of the phase, so every item has ≥1 dependant. A2 exempts the first phase. A1 excludes challenges. A5 needs criticality ≥ 10 *and* all-`selfAssessed` | "0 warnings" therefore carries almost no information |
| 7 | Single operational source | Research §1 ranks English Grammar Profile as the corpus-based authority ("alta") and test-english.com as operational ("media-alta"). 100% of authored items cite test-english.com. Research §8 item 3 declares the EGP cross-check as open debt | No rule requires corroboration |
| 8 | MEXT / C1 fitness is unmeasured | Research §8 items 1–2 declare MEXT's real demand and the learner's start level as unknown. Nothing in the content or the gate ties Phase 1 to the MEXT milestone or a C1 route | Not automatable at all (see Approaches) |

`docs/spec/validacion-arbol.md` §8 already says this out loud: automated validation prevents
the tree from being **broken**, it does not make it **right**. `openspec/config.yaml` already
requires that content changes name their sources and that content requirements be verifiable
by an automated check or an external verifier — but that obligation lives only in config
prose, with no spec, no codes, and no owner.

### Affected Areas

Requirements-only change: nothing below is edited by this change. They are the inputs it must
be consistent with, and the surfaces later changes will touch.

- `openspec/specs/` — **created here**: the new content-acceptance capability. Currently only a README.
- `openspec/changes/define-learning-tree-content-requirements/` — proposal, delta specs, tasks.
- `docs/spec/validacion-arbol.md` — E1–E16 / A1–A5 are the existing severity vocabulary; new content-acceptance codes must extend it, not collide with it.
- `docs/spec/completado-evidencia.md` §7 — already defines a good requirement (a quantity, a pass criterion, a named verifier). The acceptance categories should formalise that prose, not restate it differently.
- `docs/contexto/glosario.md` — any new term (coverage, corroboration, provisional content) must be added there or expressed with existing terms; the specs rule forbids inventing synonyms.
- `docs/investigacion/{ingles,japones,matematicas}.md` — the traceability target: each research inventory entry should map to items and back.
- `src/knowledge-space/domain/validation.ts` — where automatable acceptance checks would land later.
- `src/areas/english/index.ts` — the per-area `registry` (source kinds, evidence types) is the natural place for a per-area source policy.
- `src/areas/english/content/phase-01.ts` — the 23 items the new requirements will judge retroactively.
- `scripts/validate-content.ts`, `openspec/config.yaml` (`testing.content_gates`) — the gate wiring that would report the new codes.

### Approaches

1. **Canonical source transcription** — designate exactly one authority per area and transcribe its order, level and granularity. No node without a line in that source.
   - Pros: cheapest to author and to audit; kills invention by construction; matches `docs/investigacion/japones.md` §1, which already mandates transcription; the source's own dependency structure (WaniKani radicals → kanji → vocabulary) is a validated graph nobody here can beat.
   - Cons: no single source covers everything. EGP is a levelled *inventory*, not a prerequisite graph, and carries no exercises — so English still needs a second source just to supply verifiers. Ties content to one vendor's editorial choices, including its errors.
   - Effort: Low.

2. **Multi-source synthesis** — reconcile several sources (EGP + test-english + CEFR descriptors + published MEXT exams) under an editorial rule, and record the reconciliation per item.
   - Pros: highest ceiling on pedagogical quality; the only way to represent ordering evidence that no single source states; lets MEXT exams pull the tree toward the actual goal.
   - Cons: requires an editor with real domain judgement — which `japones.md` §1 states does not exist for Japanese, and is doubtful for English at A1–C1 span; disagreements between sources need a tie-break rule or authoring stalls; hardest to audit, because "synthesis" is where invention hides.
   - Effort: High.

3. **Canonical transcription + independent validation** — transcribe from a declared canonical source per area, then subject the result to a separate pass: corroboration against a second independent source for ordering-critical items, automated traceability/coverage checks, and a named external verifier for the claims machines cannot judge.
   - Pros: keeps authoring cheap and non-inventive while removing single-source dependence exactly where it hurts (the prerequisite edges that carry criticality); makes the trust argument explicit and reviewable; degrades gracefully — an item can be authored now and corroborated later, tracked as declared debt rather than silent risk.
   - Cons: two passes, so slower per item; needs a definition of "independent" that does not become a rubber stamp; the human validation step needs a real, named person.
   - Effort: Medium.

**Per-area fit**

| Area | Canonical source available? | Best fit | Why |
|---|---|---|---|
| English | Partial — EGP levels the inventory but does not state prerequisites; exercises live elsewhere | **3** | Ordering is where the current content is weakest (findings 1, 2, 7); corroboration targets exactly that, without a full synthesis project |
| Japanese | Yes — WaniKani gives an explicit dependency graph, Bunpro/Genki give grammar order | **1**, with 3's automated checks | `japones.md` §1 already forbids authoring; corroboration adds little where the source *is* a validated graph. Independent validation is still mandatory for productive dimensions, per §8 ("nunca `selfAssessed`") |
| Mathematics | Yes — ALEKS is KST-native, MEXT publishes exams with keys | **1**, anchored on MEXT | `matematicas.md` §1: sequence is near-universal, verifier is free and exact. Corroboration would be ceremony |

So the requirement must be **per-area policy**, not one global rule. A uniform "≥2 sources"
rule would be waste in Mathematics and unachievable in Japanese; a uniform "1 canonical
source" rule reproduces the exact defect English has today.

**Automate vs human**

| Automatable (a `C`-code in the content validator) | Requires a human or external verifier |
|---|---|
| Per-item source reference is specific, not shared across N items claiming different competences (finding 2) | Whether a prerequisite edge is pedagogically true |
| Source reference is resolvable — against an offline manifest/snapshot, not a live fetch | Whether granularity is right (one item or three) |
| Evidence requirement contains a quantity and a pass threshold (`completado-evidencia` §7) | Whether the phase cut sits at a real discontinuity |
| Evidence requirements are not byte-identical across unrelated items (finding 3) | Whether a requirement's difficulty matches its level |
| Verifier strength floor by item kind and criticality (already prose in `completado-evidencia` §3) | Whether the tree is fit for MEXT — needs a real past exam under real conditions |
| Dimension coverage per phase against the area's declared dimensions (finding 5) | Whether a statement actually describes the competence |
| Bidirectional traceability: every research-inventory entry maps to ≥1 item, every item maps back | Whether a second source is genuinely *independent* |
| Corroboration count on ordering-critical items, per area policy (finding 7) | |
| Statement shape: non-empty, "puedo…" form, observable verb (E12 only checks non-empty) | |
| Duplicate/near-duplicate statement detection | |

The human column is not a gap to close later — `validacion-arbol.md` §8 already declares it
unclosable. The requirement is that each human-judged claim names its verifier, exactly as
evidence requirements already must.

### Recommendation

Adopt **Approach 3 as the framework, parameterised per area** (English → transcribe +
corroborate; Japanese and Mathematics → transcribe from a canonical graph + independent
validation on productive/weak-verifier points), and ship it as a **requirements-only** change.

Smallest coherent SDD boundary:

**In scope**
1. A new capability spec for content acceptance, with a named acceptance category set — traceability, granularity, ordering evidence, evidence quality, coverage/balance, verifier strength — each stated in Given/When/Then with RFC 2119 keywords.
2. A per-area source policy requirement: each area declares its canonical source(s) and its corroboration rule, expressed in the area's existing `registry`.
3. For each acceptance category, a required disposition: `automated` (a validator code) or `external-verifier` (a named human/artefact). Nothing may be listed as "reviewed" without one.
4. A content trust state so existing content can be marked provisional rather than deleted or silently trusted — reusing the existing lifecycle vocabulary rather than inventing a parallel one.
5. Glossary deltas for every new term.

**Out of scope**
- Implementing the validator codes (separate change; touches `validation.ts`, `scripts/`, config gates).
- Rewriting `phase-01.ts`, adding dimensions/items, or fixing findings 1–5.
- Any Japanese or Mathematics content.
- Renumbering or changing E1–E16 / A1–A5 semantics.
- Layout, rendering, progress, recommendation.

Rationale for requirements-only: the current 23 items were authored *before* an acceptance
standard existed. Writing content and standard in one change repeats that mistake in the
opposite direction — the standard would be fitted to the content that already exists.

### Risks

- **Spec theatre.** Requirements alone leave the gate green and the content still untrusted. Mitigation: the proposal must chain an explicit follow-up (validator implementation) and mark existing Phase 1 content provisional in the same wave; otherwise this change ships a document and changes nothing observable.
- **Over-specification.** Acceptance categories tight enough to satisfy English ordering could make Japanese or Mathematics unauthorable, or freeze all future content. Mitigation: per-area policy, and at least one worked example per area before the spec is accepted.
- **Unverifiable requirements.** `openspec/config.yaml` requires every content requirement to be verifiable by an automated check or an external verifier. A requirement asserting MEXT alignment would violate its own rule, since research §8 item 1 declares MEXT's demand unmeasured. Mitigation: MEXT fitness stays declared debt, not a requirement.
- **Glossary drift.** Docs are Spanish and normative; SDD artifacts are English. New English terms without Spanish glossary entries break the "never invent a synonym" rule and split the ubiquitous language in two. Mitigation: glossary delta is part of the change, not a follow-up.
- **Retroactive cost.** If retrofitting splits or merges existing items, `ItemId`s cannot be renamed — only retired (`glosario` §6, archive rule). A large retrofit therefore burns identifiers and leaves retired debris in a 23-item tree.
- **Network-dependent checks.** A live URL check makes the gate non-deterministic and offline-hostile, against the project's determinism stance. Mitigation: verify against a committed source manifest/snapshot.
- **Dead-warning repeat.** New codes can be neutralised the same way A3 was — by a structural side effect nobody modelled. Mitigation: each new code requires a failing fixture, matching `validacion-arbol` §7's existing "one valid and one invalid case per rule" rule.
- **Owner-as-sole-verifier.** `modelo-dominio` §10 already flags this. Acceptance categories judged by the same person who authored the content reproduce the bias the `verifier` field exists to reduce.

### Open Product Questions

1. **Retrofit or grandfather?** Should the existing 23 items be brought up to the new standard, or marked provisional with a declared deadline and corrected as they are studied?
2. **Uniform or per-area source policy?** Confirm the recommendation: corroborated-multi for English, single-canonical for Japanese and Mathematics — or one rule everywhere.
3. **Corroboration threshold.** For ordering-critical items (high criticality), is ≥2 independent sources required, or is one high-authority source sufficient?
4. **Dimension completeness.** Must a phase cover all six declared English dimensions before it counts as complete, or is grammar-first with later dimension waves acceptable — and if so, does the tree show that a phase is partially populated?
5. **Evidence uniqueness.** Is a shared evidence template acceptable when only the exercise URL differs, or must each item state its own quantity, threshold and specific answer key?
6. **Offline vs live verification.** Is a network-dependent source check acceptable in the gate, or must source resolvability be verified against a committed manifest?
7. **Who is the human verifier?** Owner self-review, an external tutor, or a service — and is that review recorded as content metadata so it can expire?
8. **Blocking severity.** Do content-acceptance failures start as warnings during a migration window and become errors after it, or block from day one?
9. **MEXT/C1 fitness.** Confirm it stays out of scope as declared debt until a published MEXT exam is sat under real conditions.
10. **Scale assumption.** Is ~700 items per area (`reglas-arbol` §7) the planning basis? Per-item corroboration cost is linear in that number and decides whether category 3 is affordable.

### Ready for Proposal

**Yes.** The problem is verified against real code and real gate output, the boundary is
requirements-only, and the recommended approach is per-area Approach 3.

Before drafting the proposal, the orchestrator should put questions **1, 2, 4 and 8** to the
owner: they change the shape of the delta spec, not just its wording. Questions 3, 5, 6, 7, 9
and 10 can be answered inside the proposal with a stated default and confirmed at review.
