# Arbitrum Round 16: Level-2 Multi-Hop Triangular Scan, Dynamic >$100k Multi-Split & Capital Preservation Shield

## Session Overview
- **Session Date:** 2026-10-24
- **Network:** Arbitrum One Mainnet (Chain ID 42161)
- **Protocols Scanned:** Camelot v3 (Algebra Integral), Uniswap v3, PancakeSwap v3
- **Tokens Evaluated:** `COMP`, `GRAIL`, `FXS`, `SPELL`, `STG` (strictly rotating into fresh assets, excluding all 20 prior round tokens)
- **Executor Contract:** [`0xb1aac2079c52fd31e038ec348505a0f55859d60f`](https://arbiscan.io/address/0xb1aac2079c52fd31e038ec348505a0f55859d60f) (`ArbitrumMultiSplitFlashExecutor`)
- **Block Number:** `#517889182`
- **Flash Loan Provider:** Morpho Blue (`0x6c247b1F6182318877311737BaC0844bAa518F5e`) — 0 bps fee tier
- **Operator Wallet:** `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a` (ETH: 0.001955 ETH, USDC: 0.741707 USDC)

---

## Core Questions Addressed

1. **What did the agent do?**
   - Ingested live Level-2 on-chain tick map state, active liquidity $L$, and `globalState` across Camelot v3 (Algebra Integral), Uniswap v3, and PancakeSwap v3 on Arbitrum One at Block `#517889182`.
   - Rotated strictly into fresh candidate assets (`COMP`, `GRAIL`, `FXS`, `SPELL`, `STG`), excluding all 20 prior tokens (`ARB`, `RDNT`, `CRV`, `LINK`, `GMX`, `JONES`, `MAGIC`, `DAI`, `WBTC`, `rAAPL`, `PEAR`, `NST`, `RAIN`, `MOR`, `USDT`, `wstETH`, `PENDLE`, `LDO`, `AAVE`, `GRT`).
   - Extended closed-form liquid math to multi-hop triangular routing (`USDC -> WETH -> COMP -> USDC` and `USDC -> WETH -> GRAIL -> USDC`), deriving compound fee tolls ($\phi_{\text{compound}} \approx 65\text{ to }70\text{ bps}$) and multi-pool slippage $\kappa_{\text{tri}}$.
   - Tested a 5-tier dynamic borrow funding spectrum exceeding $100,000 USD (up to $160k USDC / 60 WETH) based on real-time Morpho Blue capacity.
   - Deployed the Convex Route Split Formula with 96.00% active borrow allocation across 52.00% ($54,600 USD) and 44.00% ($46,200 USD) tranches, where each swap trades with $\gg \$100\text{ USD}$.
   - Verified transaction payloads against the Arbitrum Nitro sequencer, intercepted an on-chain fee deficit off-chain, and preserved 100% of operator wallet capital ($0.00 spent).

2. **Which DeFi protocols and tick maps were used?**
   - **Camelot v3 (Algebra Integral):** Ingested dynamic fees and tick maps for `GRAIL/WETH` (tick -43,238, fee 38.98 bps, $L = 8.84 \times 10^{19}$) and `GRAIL/USDC` (tick -887,272).
   - **Uniswap v3:** Ingested `slot0()` and liquidity across 5 bps and 30 bps tiers for `COMP/WETH` (tick -45,913, fee 30 bps, $L = 8.47 \times 10^{18}$), `GRAIL/WETH` (tick -45,175, fee 5 bps, $L = 1.03 \times 10^{14}$), `SPELL/WETH` (tick -171,357, fee 30 bps, $L = 1.12 \times 10^{18}$; tick -171,660, fee 5 bps, $L = 4.88 \times 10^{18}$), and `STG/WETH` (tick -96,647, fee 30 bps, $L = 1.52 \times 10^{20}$; tick -97,112, fee 5 bps, $L = 1.74 \times 10^{17}$).
   - **PancakeSwap v3:** Ingested `slot0()` and liquidity for `COMP/WETH` (tick -45,124, fee 25 bps) and `STG/WETH` (tick -99,568, fee 25 bps, $L = 2.09 \times 10^{15}$).

3. **Which formula process was used to explain negative profit?**
   - The multi-hop concentrated liquidity price impact formula $\Pi(S) = (\Delta_{\text{triangular}} - \phi_{\text{compound}}) S - \kappa_{\text{compound}} S^2$ proves that negative profit is mathematically inevitable when compound fee tolls ($\phi_{\text{compound}} \approx 65\text{ to }70\text{ bps}$) exceed resting cross-pair tick spreads ($\le 4.2\text{ bps}$).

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
- Specification Artifact: [`.nim/arbitrum-r16-plan.json`](file:///Users/phamdat/biz-team/bd-team/.nim/arbitrum-r16-plan.json)
- Scanner Script: [`scripts/arbitrum-round16.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/arbitrum-round16.ts)
- Evidence Artifact: [`research/arbitrum/2026-10-24-arbitrum-round16-level2-multihop-dynamic-split/evidence/scan-results.json`](file:///Users/phamdat/biz-team/bd-team/research/arbitrum/2026-10-24-arbitrum-round16-level2-multihop-dynamic-split/evidence/scan-results.json)
- Delivery Verification: [`research/arbitrum/2026-10-24-arbitrum-round16-level2-multihop-dynamic-split/evidence/delivery-verification.json`](file:///Users/phamdat/biz-team/bd-team/research/arbitrum/2026-10-24-arbitrum-round16-level2-multihop-dynamic-split/evidence/delivery-verification.json)
- Previous Round 15 Session: [`research/arbitrum/2026-10-23-arbitrum-round15-level2-multihop-dynamic-split/`](../2026-10-23-arbitrum-round15-level2-multihop-dynamic-split/00-tldr.md)

---

## Locked Sentence
The Arbitrum Autonomous Flashloan Engine successfully completes Round 16 by executing a Level-2 multi-hop triangular scan across Camelot v3, Uniswap v3, and PancakeSwap v3 for fresh rotated assets (COMP, GRAIL, FXS, SPELL, STG), demonstrating the Route Split Formula across dynamic borrow funding tiers exceeding $100k USD with 96.00% allocation, and proving via the Preflight Simulation Shield that resting multi-hop AMM fee drag strictly prevents unprofitable trade broadcast, preserving 100% of operator wallet capital.
