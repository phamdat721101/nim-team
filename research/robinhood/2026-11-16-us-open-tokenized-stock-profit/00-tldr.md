# TL;DR — Flashloan engine: why still no potential, and how tokenized stocks can pay at US open

**When:** 2026-11-16, 14:15–14:46 UTC, measured live through the 14:30 bell. Read-only.

## Why the engine still has no potential (delta since 12:47 UTC; details in [01](./01-engine-delta-since-restart.md))
1. **The market was empty.** There were 0 Morpho liquidations on Base, Arbitrum and Robinhood from 12:00 to ~14:25 UTC.
2. **New regression.** The sentinel was changed outside this session and restarted at 14:00 UTC with unlisted markets but no bad-debt or exit-liquidity filter.
   - Zombie positions (K/USDC HF 0.0000, USR/RLP ~0.015, wbCOIN 0.55 with a $1.2k exit pool) caused 1,941 reverted sims in 15 minutes.
   - Those sims take **92% of the loop's wall-clock time**.
3. **Still open:** the HF ratio-extrapolation bugs (B2/B3), the "0 borrowers" log line (B5), and host sleep.

## Tokenized stocks at US open (details in [02](./02-us-open-mechanics.md))
| Lane | Reality | Size |
|---|---|---|
| Stock-collateral liquidation | Pays at the **oracle tick**, mostly **pre-market** (Nov 12 NVDA: $249k repaid at 13:54:42 UTC, the same second as the RHNVDA tick, ≈$20.7k profit). US cash hours = 0.7% of 30-day RH repaid value. **Today's book: majors need −13% to −30%.** | Rare five-figure events |
| SPY/USDG v4 cluster arbitrage | Windows cluster at the bell: Nov 12 49, Nov 13 63, **today 106 + 84 in 20 min** (max +2.4 to +5.7 bps) | **Exact: $0.33 for all of 13:00–16:15 UTC** (26 windows, best $0.10). The linear estimate of $5–15 was wrong; see [03](./03-flashloan-stock-arbitrage-exact.md) |
| NAV mint/redeem, Base xStock lending, wbCOIN | No permissionless redeem; −19% to −47% needed; no exit liquidity | — |

**Why the engine can't capture any of it:**
- The v4 equity lane hard-codes `dislocationBps = 0` (`scripts/lib/robinhood-v4-arb-engine.ts:126-130`), so it can never fire.
- Liquidations are polled instead of backrunning the `AnswerUpdated` tick.
- The host sleeps through the Mon 01:00 UTC weekend-gap print.

**Flash-loan stock arbitrage ([03](./03-flashloan-stock-arbitrage-exact.md)):** optimal sizes are $285–545, so capital never binds and a flash loan adds nothing. v4 `unlock` is already a free implicit flash. The engine's v4 lane was patched at 14:52 UTC and now logs alerts, but it uses a linear $3k model: 89% of the same-rule alerts are worth less than gas at exact size, and it is log-only.

**What would make money:**
1. A transmit-triggered stock liquidation backrun, armed Mon 01:00 UTC and 13:00–15:00 UTC on weekdays (implemented in [`scripts/robinhood-stock-oracle-backrunner.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/robinhood-stock-oracle-backrunner.ts); architecture in [04](./04-oracle-transmit-backrun-architecture.md)).
2. ~~Swap-triggered SPY-cluster backruns~~: cents per day at exact sizing. Keep the exact solver only as a correctness check.
