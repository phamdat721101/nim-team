# All-Rounds History, Strategies, Routes, Asset Selection and Hop Dynamics — 2026-10-28

This document synthesizes the complete multi-round operational history of the flashloan research engine from September 30, 2026 to October 28, 2026 across Base, Arbitrum, Sui, and Robinhood Chain. It provides comprehensive technical answers to strategy taxonomy, execution routes, asset selection rationale, hop-count determinants, and the mathematical mechanics of slippage mitigation.

---

## 1. Complete History: What Was Done from All Flashloan Rounds Until Now

Across 71 rounds on Base, 22 rounds on Arbitrum, 24 rounds on Sui, and 58 rounds on Robinhood Chain, the engine progressed through seven distinct operational phases:

| Phase & Date Range | Strategy Deployed | Chains Tested | Outcome & Measured Results | Evidence Class | Key Operational Realization |
|---|---|---|---|---|---|
| **Phase 1 (Sep 30 – Oct 11)** | Morpho isolated pairs, liquidation search, triangular cycles | Arbitrum | Micro gross surpluses ($0.05–$0.40) completely eclipsed by L2/L1 gas costs. Net negative. | `RECEIPT` | Small price gaps in low-liquidity pools cannot clear fixed gas hurdles without high notional. |
| **Phase 2 (Oct 13 – Oct 16)** | **S1: Two-pool direct spatial arbitrage** (small size, $1k–$5k) | Arbitrum, Base | **4/4 verified profitable executions** (e.g. Oct 14 $2.14 net, Oct 15 $3.82 net). **The only verified positive alpha in project history.** | `RECEIPT` | Simplicity and minimal fee accumulation (2 pools, 2 swaps) maximize net margin on real on-chain dislocations. |
| **Phase 3 (Oct 17 – Oct 20)** | Level-2 telemetry, complex multi-hop (6–12 swaps on Sui, double branches on Arbitrum) | Arbitrum, Sui | Losses across multiple rounds (Arbitrum: −42.2k gwei; Sui: −2.02M MIST). | `RECEIPT` | Every additional hop adds 5–30 bps in protocol fee toll; multi-hop cycles compound fee friction faster than they reduce slippage. |
| **Phase 4 (Oct 21 – Oct 25)** | >$100k institutional sizing, static 52/44 convex split, fresh-token rotation, anti-honeypot | Base, Arbitrum, Sui | 100% halted in preflight simulation shield. 0 on-chain sends. Operator wallet capital ($0.0023 ETH) 100% preserved. | `SNAPSHOT_MODEL` / `PARAMETRIC` | Sizing >$100k exceeded CLMM pool absorption capacity at rest; static 52/44 splits were mathematically sub-optimal. |
| **Phase 5 (Oct 25 – Oct 26)** | "Force trade" (`minProfit = 0`): Base R63–R67, Arb R19–R20, Sui R21–R22 | Base, Arbitrum, Sui | Halted in preflight. Shortfall booked as −1.8818 WETH. Operator capital preserved. | `PARAMETRIC` | Disproved operator assumption that "force trade" can bypass math; resting AMMs are mathematically insolvent without price dislocations. |
| **Phase 6 (Oct 27)** | Evidence-first inventory rounds (Base R68–R69, Arb R21–R22, Sui R23–R24, Robinhood R57–R58) | All 4 chains | All classified `INPUT_BLOCKED` / `SNAPSHOT_MODEL`. 49 strict verification checks passed. | `SNAPSHOT_MODEL` | Enforced strict `nim-skill` verification; eliminated repeated parametric simulation artifacts and undeclared evidence reuse. |
| **Phase 7 (Oct 28 — Today)** | **Base R70 & R71**: Prompt v4 strict governance & live CLMM tickmap back-run sizing | Base Mainnet | Blocks 53194645 & 53199854 captured. Spot gap (20.93 bps & 22.95 bps) fails 40.13 bps fee toll. Solvency invariants enforced. | `SNAPSHOT_MODEL` | Force-trade directives cannot override protocol repayment invariants; tradeable edge exists strictly as an external trigger back-run ($S^* \ge \$22\text{k}$). |

---

## 2. Strategies Used to "Hit the Trade" (Taxonomy S1 – S10)

Across the entire project, 10 strategies were conceptualized, implemented, or backtested:

```
[Strategy Taxonomy]
├── S1:  Two-Pool Direct Spatial Arbitrage (2 hops, 1 pair, 2 venues) [PROVEN PROFITABLE IN PHASE 2]
├── S2:  Parallel Convex Multi-Split (Tranche 1: Venue A, Tranche 2: Venue B -> Merge)
├── S3:  Same-Pool Round Trip (BANNED: Circular single-pool swap; pure loss of 2x fee)
├── S4:  Triangular Multi-Hop Arbitrage (A -> B -> C -> A across 3 pools)
├── S5:  Borrow-Repay Only / Prefund Sweep (BANNED: Zero swaps; artificial volume)
├── S6:  Sui Flashloan + Dynamic K-Hop Route Split (Cetus + DeepBook clob/amm hybrid)
├── S7:  Liquidation Collateral Auction + Flash Swap Back-run
├── S8:  Deep-Hub Multi-Hop (Token A -> WETH -> USDC -> Token A via deep intermediate pools)
├── S9:  Pegged / LST Yield & De-peg Arbitrage (wstETH/cbETH/tBTC/EURC)
└── S10: Trigger-Gated Back-Run Arbitrage [CURRENT CANONICAL MODEL]
```

### Deep Dive: S1 vs S10
* **S1 (Static Spatial)**: Assumes two pools are already dislocated at rest. On modern L2s (Base, Arbitrum), competitive searchers and MEV bots continuously arbitrage pools into their fee band. Resting gaps remain tightly locked at $\approx 20\text{--}25\text{ bps}$, strictly below the $35.0\text{ bps}$ fee barrier. S1 at rest is permanently negative.
* **S10 (Trigger-Gated Back-Run)**: The only mathematically sound model. A searcher monitors the **thin pool** of a pair. When an exogenous, non-atomic retail or aggregator swap (e.g. $\ge \$50\text{k}$) hits the thin pool, it pushes the price outside the fee band (e.g. from 23 bps to 67 bps). The solver instantly calculates optimal size $S^*$ on the post-trigger state and executes an atomic back-run (buying in the displaced thin pool and dumping into the deep pool) in the subsequent block or top-of-block bundle.

---

## 3. Detail Route Used to Hit the Trade

In the active rounds, the canonical route executed or modeled across Uniswap v3 on Base Mainnet is:

```
                  ┌────────────────────────────────────────┐
                  │          Aave v3 Flash Lender          │
                  │       (0xa238dd80...98d1c5, 5 bps)     │
                  └──────────────────┬─────────────────────┘
                                     │ Borrow WETH (e.g. 10–45 WETH)
                                     ▼
                  ┌────────────────────────────────────────┐
                  │    Leg 1: Dislocated / Thin Pool       │
                  │  Uniswap v3 WETH/USDC 5 bps (0.05%)    │
                  │       0xd0b53d9277642d899df5c87a3966a349a798f224       │
                  │  Action: Sell WETH -> Receive USDC     │
                  │  (or Buy WETH after retail sell dump)  │
                  └──────────────────┬─────────────────────┘
                                     │ USDC Proceeds
                                     ▼
                  ┌────────────────────────────────────────┐
                  │      Leg 2: Deep Anchor Pool           │
                  │  Uniswap v3 WETH/USDC 30 bps (0.30%)   │
                  │       0x6c561b446416e1a00e8e93e221854d6ea4171372       │
                  │  Action: Sell USDC -> Receive WETH     │
                  │  (Deep book absorbs exit with ~0.6 bps)│
                  └──────────────────┬─────────────────────┘
                                     │ WETH Returned
                                     ▼
                  ┌────────────────────────────────────────┐
                  │ Repay Principal + Lender Fee to Aave   │
                  │ Net Trading Surplus Retained in Wallet │
                  └────────────────────────────────────────┘
```

* **Contract Addresses & Fee Pips**:
  * Lender: Aave v3 Pool `0xa238dd80c259a72e81d7e4664a9801593f98d1c5` (fee: 5 pips / 0.05%).
  * Pool A (Thin/Dislocated): `0xd0b53d9277642d899df5c87a3966a349a798f224` (500 pips / 0.05% fee, tick spacing 10).
  * Pool B (Deep/Anchor): `0x6c561b446416e1a00e8e93e221854d6ea4171372` (3000 pips / 0.30% fee, tick spacing 60).
* **Execution Failure of Pseudo-Splits (R64–R67)**:
  In rounds R64–R67, the engine attempted a "dynamic 52/44 split" by dividing 45 WETH into 23.4 WETH and 19.8 WETH, but routed **both tranches serially through the exact same two pools**. This compounded price impact on Leg 1 instead of alleviating it, proving that splitting volume across the *same* pool path is counter-productive.

---

## 4. Why Select This Asset (WETH / USDC)

The selection of WETH and native USDC over speculative altcoins is governed by four structural criteria:

1. **Unconstrained Flashloan Liquidity Depth**:
   * Aave v3 Base holds $>19,300\text{ WETH}$ ($>\$45\text{M}$) and $>\$182\text{M}\text{ USDC}$.
   * Balancer v2 Base holds $>84,000\text{ WETH}$ ($>\$198\text{M}$) with a $0\text{ bps}$ flashloan fee.
   * Altcoin lenders either do not exist or enforce restrictive single-transaction caps ($<\$10\text{k}$) that prevent institutional arbitrage sizing.
2. **Dual-Fee Tier Asymmetry**:
   * WETH/USDC is the only pair on Base with massive concurrent liquidity deployed across both the 5 bps and 30 bps fee tiers.
   * This structural asymmetry (where one tier is retail-thin and the other is institutional-deep) creates the volatility differential necessary for back-run dislocations.
3. **Gas Currency Alignment**:
   * WETH is the native wrapped asset of Base L2. Borrowing and settling in WETH eliminates unwinding friction, wrapped-asset bridge risk, and intermediate DEX conversion fees.
4. **Token Contract Safety & Rejection of Altcoin "Rotation Rituals"**:
   * Altcoin rotation (testing 67 tokens like `ALB`, `cbXRP`, `KEYCAT`, `MIGGLES`) failed because 100% of these tokens possessed only **one single liquid pool** on Aerodrome or Uniswap. Spatial arbitrage requires at least two independently priced pools.
   * Meme and minor tokens carry unverified bytecode risks (transfer taxes, max-transaction cooldowns, blacklists). WETH and native USDC (`0x833589fcd6edb6e08f4c7c32d4f71b54bda02913`) strictly adhere to standard ERC-20 semantics.

---

## 5. Factors Affecting the Number of Hops

Every hop in a flashloan route introduces significant economic and execution friction. Three primary factors determine optimal hop count:

### Factor 1: Fee Toll Accumulation ($\sum f_i$)
* Each swap pool extracts a protocol fee.
* For a 2-hop route: $\text{Fee Toll} \approx f_1 + f_2 = 5\text{ bps} + 30\text{ bps} = 35\text{ bps}$.
* For a 3-hop triangular route: $f_1 + f_2 + f_3 = 5\text{ bps} + 30\text{ bps} + 5\text{ bps} = 40\text{ bps}$.
* For a 4-hop route: $\sum f_i \ge 60\text{ bps}$ to $100\text{ bps}$.
* **Rule**: Net gap must strictly exceed $\sum f_i + \text{lender\_fee} + \text{gas}$. Adding hops raises the required break-even dislocation exponentially.

### Factor 2: Execution Gas Overhead
* On Base and Arbitrum, each additional swap adds contract state reads, tick bitmap traversals, and token transfer callbacks.
* An extra hop adds $\approx 65,000\text{ to }110,000\text{ gas}$ ($\approx \$0.05\text{ to }\$0.18$ on L2, but significantly higher during gas spikes).
* For small and medium trade sizes ($<\$10\text{k}$), added gas alone converts positive gross margins into net deficits.

### Factor 3: Dominant Impact Placement (Dislocated Leg vs. Exit Leg)
* Every arbitrage cycle consists of:
  1. The **Dislocated Leg** (the pool whose price moved due to an external trade).
  2. The **Exit / Reference Leg** (the pool used to rebalance and exit back to the borrow asset).
* **The Dislocated Leg Invariant**: If the majority of slippage occurs on the dislocated leg, **no additional hop or split can reduce it**. The price movement of that specific pool *is* the profit source. Diverting volume away from that pool reduces the captured edge.
* **The Exit Leg Condition**: If the non-dislocated exit pool is thin, slippage on the exit leg can destroy the trade. In that specific scenario, routing through an alternate liquid hub or splitting across parallel DEX venues can preserve profit.

---

## 6. Can More Hops Reduce Slippage? (Mathematical & Empirical Proof)

The industry hypothesis often assumes that adding intermediate hops (e.g. routing WETH $\to$ USDT $\to$ USDC instead of WETH $\to$ USDC) always reduces slippage. Our on-chain CLMM Level-2 analysis proves this is **chain-dependent and leg-dependent**.

### Mathematical Gate for Adding a Hop (`ADD_HUB_HOP`):
An additional intermediate hop between Asset $A$ and Asset $B$ via Hub $H$ is economically justified **if and only if**:

$$\Delta \text{Slippage Saved} > \text{Fee}_{\text{intermediate\_pool}} + \text{Marginal Gas Cost}$$

$$\left( \text{Impact}_{A \to B}^{\text{direct}} - \left( \text{Impact}_{A \to H} + \text{Impact}_{H \to B} \right) \right) > f_{A \to H} + f_{H \to B} - f_{A \to B} + \frac{\text{Gas}_{\text{hop}}}{\text{Notional}}$$

### Empirical Proof: Base vs. Arbitrum Today (October 28, 2026)

From the exact CLMM tick-crossing measurements on today's snapshots:

```
[Impact per Leg at $100,000 Notional]
Base:
  • Dislocated Leg (5 bps pool):   22.29 bps impact  <-- Dominant impact (Edge capture)
  • Exit Leg (30 bps pool):         0.60 bps impact  <-- Already frictionless (Deep book)

Arbitrum:
  • Dislocated Leg (5 bps pool):    5.34 bps impact  <-- Deep book
  • Exit Leg (30 bps pool):        30.87 bps impact  <-- Dominant impact (Severe slippage bottleneck!)
```

#### Finding 1: On Base — More Hops STRICTLY DESTROY PROFIT (Can it reduce slippage? NO)
* On Base, the exit leg (30 bps pool) has $\$991\text{k}$ of depth at 10 bps. Its impact at $\$100\text{k}$ is only **0.60 bps**.
* Adding a hop through USDT or cbBTC to exit would add at least **5.0 bps** of pool fees and $\$0.08$ of gas to save at most **0.40 bps** of slippage.
* Result: **Net loss of −4.60 bps**.
* Conclusion for Base: **Keep hops strictly at 2**. Sizing $S^*$ is the only valid optimization lever.

#### Finding 2: On Arbitrum — More Hops CAN REDUCE SLIPPAGE on the Exit Leg (Can it reduce slippage? YES)
* On Arbitrum, the 30 bps pool is thin ($\$16.2\text{k}$ at 10 bps) and suffers **30.87 bps of impact** at $\$100\text{k}$.
* If an external trigger hits the 5 bps pool, the back-run must exit through this thin 30 bps pool.
* Routing the exit leg through an ultra-deep 1 bp pool (e.g. WETH $\to$ USDT 5 bp $\to$ USDC 1 bp on Uniswap / Curve) introduces 6 bps in fees but saves $\approx 22\text{ bps}$ of price impact.
* Net gain: $+16\text{ bps}$ saved!
* Conclusion for Arbitrum: **A 3-hop route (or splitting the exit leg across Camelot/PancakeSwap) is beneficial ONLY when exiting through the thin 30 bps pool.**

---

## 7. Summary Locked Sentence

*"More hops reduce slippage only when the exit leg is thin and deep alternative liquidity exists (Arbitrum exit leg); on Base, where the exit pool is 44× deeper than the dislocated pool, extra hops add fee friction with zero slippage benefit."*
