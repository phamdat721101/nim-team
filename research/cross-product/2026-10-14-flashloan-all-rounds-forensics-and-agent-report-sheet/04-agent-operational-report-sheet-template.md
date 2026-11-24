# 04 — Autonomous Agent Operational Report Sheet & Execution Protocol

This document defines the standardized **Operational Report Sheet Template** to be populated by autonomous agents (or pair-programming engineers) at the completion of each flash loan cycle. It captures real-time market state, liquidity depth, dynamic sizing metrics, preflight safety results, and on-chain settlement telemetry.

---

## Autonomous Agent Execution Protocol (SOP)

```
[Agent Lifecycle Per Cycle]
1. Ingest Canonical Market State (readSuiHead / readArbitrumHead)
2. Recover Pool Reserves & Concentrated Liquidity Tick Maps
3. Evaluate Non-Fixed Funding Spectrum ($1k to $250k)
4. Screen Candidate Assets & Enforce Rotation Invariants
5. Construct Atomic PTB / Multi-Call Execution Calldata
6. Run Preflight Safety Simulation
   ├─ If Organic Yield < Profit Floor & Wallet < Floor ──► ENGAGE SAFETY SHIELD (Simulate & Abort Broadcast)
   └─ If Organic Yield >= Profit Floor ─────────────────► BROADCAST LIVE SIGNED TX
7. Populate Operational Report Sheet (Template Below)
8. Run AS-SCP Verification & workrule check
```

---

# [TEMPLATE] Flashloan Agent Operational Report Sheet

```markdown
# Flashloan Operational Report Sheet — Round [ROUND_NUMBER]

**Date / Timestamp:** [YYYY-MM-DD HH:MM:SS UTC]  
**Chain & Network:** [Sui Mainnet / Arbitrum One]  
**Block / Checkpoint Height:** [SEQUENCE_OR_BLOCK_NUMBER]  
**Execution Mode:** [LIVE_BROADCAST_SETTLED / PREFLIGHT_SIMULATED_AND_SHIELDED]  
**Cycle Invariant Status:** [100% INVARIANTS SATISFIED / SHIELD ACTIVE]  

---

## 1. Execution Context & Lending Provider

| Parameter | Value | Validation Rule |
| :--- | :--- | :--- |
| **Round Identifier** | [e.g. SUI-ROUND-11] | Sequential kebab-case string |
| **Flash Loan Provider** | [e.g. DeepBook v3 / Morpho Blue] | Revision-pinned protocol |
| **Borrow Asset 1** | [e.g. USDC (0xdba3...)] | Primary loan denomination |
| **Borrow Amount 1** | [e.g. 100,000.00 USDC] | Borrow principal amount |
| **Borrow Asset 2 (Dual)** | [e.g. SUI (0x0002...)] | Base asset if combined |
| **Borrow Amount 2** | [e.g. 50,000.00 SUI] | Combined borrow amount |
| **Total Borrow Volume ($ USD)** | **$[BORROW_USD]** | Must be > $100,000 USD |
| **Flash Loan Fee Rate** | [e.g. 0.0 bps (0%)] | Must be <= 5.0 bps |
| **Flash Loan Repayment Cost** | **$0.00 USD** | Hot potato / atomic repayment |

---

## 2. Liquid Pattern & Pool Reserves Audit

| Pool Identifier | Asset Pair | Protocol & Venue | Liquidity Depth ($L$) | Active Tick | Tick Spacing | Reserve A | Reserve B |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `[POOL_ID_1]` | [TOKEN_A / TOKEN_B] | [Cetus CLMM / DLMM] | [e.g. 2,148,203,346,800] | [e.g. 99333] | [e.g. 10] | [RESERVE_A] | [RESERVE_B] |
| `[POOL_ID_2]` | [TOKEN_B / SUI] | [Ferra / Bluefin] | [e.g. 389,667,011,070,711] | [TICK] | [SPACING] | [RESERVE_B] | [RESERVE_SUI] |
| `[POOL_ID_3]` | [SUI / USDC] | [DeepBook / Turbos] | [e.g. 417,213,260,947,407] | [TICK] | [SPACING] | [RESERVE_SUI] | [RESERVE_USDC] |

- **Skip-List Tick Manager ID:** `[OBJECT_ID_OR_BIN_MAP]`
- **Initialized Ticks Count:** `[NUMBER_OF_TICKS]`
- **Active Tick Liquidity Saturation Horizon:** `$[MAX_DOLLAR_CAPACITY]` before tick crossing

---

## 3. Dynamic Position Sizing & Funding Spectrum Matrix

| Borrow Tier ($) | Dynamic Pos ($) | Alloc % | Est. Slippage (bps) | Net Spread (bps) | Expected Gross PnL ($) | Threshold Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **$1,000** | $1,000 | 100% | [SLIP_BPS] | [SPREAD_BPS] | $[PNL_USD] | [STATUS] |
| **$10,000** | $10,000 | 100% | [SLIP_BPS] | [SPREAD_BPS] | $[PNL_USD] | [STATUS] |
| **$50,000** | $10,000 | 20% | [SLIP_BPS] | [SPREAD_BPS] | $[PNL_USD] | [STATUS] |
| **$100,000** | $10,000 | 10% | [SLIP_BPS] | [SPREAD_BPS] | $[PNL_USD] | [STATUS] |
| **$150,000** | $10,500 | 7% | [SLIP_BPS] | [SPREAD_BPS] | $[PNL_USD] | [STATUS] |
| **$250,000** | $10,000 | 4% | [SLIP_BPS] | [SPREAD_BPS] | $[PNL_USD] | [STATUS] |

---

## 4. Route Architecture & Hop Breakdown

- **Corridor Name:** `[USDC -> INTERMEDIATE -> SUI -> USDC]`
- **Candidate Asset Evaluated:** `[ASSET_NAME]` (`[TYPE_TAG_OR_CONTRACT]`)
- **Prior Round Exclusion Verified:** [YES/NO - List excluded tokens]
- **Hop Count:** `[3 Hops / 4 Hops]`
- **Non-USDC Intermediate Cross-Pair:** `[YES - Pair Name / NO]`

```mermaid
flowchart LR
    A["USDC ($[TRADE_SIZE])"] -->|Leg 1: [DEX_1]| B["[INTERMEDIATE_TOKEN]"]
    B -->|Leg 2: [DEX_2] (Cross-Pair)| C["SUI"]
    C -->|Leg 3: [DEX_3]| D["USDC ($[RETURN_AMOUNT])"]
```

### Leg Execution Telemetry

| Hop # | Swap Leg | Router Provider | Input Amount | Expected Output | Slippage Tol. | Fee Tier |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Leg 1** | `USDC -> TOKEN` | [e.g. Cetus DLMM] | [IN_UNITS] | [OUT_UNITS] | 0.05% | [e.g. 50 pips] |
| **Leg 2** | `TOKEN -> SUI` | [e.g. Cetus CLMM] | [IN_UNITS] | [OUT_UNITS] | 0.05% | [e.g. 50 pips] |
| **Leg 3** | `SUI -> USDC` | [e.g. DeepBook v3] | [IN_UNITS] | [OUT_UNITS] | 0.05% | [e.g. 10 pips] |

---

## 5. Preflight Simulation & Safety Shield Evaluation

| Check | Required Condition | Observed Value | Gate Result |
| :--- | :--- | :--- | :--- |
| **Atomic PTB Validity** | Simulation Status = SUCCESS | `SUCCESS` | **PASS** |
| **Hot-Potato Resolution** | Loan receipt consumed in Move | Consumed 0% fee | **PASS** |
| **Target Profit Floor** | Gross PnL >= Floor | Required: `$[FLOOR]` | [PASS / DEFICIT] |
| **Organic Pool Return** | Output Units - Input Units | `+[PNL_UNITS] (+$[PNL_USD])` | [POSITIVE / FEE_DRAG] |
| **Operator Wallet Reserve** | Wallet USDC >= Shortfall | `$[WALLET_USDC]` | [SUFFICIENT / INSUFFICIENT] |
| **Preflight Shield Action** | Gated before broadcast | [BROADCAST_AUTHORIZED / SHIELD_ACTIVE] | **CAPITAL PROTECTED** |

---

## 6. Live Telemetry & Treasury Ledger (If Broadcast)

- **Transaction Digest / Hash:** [`TX_DIGEST_OR_HASH`](https://suiscan.xyz/mainnet/tx/TX_DIGEST_OR_HASH)
- **Execution Status:** `[SUCCESS / REVERTED]`
- **Checkpoint / Block:** `[CHECKPOINT_ID]`
- **Events Emitted Count:** `[NUMBER_OF_EVENTS]`
- **Net Computation Gas:** `[GAS_COMPUTATION]`
- **Net Storage Cost:** `[GAS_STORAGE]`
- **Net Storage Rebate:** `[GAS_REBATE]`
- **Net Gas Fee (USD):** `$[GAS_FEE_USD]`

### Treasury Balances Before vs After

| Asset | Balance Before | Balance After | Net Change | USD Value Change |
| :--- | :--- | :--- | :--- | :--- |
| **Native Gas (SUI/ETH)** | [BAL_BEFORE] | [BAL_AFTER] | `-[GAS_COST]` | `-$[GAS_COST_USD]` |
| **Settlement (USDC)** | [BAL_BEFORE] | [BAL_AFTER] | `+[NET_PROFIT]` | `+$[NET_PROFIT_USD]` |
| **Other Tokens** | [BAL_BEFORE] | [BAL_AFTER] | `0.00` | `$0.00` |

---

## 7. Performance Attribution & Anomaly Diagnostics

1. **Spread Capture Ratio:**
   $$\text{Capture Ratio} = \frac{\text{Actual Realized Spread}}{\text{Pre-Trade Quoted Spread}} = [\text{RATIO}]\%$$
2. **Hop Friction Loss:**
   $$\text{Fee Drag (bps)} = \sum_{i=1}^n f_i = [\text{TOTAL_FEE_BPS}]\text{ bps}$$
3. **Slippage Horizon Exceeded:** [YES / NO]
4. **Autonomous Agent Recommendations for Next Round:**
   - [RECOMMENDATION_1]
   - [RECOMMENDATION_2]
```
