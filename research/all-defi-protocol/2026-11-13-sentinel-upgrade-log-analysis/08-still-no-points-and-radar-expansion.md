# 08 — Still no points after a second $249k cascade; how to expand the liquidation radar

**Measured:** 2026-11-14, 11:05–12:30 UTC. Read-only: engine logs, Morpho API, `eth_getLogs` and `eth_call` on Base (0.2 s blocks), Arbitrum and Robinhood. No code or process changed. Follows [07](./07-base-cascade-missed-svr-oracle.md).

## 1. The engine since 02:40 UTC
| Item | State |
|---|---|
| EVM sentinel | Restarted 03:54 UTC (607 Base and 1,090 Robinhood borrowers). It was **down ≈ 05:00–07:00 UTC** (2–5 log lines per hour) |
| Sui sentinel | Restarted 11:04 UTC after its script was edited at 11:03 (likely by the Codex session). It writes to its log again |
| Alerts | 3,000+ "actionable", mostly cbBTC/USDC (1,351) and cbXRP (714) |
| Outcome | 2,252 `POSITION_HEALTHY` aborts, 97 `RATE_LIMIT`, **0 broadcasts** |

**Ground truth, 02:40 → 11:08 UTC (Morpho API):**
| Chain | Liquidations | Gross |
|---|---|---|
| **Base** | 217, in bursts at 03:32–03:33 and 04:13 (biggest: $1.30M cbBTC repaid, $71k gross, `0x91D68269`) | **≈ $249k** |
| Arbitrum | 1 (WBTC/USDT0) | $355 |
| Robinhood | 0 (stock markets closed, Saturday) | — |

**Why nothing again:**
- **99.6% of the $249k was in Chainlink SVR markets** (cbBTC, cbXRP, WETH, cbDOGE, SOL, cbADA). 152 of 217 events sat at **tx index 2**, the SVR backrun slot ([07](./07-base-cascade-missed-svr-oracle.md) §3).
- The sentinel alerted on 71 of the liquidated borrowers ($185k gross) but could not win them.
- 146 borrowers ($65k) were never on its radar.

**Day total on Base Morpho: ≈ $666k gross across two cascades. The engine's addressable share was ≈ 0.5%.**

## 2. Radar test: every lending protocol in the cascade windows
I scanned for six liquidation-event families with no address filter: Aave-v3-style `LiquidationCall`, Compound-v2-style `LiquidateBorrow`, Compound-v3 `AbsorbCollateral`/`AbsorbDebt`, Morpho `Liquidate`, Euler-v2 `Liquidate`. Windows were 02:20–02:45 and 04:05–04:20 UTC.

| Chain | Contract | Protocol | Events | Repaid | Winners' tx index | Feed type of liquidated collateral |
|---|---|---|---|---|---|---|
| Base | `0xbbbb…ffcb` | Morpho Blue | 465 | ≈ $9M+ (bonuses in §1 and 07) | 2 | SVR |
| Base | `0xa238dd80…` | **Aave v3** | 14 | **≈ $150k** | 2 (10 of 14) | WETH, cbBTC: **SVR** (`DualAggregator`); LBTC: adapter |
| Base | `0xedc817a2…` | Moonwell mUSDC | 38 | ≈ $13k | 2–4 | not checked |
| Base | others (sobUSDC, mDAI, mEURC, two Aave forks) | — | 25 | < $30 | mixed | — |
| Arbitrum | `0x794a6135…` | **Aave v3** | 18 | **≈ $54k** | 10–18 | WETH, WBTC, ARB: **SVR** |
| Arbitrum | `0x6c247b1f…` | Morpho | 2 | dust | — | — |

**Result:** adding Aave, Moonwell and Euler to the radar wouldn't have changed the outcome:
- The big Aave markets on Base and Arbitrum are also behind SVR, and Aave formally adopted SVR on both chains in March 2026 ([Aave governance](https://governance.aave.com/t/arfc-aave-chainlink-svr-multi-network-expansion-base-arbitrum/24241)).
- The same bots win across protocols: `0xd12810b1` took the top Base Morpho tx and 16 of 18 Arbitrum Aave liquidations. `0x5ac9bc14` appears on Base Aave, Moonwell and smaller markets.

## 3. Where the radar should expand (ranked)
| # | Target | Why it's reachable | Evidence | Size |
|---|---|---|---|---|
| 1 | **Chainlink SVR auctions (Atlas)** on Base and Arbitrum | It's the only door to ~95% of today's value. Searchers bond about 0.1 ETH as atlETH, deploy a solver contract, and bid through the searcher gateway, one auction per block ([Chainlink SVR searcher onboarding](https://docs.chain.link/data-feeds/svr-feeds/searcher-onboarding-atlas)). Aave's own forum flags the searcher pool on Base/Arbitrum as *early-stage* | §1 and §2: SVR markets, index-2 winners | $666k gross on Base Morpho today, plus Aave. The winner pays its bid plus the oracle-update gas, so the net is unknown (*provisional*) |
| 2 | **Fixed-price-oracle loops on Robinhood Morpho** (interest drift) | Oracle price is constant, so HF falls only by borrow interest, on a schedule you can compute. Robinhood ordering is first-come | USDe/USDG oracle `0xE64849bd…` returns exactly 1e24 (1:1). ≈ $342M of debt at HF 1.00–1.03 (49 positions), mostly USDe/USDG at LLTV 91.5% | Largest: `0x8986F939…` $26.5M at HF 1.0068, 4.51% APY, crosses HF 1 ≈ **2027-01-09** if unmanaged. wsNET loans (fixed oracle, 128% APY, 96.5% utilization) cross in 0.6–12 days but are $1–20k |
| 3 | **Exchange-rate-oracle loops** (spUSDG vault, syrupUSDG) | HF falls only by (borrow APY − vault yield). Watch the spread, not the price | spUSDG $5.2M at HF 1.0025, borrow 3.54% | Crosses only if the vault yield is below borrow cost (*provisional*) |
| 4 | **Robinhood stock-collateral markets at Monday's open** | Stock oracles reprice at market open, which is a scheduled gap event | 0 liquidations while markets were closed | To size before Monday 13:30 UTC |
| 5 | **Sui** (Pyth pull oracle, gas-price auction) | Open race; the price update is put in the same PTB by any searcher | [05](./05-sui-missed-cascade-and-four-chain-upgrade.md) | ≈ $11.8k gross over Nov 12–13 |
| 6 | Moonwell and smaller Base forks | Some liquidations aren't at index 2 | §2 | ≈ $13k repaid in the windows |

**What to stop:** polling SVR markets with a public `simulateContract`. On SVR markets, the 2,252 `POSITION_HEALTHY` aborts are correct answers, not bugs.

## 4. Radar engine changes (code not changed; owner approval needed because Codex edits these files)
1. **Classify each market's oracle at startup.** SVR (`DualAggregator`), push (OCR2), fixed or exchange-rate (no feed, or a vault feed), Pyth pull. Route each class to its own lane.
2. **SVR lane:** an Atlas solver contract plus a bonded searcher account, bidding per auction. *First:* a read-only week logging SVR auction outcomes (winner, bid, liquidation size) to measure net margin before bonding.
3. **Drift lane:**
   - For fixed and exchange-rate oracles, compute exact HF from `position`, `market` and the oracle each block.
   - Project the crossing time from the borrow APY.
   - Pre-build the liquidation and send on the first block with HF < 1.
   - Check DEX depth for the collateral (USDe → USDG on Robinhood) before sizing: a $26.5M position can't be unwound through thin pools, so size to the depth.
4. **Event-time lane:** a stock-market-open watcher for Robinhood stock collateral.
5. **Universe:** index borrowers from on-chain `Borrow`/`SupplyCollateral` events for Morpho (Base, Robinhood), Aave (Base, Arbitrum) and Moonwell, not just the API's low-HF slice. 146 of today's 217 Base targets weren't in the registry.
6. **Ops:** fix the 05:00–07:00 outage (no alerting when the daemon goes quiet).
