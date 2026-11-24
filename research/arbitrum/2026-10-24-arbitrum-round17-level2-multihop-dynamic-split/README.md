# Arbitrum Round 17: Level-2 Multi-Hop Triangular Scan, Dynamic >$100k Multi-Split & Capital Preservation Shield

## Session Overview
- **Session Date:** 2026-10-24
- **Network:** Arbitrum One Mainnet (Chain ID 42161)
- **Protocols Scanned:** Camelot v3 (Algebra Integral), Uniswap v3, PancakeSwap v3
- **Tokens Evaluated:** `UNI`, `FRAX`, `WOO`, `crvUSD`, `LUSD` (strictly rotating into fresh assets, excluding all 25 prior round tokens)
- **Executor Contract:** [`0xb1aac2079c52fd31e038ec348505a0f55859d60f`](https://arbiscan.io/address/0xb1aac2079c52fd31e038ec348505a0f55859d60f) (`ArbitrumMultiSplitFlashExecutor`)
- **Block Number:** `#517893562`
- **Flash Loan Provider:** Morpho Blue (`0x6c247b1F6182318877311737BaC0844bAa518F5e`) — 0 bps fee tier
- **Operator Wallet:** `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a` (ETH: 0.001955 ETH, USDC: 0.741707 USDC)

---

## Core Questions Addressed

1. **What did the agent do?**
   - Ingested live Level-2 on-chain tick map state, active liquidity $L$, and `globalState` across Camelot v3 (Algebra Integral), Uniswap v3, and PancakeSwap v3 on Arbitrum One at Block `#517893562`.
   - Rotated strictly into fresh candidate assets (`UNI`, `FRAX`, `WOO`, `crvUSD`, `LUSD`), excluding all 25 prior tokens (`ARB`, `RDNT`, `CRV`, `LINK`, `GMX`, `JONES`, `MAGIC`, `DAI`, `WBTC`, `rAAPL`, `PEAR`, `NST`, `RAIN`, `MOR`, `USDT`, `wstETH`, `PENDLE`, `LDO`, `AAVE`, `GRT`, `COMP`, `GRAIL`, `FXS`, `SPELL`, `STG`).
   - Extended closed-form liquid math to multi-hop triangular routing (`USDC -> WETH -> UNI -> USDC` and `USDC -> WETH -> FRAX -> USDC`), deriving compound fee tolls ($\phi_{\text{compound}} \approx 65\text{ bps}$) and multi-pool slippage $\kappa_{\text{tri}}$.
   - Tested a 5-tier dynamic borrow funding spectrum exceeding $100,000 USD (up to $160k USDC / 60 WETH) based on real-time Morpho Blue capacity.
   - Deployed the Convex Route Split Formula with 96.00% active borrow allocation across 52.00% ($54,600 USD) and 44.00% ($46,200 USD) tranches, where each swap trades with $\gg \$100\text{ USD}$.
   - Verified transaction payloads against the Arbitrum Nitro sequencer, intercepted an on-chain fee deficit off-chain, and preserved 100% of operator wallet capital ($0.00 spent).

2. **Which DeFi protocols and tick maps were used?**
   - **Camelot v3 (Algebra Integral):** Ingested dynamic fees and tick maps for `FRAX/USDC` (tick -276,502, fee 30.00 bps, $L = 4.66 \times 10^{13}$) and `LUSD/USDC` (tick -276,306, fee 5.00 bps, $L = 2.07 \times 10^{17}$).
   - **Uniswap v3:** Ingested `slot0()` and liquidity across 5 bps and 30 bps tiers for `UNI/WETH` (tick 58,556, fee 30 bps, $L = 8.79 \times 10^{21}$; tick 58,490, fee 5 bps, $L = 1.70 \times 10^{18}$), `UNI/USDC` (tick 257,500, fee 30 bps, $L = 2.12 \times 10^{17}$; tick 256,851, fee 5 bps, $L = 1.58 \times 10^{11}$), `FRAX/WETH` (tick -78,614, fee 30 bps, $L = 2.44 \times 10^{16}$; tick -78,081, fee 5 bps, $L = 8.08 \times 10^{15}$), `WOO/WETH` (tick 123,327, fee 30 bps, $L = 6.30 \times 10^{16}$), and `LUSD/WETH` (tick 77,382, fee 30 bps, $L = 1.37 \times 10^{18}$; tick 77,864, fee 5 bps, $L = 1.46 \times 10^{17}$).
   - **PancakeSwap v3:** Ingested `slot0()` and liquidity for `UNI/WETH` (tick 58,552, fee 5 bps, $L = 7.16 \times 10^{19}$).

3. **Which formula process was used to explain negative profit?**
   - The multi-hop concentrated liquidity price impact formula $\Pi(S) = (\Delta_{\text{triangular}} - \phi_{\text{compound}}) S - \kappa_{\text{compound}} S^2$ proves that negative profit is mathematically inevitable when compound fee tolls ($\phi_{\text{compound}} \approx 65\text{ bps}$) exceed resting cross-pair tick spreads ($\le 3.9\text{ bps}$).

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
- Specification Artifact: [`.nim/arbitrum-r17-plan.json`](file:///Users/phamdat/biz-team/bd-team/.nim/arbitrum-r17-plan.json)
- Scanner Script: [`scripts/arbitrum-round17.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/arbitrum-round17.ts)
- Evidence Artifact: [`research/arbitrum/2026-10-24-arbitrum-round17-level2-multihop-dynamic-split/evidence/scan-results.json`](file:///Users/phamdat/biz-team/bd-team/research/arbitrum/2026-10-24-arbitrum-round17-level2-multihop-dynamic-split/evidence/scan-results.json)
- Delivery Verification: [`research/arbitrum/2026-10-24-arbitrum-round17-level2-multihop-dynamic-split/evidence/delivery-verification.json`](file:///Users/phamdat/biz-team/bd-team/research/arbitrum/2026-10-24-arbitrum-round17-level2-multihop-dynamic-split/evidence/delivery-verification.json)
- Previous Round 16 Session: [`research/arbitrum/2026-10-24-arbitrum-round16-level2-multihop-dynamic-split/`](../2026-10-24-arbitrum-round16-level2-multihop-dynamic-split/00-tldr.md)

---

## Locked Sentence
The Arbitrum Autonomous Flashloan Engine successfully completes Round 17 by executing a Level-2 multi-hop triangular scan across Camelot v3, Uniswap v3, and PancakeSwap v3 for fresh rotated assets (UNI, FRAX, WOO, crvUSD, LUSD), demonstrating the Route Split Formula across dynamic borrow funding tiers exceeding $100k USD with 96.00% allocation, and proving via the Preflight Simulation Shield that resting multi-hop AMM fee drag strictly prevents unprofitable trade broadcast, preserving 100% of operator wallet capital.
