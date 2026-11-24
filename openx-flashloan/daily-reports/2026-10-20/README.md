# 2026-10-20 — Flashloan daily report through R35

## Takeaways

The inventory now reaches R35. Six newly checked transactions extend the previous 36-receipt audit to **42 unique receipts** (24 Arbitrum, 18 Sui). This is the available audited subset, not exhaustive wallet history. The latest recorded action is R35's blocked preflight; the latest checked inclusion is ARB-R34. All three newly checked Arbitrum trades lose after gas. Sui R27 and R31 have positive native sender deltas; R30 loses. Their combined change is **−2,025,695 MIST**.

The Sui summaries' “four swaps” describe four aggregator calls. Each transaction contains twelve router conversion legs. R27 has eleven swap events plus one staking redemption; R30 and R31 have twelve native swaps each. The saved R33 candidate pool table also differs from R34's actual executed pools.

## File table

| File | Purpose |
|---|---|
| [00-tldr.md](./00-tldr.md) | Current decision state and corrections |
| [01-history-performance-and-routes.md](./01-history-performance-and-routes.md) | Full-history synthesis, six new receipts, strategies and asset selection |
| [02-level2-entry-and-approval-analysis.md](./02-level2-entry-and-approval-analysis.md) | Patterns, tick coverage, price boundaries and conditional prediction |
| [03-next-round-agent-sheet.md](./03-next-round-agent-sheet.md) | Detailed fillable agent document and metric definitions |
| [04-learning-and-changed-state.md](./04-learning-and-changed-state.md) | Evidence-backed learning and provisional next experiment |
| [05-round-performance.csv](./05-round-performance.csv) | Six new audited outcomes; raw amounts remain integers |
| [06-actual-route-legs.csv](./06-actual-route-legs.csv) | Forty-eight ordered route legs with full pool/type evidence |
| [07-next-round-attempts.csv](./07-next-round-attempts.csv) | Blank attempt log, including blocked and failed attempts |
| [08-next-round-pools.csv](./08-next-round-pools.csv) | Blank pool, tick-map and approval worksheet |
| [09-strategy-comparison.csv](./09-strategy-comparison.csv) | Blank matched-state route comparison |
| [10-pool-event-observations.csv](./10-pool-event-observations.csv) | Newly checked native conversion events and endpoint state |
| [11-signal-lessons-and-retrieval.md](./11-signal-lessons-and-retrieval.md) | Structured nim lessons, support graph and repeatable bounded retrieval |
| [12-current-scan-result.md](./12-current-scan-result.md) | Read-only current signal scan; three borrowers watched and 36 route-size cases screened |
| [13-memory-validation-and-handoff.md](./13-memory-validation-and-handoff.md) | Nine cited lessons, one provisional experiment, tested graph retrieval and changed-state handoff |
| [Evidence](./evidence/new-rounds.json) | Raw RPC/effects, decoded routes, source hashes and verification artifacts |

CSV exports can be imported into Excel or Google Sheets. Blank inputs mean unknown; they are not zeros. The workbook-authoring runtime is unavailable in this host, so this delivery uses Markdown and CSV rather than an unverified XLSX export.

## Cross-references

- [Previous daily report through R26](../2026-10-19/README.md)
- [Earlier full-history analysis](../2026-10-18/01-history-strategy-and-routes.md)
- [Historical 20-pool tick-map sheet](../2026-10-19/09-pool-entry-sheet.csv)
- [Research dashboard session](../../../research/cross-product/2026-10-20-flashloan-r35-daily-report-and-memory/README.md)

## Locked sentence

Actual conversions, gas-adjusted balances and state-bound evidence decide what the next agent can conclude; narrative profit labels and memory records are evidence to test.
