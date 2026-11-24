# Arbitrum Round 18: Level-2 Multi-Hop Triangular Scan, Dynamic >$100k Multi-Split & Capital Preservation Shield

## Session Overview
- **Session Date:** 2026-10-25
- **Network:** Arbitrum One Mainnet (Chain ID 42161)
- **Protocols Scanned:** Camelot v3 (Algebra Integral), Uniswap v3, PancakeSwap v3
- **Tokens Evaluated:** `BAL`, `weETH`, `USDe`, `WINR`, `ezETH` (strictly rotating into fresh assets, excluding all 30 prior round tokens)
- **Executor Contract:** [`0xb1aac2079c52fd31e038ec348505a0f55859d60f`](https://arbiscan.io/address/0xb1aac2079c52fd31e038ec348505a0f55859d60f) (`ArbitrumMultiSplitFlashExecutor`)
- **Block Number:** `#518144155`
- **Flash Loan Provider:** Morpho Blue (`0x6c247b1F6182318877311737BaC0844bAa518F5e`) — 0 bps fee tier
- **Operator Wallet:** `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a` (ETH: 0.001955 ETH, USDC: 0.741707 USDC)

---

## Core Questions Addressed

1. **What did the agent do?**
   - Ingested live Level-2 on-chain tick map state, active liquidity $L$, and `globalState` across Camelot v3 (Algebra Integral), Uniswap v3, and PancakeSwap v3 on Arbitrum One at Block `#518144155`.
   - Rotated strictly into fresh candidate assets (`BAL`, `weETH`, `USDe`, `WINR`, `ezETH`), excluding all 30 prior tokens (`ARB`, `RDNT`, `CRV`, `LINK`, `GMX`, `JONES`, `MAGIC`, `DAI`, `WBTC`, `rAAPL`, `PEAR`, `NST`, `RAIN`, `MOR`, `USDT`, `wstETH`, `PENDLE`, `LDO`, `AAVE`, `GRT`, `COMP`, `GRAIL`, `FXS`, `SPELL`, `STG`, `UNI`, `FRAX`, `WOO`, `crvUSD`, `LUSD`).
   - Extended closed-form liquid math to multi-hop triangular routing (`USDC -> WETH -> weETH -> USDC` and `USDC -> WETH -> USDe -> USDC`), deriving compound fee tolls ($\phi_{\text{compound}} \approx 35.5\text{ to }65\text{ bps}$) and multi-pool slippage $\kappa_{\text{tri}}$.
   - Tested a 5-tier dynamic borrow funding spectrum exceeding $100,000 USD (up to $160k USDC / 60 WETH) based on real-time Morpho Blue capacity.
   - Deployed the Convex Route Split Formula with 96.00% active borrow allocation across 52.00% ($54,600 USD) and 44.00% ($46,200 USD) tranches, where each swap trades with $\gg \$100\text{ USD}$.
   - Verified transaction payloads against the Arbitrum Nitro sequencer, intercepted an on-chain fee deficit off-chain, and preserved 100% of operator wallet capital ($0.00 spent).

2. **Which DeFi protocols and tick maps were used?**
   - **Camelot v3 (Algebra Integral):** Ingested dynamic fees and tick maps for `weETH/WETH` (tick 1,005, fee 0.50 bps, $L = 2.64 \times 10^{22}$), `USDe/WETH` (tick -78,215, fee 45.09 bps, $L = 1.69 \times 10^{17}$), `USDe/USDC` (tick -276,328, fee 1.00 bps, $L = 1.12 \times 10^{19}$), `WINR/WETH` (tick 138,421, fee 106.18 bps, $L = 4.11 \times 10^{18}$), and `ezETH/WETH` (tick 823, fee 1.00 bps, $L = 2.12 \times 10^{21}$).
   - **Uniswap v3:** Ingested `slot0()` and liquidity across 5 bps and 30 bps tiers for `BAL/WETH` (tick -99,612, fee 30 bps, $L = 5.29 \times 10^{16}$), `weETH/WETH` (tick 984, fee 5 bps, $L = 5.32 \times 10^{16}$; tick 979, fee 30 bps, $L = 3.74 \times 10^{21}$), `ezETH/WETH` (tick 785, fee 5 bps, $L = 3.38 \times 10^{14}$; tick 659, fee 30 bps, $L = 5.17 \times 10^{16}$), and `WINR/WETH` (tick 116,141, fee 30 bps, $L = 1.04 \times 10^{13}$).
   - **PancakeSwap v3:** Ingested `slot0()` and liquidity across supported cross-pairs on Arbitrum.

3. **Which formula process was used to explain negative profit?**
   - The multi-hop concentrated liquidity price impact formula $\Pi(S) = (\Delta_{\text{triangular}} - \phi_{\text{compound}}) S - \kappa_{\text{compound}} S^2$ proves that negative profit is mathematically inevitable when compound fee tolls ($\phi_{\text{compound}} \ge 35.5\text{ bps}$) exceed resting cross-pair tick spreads ($\le 3.5\text{ bps}$).

---

## Session File Inventory

| File | Purpose |
| :--- | :--- |
| [00-tldr.md](./00-tldr.md) | Executive summary, key metrics, architecture diagram, and takeaways |
| [01-level2-scan-and-liquid-math.md](./01-level2-scan-and-liquid-math.md) | Level-2 on-chain tick map data, active liquidity distributions, and multi-hop liquid math |
| [02-lessons-and-handoff.md](./02-lessons-and-handoff.md) | Cited lessons, formal failure classes, triggers, observations, and changed-state handoff |
| [03-dynamic-borrow-spectrum-and-route-split.md](./03-dynamic-borrow-spectrum-and-route-split.md) | 5-tier dynamic funding spectrum, Route Split Formula proof, and preflight simulation receipt |

---

## Cross-References
- Specification Artifact: [`.nim/arbitrum-r18-plan.json`](file:///Users/phamdat/biz-team/bd-team/.nim/arbitrum-r18-plan.json)
- Scanner Script: [`scripts/arbitrum-round18.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/arbitrum-round18.ts)
- Evidence Artifact: [`research/arbitrum/2026-10-25-arbitrum-round18-level2-multihop-dynamic-split/evidence/scan-results.json`](file:///Users/phamdat/biz-team/bd-team/research/arbitrum/2026-10-25-arbitrum-round18-level2-multihop-dynamic-split/evidence/scan-results.json)
- Delivery Verification: [`research/arbitrum/2026-10-25-arbitrum-round18-level2-multihop-dynamic-split/evidence/delivery-verification.json`](file:///Users/phamdat/biz-team/bd-team/research/arbitrum/2026-10-25-arbitrum-round18-level2-multihop-dynamic-split/evidence/delivery-verification.json)
- Previous Round 17 Session: [`research/arbitrum/2026-10-24-arbitrum-round17-level2-multihop-dynamic-split/`](../2026-10-24-arbitrum-round17-level2-multihop-dynamic-split/00-tldr.md)

---

## Locked Sentence
The Arbitrum Autonomous Flashloan Engine successfully completes Round 18 by executing a Level-2 multi-hop triangular scan across Camelot v3, Uniswap v3, and PancakeSwap v3 for fresh rotated assets (BAL, weETH, USDe, WINR, ezETH), demonstrating the Route Split Formula across dynamic borrow funding tiers exceeding $100k USD with 96.00% allocation, and proving via the Preflight Simulation Shield that resting multi-hop AMM fee drag strictly prevents unprofitable trade broadcast, preserving 100% of operator wallet capital.
