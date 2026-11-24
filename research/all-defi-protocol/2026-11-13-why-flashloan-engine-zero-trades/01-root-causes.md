# 01 — Root causes, lane by lane

## What "no trade" means, verified
| Check | Result |
|---|---|
| Operator transaction counts | Unchanged since this morning: Robinhood **10**, Base **64**, Arbitrum **114** |
| Last operator transaction | Robinhood **2026-11-04 04:30 UTC** (≈219 h ago, executor deployment). Base **2026-11-11 06:57 UTC** (≈48.6 h ago): a **contract deployment** (`to = null`, `0x1fd60528…`), not a trade. Arbitrum: archive RPCs failed, so the last-send time is unknown |
| Value accumulated (operator + executors) | 0 USDG/WETH on Robinhood; 3.10 USDC on Base; dust on Arbitrum ([census 01](../2026-11-13-flashloan-hit-trade-integration-and-1usd-ladder/01-running-process-and-realized-state.md)) |
| Daemon process | `unified-tri-chain-sentinel.ts --daemon`, **restarted 3 times** since 11-12 20:36 (also 11-13 09:02 and 13:09). Logs go to the terminal only; nothing is persisted |

So the engine has not even *attempted* a trade in the window. Every send path is guarded by `simulateContract → writeContract`, and none reached `writeContract`.

## Why, per lane
| Lane (daemon dimension) | Why it never fires | Evidence |
|---|---|---|
| **Robinhood (D6)** | **Synthetic.** It logs constant prices (`extPrice × 1.0045`), `balanceOf(PoolManager)` as a reserve, and memecoins as "stocks". It has no send path | [Nov-12 01](../../robinhood/2026-11-12-tokenized-stock-flashloan-ground-truth/01-engine-running-process.md) |
| **Robinhood Morpho liquidations** (the best measured lane) | **Not watched at all.** `fetchScaledMorphoPositions` queries `chainId_in: [8453, 42161]`, so chain 4663 is missing | `unified-tri-chain-sentinel.ts:233-262` |
| **Base and Arbitrum Morpho (D1/D2)** | (a) The target list is `healthFactor_gte 1.00, lte 1.08`, refreshed every 30 s, `first: 100` of **4,737** matching Base+Arbitrum positions (API count, 2026-11-13). A position that crosses below 1.00 **drops out of the next refresh**. (b) The real winners act **inside the oracle-update tx** via FastLane Atlas / Chainlink SVR auctions, or pay 15 gwei ($45–90). The daemon reacts after the fact, from a polling loop, with ~265 ms RPC round trips | `:236-243`, `:345-349`; [niches 01](../2026-11-13-defi-income-niches-reverse-engineered/01-reverse-engineered-winning-bots.md), [census 02](../2026-11-13-one-dollar-flash-strategy-census-four-chains/02-measured-census.md) |
| **Positions already below 1.00** | 506 exist (Base 106, Arbitrum 93) but they are **broken markets with $0 collateral** (e.g. K/USDC "borrow $22.6B", collateral $0). Nothing can be seized, so they aren't missed profit | [`morpho-positions-below.json`](./evidence/morpho-positions-below.json) |
| **Arbitrum Aave v3** | Hardcoded watchlist with fixed debt/collateral tokens; the big WBTC case was won through SVR inside the oracle tx | [audit 06](../2026-11-12-zero-capital-flashloan-strategy-map/06-sentinel-pipeline-audit.md), census |
| **Arcadia (Base)** | Hardcoded/"whale" targets (`TOP_SCALED_WHALES` printed as constants) | audit 06 |
| **Sui (NAVI etc.)** | Only 1 of 4 targets is a real borrower; NAVI liquidations are dust (median $0.01). Sui public JSON-RPC is deprecated (the daemon uses gRPC, so it isn't necessarily broken; not verified) | audit 06; [census Sui](../2026-11-13-one-dollar-flash-strategy-census-four-chains/02-measured-census.md) |
| **Arbitrage (any chain)** | Measured opportunity is ≤ +2.76 bps (SPY cluster, ≈$2/h total) or negative. The one "+232 bps" was a token-tax trap | [Nov-12 03](../../robinhood/2026-11-12-tokenized-stock-flashloan-ground-truth/03-measured-opportunity.md), [Delta 03](../../robinhood/2026-11-13-delta-liquidity-lp-manager-niches/03-instant-profit-tests.md) |
| **The real engine (flashloan skill)** | Not running. Installed CLI fails (`@mysten/sui` missing). The finder (`cycle-watch`) is disconnected from the sender (`acceptance`, 2–6 configured pools, $10 floor). The token-behavior probe misses pair-specific taxes | [hit-trade 02](../2026-11-13-flashloan-hit-trade-integration-and-1usd-ladder/02-hit-trade-integration-upgrade.md), Delta 03 |
| **Execution plumbing** | `Promise.all` over 8–9 dimensions couples every lane to the slowest one; `catch {}` hides errors; no persisted logs; restarts reset caches | audit 06 S1, this session |

## The causal chain in one line
The daemon watches the **wrong places** (auction-won markets on Base/Arbitrum, synthetic Robinhood, hardcoded whales). It drops targets **the moment they become liquidatable**. It reacts **too slowly** to win any first-come race. And the opportunities it *can* see (arbitrage) are **measured at ≈ $0**. Zero trades is the expected outcome of this design, not bad luck.
