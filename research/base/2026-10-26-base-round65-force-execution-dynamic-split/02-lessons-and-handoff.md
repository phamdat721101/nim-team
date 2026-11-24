# 02 — Lessons Learned & Handoff: Base Round 65

## 1. Synthesized Lessons & Failure Classifications

Round 65 executed an autonomous scan and simulation on **Base Mainnet** (OP Stack Layer-2, Chain ID `8453`, Block `#53117080`) under the operator directive: `follow '/prompt/flashloan-prompt.md' -> force trade no matter how much profit`.

The following causal lessons and invariants were formulated, verified, and cited from empirical on-chain tick-map and simulation evidence:

### Lesson 1: Trigger Dislocation Deficit at Rest
- **Identifier:** `BASE_R65_TRIGGER_DISLOCATION_DEFICIT`
- **Kind:** Observation (Active)
- **Statement:** On Base Mainnet WETH/USDC multi-tier pools, resting AMM equilibrium maintains a 13.53 bps (13-tick) spot gap, creating a -27 tick (-26.47 bps) deficit against the required 40-tick break-even threshold. Setting `minProfit = 0` cannot generate on-chain execution because resting swap fee tolls (35 bps) exceed the spot gap, causing a deterministic atomic deficit.
- **Evidence Reference:** [`trigger-dislocation-audit.json`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-26-base-round65-force-execution-dynamic-split/evidence/trigger-dislocation-audit.json).

### Lesson 2: Dual-Lender Solvency Invariance Across Fee Tiers
- **Identifier:** `BASE_R65_DUAL_LENDER_SOLVENCY_INVARIANCE`
- **Kind:** Observation (Active)
- **Statement:** Protocol solvency laws fail across both 0-fee (Balancer v2) and 5-fee (Aave v3) flashloan facilities under resting-state force execution: Balancer v2 suffers a -1.8818 WETH shortfall (`INSUFFICIENT_FUNDS_TO_REPAY`) while Aave v3 suffers a -1.9043 WETH shortfall (`FLASHLOAN_CANNOT_BE_REPAID`). Zero-fee flash loans cannot eliminate AMM swap fee tolls and quadratic slippage.
- **Evidence Reference:** [`forced-trade-simulation.json`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-26-base-round65-force-execution-dynamic-split/evidence/forced-trade-simulation.json).

### Lesson 3: Mandate-Absorption Sizing Mismatch
- **Identifier:** `BASE_R65_MANDATE_ABSORPTION_MISMATCH`
- **Kind:** Observation (Active)
- **Statement:** The $100k+ borrow mandate conflicts with the measured optimal back-run capacity ($2,000 to $42,000 USD) observed on dislocated pools; forcing a $104.5k borrow across resting liquidity pushes execution into uninitialized tick levels, accelerating quadratic slippage and ensuring callback repayment failure.
- **Evidence Reference:** [`trigger-dislocation-audit.json`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-26-base-round65-force-execution-dynamic-split/evidence/trigger-dislocation-audit.json).

### Lesson 4: Preflight Simulation Shield Essential for Force Directives
- **Identifier:** `BASE_R65_PREFLIGHT_SHIELD_PRESERVES_OPERATOR_GAS`
- **Kind:** Observation (Active)
- **Statement:** Local `eth_call` simulation intercepts atomic repayment failure off-chain, verifying that resting pools across fresh rotated assets (`PRIME`, `NORMIE`, `FOXY`, `BLUR`, `SPX`) incur fee and slippage deficits and preventing operator gas burn (preserving 100% of operator wallet capital, `0.000000 ETH`).
- **Evidence Reference:** [`delivery-verification.json`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-26-base-round65-force-execution-dynamic-split/evidence/delivery-verification.json).

---

## 2. Handoff State & Next Cycle Parameters

| Handoff Field | Value & State | Target Action |
| :--- | :--- | :--- |
| **Last Completed Round** | Round 65 (`base-r65`) | Fully committed to `.nim-memory` & dashboard |
| **Current Chain & Block** | Base Mainnet (`8453`), Block `#53117080` | Re-index on next round |
| **Excluded Assets Count** | **57 Tokens** (R50 through R65) | Maintain strict cooldown filter |
| **Fresh Target Candidates** | `PRIME`, `NORMIE`, `FOXY`, `BLUR`, `SPX` | Discover upcoming active pairs |
| **Lender Liquidity** | 19,373.49 WETH (~$45.0M USD) | Verified at Aave v3 Base |
| **Operator Wallet Balance** | `0.000000 ETH` | 100% Preserved ($0 gas spent) |
| **Recommended Strategy Shift** | Trigger-First Back-Run / Asymmetric Mempool | Focus on $\ge 40$-tick dislocation triggers |
