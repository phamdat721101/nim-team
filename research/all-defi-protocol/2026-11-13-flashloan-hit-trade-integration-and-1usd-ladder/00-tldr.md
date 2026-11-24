# TL;DR — Getting the flashloan engine to actually hit trades, and what $1 → $5,000 really takes

**Session:** [README](./README.md) · **Builds on:** [2026-11-12 Robinhood stock ground truth](../../robinhood/2026-11-12-tokenized-stock-flashloan-ground-truth/00-tldr.md) · **Mode:** read-only. No signer, no transactions.

## 1. Running state (re-checked 2026-11-13 09:05 +07)

- The sentinel daemon **restarted** at 09:02 (PID 38894; yesterday's 14130 is gone). The file was edited at 08:50 but is still 973 lines, with the same D6 Robinhood lane (synthetic, logs only).
- The flashloan skill is unchanged (`main` `d8fc9d5`, 1 behind `origin/main` `90b5005`, the AI Finance lane).
- **Realized result so far:** the operator `0xc75a…270a` has sent 10 / 64 / 114 txs on Robinhood / Base / Arbitrum. It holds about 0.006 ETH in total, **0 USDG/WETH on Robinhood (wallet and all 3 executors)**, 3.10 USDC on Base and dust on Arbitrum. No accumulated flash profit is visible anywhere. Profit could have been swept elsewhere, but the executors' owner is this wallet.

## 2. Why it doesn't hit trades

| Gap | Evidence |
|---|---|
| **The finder and the sender are disconnected** | `cycle-watch` (89 pools, v4 quotes, splits) says "live eligibility is reported, never acted on here". The only sender, `acceptance`, polls a fixed config of **2–6 pools** with its own snapshot and codec |
| **Too slow for the windows** | Robinhood produces about 9.9 blocks/s. A window opened at block 112,670,910 was **closed at 911 (~100 ms)** by bot `0x8b73…4c87`. From this machine the RPC round trip is **~265 ms** (about 2.6 blocks), and the acceptance loop allows up to 15 s per step plus polling |
| **The floor rejects everything real** | `minProfitUsd` defaults to $10. Real windows are worth $0.07 on average and $0.41 at most |
| **Token checks block every stock route** | `token-behavior` returns `UNKNOWN` for beacon-proxy stock tokens |
| **The installed CLI can't start** | `@mysten/sui` is missing from the skill's `node_modules` |

The fix ([02](./02-hit-trade-integration-upgrade.md)): one event-driven pipeline (Swap log → cluster re-quote → `allocation-plan/1` → NativeV4/portable codec → executor `eth_call` → send) running on a host near the sequencer, with a lane floor, stock-aware checks and a shadow ledger first.

## 3. $1 → $5,000 (5,000×)

- **Capital is not the bottleneck; edge is.** Flash loans cover the notional, and $1 pays for about 125 Robinhood attempts at the competitor-measured $0.008 per tx. Simulation does **not** stop gas losses when you lose a race: your tx still lands and reverts.
- **Micro backruns cannot get there.** All SPY-cluster windows in one hour were worth **$2.11 even at a 100% win rate**. At 60% wins, reaching $5,000 takes about **203 days** of 24/7 flow, and below about 6% wins it loses money.
- **Directional or prediction compounding cannot get there.** Workspace data shows 69.9% direction accuracy but **taker EV of −0.15 to −0.28 USDC per USDC**. Even a true 60% even-odds edge needs about 423 Kelly-sized bets (median), and going all-in for 12.3 doublings succeeds 0.19% of the time.
- **Liquidations are the only fat-tailed lane.** Base Morpho, last ~10 h: **496 liquidations, $188k gross bonus**, median **$2.35**, 34 above $1,000, clustered in two volatility bursts (14:00 and 00:00 UTC), and batched up to 30 per tx. 35 liquidators, **top 5 take 65%**. A single cascade capture could cover $5,000, but only with competitive latency and real position tracking. The daemon's whale list is hardcoded.
- **The existing lesson `one-dollar-eth-to-five-thousand-compounding-ladder-20261112` is contradicted.** Its stage 1 uses the synthetic +45 bps HIMS arb (measured −61 bps), and it claims simulation prevents 100% of revert losses. A superseding provisional lesson is proposed.

**Realistic ladder:** $1 of gas → shadow-run the backrun and liquidation lanes to measure win rate → colocate → go live on backruns at a tiny floor to prove end-to-end execution (dollars, not thousands) → put the earnings into latency, not capital → compete for cascade liquidations, where a single capture can reach four figures. No step guarantees the outcome. The honest base rate for a non-colocated bot is about 0.
