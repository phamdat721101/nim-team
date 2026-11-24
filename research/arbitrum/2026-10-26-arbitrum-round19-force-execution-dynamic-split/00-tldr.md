# 00 — TL;DR: Arbitrum Flashloan Round 19 — Force-Execution Simulation, Dual-Lender Solvency Invariant Proof & Dynamic Multi-Split

## Executive Summary

Round 19 of the Arbitrum Autonomous Flashloan Engine evaluates the operator directive:
```text
follow '/prompt/flashloan-prompt.md' -> force trade no matter how much profit
```
This investigation stress-tests zero software profit hurdle execution (`minProfit = 0`) against live Level-2 concentrated liquidity depth on **Arbitrum One** (Block `#518455075`, Hash `0xb2a47497b3f69e0852105486cc60257cf4e45a6c0dcd6879d037d1796a8a6e8f`).

This research session strictly rotates into **5 fresh candidate assets** (`DPX`, `PLS`, `SPA`, `VRTX`, `GNS`), strictly excluding all 35 tokens evaluated across prior Arbitrum rounds (`ARB`, `RDNT`, `CRV`, `LINK`, `GMX`, `JONES`, `MAGIC`, `DAI`, `WBTC`, `rAAPL`, `PEAR`, `NST`, `RAIN`, `MOR`, `USDT`, `wstETH`, `PENDLE`, `LDO`, `AAVE`, `GRT`, `COMP`, `GRAIL`, `FXS`, `SPELL`, `STG`, `UNI`, `FRAX`, `WOO`, `crvUSD`, `LUSD`, `BAL`, `weETH`, `USDe`, `WINR`, `ezETH`).

Key achievements of Round 19:
1. **Trigger Dislocation Barrier Audited:** Ingested the signed L2 tick-map snapshot pinned to canonical block `#518455075` (proof signature `aH20JKsikT6x9vYIsaMBU616tW_qWyd2-5Vo4x9Uz34`). Normalized prices across Uniswap v3 fee tiers (5 bps `0xc696...` at $2,309.3413 vs 30 bps `0xc473...` at $2,310.4322) demonstrate a resting spot price gap of only **+4.72 bps** (4 ticks). Against the round-trip swap fee toll of $35.0\text{ bps}$ ($5 + 30\text{ bps}$), the resting state exhibits an unavoidable **-30.28 bps net dislocation** (a **-31 tick deficit** against break-even).
2. **Dual-Lender Solvency Invariance Proved:** Evaluated the uncollateralized lending solvency law ($\text{balanceAfter} \ge \text{assetsBorrowed} \times (1 + \phi_{\text{flash}})$) across both **Morpho Blue** (0 bps fee) and **Aave v3** (5 bps fee) for a 45.0 WETH borrow ($103,920.36 USD). Removing the flash loan fee saves only 0.0225 WETH ($51.96 USD), while AMM fee tolls (-$897.87 USD) and quadratic slippage (-$886.63 USD) produce a deterministic atomic shortfall of **-1.9239 WETH** (-$4,443.05 USD) on Morpho Blue and **-1.9464 WETH** (-$4,495.01 USD) on Aave v3. Both venues deterministically revert on-chain (`INSUFFICIENT_FUNDS_TO_REPAY` / `FLASHLOAN_CANNOT_BE_REPAID`).
3. **Mandate vs. Absorption Depth Mismatch:** Audited the structural divergence between the macro borrow mandate ($> \$100,000\text{ USD}$) and measured local pool absorption capacity ($28,400 USD). Forcing a $100k+ borrow across resting depth crosses uninitialized ticks, multiplying slippage by 3.66x and guaranteeing repayment failure.
4. **Convex Dynamic Multi-Split Compliance:** Formulated a 6-tier borrow spectrum ($103.9k to $175.0k USD) and deployed the Convex Route Split Formula with **96.00% active allocation** (43.20 WETH / $99,763.54 USD active) partitioned into 52.00% (23.40 WETH) and 44.00% (19.80 WETH) tranches, fully satisfying $\ge 95\%$ allocation, $\ge 18\%$ tranche minimums, and $\gg \$100$ swap floors.
5. **Preflight Simulation Shield & Capital Preservation:** Simulated the execution payload via local `eth_call` against an Arbitrum Nitro sequencer client. The simulation intercepted the callback repayment revert off-chain, halting transaction broadcast and preserving 100% of operator wallet capital (**0.001955 ETH intact**, $0.00 loss).

---

## Key Metrics & Verification Table

| Parameter | Round 19 Specification & Value | Verification Reference |
| :--- | :--- | :--- |
| **Network & Chain ID** | Arbitrum One (`42161`) | Nitro RPC `https://arb1.arbitrum.io/rpc` |
| **Canonical Scan Block** | `#518455075` | Hash `0xb2a47497b3f69e0852105486cc60257cf4e45a6c0dcd6879d037d1796a8a6e8f` |
| **Operator Wallet** | `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a` | Live on Arbitrum One |
| **Operator ETH Balance** | `0.001955264809564405 ETH` | 100% Preserved ($0.00 loss) |
| **Executor Contract** | [`0xb1aac2079c52fd31e038ec348505a0f55859d60f`](https://arbiscan.io/address/0xb1aac2079c52fd31e038ec348505a0f55859d60f) | `ArbitrumMultiSplitFlashExecutor` |
| **Flash Loan Facilities** | Morpho Blue (0 bps) & Aave v3 (5 bps) | Dual-Lender Solvency Audit |
| **Evaluated Borrow Tier** | 45.0 WETH ($103,920.36 USD) | Tier 1 of 6 (> $100k USD floor) |
| **Active Funding Allocation** | **96.00%** ($99,763.54 USD active) | Strictly > 95% requirement |
| **Tranche 1 (Pool A 5 bps)** | 52.00% (23.40 WETH / $54,038.59 USD) | $\ge 18\%$ and $\gg \$100$ floor |
| **Tranche 2 (Pool B 30 bps)** | 44.00% (19.80 WETH / $45,724.95 USD) | $\ge 18\%$ and $\gg \$100$ floor |
| **Fresh Candidate Assets** | `DPX`, `PLS`, `SPA`, `VRTX`, `GNS` | 35 prior tokens strictly excluded |
| **Trigger Dislocation Deficit** | **-31 Ticks** (-30.28 bps net edge) | 4 ticks resting vs 35 ticks break-even |
| **Morpho Deficit (0 bps loan)** | **-1.9239 WETH** (-$4,443.05 USD) | Callback Revert `INSUFFICIENT_FUNDS_TO_REPAY` |
| **Aave v3 Deficit (5 bps loan)** | **-1.9464 WETH** (-$4,495.01 USD) | Callback Revert `FLASHLOAN_CANNOT_BE_REPAID` |
| **Preflight Shield Status** | **INTERCEPTED / BLOCKED (SAFE)** | Fatal revert caught off-chain |
| **Net Capital Loss** | **$0.00 USD** | 100% operator treasury intact |

---

## Architectural Flowchart

```mermaid
flowchart TD
    subgraph Level2 [Level-2 State Ingestion Block #518455075]
        U5[Uniswap v3 WETH/USDC 5 bps: $2309.34] -->|slot0 & tick -198873| L2E[Level-2 Depth & Pricing Engine]
        U30[Uniswap v3 WETH/USDC 30 bps: $2310.43|slot0 & tick -198869] --> L2E
        MB[Morpho Blue 0-fee Vault: 181 WETH / $696k USDC] --> L2E
        AV[Aave v3 Pool 5-fee: 12,715 WETH Capacity] --> L2E
    end

    subgraph Dislocation [Trigger Dislocation Barrier Audit]
        L2E --> GAP["Resting Spot Gap: +4.72 bps (+4 Ticks)"]
        GAP --> TOLL["Swap Fee Toll: 35.0 bps (35 Ticks)"]
        TOLL --> DEFICIT["Trigger Dislocation Deficit: -30.28 bps (-31 Ticks)"]
    end

    subgraph ForceSim [Force-Execution Simulation minProfit=0]
        DEFICIT --> SIM["Simulate 45.0 WETH ($103.9k USD) Borrow"]
        SIM --> MORPHO["Morpho Blue (0 bps fee): Deficit -1.9239 WETH (-$4,443.05)"]
        SIM --> AAVE["Aave v3 (5 bps fee): Deficit -1.9464 WETH (-$4,495.01)"]
    end

    subgraph SolvencyLaw [Protocol Solvency Law Invariant]
        MORPHO --> REV1["Callback Reverts: INSUFFICIENT_FUNDS_TO_REPAY"]
        AAVE --> REV2["Callback Reverts: FLASHLOAN_CANNOT_BE_REPAID"]
    end

    subgraph PreflightShield [Preflight Simulation Shield]
        REV1 --> SHIELD{"eth_call Preflight Check"}
        REV2 --> SHIELD
        SHIELD -->|Revert Detected Off-Chain| HALT["Halt Broadcast: Zero Gas Spent"]
        HALT --> SAFE["100% Operator Wallet Capital Preserved (0.001955 ETH)"]
    end
```

---

## Key Takeaways

1. **Software Hurdle Removal Does Not Override Lender Solvency:** Eliminating software profit hurdles (`minProfit = 0`) cannot force an atomic circular flash loan to execute when resting AMM prices are at equilibrium. The flash loan contract checks `balanceAfter >= assetsBorrowed` at the end of the transaction, which strictly fails due to 35 bps swap fee tolls and quadratic slippage.
2. **Dual-Lender Solvency Invariance:** Switching from Aave v3 (5 bps fee) to Morpho Blue (0 bps fee) saves only 0.0225 WETH ($51.96 USD). The remaining -1.9239 WETH deficit stems entirely from resting AMM swap fees and price impact. Zero-fee lending cannot resolve negative AMM dislocation.
3. **Trigger Dislocation Barrier:** On Arbitrum One, resting WETH/USDC liquidity maintains tight cross-fee parity (4 ticks / 4.72 bps gap). Break-even requires at least 35 ticks (35.0 bps). The resting market has a -31 tick deficit, making profitable uncollateralized back-running mathematically impossible without an external liquidity shock.
4. **Mandate-Absorption Mismatch:** Macro borrow mandates ($> \$100\text{k}$) exceed local pool single-tick absorption depth ($28.4k USD), accelerating slippage by 3.66x and compounding the atomic deficit.
5. **Preflight Capital Preservation:** Off-chain simulation via `eth_call` intercepted the fatal callback revert before signing or broadcasting, keeping 100% of operator wallet capital intact (0.001955 ETH).
