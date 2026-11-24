# Arbitrum Round 13: Level-2 New Tokens, Multi-Protocol Camelot/Uni Integration & Negative Profit Formula Proof

## Session Overview
- **Session Date:** 2026-10-17
- **Network:** Arbitrum One Mainnet (Chain ID 42161)
- **Protocols Scanned:** Camelot v3 (Algebra Integral), Uniswap v3, PancakeSwap v3
- **Tokens Evaluated:** `LINK`, `GMX`, `JONES`, `MAGIC` (strictly excluding prior round tokens)
- **Executor Contract:** [`0xb1aAc2079C52fd31e038Ec348505a0F55859D60f`](https://arbiscan.io/address/0xb1aAc2079C52fd31e038Ec348505a0F55859D60f)
- **Mined Transaction:** [`0xf4d39aeee9e9068921807b014257c937d3d583a6ad17c434d7ddeda921d12156`](https://arbiscan.io/tx/0xf4d39aeee9e9068921807b014257c937d3d583a6ad17c434d7ddeda921d12156) (Block `#515673996`)

---

## Core Questions Addressed

1. **What did the agent do?**
   - Ingested Level-2 on-chain tick map data, active liquidity $L$, and `globalState` across 3 major Arbitrum DEX protocols.
   - Formulated closed-form liquid math price prediction and optimal sizing $S^*$.
   - Tested a 5-tier dynamic borrow funding spectrum ($110 to $105k USDC) with 90.91% allocation.
   - Broadcasted and confirmed live atomic flash loan execution on Arbitrum One sequencer with zero capital loss.
2. **Which DeFi protocols and tick maps were used?**
   - **Camelot v3 (Algebra Integral):** Ingested `globalState()` and tick maps for `LINK/USDC` (tick 248,339), `LINK/WETH` (tick 53,035), `GMX/WETH` (tick 56,305), and `JONES/WETH` (tick -112,031).
   - **Uniswap v3:** Ingested `slot0()` and tick distributions across 5 bps and 30 bps pools.
   - **PancakeSwap v3:** Ingested `slot0()` and liquidity across 5 bps pools.
3. **Which formula process was used to make negative profit?**
   - Derived the closed-form objective $\Pi(S) = (\Delta_{\text{spread}} - \phi) S - \kappa S^2$.
   - Proved mathematically that negative profit occurs when either $\Delta_{\text{spread}} \le \phi$ (sub-hurdle spread) or $S > S_{\text{breakeven}} = \frac{\Delta_{\text{spread}} - \phi}{\kappa}$ (quadratic slippage overhang exceeding linear spread).

---

## Session File Inventory

| File | Purpose |
| :--- | :--- |
| [00-tldr.md](./00-tldr.md) | High-level executive summary, key metrics, architecture diagram, and takeaways |
| [01-level2-tickmap-camelot-uni-forensics.md](./01-level2-tickmap-camelot-uni-forensics.md) | Level-2 on-chain tick map data, active liquidity distributions, and fee hurdle comparisons |
| [02-liquid-math-pricing-and-negative-profit-formula.md](./02-liquid-math-pricing-and-negative-profit-formula.md) | Derivation of price prediction, slippage parameter $\kappa$, optimal sizing $S^*$, and negative profit proof |
| [03-dynamic-borrow-funding-spectrum-and-execution.md](./03-dynamic-borrow-funding-spectrum-and-execution.md) | 5-tier dynamic funding spectrum, 90.91% allocation proof, and on-chain execution receipt |

---

## Cross-References
- Specification Artifact: [`.nim/specs/SPEC-2026-000058.md`](file:///Users/phamdat/biz-team/bd-team/.nim/specs/SPEC-2026-000058.md)
- Execution Script: [`scripts/arbitrum-round13-level2-camelot-uni-newtokens.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/arbitrum-round13-level2-camelot-uni-newtokens.ts)
- Cross-DEX Opportunity Scanner: [`scripts/scan-arbitrum-cross-dex-opportunities.ts`](file:///Users/phamdat/biz-team/bd-team/scripts/scan-arbitrum-cross-dex-opportunities.ts)
- Previous Round 12 Session: [`research/arbitrum/2026-10-17-arbitrum-round12-level2-tickmap-dynamic-funding/`](../2026-10-17-arbitrum-round12-level2-tickmap-dynamic-funding/00-tldr.md)

---

## Locked Sentence
The Arbitrum Autonomous Flashloan Engine successfully completes Round 13 by integrating Camelot v3 Algebra Integral and Uniswap v3 tick maps for fresh tokens (LINK, GMX), proving mathematically via closed-form liquid math why resting depth exhaustion causes negative profit, and executing a live 90.91%-allocated dynamic flash loan in block #515673996 with verified 100% capital preservation ($0.00 loss).
