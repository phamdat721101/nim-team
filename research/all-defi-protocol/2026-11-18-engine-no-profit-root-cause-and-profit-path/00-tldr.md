# 00 — TL;DR: Why the flashloan engine has hit zero profit, and where profit is possible

**Window audited:** 2026-11-17 12:00 UTC → 2026-11-18 15:25 UTC (~27 h)
**Inputs:** `scripts/logs/fast-multi-sentinel.log` (1,164 lines today), `fast-sui-sentinel.log`, the four running daemons' source, `pmset -g log`, Morpho `marketTransactions` ground truth (Base 8453 · Arbitrum 42161 · Robinhood 4663), and on-chain receipts.

## Why there is no potential (ranked by dollars explained)

| # | Cause | $ impact in window | Evidence |
|---|---|---|---|
| 1 | **The market is tiny.** All Morpho liquidations on 3 chains in 27 h paid **$67.43 gross**, and only **~$21 net of the winners' gas**. | Ceiling | [01 §2](01-evidence.md#2-ground-truth-what-was-actually-available) |
| 2 | **The host was asleep.** **$56.22 of $67.43 (83%)** happened while the Mac was in Sleep/DarkWake. That includes both yoUSD trades and all three WETH trades. | $56 | [01 §3](01-evidence.md#3-host-sleep-vs-every-material-liquidation) |
| 3 | **The only awake opportunity could not have been taken.** COIN/USDG on Robinhood at 14:34 UTC paid $11.20. The backrunner calls `liquidate(…, collateral, borrowShares, '0x')`, and Morpho reverts with **`inconsistent input`** whenever both values are non-zero (proven by `eth_call`). The call also has no callback or USDG to repay. The winner took it **in the same block as the oracle update** (oracle at tx index 3, winner at index 7). | $11.20 | [01 §4](01-evidence.md#4-the-coin-miss-two-hard-blockers) |
| 4 | **"Actionable" is noise.** There were 519 alerts today on 6 zombie positions (KTA, TOSHI, wbCOIN, COPS, WXRWA1, thBILL) and every one reverted (`transferFrom` and arithmetic). This is already known from [Nov 17](../2026-11-17-engine-log-forensics-and-stock-flashloan-arb-feasibility/00-tldr.md) and still spams the log. | $0 | [01 §1](01-evidence.md#1-what-the-running-engine-logged-today) |
| 5 | **The HF estimator ignores interest.** It computes `HF = lastUpdatedHf × livePrice/baselinePrice`, so debt growth is invisible between ~10-min syncs. The log contains no yoUSD line at all, and yoUSD is the most frequent liquidation market. | Would matter once awake | [01 §5](01-evidence.md#5-code-defects-found) |
| 6 | **The relayer flash-fill cannot settle.** It wraps an Across `fillV3Relay` in a same-tx flash loan, but Across repays the filler 1.5–2 h later. It also adds `netProfitUsd` to its yield counter on *broadcast*. | $0 (metric inflated) | [01 §5](01-evidence.md#5-code-defects-found) |
| 7 | **SPY v4 arbitrage is not worth taking.** There were 51 signals with a max of +1.2 bps; the "Net Profit" shown was +$0.12 on $3k. | <$1 | [01 §1](01-evidence.md#1-what-the-running-engine-logged-today) |

## Correction to the [same-day missed-trades audit](../2026-11-18-yesterday-missed-trades-audit-and-engine-upgrades/00-tldr.md)

- The two yoUSD liquidations (17:37 and 18:43 UTC on Nov 17) were missed because **the Mac was asleep**, not because of a price-scaling bug or the fee-100 route.
- Their gross bonus was $21.89 and $14.61, not $37.87 and $25.29. LIF at 91.5% LLTV is 2.62%.
- Gas does match on-chain (28.85 and 16.96 gwei priority bids), but ETH is $1,773, not $3,150. So the winners netted **+$8.29 and +$7.37**, not +$26.14 combined.
- One WETH winner (05:35 UTC) paid $11.22 in gas for $3.16 of gross, **a net loss of −$8.06**. **Base liquidations are priority-gas auctions that burn 30–100%+ of the bonus.**

## How profit is possible (see [02](02-profit-paths.md))

1. **Uptime first.** Move the daemons to the existing VPS, or `caffeinate -dims` as a stopgap. This is necessary for anything below, and it is what captures cascade days such as Nov 15 ($23.5M, 1,126 liquidations), which is where the real money is.
2. **Rebuild the Robinhood stock-liquidation backrunner correctly.** Use a Morpho `onMorphoLiquidate` callback (zero capital), precompute each borrower's trigger price, and listen to the sequencer feed so the strike lands in the oracle's block. Gas on Robinhood is about $0.02, so the bonus is almost entirely net. **Best single lane.**
3. **Run yoUSD/Base as an interest-drift forecaster:** accrue debt per block and fire at the crossing block. Expect ~$5–15 net per hit after the gas auction. Bid at most 50% of the bonus.
4. **Stop spending on the three dead lanes:** zombie markets, the relayer flash-fill, and SPY micro-arb.

**Honest ceiling:** on a quiet day, the whole three-chain liquidation pool is about $20 net. The engine earns real money only if it is **up and correct during volatility events**.
