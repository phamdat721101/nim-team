# 02 — Lessons Learned & Handoff: Base Round 64

## 1. Synthesized Lessons & Failure Classifications

Round 64 executed an autonomous scan and simulation on **Base Mainnet** (OP Stack Layer-2, Chain ID `8453`, Block `#53117080`) under the operator directive: `follow '/prompt/flashloan-prompt.md' -> force trade no matter how much profit`.

The following causal lessons and invariants were formulated, verified, and cited from empirical on-chain tick-map and simulation evidence:

### Lesson 1: Protocol-Level Flashloan Solvency Law Overrides Software Hurdle
- **Identifier:** `BASE_R64_FLASHLOAN_SOLVENCY_INVARIANT`
- **Kind:** Observation (Active)
- **Statement:** In uncollateralized atomic flash loans on Aave v3 ([`0xa238dd80c259a72e81d7e4664a9801593f98d1c5`](https://basescan.org/address/0xa238dd80c259a72e81d7e4664a9801593f98d1c5)) and Balancer v2 on Base Mainnet, setting `minProfit = 0` under force-trade directives cannot force on-chain settlement: the protocol-level solvency law requires full principal repayment ($\text{balanceAfter} \ge \text{assetsBorrowed}$), causing circular resting AMM swaps with fee deficits to revert with `INSUFFICIENT_FUNDS_TO_REPAY` unless subsidized by caller collateral.
- **Evidence Reference:** [`forced-trade-simulation.json`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-26-base-round64-force-execution-dynamic-split/evidence/forced-trade-simulation.json).

### Lesson 2: Preflight Simulation Shield Essential for Force Directives
- **Identifier:** `BASE_R64_PREFLIGHT_SIMULATION_SHIELD`
- **Kind:** Observation (Active)
- **Statement:** Local preflight simulation (`eth_call`) with `minProfit = 0` intercepts atomic repayment failure off-chain, verifying that resting pools across fresh rotated assets incur fee and slippage deficits (-90.6 to -173.5 bps) and preventing operator gas burn (preserving 100% of operator wallet capital, `0.000000 ETH`).
- **Evidence Reference:** [`delivery-verification.json`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-26-base-round64-force-execution-dynamic-split/evidence/delivery-verification.json).

### Lesson 3: Resting AMM Trilemma & 40-Tick Break-Even Boundary
- **Identifier:** `BASE_R64_RESTING_TRILEMMA_ENTRY_GAP`
- **Kind:** Observation (Active)
- **Statement:** At resting state on Base Mainnet, the measured cross-pool price gap between Uniswap v3 5 bp and 30 bp pools is 13.53 bps (13 ticks) against a 35.0 bps swap fee toll, yielding a net spot deficit of -21.47 bps. A profitable back-run cannot emerge until an external trigger swap $\ge \$100\text{k}$ displaces the pool by $\ge 40\text{ ticks}$.
- **Evidence Reference:** [`price-gap-matrix.json`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-26-base-round64-force-execution-dynamic-split/evidence/price-gap-matrix.json).

### Lesson 4: Collateral Subsidy Requirement for Forced Non-Profitable Trades
- **Identifier:** `BASE_R64_COLLATERAL_SUBSIDY_REQUIREMENT`
- **Kind:** Inference (Provisional)
- **Statement:** Provisional: Executing a non-profitable circular flash loan on Base under an explicit force-trade directive requires the caller wallet to pre-fund an escrow subsidy equal to $\max(0, \text{Fee\_Toll} + \text{Slippage})$ to satisfy the atomic callback repayment check. Requires explicit human owner approval before procedural reuse.
- **Evidence Reference:** [`forced-trade-simulation.json`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-26-base-round64-force-execution-dynamic-split/evidence/forced-trade-simulation.json).

---

## 2. Handoff State & Next Cycle Parameters

| Handoff Field | Value & State | Target Action |
| :--- | :--- | :--- |
| **Last Completed Round** | Round 64 (`base-r64`) | Fully committed to `.nim-memory` & dashboard |
| **Current Chain & Block** | Base Mainnet (`8453`), Block `#53117080` | Re-index on next round |
| **Excluded Assets Count** | **52 Tokens** (R50 through R64) | Maintain strict cooldown filter |
| **Fresh Target Candidates** | `PEPE`, `FRIEND`, `BASED`, `TALENT`, `SCALE` | Discover upcoming active pairs |
| **Lender Liquidity** | 19,373.49 WETH (~$45.0M USD) | Verified at Aave v3 Base |
| **Operator Wallet Balance** | `0.000000 ETH` | 100% Preserved ($0 gas spent) |
| **Recommended Strategy Shift** | Trigger-First Back-Run / Asymmetric Mempool | Focus on $\ge 40$-tick dislocation triggers |
