# Graph memory, retrieval and changed-state handoff

## Grounded observations and provisional learning

- `flashloan-ops-unused-principal-20261026` (observation; UNUSED_PRINCIPAL_BASIS): Base R64 stores principal 45 WETH, unused 1.8, and a gross swap-return field of 43.118208. If that output excludes unused principal, shortfall is 0.081792 WETH rather than reported 1.881792; terminal balance basis is unresolved. These are conditional ledger checks, not realized loss.
- `flashloan-ops-bounded-search-20261026` (observation; INCONCLUSIVE_NOT_NO_OPPORTUNITY): The refreshed Arbitrum MCP solver exhausted its 100-evaluation budget and returned INCONCLUSIVE. Base completed a bounded grid after 128 evaluations and returned NO_OPPORTUNITY. Neither proves a global optimum; zero network cost was a pre-gas screening assumption.
- `flashloan-ops-approval-labels-20261026` (observation; ZERO_POSITIVE_LABELS): Saved Arbitrum approval study ending block 518382585 contains 660 swaps, zero swaps >=50000 USD assumed, and zero hits among 1085 scorable large/unlimited approvals. Recall and future predictive accuracy are not identified from this sample.
- `flashloan-ops-moving-entry-20261026` (observation; STATE_DEPENDENT_ENTRY): The refreshed Base float tick-traversal model first finds a profitable sampled trigger at 250000 USD-equivalent, whereas the earlier same-day snapshot model sampled 100000. These are state-specific counterfactual grid results with assumed gas/valuation, not detected triggers or native integer quotes.
- `flashloan-ops-hop-control-20261026` (inference; MATCHED_HOP_CONTROL): Proposed: choose extra hops or split branches only when matched-state, same-principal native quotes/simulations improve net output after incremental costs and coverage checks. The reporting controls are specified but no new execution workflow has been verified; owner approval is required before procedural adoption.

Source citations name immutable ingested source versions, exact line ranges and quote hashes. Observation records are bounded to their saved evidence; mutable prices/fees/capabilities must be refreshed. The hop-control inference remains provisional; no procedure/rule is approved or activated. A verified report episode supports documentation quality, not live trade profitability.

## Retrieve next round

1. AS-SCP overview with at least three intent words, graph surfaced IDs, then bounded hydrate. This run found an empty file graph and an unresolved untracked-file hydrate ID; a verified partial local-file read supplied the fallback.
2. Identifier-aware BM25 over `.nim/agent-support-log.md` and `.nim/lessons.jsonl` for UNUSED_PRINCIPAL_BASIS, INCONCLUSIVE_NOT_NO_OPPORTUNITY, ZERO_POSITIVE_LABELS and STATE_DEPENDENT_ENTRY.
3. Run `nim-skill memory query 'flashloan operational unused principal bounded search approvals' --budget 1400`, then hydrate returned IDs individually. The [memory proof](./evidence/memory-evidence.json) retains query, graph edges and bounded per-record hydration.

## Changed state only

- Added this operational-review folder, a research-session entry point, six-session claim audit and all-session inventory; earlier same-day reports remain historical evidence.
- Fresh evidence: two canonical MCP state envelopes/four pools and two bounded solver results. Neither returned a plan. No native trade simulation, receipt replay, signing or broadcast occurred in this review.
- Added four header-only CSV sheets and a nullable JSON packet. Existing legacy TypeScript validator was assessed but not applied because its chain and non-null economic assumptions do not match this template.
- Corrected report interpretation: unresolved unused principal is not measured loss; a budget-limited search is not no opportunity; zero positive approval labels cannot prove future predictive quality; trigger-grid thresholds are state-dependent.
- Actual host recoveries: a guessed pool adapter field caused a KeyError; the current schema uses adapter_version, and supported adapter identity was checked against capability metadata. Missing _tools and new-file workspace checks were corrected by inspecting real paths and checking the created artifact. No source evidence was rewritten to fit the report.
- Next action: fill the packet for one freshly observed dislocation with measured cost/valuation and exact native simulation. Do not reuse saved proof envelopes for new sends. Owner approval remains required for reusable procedures.

## Verification

[Strict verification](./evidence/verification.json), [compiled specification](./evidence/compiled-spec.json), [source manifest](./evidence/source-manifest.json), [metrics](./evidence/metrics.json). Errors-only compaction and stable-prefix equality are measured locally; provider cache hits and savings remain unmeasured.

## Locked sentence

Only changed, cited evidence is carried forward; no model or report silently becomes an execution rule.
