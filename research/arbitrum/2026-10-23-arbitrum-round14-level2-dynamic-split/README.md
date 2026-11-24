# Arbitrum Round 14: Level-2 Liquid Pattern Scan, Dynamic >$100k Multi-Split & Capital Preservation Shield

## Session Overview
- **Session Date:** 2026-10-23
- **Network:** Arbitrum One Mainnet (Chain ID 42161)
- **Protocols Scanned:** Camelot v3 (Algebra Integral), Uniswap v3, PancakeSwap v3
- **Tokens Evaluated:** `ARB`, `RDNT`, `CRV` (strictly rotating into fresh assets, excluding all prior round tokens)
- **Executor Contract:** [`0xb1aac2079c52fd31e038ec348505a0f55859d60f`](https://arbiscan.io/address/0xb1aac2079c52fd31e038ec348505a0f55859d60f) (`ArbitrumMultiSplitFlashExecutor`)
- **Block Number:** `#517427173`
- **Flash Loan Provider:** Morpho Blue (`0x6c247b1F6182318877311737BaC0844bAa518F5e`) — 0 bps fee tier
- **Operator Wallet:** `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a` (ETH: 0.001955 ETH, USDC: 0.741707 USDC)

---

## Core Questions Addressed

1. **What did the agent do?**
   - Ingested live Level-2 on-chain tick map state, active liquidity $L$, and `globalState` across Camelot v3 (Algebra Integral), Uniswap v3, and PancakeSwap v3 on Arbitrum One at Block `#517427173`.
   - Rotated strictly into fresh candidate assets (`ARB`, `RDNT`, `CRV`), excluding all prior tokens (`LINK`, `GMX`, `JONES`, `MAGIC`, `DAI`, `WBTC`, `rAAPL`, `PEAR`, `NST`, `RAIN`, `MOR`, `USDT`, `wstETH`, `PENDLE`).
   - Derived closed-form liquid math price prediction $P_{t+1}$ and optimal position sizing $S^*$.
   - Tested a 5-tier dynamic borrow funding spectrum exceeding $100,000 USD (up to $160k USDC / 60 WETH) based on real-time Morpho Blue capacity.
   - Deployed the Convex Route Split Formula with 96.00% active borrow allocation across 52.00% ($54,600 USD) and 44.00% ($46,200 USD) tranches, where each swap trades with $\gg \$100\text{ USD}$.
   - Verified the transaction payload against the Arbitrum Nitro sequencer, intercepted an on-chain fee deficit off-chain, and preserved 100% of operator wallet capital ($0.00 spent).

2. **Which DeFi protocols and tick maps were used?**
   - **Camelot v3 (Algebra Integral):** Ingested dynamic fees and tick maps for `ARB/WETH` (tick 94,741, fee 2.50 bps, $L = 4.66 \times 10^{21}$), `ARB/USDC` (tick -293,205, fee 2.50 bps), `RDNT/WETH` (tick -148,740, fee 140 bps), and `CRV/WETH` (tick -86,387).
   - **Uniswap v3:** Ingested `slot0()` and liquidity across 5 bps and 30 bps tiers for `ARB/WETH` (tick 94,738, fee 5 bps, $L = 4.62 \times 10^{23}$), `RDNT/WETH` (tick -152,280), and `CRV/WETH` (tick -87,898).
   - **PancakeSwap v3:** Ingested `slot0()` and liquidity for `ARB/WETH` (tick 94,735, fee 5 bps, $L = 1.18 \times 10^{20}$) and `CRV/WETH` (tick -87,911).

3. **Which formula process was used to explain negative profit?**
   - The concentrated liquidity price impact formula $\Pi(S) = (\Delta_{\text{spread}} - \phi) S - (\kappa_1 + \kappa_2) S^2$ proves that negative profit is mathematically inevitable when either:
     1. $\Delta_{\text{spread}} \le \phi_1 + \phi_2$ (LP fee hurdle exceeds gross tick spread, causing immediate linear loss on every dollar traded), OR
     2. Trade size $S$ exceeds breakeven capacity $S_{\text{breakeven}} = \frac{\Delta_{\text{spread}} - \phi}{\kappa_1 + \kappa_2}$, where quadratic price impact $(\kappa_1 + \kappa_2) S^2$ overwhelms linear spread revenue.

---

## Session File Inventory

| File | Purpose |
| :--- | :--- |
| [00-tldr.md](./00-tldr.md) | Executive summary, key metrics, architecture diagram, and takeaways |
| [01-level2-tickmap-scan-and-liquid-math.md](./01-level2-tickmap-scan-and-liquid-math.md) | Level-2 on-chain tick map data, active liquidity distributions, and liquid math proofs |
| [02-lessons-and-handoff.md](./02-lessons-and-handoff.md) | Cited lessons, formal failure classes, triggers, observations, and changed-state handoff |
| [03-dynamic-borrow-spectrum-and-route-split.md](./03-dynamic-borrow-spectrum-and-route-split.md) | 5-tier dynamic funding spectrum, Route Split Formula proof, and preflight simulation receipt |

---

## Cross-References
- Specification Artifact: [`.nim/arbitrum-r14-plan.json`](file:///Users/phamdat/biz-team/bd-team/.nim/arbitrum-r14-plan.json)
- Scanner Script: [`scripts/arbitrum-round14.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/arbitrum-round14.ts)
- Evidence Artifact: [`research/arbitrum/2026-10-23-arbitrum-round14-level2-dynamic-split/evidence/scan-results.json`](file:///Users/phamdat/biz-team/bd-team/research/arbitrum/2026-10-23-arbitrum-round14-level2-dynamic-split/evidence/scan-results.json)
- Delivery Verification: [`research/arbitrum/2026-10-23-arbitrum-round14-level2-dynamic-split/evidence/delivery-verification.json`](file:///Users/phamdat/biz-team/bd-team/research/arbitrum/2026-10-23-arbitrum-round14-level2-dynamic-split/evidence/delivery-verification.json)
- Previous Round 13 Session: [`research/arbitrum/2026-10-17-arbitrum-round13-level2-camelot-uni-newtokens/`](../2026-10-17-arbitrum-round13-level2-camelot-uni-newtokens/00-tldr.md)

---

## Locked Sentence
The Arbitrum Autonomous Flashloan Engine successfully completes Round 14 by executing a Level-2 tick map scan across Camelot v3, Uniswap v3, and PancakeSwap v3 for fresh rotated assets (ARB, RDNT, CRV), demonstrating the Route Split Formula across dynamic borrow funding tiers exceeding $100k USD with 96.00% allocation, and proving via the Preflight Simulation Shield that resting AMM fee drag strictly prevents unprofitable trade broadcast, preserving 100% of operator wallet capital.
