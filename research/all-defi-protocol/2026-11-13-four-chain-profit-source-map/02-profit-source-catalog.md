# 02 — Every profit source on the four chains, by what it actually requires

**Why the engine only does liquidation:** a flash loan must be borrowed and repaid in the same transaction. The only income that is (a) paid by a protocol, (b) atomic and (c) needs no capital is a **liquidation bonus** (or an arbitrage gap). Everything else in [01](./01-where-the-money-flows.md) pays over time, needs inventory, or is won by ordering/payment. So "beyond liquidation" means **changing the resource the engine spends**: capital, time, ordering, or attention.

Legend:
- **Edge:** what decides who wins.
- **$ need:** minimum working capital.
- **Engine fit:** whether the existing flash-loan/scanner code helps.
- Status: ✅ measured-positive · 🟡 promising, needs measurement · ❌ measured-dead (prior sessions).

## A. Atomic (flash-loan-compatible): the engine's home turf
| # | Source | Chain | Edge | $ need | Status |
|---|---|---|---|---|---|
| A1 | Morpho stock-collateral liquidations (12.7% LIF) | Robinhood | First-come | ~$0 + gas | ✅ $56.7k gross/30d on NVDA alone; the next event depends on a stock move |
| A2 | **Interest-drift liquidations** (rate-oracle collateral, e.g. wsNET HF 1.0027, ETA ≈ Nov 21–22) | Robinhood | Predictable time, first-come | ~$0 | 🟡 [04](../2026-11-13-sentinel-upgrade-log-analysis/04-why-no-potential-points.md); exit depth unmeasured |
| A3 | Base/Arbitrum liquidation cascades | Base, Arb | Priority-fee bid / SVR auction | $50–100 per attempt + batch executor | ❌ for $1: 78% went to one 15-gwei bidder today |
| A4 | DEX cycle arbitrage, NAV/PSM/LST arb, Compound `buyCollateral`, UniswapX fills | all | Ordering | ~$0 | ❌ [census 02](../2026-11-13-one-dollar-flash-strategy-census-four-chains/02-measured-census.md) |
| A5 | Swap backruns on Robinhood (FCFS sequencer, $3.9B/wk DEX flow) | Robinhood | Latency | ~$0 | 🟡 Measured at +2.76 bps max, $2.11/h ceiling. Re-measure on Uni V4 stock pairs with the new SPY-x incentivized pools |

## B. Capital × time (passive yield; the engine's scanners become a *router*)
| # | Source | Chain | Measured today | $ need | Risk |
|---|---|---|---|---|---|
| B1 | **Incentivized Uni V4 stock-pair LP** (SPY-TSLA 56.7%, SPY-NVDA 50.9%, SPY-MU 36.7%) | Robinhood | Merkl, $230k–$600k TVL each | $100s+ | Correlated pairs → lower IL than stock/USD; reward token price; campaign end |
| B2 | Fables LP (ETH-USDG 155%, SPY-USDG 53%) | Robinhood | DefiLlama, 30-day mean similar | $100s+ | Paid in the Fables token (`0xb63d…`); dump risk |
| B3 | Delta-neutral stable vaults (Veranta 27.9%, Harvest 25.1% on Base; GMX GLV USDG 13% mean on Arb; Ember 10–17% on Sui; Mellow rUSDG 10% on RH) | all | DefiLlama | any | Strategy/curator risk; check the 30-day mean, not today |
| B4 | Volatility-day CL LP (Base Uni v3 WETH-USDC 117% today, 61% mean) | Base, Arb, Sui | DefiLlama | $1k+ | IL dominates on trend days |
| B5 | Morpho/Aave supply incentives | Base, RH, Arb | 2–5% on $300M+ | any | No marginal edge (crowded) |

## C. Capital × hedge (delta-neutral carry)
| # | Source | Chain | Signal | $ need | Status |
|---|---|---|---|---|---|
| C1 | **Spot stock token long + Lighter perp short** (MSTR funding +0.000232 vs ≈0 on CEX) | Robinhood | Lighter API | $500+ (margin both legs) | 🟡 Verify the funding unit and history, and token↔perp basis during the overnight/weekend sessions. Earns LIT points on top |
| C2 | Cross-venue funding spread (Lighter vs Hyperliquid/Binance on CRCL, META, PLTR) | off-chain + RH | Lighter API | $1k+ | 🟡 Needs CEX accounts; funding flips |
| C3 | Pendle/Boros fixed-vs-floating (Boros $12k/7d fees on Arb) | Arbitrum | DefiLlama | $1k+ | 🟡 Not measured |

## D. Activity × attention (points / airdrops), with low capital and high uncertainty
| # | Program | Chain | Fact base |
|---|---|---|---|
| D1 | Lighter LIT pool ($11M), 2× via Robinhood Wallet | Robinhood | Web sources (2–4 months old) |
| D2 | Arcus Points Season 1 (since 2026-10-01; token **unconfirmed**) | Robinhood | Arcus help centre via search |
| D3 | Robinhood gas sponsorship (90 days) | Robinhood | Web |
| D4 | Base / Robinhood chain token: **none announced** | — | Treat as lottery, not income |

## E. Service × reputation (being the counterparty that earns the fee)
| # | Source | Chain | Size | Status |
|---|---|---|---|---|
| E1 | Bridge relaying (Relay $688k/7d on RH; Across ≈$1.6k/day) | RH | Relay is a closed solver network; Across needs ≈$25k inventory | ❌ for $1 ([order-filling sim](../2026-11-13-order-filling-niche-simulation/README.md)) |
| E2 | Launchpad flow (Pons V2 $1.11M/7d, NOXA, StonkBrokers; Clanker on Base) | RH, Base | Fees go to the platform; traders' edge is sniping/graduation timing | 🟡 High-risk trading, not income. Prior PONS ladder lived 7.3 h |
| E3 | Trading-app/terminal referral (GMGN, Axiom, fomo $0.23M/7d on RH) | RH | Referral rev-share | Needs distribution (an OpenX/HyperMove angle, not trading) |
| E4 | Keeper fees (Delta Liquidity `settle`/`harvest` pay $0) | RH | — | ❌ [LP-manager session](../../robinhood/2026-11-13-delta-liquidity-lp-manager-niches/README.md) |

## Ranking for this operator (small capital, an existing scanner, Robinhood-first)
1. ~~A2 interest-drift liquidation~~ **Downgraded after measurement** ([03 correction](./03-flash-loan-plus-borrow-fit.md#correction-the-wsnet-exit-measured-2026-11-13-1305-utc)): wsNET trades 5.2% below its oracle with $44k USDG depth, so the best partial liquidation nets ≈ $20. Keep it as a timing signal only.
2. **B1 incentivized V4 stock-pair LP on Robinhood**: highest *marginal* APR found today on small TVL. Engine fit: reuse the pool scanners to track APR/TVL and campaign end.
3. **C1 stock funding carry (spot RH token vs Lighter perp)**: market-neutral, stacks LIT points. Measure funding history and the unit first.
4. **A1 stock-collateral liquidations**: keep it armed after the [04 fixes](../2026-11-13-sentinel-upgrade-log-analysis/04-why-no-potential-points.md#7-fixes-ordered-code-not-changed-awaiting-owner). Event-driven (stock gaps).
5. B3 stable vaults for idle balance, ranked by 30-day mean.

Everything else is ❌ for small capital, or is lottery/high-risk trading (E2, D4).
