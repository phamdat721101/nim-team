# 02 — Measured census by strategy and chain

Prices: ETH $1,995–1,997 (Coinbase spot and Aave oracle), BTC $70,381, SUI $0.7946 (coins.llama.fi). On-chain log scans cover about 1 hour. API samples (Morpho, UniswapX, Sui events) cover the latest page, with the window stated.

## Liquidations

### Base
| Protocol | Flow | Winners and gas | $1 lane |
|---|---|---|---|
| Morpho Blue | 496 liquidations in 9.9 h ($188k gross bonus, median $2.35); 272 in the last 90 min | Top bot `0x9cBb…0005` holds 85.6% of bonus value. The mega-tx `0x8fd693c4…` (30 positions) **netted 47.37 WETH (~$94.5k), gas 0.031 ETH ($62) at 15 gwei**. Winners of large bonuses pay $45–90 | Leftovers: $0.05–2.77 bonus at $0.02–1.40 fee, so about $0.03–0.10 net |
| Aave v3 | 1 in 1 h: cbBTC/GHO $23,657 debt, $1,314 bonus | Fee $54.94 at 15 gwei; contract `0x5AC9bC…` also wins on Arbitrum and Morpho | No |
| Compound v3 (3 markets) | 0 absorbs; collateral reserves are dust | — | No |
| Moonwell | 0 in 1 h | — | — |
| Euler v2 / Fluid / Dolomite | unmeasured (public Base RPC won't serve scans without an address filter) | — | — |

### Arbitrum
| Protocol | Flow | Winners and gas | $1 lane |
|---|---|---|---|
| Morpho Blue | 5 in 7 days (≈$1.1k repaid in total) | 4 liquidators | No flow |
| Aave v3 | 3 txs / 5 events in 1 h: WBTC/USDC $29.2k (bonus **$1,839**), WETH/USD₮0 $2.4k ($110), dust | Fees $0.05, $0.18, $12.81. WBTC was **SVR-captured**: log 0 is `SecondaryRoundIdUpdated` from aggregator `0xe7c5…aeb0` (verified here), and about 0.894 ETH of the surplus left to an unidentified recipient (likely the auction bid) | No |
| Fluid (WBTC vaults) | 11 per hour, ≈$0.23 gross each | 3 senders (one with 8/11), fee $0.054–0.061 | **Marginal**: ≈16 attempts per $1, ≈$0.17 net per win, ≈$2/h shared |
| Compound v3 (4 markets) | 0 absorbs | — | No |
| Euler v2 / Dolomite | 0 events (Dolomite signature unverified) | — | — |

### Robinhood (Morpho)
| Market (LLTV) | 30-day flow | Notes |
|---|---|---|
| **NVDA/USDG (0.625)** | 25 events, $250,296 repaid | Receipt `0xd5aa9e4d…7232f` (block 112,577,832, 11-12 13:54 UTC): **$20,742 USDG + 2.37 NVDA profit, gas $0.29**, sold via 2 WETH routes, Uniswap v4, and a direct USDG pool |
| USDe/USDG (0.915) | 36, $251,947 repaid | ≈2.6% bonus (LIF 1.026) |
| GOOGL, TSLA, SPCX, INTC, AAPL, MSTR (0.625) | 19 events, small | Open stock-collateral borrow ≈ $1.6M (NVDA $605k, SPCX $530k, GOOGL $301k, AAPL $203k) |
| Memecoin markets (PONS, CASHCAT, Index, DELTA, AI) | 41 events | API "bonus" is negative because it values seized coins at today's crashed price. The value is real only if sold instantly |
| Total | **166 events, 38 liquidators**; top 3: `0xb955…` 25, `0x085b…` 21, `0xbe27…` 9 | Spread across all weekdays and hours (24/5 + weekend crypto), with the most at 13–14 UTC (pre-market) |

Oracles: per-stock Chainlink-interface feeds (`RHNVDA / USD` 0x379E…9F15, `RHTSLA / USD`, `Robinhood GOOGL / USD`, `Robinhood AAPL / USD`), 8 decimals. Ages at 02:34 UTC were 18–342 minutes, which looks like deviation updates during the overnight session.

### Sui (latest 100 events per protocol)
| Protocol | Flow | Competition and gas | $1 lane |
|---|---|---|---|
| NAVI | ≈202/day, median repay $0.01, max $2; liquidator net median −$0.002 | 5 bots (top 38.5%); 59% use flash loans; gas 0.0029 SUI (≈430 attempts per $1) | ≈$0 |
| Suilend | 7.3/day, median $62, max $89k; **all liquidators combined netted $317 over 13.6 days** | 18 bots, median gas bid 62,518 MIST, tx 0.49 SUI (p90 8.6 SUI); bots fail 48–86% | No (≈2.6 attempts per $1) |
| Scallop | 18/day, median $0.10, max $17.7k; all liquidators netted $8.4 over 5.5 days | 12 bots; the top bot sprays about 50 tx per 32 min, 94% failed | ≈$0 |
| AlphaLend | 7.1/day; all liquidators netted $43 over 14 days | 14 bots; gas 0.024 SUI | ≈$0 |

## Oracle timing
- Base: Chainlink update at 56,737,466 (idx 10) → the $31.6k Morpho liquidation in the **next block** at idx 2, paying a 15 gwei tip.
- Arbitrum WBTC: the oracle update and the liquidation sat **in the same tx** (SVR).
- Robinhood NVDA: block 112,577,832 idx 20, at $0.29 gas with no tip. The feed-update linkage is not yet traced.

## DEX arbitrage
- Robinhood: HIMS −61 bps; 89-pool stock universe best −0.77 bps; SPY-cluster backruns +2.76 bps max, worth $2.11/h ([Nov-12](../../robinhood/2026-11-12-tokenized-stock-flashloan-ground-truth/03-measured-opportunity.md)).
- Sui SUI/USDC across 8 venues (4 snapshots over 45 s): max spread 25 bps, only between high-fee pools; best net −3.4 to −8.4 bps. DeepBook flash-loan use ≈35/min, so bots saturate this lane.
- Base and Arbitrum: not re-run here. The skill's v8 live Base scan found the best cycle at +$0.00007 ([skill README](../../../.nim/flashloan-upgrade-2026-11-07/)).

## NAV / PSM / LST redemption
| Candidate | Both legs instant? | Gap vs contract | Alive? |
|---|---|---|---|
| Spark PSM3 Base `0x1601…347E` / Arbitrum `0x2B05…7266` | yes (0 fee) | DEX is worse in both directions (sUSDS −109/−172 bps at $1k; DEX depth under $3k) | No |
| ether.fi weETH Base sync pool | mint only | −2.3 to −2.7 bps | No |
| superOETHb, wrsETH (paused), ezETH (offboarding), wstETH/cbETH/rETH/sUSDe/syrupUSDC (bridged, no L2 redeem) | no | — | Not flash-able |
| ERC-4626 vaults (yoUSD, Fluid fUSDC, Morpho USDC vaults) | yes | no real DEX market | No |
| Sui sSUI (atomic redeem) | yes | −0.6 bps net | No |
| Sui haSUI | no (instant buffer ≈1 SUI) | −22 bps | Not atomic |

## Compound v3 buyCollateral
Reserves are below target on all 7 markets (Base 3, Arbitrum 4), so the sale is open, but collateral for sale is **under $0.17 per asset** at a 4.4–6.4% discount. Dead.

## Intents
UniswapX: 0 open orders on both chains. Fills are 6/h (Arbitrum) and 14.5/h (Base), with median sizes of $2.6k and $1.36k. 92–100% are filled **inside the RFQ exclusivity window** (one address on Arbitrum filled 31 of 50). The callback path is atomic and flash-free, but outsiders never get the order.

## Flash-loan supply (all ≈0 fee)
Base/Arbitrum Morpho 0%, Balancer 0%. Robinhood Morpho 47.8M USDG. Sui: NAVI 0% (50/50 events; ≈5.9M SUI and 6M USDC spare), Scallop 0%, Momentum 0%, DeepBook (no fee field; vault 369k SUI / 475k USDC). Cetus flash_swap charges the pool fee.

Evidence: [`evidence/`](./evidence/README.md).
