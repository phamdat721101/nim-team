# 2026-10-16 — Flashloan daily report (baseline)

First daily report. It covers today's rounds (Arbitrum E-R6, E-R7, E-R8) and backfills a verified baseline for every round since 2026-10-02 (22 on-chain txs across Arbitrum One and Sui).

## Headline takeaways

1. **Lifetime verified result:** Arbitrum trade P&L **+$0.0082** vs **$0.255** gas (net −$0.247); Sui **−0.0092 USDC** + 0.0142 SUI gas.
2. **Only S1 (two-pool spatial pair arb) has real edge:** 4/4 wins, +0.7 to +7.4 bps, but run at $0.50–$10 against ~$30 gas breakeven.
3. **The "institutional" Oct 15–16 rounds were not trades:** 5 borrow-repay-only, 3 same-pool round trips, 1 single-venue triangle. The logged profits (+1.185, +1.222 USDC) were the operator's own prefund swept back.
4. **More hops did not reduce slippage at these sizes;** every extra hop added 1–30 bps of fee. Slippage control for an arb = optimal sizing Δx\*, parallel split across mispriced venues, 1 bp tiers, and event-driven entry.
5. **Entry is now rule-based:** a tick gap above fees appears in 68–99.6% of blocks, edge above gas in < 1%. Profitable windows are triggered by $2k–10k swaps on mid-depth pools (Camelot, 1 bp tiers), and the gap is predicted by S / D_p. Next round: trade only on a watchlist swap ≥ S_min (S10), and drop the "> $100k borrow" and "fresh tokens only" mandates.
6. **Ceiling:** 567 windows / $64 max edge per day, but 86% close within one block. At the current latency only ~$4/day is reachable, so measuring latency (F8) is the first infra task.

## Files

| File | Content |
|---|---|
| [`00-daily-sheet.md`](./00-daily-sheet.md) | Filled daily sheet: status, performance, ledger, strategy comparison, metrics, pool + lender status, claims audit, next-round plan |
| [`01-all-rounds-retrospective.md`](./01-all-rounds-retrospective.md) | What each round did, strategies, decoded routes, asset-selection drivers, hop factors, hops-vs-slippage math, integrity findings |
| [`02-entry-factor-analysis.md`](./02-entry-factor-analysis.md) | 24 h replay of 60 pools: which factors predict a profitable entry, the S_min trigger rule, watchlist, competition/latency limits |
| [`entry-backtest.jsonl`](./entry-backtest.jsonl) · [`entry-now.jsonl`](./entry-now.jsonl) · [`entry-watchlist.jsonl`](./entry-watchlist.jsonl) | Raw entry-scan output: 567 windows, current candidates, live S_min per trigger pool |
| [`rounds.csv`](./rounds.csv) | 28-row ledger (all rounds incl. blocked) with verified P&L, flags, log claim, verdict |
| [`pool-status.csv`](./pool-status.csv) | 18 Arbitrum pools: venue, fee, active liquidity, tick, price, rounds used |
| [`onchain-verify.jsonl`](./onchain-verify.jsonl) | Raw verifier output for 22 txs (14 Arbitrum, 8 Sui) |
| [`pool-status.jsonl`](./pool-status.jsonl) · [`lenders.jsonl`](./lenders.jsonl) | Raw pool + gap rows; Morpho Blue flash inventory |

**Sources:** `.nim/agent-support-log.md` (118 flashloan entries, 2026-08-28 → 2026-10-16), `.nim/lessons.jsonl`, `research/arbitrum/2026-10-1[5-6]-*`, `research/sui/2026-10-1[3-5]-*`; Arbitrum public RPC; Sui mainnet GraphQL.
**Supersedes the P&L figures in:** [Oct 13](../../../research/cross-product/2026-10-13-flashloan-engine-retrospective-and-operational-report-sheet/), [Oct 14](../../../research/cross-product/2026-10-14-flashloan-all-rounds-forensics-and-agent-report-sheet/), [Oct 15](../../../research/cross-product/2026-10-15-flashloan-all-rounds-retrospective-and-agent-report-sheet/) retrospectives.

## Locked sentence

*"On-chain verification of all 22 flashloan transactions shows a lifetime trade P&L of +$0.008 against $0.26 of gas on Arbitrum and a net loss on Sui; the only real edge came from small two-pool spatial arbs, while every 'institutional' round was a borrow-repay, a same-pool round trip, or a sweep of the operator's own prefund."*
