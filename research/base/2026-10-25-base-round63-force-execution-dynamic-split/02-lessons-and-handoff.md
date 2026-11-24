# 02 — Lessons Learned & Handoff: Base Round 63

## 1. Synthesized Lessons & Failure Classifications

Round 63 executed an autonomous scan and simulation on **Base Mainnet** (OP Stack Layer-2, Chain ID `8453`) under the operator directive: `follow '/prompt/flashloan-prompt.md' -> force trade no matter how much profit`.

The following causal lessons and invariants were formulated, verified, and cited from empirical on-chain simulation evidence:

### Lesson 1: Protocol-Level Flashloan Solvency Law Overrides Software Hurdle
- **Identifier:** `BASE_R63_FLASHLOAN_SOLVENCY_INVARIANT`
- **Kind:** Observation (Active)
- **Statement:** In uncollateralized atomic flash loans on Balancer v2 ([`0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb`](https://basescan.org/address/0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb)) on Base Mainnet, setting `minProfit = 0` under force-trade directives cannot force on-chain execution: the protocol-level solvency law requires full principal repayment ($\text{balanceAfter} \ge \text{assetsBorrowed}$), causing circular resting AMM swaps with fee deficits to revert with `INSUFFICIENT_FUNDS_TO_REPAY` unless subsidized by caller collateral.
- **Evidence Reference:** [`forced-trade-simulation.json`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-25-base-round63-force-execution-dynamic-split/evidence/forced-trade-simulation.json).

### Lesson 2: Preflight Simulation Shield Essential for Force Directives
- **Identifier:** `BASE_R63_PREFLIGHT_SIMULATION_SHIELD`
- **Kind:** Observation (Active)
- **Statement:** Local `eth_call` preflight simulation with `minProfit = 0` accurately intercepts atomic repayment failure off-chain, verifying that resting pools across fresh assets (`BUILD`, `BALD`, `ZRO`, `EXTRA`, `UNIDX`) incur -75.4 to -118.2 bps net deficit and preventing operator gas burn (preserving 100% of operator wallet capital, `0.002315 ETH`).
- **Evidence Reference:** [`delivery-verification.json`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-25-base-round63-force-execution-dynamic-split/evidence/delivery-verification.json).

### Lesson 3: Convex Split Invariance Under Forced Directives
- **Identifier:** `BASE_R63_CONVEX_SPLIT_INVARIANCE_UNDER_FORCE`
- **Kind:** Observation (Active)
- **Statement:** Convex Route Split Formula allocating 96.00% of 45.0 WETH borrow funding across 52% and 44% pool legs minimizes marginal slippage $d\kappa/dS$, but total concave swap fee tolls ($\ge 60\text{ bps}$) remain invariant to splitting, confirming that multi-pool routing cannot force profitability without exogenous mispricing.
- **Evidence Reference:** [`independent-split-quotes.json`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-25-base-round63-force-execution-dynamic-split/evidence/independent-split-quotes.json).

### Lesson 4: Collateral Subsidy Requirement for Forced Non-Profitable Trades
- **Identifier:** `BASE_R63_COLLATERAL_SUBSIDY_REQUIREMENT`
- **Kind:** Inference (Provisional)
- **Statement:** Provisional: Executing a non-profitable circular flash loan on Base under an explicit force-trade directive requires the caller wallet to pre-fund an escrow subsidy equal to $\max(0, \text{Fee\_Toll} + \text{Slippage})$ to satisfy Balancer v2's atomic callback repayment check. Requires explicit human owner approval before procedural reuse.
- **Evidence Reference:** [`scan-results.json`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-25-base-round63-force-execution-dynamic-split/evidence/scan-results.json).

---

## 2. Handoff State & Next Cycle Parameters

| Handoff Field | Value & State | Target Action |
| :--- | :--- | :--- |
| **Last Completed Round** | Round 63 (`base-r63`) | Fully committed to `.nim-memory` & dashboard |
| **Current Chain & Block** | Base Mainnet (`8453`), Block `#53077590` | Re-index on next round |
| **Excluded Assets Count** | **47 Tokens** (R50 through R63) | Maintain strict cooldown filter |
| **Fresh Target Candidates** | `PEPE`, `FRIEND`, `BASED`, `TALENT`, `SCALE` | Discover upcoming active pairs |
| **Lender Liquidity** | 84,035.26 WETH / $242.76M USDC | Verified at Balancer v2 Vault |
| **Operator Wallet Balance** | `0.0023146053174025 ETH` / `0.000000 USDC` | 100% Preserved |
| **Recommended Strategy Shift** | Liquidations / Asymmetric Mempool Arbitrage | Focus on exogenous price shock triggers |
