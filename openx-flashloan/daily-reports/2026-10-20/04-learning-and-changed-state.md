# Learning proposal and changed-state handoff

## Grounded observations

1. R27/R30/R31 source JSON reports four swaps, while canonical effects contain twelve router conversion records each. Native semantics show eleven swaps plus a redemption in R27 and twelve swaps in R30/R31. `RepayFlashSwapEvent` is settlement, not an extra swap. Turbos `Swap` and DipCoin `AssetSwap` need recognition. Sources: [raw effects and decoded operations](./evidence/new-rounds.json).
2. All three new Arbitrum token sweeps lose after gas. R34's “net profit” narrative does not subtract transaction gas. R27's positive native delta includes a net storage rebate; R31 has a smaller positive gas-adjusted change; R30 loses. Sources: [performance and accounting scope](./01-history-performance-and-routes.md).
3. R34 actual pool addresses differ from R33's candidate table. Stale/candidate ticks cannot be transferred to an executed route by symbol alone. Sources: [R34 decoded receipt](./evidence/arb-r34-decoded.json), [R33 report](../../round33-arbitrum-level2-scan/round33-arbitrum-findings.md).
4. R32/R33/R35 report blocking, but R34 subsequently broadcasts a micro trade. This sequence alone cannot establish a policy bypass: the original owner authorization and applicable hurdle for each attempt are not attached. The reporting session does not authorize or activate a new rule.

## Provisional explanations and next-round improvement experiment

Hypothesis: route admission based on the expanded native operation graph, branch marginal economics and complete gas-adjusted output would reduce false “success” labels and reject more economically negative candidates. Accounting accuracy improves in this report; future trading performance is unproven.

Proposed matched-state experiment: compare direct, deeper-hub, triangular and split routes at equal deployed input and timestamp. Decode actual executor/PTB expansion before evaluating hop constraints; simulate shared pool updates in order; log all rejected candidates. Compare predicted cost/output with effects, and measure economic-positive rate and opportunity capture over a preregistered denominator. A deeper path may lower impact and still lose after gas. A direct route may have fewer operations and worse thin-pool impact. Retain both counterexamples.

This is a reusable learning proposal, **not an activated execution procedure or rule**. The owner must approve procedural changes; successful prospective verification must be attached. No claim that these proposals hit a profitable next trade is made.

## Actual nim interventions

- Identifier-aware BM25 over the root working log/lessons and query→hydrate recalled gross-versus-net and stale-state distinctions. Rechecking raw effects caught the newer incorrect swap counts and net-profit labels. Existing memory's “committed/reusable” fields were not treated as truth or procedure approval.
- AS-SCP overview→graph found earlier daily evidence; the Markdown dependency graph had no edges. Symbol hydration successfully resolved `runRound35ScanAndPreflight`. The reporting spec is compiled against that real exported dependency without running it.
- The first read-only collector failed HTTP 403. The error-handler surfaced a critical failure and errors-only log compaction preserved it. Aligning the explicit public-RPC adapter's User-Agent with the already-working verifier fixed acquisition. TLS verification remained enabled. No signer/config secret was loaded.
- Native event reconciliation caught this session's initial overcount of `RepayFlashSwapEvent` and undercount of `Swap`/`AssetSwap`. Semantic event recognition and router/native reconciliation corrected the report before final verification. R27 redemption is explicitly separate.
- Workspace CLI checking a not-yet-created target returned “no file found”; overlap was assessed from existing daily packs and the new dated report is checked after creation. No unrelated pre-existing edits were reverted.
- Stable memory prefixes are preserved and verification-cache keys bind to evidence hashes. Provider cache hits, tokens saved and future economic improvement are unmeasured. No model-provider adapter is invoked; local file adapters and TLS-verified public receipt acquisition are explicit.
- The memory boundary rejected serializing an entire hydration envelope into context because metadata matched its secret-shaped field filter. Appending bounded hydrated source text fixed the input shape while retaining citation metadata in the separate evidence artifact. The knowledge configuration parser also rejected an unsupported `workspaceRoot` property; the adapter now uses the existing documented configuration unchanged.
- Cited-memory validation rejected an omitted source-coverage declaration before fact commit. The corrected proposal declares complete coverage and exact source citations. An identifier-only durable-memory query missed the new fact; a bounded semantic query retrieved it. Active-only graph traversal correctly hides the provisional hypothesis, so the checked support path is source→active observation. A cached verification result had no fresh checks and was rejected as episode evidence; the final audit includes a fresh check timestamp and verified checks before lifecycle recording.
- Spreadsheet authoring's required `load_workspace_dependencies` capability is absent; Markdown plus importable CSV is delivered without an unverified XLSX. Browser checks reached the primary Uniswap repository, but page-text acquisition failed because the shared browser daemon was busy. Formula discussion is based on cited local model evidence; live market and visual dashboard verification remain unclaimed.

## Changed state only

- Added six checked receipt identities through ARB-R34; audited coverage rises from 36 to 42. New Sui changes sum to −2,025,695 MIST; new Arbitrum losses sum to −42,248,710,269,648 wei equivalent.
- Latest local preflight is R35. R32/R33/R35 blocked statuses remain artifact-reported, distinct from receipt-backed inclusions.
- Corrected wrapper-versus-native counts, storage rebate accounting and pool identity attribution. Exported daily performance, ordered routes, native events and blank attempt/pool/comparison sheets.
- Persisted cited observations and provisional inference, support graph, retrieval and verification evidence; no new procedure/rule approved. Next agent retrieves the new fact, follows its support source and hydrates only relevant lines, then supplies fresh state and matched-cost comparisons.
- Still unknown: complete lifetime treasury P&L, live pool status, validated predictive entry range, prospective allowance→flow edge, complete opportunity denominator, matched latency and next-trade profitability.

## Verification and next-round retrieval

[Strict harness evidence](./evidence/verification.json) records the actual checks. [Memory evidence](./evidence/memory-evidence.json) contains the validated commit receipt, bounded query→hydrate result, source support traversal and lifecycle episode. [Metrics](./evidence/metrics.json) retain unavailable quantities as null.

Next agent: query `twelve router conversion eleven staking redemption 42248710269648` with `nim-skill memory query --tier semantic --top-k 3 --budget 1400`, then hydrate the returned observation ID. The current observation ID is `flashloan-r27-r35-actual-operations-and-net-20261020:chunk:0`; use the newly returned version/citations rather than assuming a mutable index is authoritative. Follow its source citation and retrieve the provisional experiment explicitly only when needed. Apply it as a candidate test using the next-round worksheet; it conveys no execution authorization.

## Locked sentence

Use graph memory to retrieve the accounting corrections and test the next candidate; do not promote a remembered profit label, formula or draft experiment into execution authority.
