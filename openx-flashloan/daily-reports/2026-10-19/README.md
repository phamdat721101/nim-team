# 2026-10-19 — Flashloan daily report through R26

Report date follows the workspace date in Asia/Ho_Chi_Minh. The audited execution is an October 18 run; capture timestamps and canonical inclusion checkpoint remain separate. This reporting session sent no transaction.

**Approval recorded:** the owner-approved gas-adjusted receipt audit is active and was successfully loaded. [Approval evidence](./evidence/owner-approval.json). Predictive hypotheses and proposed trade-selection changes remain provisional.

## Takeaways

Latest refresh: **36 checked receipts: 21 Arbitrum and 15 Sui**. [R22–R26](./05-round22-26-performance-and-routes.md) adds five gas-adjusted losses and [Level-2 analysis](./06-level2-tick-map-and-approval-evidence.md) qualifies the historical tick/allowance evidence. The original R21 audit below is retained.

The R21 baseline contained **31 checked flashloan receipts: 19 Arbitrum and 12 Sui**. New Sui R21 lost **0.003606352 SUI after gas**, despite positive swap proceeds. It executed **18 protocol swaps**, not six pool swaps. Its three target assets expanded into three six-hop cycles, and the reported 95% deployment was a quote-based stress exercise, not the allocation actually executed.

## File table

| File | Purpose |
|---|---|
| [05-round22-26-performance-and-routes.md](./05-round22-26-performance-and-routes.md) | Latest five runs, exact routes and strategy comparison |
| [06-level2-tick-map-and-approval-evidence.md](./06-level2-tick-map-and-approval-evidence.md) | Historical tick maps, ranges, pattern quality and allowance limits |
| [07-latest-learning-and-changed-state.md](./07-latest-learning-and-changed-state.md) | Actual interventions, learning and changed-state handoff |
| [08-round-performance.csv](./08-round-performance.csv) | Five new filled performance rows |
| [09-pool-entry-sheet.csv](./09-pool-entry-sheet.csv) | Twenty historical pool/range rows |
| [10-next-round-attempt-template.csv](./10-next-round-attempt-template.csv) | Blank next-round attempt export |
| [evidence/metrics-through-r26.json](./evidence/metrics-through-r26.json) | Updated scoped metrics |
| [evidence/r22-r26-verification.json](./evidence/r22-r26-verification.json) | Current strict harness verification |
| [evidence/r22-r26-memory.json](./evidence/r22-r26-memory.json) | Cited records, bounded retrieval, support graph and reuse outcome |
| [00-tldr.md](./00-tldr.md) | Current performance and lessons |
| [01-round21-performance-strategy-and-level2.md](./01-round21-performance-strategy-and-level2.md) | Filled daily report: native P&L, strategy, assets, hops, liquidity, ticks and authorization |
| [02-actual-routes-and-pool-events.md](./02-actual-routes-and-pool-events.md) | Actual ordered routes, coin types and pool-event observations |
| [03-next-round-agent-sheet.md](./03-next-round-agent-sheet.md) | Fillable next-round report and strategy comparison sheet |
| [04-evidence-learning-and-handoff.md](./04-evidence-learning-and-handoff.md) | Evidence boundaries, provisional lessons and changed-state handoff |
| [evidence/sui-r21-native-raw.json](./evidence/sui-r21-native-raw.json) | Canonical query, timestamp and complete effects/event response |
| [evidence/sui-round21-summary.json](./evidence/sui-round21-summary.json) | Decoded cycles, native balances and metadata limitations |
| [evidence/sui-round21-pool-events.json](./evidence/sui-round21-pool-events.json) | Protocol-native swap observations |
| [evidence/all-verified-rounds-through-sui21.jsonl](./evidence/all-verified-rounds-through-sui21.jsonl) | Extended 31-receipt evidence ledger |
| [evidence/metrics-through-sui21.json](./evidence/metrics-through-sui21.json) | Native metrics with currency/scope limits |
| [evidence/round-template-native.json](./evidence/round-template-native.json) | Machine-readable reporting input; unknowns remain null |
| [evidence/sui-refresh-verification.json](./evidence/sui-refresh-verification.json) | Strict verification results |
| [evidence/sui-refresh-memory.json](./evidence/sui-refresh-memory.json) | Cited memory commit, query/hydration, lesson recall and graph evidence |
| [evidence/spec-envelope.json](./evidence/spec-envelope.json) | Dependency-checked report specification |
| [evidence/compiled-spec.json](./evidence/compiled-spec.json) | Compiled specification with one verified real symbol |
| [evidence/collection-metadata.json](./evidence/collection-metadata.json) | Explicit report/run dates, read-only acquisition and data limits |

## Cross-references

- [Full earlier history and route strategy analysis](../2026-10-18/01-history-strategy-and-routes.md)
- [Prior Sui R18–R20 correction](../2026-10-18/07-sui-round18-20-native-performance-update.md)
- [R21 execution script](../../round21-sui-level2-scan/round21-sui-scan-and-preflight.ts) and [reported findings](../../round21-sui-level2-scan/round21-sui-findings.md)

## Locked sentence

Round 21 increased gross swap gain and route complexity while losing more native value after gas; historical claims, quotes, execution evidence and future hypotheses remain separate.
