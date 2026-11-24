# 02 — How profit is possible from this process

## Context: the base rate

On a quiet day (the window audited in [01](01-evidence.md)), all Morpho liquidations on Base, Arbitrum and Robinhood together are worth about **$67 gross and $21 net after winners' gas**. No engine change makes a quiet day lucrative. Money is made on **volatility days**: the Nov 15 Base cascade ($23.5M, 1,126 liquidations; see [Nov 13 session, file 14](../2026-11-13-sentinel-upgrade-log-analysis/14-host-sleep-missed-23m-cascade.md)) and US-equity gap opens for the $1.79M of Robinhood stock debt ([Nov 17](../2026-11-17-engine-log-forensics-and-stock-flashloan-arb-feasibility/00-tldr.md)). On those days, being up and correct is the whole game.

## Signals from this audit

- 83% of the gross was missed purely because of host sleep.
- Base is a priority-gas auction. Winners bid 12–29 gwei and keep −$8 to +$8 per hit.
- Robinhood is a latency race with almost no gas cost. The winner lands in the oracle-update block, and the net is almost the whole bonus ($11.19 of $11.20).
- Arbitrum had zero Morpho liquidations in the window.

## Impact: which lanes can make money

| Lane | Can it profit? | Why |
|---|---|---|
| **Robinhood stock liquidations** (COIN, NVDA, TSLA, SPY …) | **Yes, the best lane** | Gas ≈ $0.01, LIF on 62.5% LLTV ≈ 12.6%, US-open gaps, few competitors (1 seen). It needs same-block latency and correct calldata |
| **Base yoUSD and WETH interest/price drift** | Marginal (+$1 to +$8 per hit) | A gas auction against 5+ bots; it only pays with a strict max-bid rule |
| **Cascade days (any chain)** | **Yes, the largest dollars** | Many positions cross at once, and competitors saturate. It needs uptime and multi-position batching |
| Zombie markets (KTA, TOSHI, COPS, wbCOIN, WXRWA1, thBILL) | No | The oracle is 37–46% above the DEX, so the repay exceeds the collateral sale |
| SPY v4 micro-arb | No | +0.38 bps median and a 1-block life, about $0.31 per window |
| Across relayer flash-fill | No (as built) | The settlement delay breaks the same-tx flash repay. It is a float business that needs real inventory |

## Build-with-products: ordered moves (proposals, owner approval required)

1. **Uptime (prerequisite, about 1 h).** Run all four daemons on the always-on VPS already used for OpenX, or as an immediate stopgap `caffeinate -dims` plus AC power on the Mac. Write every daemon's stdout to `scripts/logs/*.log` with a 60 s heartbeat line, so the next forensic pass can tell a gap from a quiet market.
2. **Fix the Robinhood backrunner (largest expected value per hour).**
   - Calldata: `liquidate(params, user, seizedAssets, 0, data)`, with `seizedAssets` capped at the close-factor-free Morpho maximum. Alternatively, set `repaidShares = borrowShares` and `seizedAssets = 0`.
   - Execute through an executor contract that implements `onMorphoLiquidate`. Morpho sends the collateral first, the executor swaps it to USDG via the v4 stock pool in the callback, then Morpho pulls the repay. This needs **zero capital** and no separate flash loan.
   - Latency:
     1. For every stock borrower, precompute `triggerPrice = debt / (collateral × LLTV)`, refreshed per block with interest accrual.
     2. Pre-sign the strike for each borrower near the trigger.
     3. Subscribe to the Robinhood sequencer feed or a websocket for `AnswerUpdated`.
     4. On an update whose price is at or below `triggerPrice`, fire immediately and verify afterwards (Morpho reverts safely on a healthy position, and gas is ≈ $0.01).
   - Acceptance: replay block 117470123 and land a valid strike before tx index 7 in a fork test.
3. **Accrue interest in the EVM sentinel HF.** Replace the price-ratio heuristic with `debt × (1 + borrowRate × Δt)` from `market().lastUpdate` and the IRM rate. Add a "blocks-to-crossing" forecast for yoUSD/USDC and other listed stable-on-stable markets.
4. **Gas-auction policy on Base.** Bid at most 50% of the expected bonus (bonus = repay × (LIF − 1) − swap slippage). Skip if the expected bonus is below $3. This sets the max bid; it does not raise the fee floor (on Nov 18 05:35 the winner lost $8.06).
5. **Silence the dead lanes.** Add a denylist for zombie positions whose DEX quote is below the repay amount, re-checked hourly. Turn relayer flash-fill execution off, and stop counting yield on broadcast. Keep SPY v4 as telemetry only.
6. **Cascade readiness.** Batch-liquidate N positions per tx in the executor, and pre-warm the routes for the top-20 debt markets so a cascade does not serialise behind simulations.

## Expected outcome (provisional, unvalidated)

- Quiet days: ≈ $10–20 per day if the engine wins the Robinhood stock lane plus some yoUSD hits.
- Volatility days: the upside is bounded by the cascade size, and the Nov 15 cascade showed four-to-five-figure bonuses spread across 1,126 liquidations.

None of this is realised until move 1 is done. These figures are inferences from one 27-hour window.
