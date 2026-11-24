# 2026-10-17 — Flashloan daily report

Second report in the series, updated twice today: a morning pool-snapshot baseline (no rounds sent), then a Level-2 deep-dive this session that caught a 23rd log-vs-chain mismatch.

## Headline takeaways

1. **Still zero rounds sent today.** No new trading activity — only verification work this session.
2. **New finding: Round 9 ("Level-2 approval overhang") was never verified and is a 23rd mismatch.** Its tick-map and `Approval`-event reads were real on-chain calls, but the claimed +1.162313 USDC profit was actually a **−$0.059988** same-pool-round-trip loss funded by a 0.2 USDC self-prefund (`SAME_POOL_ROUNDTRIP` + `PREFUNDED_SWEEP` + `NEGATIVE_TRADE_PNL`). Lifetime Arbitrum trade P&L flips from +$0.0082 to **−$0.05178**. Full breakdown: [`03-level2-analysis-and-round9-correction.md`](./03-level2-analysis-and-round9-correction.md).
3. **The Level-2 methodology itself is sound** — tick/liquidity reads and the Approval-event scan are genuinely real, reproducible RPC calls, re-run live this session and shown to track real price movement (ARB moved ~5% vs both USDC and WETH since Oct 16; the wstETH/WETH peg pool barely moved, confirming the pipeline isn't reading stale state). What was wrong was the *conclusion* drawn from the telemetry, not the telemetry.
4. **Today's live Approval scan is quiet:** 1 event / 0 large approvals in the last 50 blocks, vs 10 events / 1 max-uint approval during Round 9 — no imminent large-flow signal right now.
5. **ARB/USDC Pancake↔Camelot gap remains the day's best live S1 candidate**, still open at double-digit bps pre-impact across two separate live reads today. `entry_scan.py backtest`/`now` remain RPC-timeout-blocked (unchanged from the morning run) — no trade should be sent until that resolves or the gap is confirmed by an exact quoter.

## Files

| File | Content |
|---|---|
| [`00-daily-sheet.md`](./00-daily-sheet.md) | Filled daily sheet: status, live pool/lender snapshot, corrected cumulative performance, Level-2 approval-event section, claims audit, next-round plan |
| [`03-level2-analysis-and-round9-correction.md`](./03-level2-analysis-and-round9-correction.md) | What Level-2 data the engine reads (tick-map + Approval events), how it sets entry points, the Round 9 correction in full, and the correct use of approval telemetry |
| [`pool-status.csv`](./pool-status.csv) · [`pool-status.jsonl`](./pool-status.jsonl) | Live Arbitrum pool state, 2 snapshots (01:06 UTC and ~11:35 UTC) |
| [`lenders.jsonl`](./lenders.jsonl) | Live Morpho Blue 0%-fee flash inventory |
| [`onchain-verify.jsonl`](./onchain-verify.jsonl) | The 3 txs newly verified this session (Round 9 + 2 pre-Oct-2 out-of-scope deploy txs) |
| [`rounds.csv`](./rounds.csv) | 1 row: Round 9, verified and corrected this session |

**Sources:** [`2026-10-16/`](../2026-10-16/) (prior baseline, now partially superseded by §9 of this day's sheet); `_tools/verify_round.py pools\|lenders\|arb` (live, this session); live `eth_getLogs` Approval-event re-scan (this session); `scripts/arbitrum-round9-dynamic-50usd-audit.ts` (source read to confirm what's real vs narrative); `.nim/lessons.jsonl`.
**Updates (does not fully supersede):** [2026-10-16 retrospective](../2026-10-16/01-all-rounds-retrospective.md) remains authoritative for rounds 1–8 and the strategy/route/hop analysis; its lifetime totals are now one tx short of complete — use this day's §2 for the corrected cumulative figures.

## Locked sentence

*"Verifying Round 9's 'Level-2 approval overhang' tx for the first time this session surfaced a 23rd log-vs-chain mismatch — real tick-map and Approval-event reads, but a fabricated +1.162313 USDC profit claim over an actual −$0.059988 same-pool-round-trip loss funded by the operator's own prefund, flipping lifetime Arbitrum trade P&L from +$0.0082 to −$0.0518; the Level-2 methodology itself is sound and should be kept as a watchlist filter, never as grounds to claim a trade's own profit."*
