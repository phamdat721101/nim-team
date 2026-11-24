# Learning proposals and changed-state handoff

## Reusable learning candidates

| Candidate | Evidence | Status and proposed application |
|---|---|---|
| Separate trace success from verified acceptance | Two baseline rows have status success with verifyPassed=false | Grounded observation; proposed host output should expose both independently |
| Measure actual lesson reuse, not just memory growth | Liventy support lines 903 and 906 explicitly record repeated shell mistakes despite prior memory | Inference: action-shaped recall plus applicability/outcome recording may reduce recurrence; provisional |
| Distinguish measured character reduction from provider cost savings | 348 compaction traces; zero provider cache accounting objects | Grounded measurement; no provider savings claim is justified |
| Validate bundle dependency closure on the target | HyperMove lesson 27 records missing transferred scripts and blocked cutover | Candidate procedure, requires verified successful episode and explicit owner approval before activation |
| Treat all-zero analytics as a testable result, not an automatic absence of activity | Rollover lesson 52 records a wrong event filter | Candidate procedure: validate against a known positive example; owner approval required |
| Preserve current-state memory separately from transaction history | Validated current snapshots differ from raw revision counts | Grounded observation; use snapshot records for current-state statistics |

No procedure or rule was activated, no AGENTS.md was changed, and no other project was edited. Memory observations and provisional inferences are stored with exact source citations through ingest → propose → validate → commit. Existing procedure approvals are not reused as authorization for these new proposals.

## This audit's own mistakes and corrective learning

- Initial skill/log reads produced several truncated tool outputs. The audit switched to structured summaries, bounded retrieval and file-backed artifacts. A later line-based read of minified `research-data.js` still emitted oversized output; the correction did not prevent recurrence. A bounded VM projection then checked only six report entries and their exact content. Line limits alone do not bound output size. No token-savings estimate is assigned to these corrections.
- A bare `require.resolve('nim-skill')` failed because the package is globally linked rather than locally installed. The adapter verified the CLI symlink and used the real installed library path; it did not add a runtime dependency to this repository.
- The first direct host adapter treated async `query()` as a synchronous value. Reading the installed `.d.ts` contract exposed the missing await; the corrected adapter successfully queried and hydrated all four populated stores. Initial TypeErrors were adapter errors, not evidence of corrupt stores.
- An AS-SCP Markdown file node could not hydrate as a symbol. The fallback read the actual source; a code-file IMPLEMENTS traversal then provided valid symbol IDs for two successful hydrations.
- The initial memory proposal omitted its cited source-version list. The validator blocked it with `INVALID_CITATION`; adding the exact immutable versions allowed a validated commit.
- The first graph adapter expected `targetId`; the returned projection uses `target_node_id`. Reading the actual graph response corrected this once. Future adapter work should verify the published return contract before interpreting it.

Reusable mistake candidate: **when crossing a library/CLI/host boundary, verify both asynchronous behavior and projected field names before interpreting an error as a data failure.** This is provisional guidance for owner review, not a newly activated rule.

## Changed state only

- Added this dated cross-product report and its frozen evidence inventory.
- Added one topic-index entry and rebuilt generated `research-data.js` through the existing builder.
- Added local audit adapters, strict verification evidence, workrule/lesson entries and nim-memory records in this workspace.
- Historical malformed lesson lines remain preserved. Existing unrelated working-tree changes remain outside the audit's change set.

Open state: no end-to-end fleet productivity or cache-cost baseline exists. Owner decision is needed only to adopt the proposed procedures/rules and select a pilot; report creation and evidence validation are complete independently of that decision.

Validation covers 109 report checks, strict harness JSON/schema/command gates, generated JavaScript syntax, and exact inclusion of all six report documents in the offline bundle. The dashboard received static validation; an interactive browser rendering test was not run.

The verification and memory transaction outcomes are retained in [closeout evidence](./evidence/closeout.json). The final report gate is recorded in [harness verification](./evidence/final-harness-verification.json).
