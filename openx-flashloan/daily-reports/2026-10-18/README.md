# 2026-10-18 — Flashloan daily evidence report

**Latest refresh: [Sui R18–R20 native performance update](./07-sui-round18-20-native-performance-update.md).** Coverage is now 30 receipts. All three newly checked Sui transactions lost native SUI after gas; their actual routes contain 6, 10 and 10 swaps. Files 00–06 retain the earlier baseline.

## Takeaways

The latest recorded execution, ARB-R18, completed two swaps on distinct venues and earned WETH before gas, but lost money after gas. Three previously unaudited transactions also need correction: ARB-R11 and ARB-R13 had no swaps; ARB-R12 returned a prefund while losing USDC. Successful borrowing and successful transaction inclusion do not establish profitable trading.

This report reconciles the available local working logs, historical receipt files, round findings and four freshly checked receipts. It does not claim a complete wallet transaction history. No transaction was sent by this reporting session. Historical pool snapshots are dated evidence, not current execution authorization.

## File table

| File | Purpose |
|---|---|
| [07-sui-round18-20-native-performance-update.md](./07-sui-round18-20-native-performance-update.md) | Current results, strategy corrections, Level-2 evidence and next-round additions |
| [08-sui-actual-routes-and-pool-sheet.md](./08-sui-actual-routes-and-pool-sheet.md) | Every actual router leg, full coin type and pool ID |
| [evidence/metrics-through-sui20.json](./evidence/metrics-through-sui20.json) | Current 30-receipt coverage and native Sui performance |
| [evidence/all-verified-rounds-through-sui20.jsonl](./evidence/all-verified-rounds-through-sui20.jsonl) | Extended evidence ledger |
| [evidence/round-template-native.json](./evidence/round-template-native.json) | Next-round input schema including native settlement and shared pools |
| [evidence/sui-refresh-verification.json](./evidence/sui-refresh-verification.json) | Current strict report verification |
| [evidence/sui-refresh-memory.json](./evidence/sui-refresh-memory.json) | Cited learning commit, bounded retrieval and graph evidence |
| [00-tldr.md](./00-tldr.md) | Results, scope and limitations |
| [01-history-strategy-and-routes.md](./01-history-strategy-and-routes.md) | Evolution, actual routes, asset selection, hop and split economics |
| [02-level2-liquidity-ticks-and-approvals.md](./02-level2-liquidity-ticks-and-approvals.md) | Liquidity patterns, tick coverage, directional formulas and next-state uncertainty |
| [03-daily-performance-sheet.md](./03-daily-performance-sheet.md) | Filled report sheet and source-linked metrics |
| [04-next-round-agent-sheet.md](./04-next-round-agent-sheet.md) | Fillable round, pool, approval, latency and strategy comparison tables |
| [05-learning-and-changed-state-handoff.md](./05-learning-and-changed-state-handoff.md) | Observations, provisional hypotheses and proposed reusable controls |
| [06-evidence-and-verification.md](./06-evidence-and-verification.md) | Evidence boundaries, verifier limitations and reproduction |
| [evidence/onchain-verify.jsonl](./evidence/onchain-verify.jsonl) | Four new read-only receipt checks |
| [evidence/all-verified-rounds.jsonl](./evidence/all-verified-rounds.jsonl) | Deduplicated lifetime receipt ledger, with source pointers |
| [evidence/metrics.json](./evidence/metrics.json) | Recomputed totals from receipt data |
| [evidence/source-manifest.json](./evidence/source-manifest.json) | Source paths, sizes and SHA-256 hashes |
| [evidence/round-template.json](./evidence/round-template.json) | Machine-readable input template; unknown values remain null |
| [evidence/spec-envelope.json](./evidence/spec-envelope.json) | Report specification with verified code dependencies |
| [evidence/compiled-spec.json](./evidence/compiled-spec.json) | Compiled dependency-checked specification |
| [evidence/collection-metadata.json](./evidence/collection-metadata.json) | Collection timestamps, read-only adapter and scope |
| [evidence/verification.json](./evidence/verification.json) | Strict report checks and measured log compaction |
| [evidence/memory-receipts.json](./evidence/memory-receipts.json) | Cited memory commits, query/hydration results and draft-procedure load rejection |

## Cross-references

- [Prior daily report and Round 9 correction](../2026-10-17/README.md)
- [Earlier round-by-round ledger](../2026-10-16/rounds.csv)
- [Round 18 source findings](../../round18-level2-scan/round18-findings.md)
- [Round 17 Sui investigation](../../round17-sui-level2-scan/round17-sui-findings.md)
- [Research dashboard session](../../../research/cross-product/2026-10-18-flashloan-daily-evidence-and-next-round-sheet/README.md)

## Locked sentence

Measure net economic profit from receipt-grounded cash flows and gas; use liquidity evidence to test a route, and keep predictions and operating-rule changes provisional until validated and approved.
