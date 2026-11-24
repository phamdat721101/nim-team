# TL;DR — Every $1-funded flash-loan strategy on Base, Arbitrum, Robinhood and Sui, measured

**Session:** [README](./README.md) · **Measured:** 2026-11-13, about 02:00–03:00 UTC. All reads, no signer, no transactions. **Builds on:** [Robinhood stock ground truth](../../robinhood/2026-11-12-tokenized-stock-flashloan-ground-truth/00-tldr.md) and [hit-trade integration](../2026-11-13-flashloan-hit-trade-integration-and-1usd-ladder/00-tldr.md).

## The rule that decides everything

A $1 wallet can only win races that are decided by **who arrives first or who looks where nobody else looks**. It can't win races decided by **who pays the most**. On every chain, the lanes with real money have become payment races:

| Chain | How the big races are won (measured) |
|---|---|
| **Base** | Priority-fee auction. The $31.6k Morpho and $1.3k Aave liquidations paid **15 gwei = $45–90 per tx**. The 30-liquidation mega-tx paid $62 and netted **47.37 WETH (~$94.5k)** |
| **Arbitrum** | Chainlink **SVR oracle auction**. The WBTC liquidation unlocked the oracle update inside its own tx, and about $1,786 of the $1,839 bonus went to a bid. One Aave liquidation paid a $12.81 tip |
| **Sui** | Suilend: gas-price auction, median tx 0.49 SUI, p90 8.6 SUI, and bots fail 48–86% of attempts |
| **Robinhood** | Still **first-come**: the $20.7k NVDA liquidation paid **$0.29 gas**, and the SPY backrun paid 1 wei priority |

## Census (details in [02](./02-measured-census.md))

| Strategy | Base | Arbitrum | Robinhood | Sui |
|---|---|---|---|---|
| Lending liquidations | 💰 big, **fee auction** · crumbs $0.03–0.10 net | 💰 mid, **SVR auction** · Fluid crumbs ~$0.17 net/win | 💰 **stock-collateral, first-come, 12.7% LIF** | Suilend auction; NAVI/Scallop/Alpha dust |
| DEX cycle arbitrage | ≈0 (prior: best +$0.00007) | ≈0 | −0.8 to −61 bps | −3 to −8 bps (DeepBook flash ~35/min, saturated) |
| Swap backruns | not measured | not measured | +2.76 bps max, $2.11/h ceiling | — |
| NAV / PSM / LST redemption arb | **none** (PSM3 beats DEX both ways) | **none** | n/a | sSUI −0.6 bps; haSUI not atomic |
| Compound v3 buyCollateral | dust (< $0.17) | dust | n/a | n/a |
| UniswapX callback fills | 92% inside RFQ exclusivity | 100% inside exclusivity | n/a | n/a |
| Flash loan supply | Morpho 0% | Morpho/Balancer 0% | Morpho 0% (47.8M USDG) | NAVI, Scallop, Momentum 0%; DeepBook ~0% |

## The one lane that fits $1: Robinhood stock-collateral liquidations

- Morpho on Robinhood lends USDG against **NVDA, GOOGL, AAPL, TSLA, SPCX, INTC and MSTR** at **62.5% LLTV**. That gives an incentive factor of `1/(1−0.3×0.375)` = **12.7%**, three times Base's cbBTC 4.4%.
- **166 liquidations in 30 days, 38 liquidators.** NVDA alone: 25 events, $250k repaid.
- Verified receipt `0xd5aa9e4d…7232f`: 1,812 NVDA seized → sold across 4 routes for $270,039 → repaid $249,298 → **$20,742 USDG + 2.37 NVDA profit for $0.29 gas**, at 13:54 UTC (pre-market).
- Feeds are per stock ("RHNVDA / USD", deviation-updated through the 24/5 overnight session). The trigger is a feed update, ordering is first-come, and gas is about $0.01–0.30.
- Open borrow in the stock markets right now is about **$1.6M**. The next event depends on stock moves. Competition is real (top liquidator 25/166), but no fee auction exists yet.

## What this means for $1 → $5,000

- **Arrival-race lanes ($1-feasible):** Robinhood stock liquidations (one hit = $10²–$10⁴), Robinhood SPY backruns (cents), Arbitrum Fluid crumbs (~$0.17/win), Base Morpho leftovers (~$0.05), Sui NAVI/Scallop spray (≈$0).
- **Payment-race lanes (need a bid budget, not $1):** Base cascades, Arbitrum SVR, Suilend. You'd need roughly $50–100 per competitive attempt on Base.
- **Dead lanes:** NAV/PSM arb, Compound buyCollateral, UniswapX (exclusivity), and spot DEX cycles on all 4 chains.

So the honest path is a **Robinhood stock-liquidation sniper** (event-triggered on RH feeds, colocated, flash from Morpho USDG, sell through v3/v4/WETH routes), built shadow-first. One captured NVDA-sized event pays for the whole $5,000 target. Base and Arbitrum lanes become reachable only once profits fund a bid budget.
