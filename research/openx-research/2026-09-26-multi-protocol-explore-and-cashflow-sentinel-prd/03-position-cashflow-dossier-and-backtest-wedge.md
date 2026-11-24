# 03 — Position Cash-Flow Dossier & Backtest Wedge Specification

**Topic:** [`openx-research`](../README.md)  
**Date:** 2026-09-26  
**Product:** `openx-rollover` (`../../openx/openx-rollover`)  

---

## 1. The Position Detail View (`/positions/[id]`)

When a user clicks any card from the Explore Dashboard, they arrive at the **Position Dossier**. This page provides institutional clarity into the position's exact economic health before any simulation or transaction is initiated:

```
┌───────────────────────────────────────────────────────────────────────────────┐
│ POSITION DOSSIER: DOLOMITE MARGIN · 0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d │
│ Block: #508,780,467 · Arbitrum One · Snapshot: Validated [READY]              │
├───────────────────────────────────────────────────────────────────────────────┤
│ SECTION 1: CORE POSITION SUMMARY                                              │
│ Collateral: $99,903.77 USD  |  Debt: $79,300.34 USD  |  Net Equity: $20,603.43  │
├───────────────────────────────────────────────────────────────────────────────┤
│ SECTION 2: CASH-FLOW & CARRY RUN-RATE (THE INCOME ENGINE)                     │
│ ┌───────────────────────┐ ┌───────────────────────┐ ┌───────────────────────┐ │
│ │ COLLATERAL YIELD      │ │ BORROW LIABILITY      │ │ NET CARRY SPREAD      │ │
│ │ +15.53% APY           │ │ -5.20% APY            │ │ +10.33% Net APY       │ │
│ │ (PT-sUSDai pull-to-par)│ │ (USDC variable rate)  │ │ (Positive Carry Yield)│ │
│ │ +$15,515.05 / year    │ │ -$4,123.62 / year     │ │ +$11,391.43 / year    │ │
│ └───────────────────────┘ └───────────────────────┘ └───────────────────────┘ │
│ Projected Cash Flow:  +$31.21 / day   |   +$949.28 / month                     │
│ Cash-Flow Drag Ratio: 26.58% (Borrow interest consumes 26.58% of gross yield) │
├───────────────────────────────────────────────────────────────────────────────┤
│ SECTION 3: LIQUIDATION RADAR & MARGIN BUFFER                                  │
│ • Health Factor:         1.0551  [CRITICAL PROXIMITY]                         │
│ • Current LTV:           79.38%                                               │
│ • Liquidation LTV (LLTV): 85.00%                                              │
│ • Safety Buffer:         5.22% ($4,171.18 USD price drop to liquidation)      │
│ • Current PT Price:      $0.993307 USD                                        │
│ • Liquidation Price:     $0.941640 USD                                        │
│ • Shock Tolerance:       -5.72% market drop triggers immediate liquidation    │
│ • Oracle Age:            142 seconds (Source: Pendle TWAP 900s, OK)           │
├───────────────────────────────────────────────────────────────────────────────┤
│ SECTION 4: MATURITY ACCELERATION & EXPIRY CLOCK                               │
│ • Asset:                 PT-sUSDai-15OCT2026 (Pendle Principal Token)         │
│ • Expiry Date:           October 15, 2026 00:00:00 UTC                        │
│ • Time-to-Maturity:      19 days, 4 hours, 12 minutes                         │
│ • Post-Expiry Warning:   At maturity, PT yield ceases (APY -> 0.00%). Debt    │
│                          interest continues, flipping net carry to -5.20% APY.│
├───────────────────────────────────────────────────────────────────────────────┤
│ SECTION 5: THE ACTION WEDGE — RUN ROLL-OVER BACKTEST                          │
│ "Simulate atomic Balancer V2 flash rollover: reset HF to 1.28 and preserve    │
│  +$399.57/mo net carry with zero upfront capital."                            │
│                                                                               │
│ [CONFIGURE & RUN READ-ONLY BACKTEST →]                                        │
└───────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Cash-Flow Breakdown & Mathematical Formulations

To ensure institutional credibility, the Cash-Flow engine exposes four key formulas:

### 2.1. Gross Collateral Yield (Annualized)
For fixed-maturity Pendle Principal Tokens (PT):
$$\text{Collateral APY} = \left(\frac{\text{Face Value}}{\text{Current Market Price}} - 1\right) \times \left(\frac{365}{\text{Days Remaining}}\right)$$
$$\text{Gross Collateral Yield USD} = \text{Collateral USD} \times \text{Collateral APY}$$

### 2.2. Borrow Liability Drag (Annualized)
$$\text{Borrow Drag USD} = \text{Debt USD} \times \text{Borrow Rate APY}$$

### 2.3. Net Carry Yield Spread
$$\text{Net Carry APY} = \frac{\text{Gross Collateral Yield USD} - \text{Borrow Drag USD}}{\text{Collateral USD}}$$

### 2.4. Projected Cash-Flow Run-Rate
$$\text{Daily Net Cash Flow USD} = \frac{\text{Gross Collateral Yield USD} - \text{Borrow Drag USD}}{365}$$
$$\text{Monthly Net Cash Flow USD} = \text{Daily Net Cash Flow USD} \times 30.4167$$

---

## 3. What Happens When Using the Roll-Over Service

When the user clicks **`[CONFIGURE & RUN READ-ONLY BACKTEST]`**, the system models the canonical **12-step atomic transaction DAG** via an Anvil fork simulation:

```
┌───────────────────────────────────────────────────────────────────────────────┐
│                      ATOMIC FLASH ROLL-OVER DAG (1 BLOCK)                     │
│                                                                               │
│ 1. Borrow Flash Loan       → Balancer V2 Vault: $79,300.34 USDC @ 0 bps ($0 fee)│
│ 2. Permissionless Repay    → Aave v3 Pool: Repay fragmented debt to $0.00     │
│ 3. Collateral Extraction   → Withdraw $99,903.77 collateral (WETH/USDC)       │
│ 4. Yield Restructuring     → Swap via Pendle Router into PT-sUSDai-15OCT2026  │
│ 5. Deposit Super-Collateral→ Deposit PT into Dolomite Margin (Market 60)      │
│ 6. Conservative Re-Borrow  → Borrow $66,342.35 USDC from Dolomite @ 70% LTV   │
│ 7. Repay Flash Loan        → Repay Balancer V2 Vault ($79,300.34 USDC)        │
│ 8. Health Factor Reset     → HF moves from 1.0551 to 1.2800 (Target >= 1.25)  │
└───────────────────────────────────────────────────────────────────────────────┘
```

### Before vs. After Roll-over Comparative Scorecard

| Metric | Before Roll-Over (Baseline) | After Roll-Over (Engine Strategy) | Delta / Economic Impact |
|---|---|---|---|
| **Health Factor ($HF$)** | `1.0551` (Critical) | `1.2800` (Safe) | **+21.3% safety margin** |
| **Liquidation Price** | `$0.9416` (-5.72% drop) | `$0.7650` (-23.0% drop) | **4x wider shock defense** |
| **Net Carry APY** | `-5.20%` (Equity Bleed) | `+10.33%` (Positive Carry) | **+15.53% APY turnaround** |
| **Monthly Net PnL** | `-$343.63 / month` | `+$399.57 / month` | **+$743.20 / mo swing** |
| **Flash Loan Fee** | $71.37 (Aave 9 bps) | **$0.00 (Balancer 0 bps)** | **100% flash fee saved** |
| **Borrower Capital Required** | $79,300.34 (impossible) | **$0.00 (Zero Capital)** | **100% capital efficiency** |
| **Execution Drag** | N/A (Liquidated) | `0.237%` ($236.80) | Well within the `< 15%` limit |

---

## 4. The Action Trigger Contract

Clicking the simulation button navigates to `/simulate/[positionId]` with query parameters:
- `protocol=dolomite_margin`
- `targetMarket=arb-dolomite-pendle-usdc`
- `triggerHf=1.12`
- `targetLtv=7000` (70%)
- `maxSlippage=20` (20 bps)

This bridges the gap between passive position exploration and verifiable financial execution without violating the read-only security boundary.
