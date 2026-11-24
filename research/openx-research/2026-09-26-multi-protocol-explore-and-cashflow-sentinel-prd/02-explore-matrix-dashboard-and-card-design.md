# 02 — Explore Matrix Dashboard & Card Design Specification

**Topic:** [`openx-research`](../README.md)  
**Date:** 2026-09-26  
**Product:** `openx-rollover` (`../../openx/openx-rollover`)  

---

## 1. UI Overview & Layout Hierarchy

The upgraded Explore Dashboard (`/explore`) serves as the **Position Discovery Radar**. It transforms raw on-chain borrow data into an interactive, multi-dimensional matrix where borrowers and liquidators can identify positions at risk of liquidation or positions bleeding cash-flow from negative carry:

```
┌───────────────────────────────────────────────────────────────────────────────┐
│ HEADER / TOP NAVIGATION                                                       │
│ [OpenX Roll-Over Sentinel]      [Dashboard]  [Explore]  [Simulate]  [Connect] │
├───────────────────────────────────────────────────────────────────────────────┤
│ HERO SECTION                                                                  │
│ EXPLORE / PUBLIC ON-CHAIN BORROW POSITIONS                                    │
│ "Find risk worth modelling. Turn debt into positive carry."                   │
│ [Input: 0x... EVM Address]                 [DISCOVER POSITIONS]               │
├───────────────────────────────────────────────────────────────────────────────┤
│ MATRIX CONTROLS & MULTI-PROTOCOL FILTER BAR                                   │
│ Protocols: [ALL] [Dolomite] [Morpho Blue] [Aave v3] [Silo v2]                │
│ Risk Tiers: [ALL] [Critical HF < 1.08] [Warning 1.08–1.20] [Healthy > 1.20]   │
│ Cash-Flow:  [ALL] [Positive Carry (+)] [Negative Bleed (-)]                   │
├───────────────────────────────────────────────────────────────────────────────┤
│ MULTI-MATRIX CARDS GRID                                                       │
│ ┌───────────────────────────┐ ┌───────────────────────────┐ ┌───────────────┐ │
│ │ DOLOMITE MARGIN · READY   │ │ AAVE V3 · READY           │ │ MORPHO BLUE   │ │
│ │ 0xC358...624d (Arbitrum)  │ │ 0x789a...bcde (Arbitrum)  │ │ 0x1234...5678 │ │
│ │ Collateral: $99,903 USDC  │ │ Collateral: $54,200 WETH  │ │ ...           │ │
│ │ Debt:       $79,300 USDC  │ │ Debt:       $45,000 USDC  │ │               │ │
│ │ HF: 1.0551 [CRITICAL]     │ │ HF: 1.1420 [WARNING]      │ │               │ │
│ │ Net Carry: +15.53% APY    │ │ Net Carry: -5.80% APY     │ │               │ │
│ │ Cash-Flow: +$399.57/mo    │ │ Cash-Flow: -$217.50/mo    │ │               │ │
│ │ Expiry: 19d (PT-sUSDai)   │ │ Expiry: Perpetual         │ │               │ │
│ │ [VIEW POSITION DOSSIER →] │ │ [VIEW POSITION DOSSIER →] │ │               │ │
│ └───────────────────────────┘ └───────────────────────────┘ └───────────────┘ │
└───────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Multi-Matrix Card Anatomical Breakdown

Each card in the explore grid communicates six essential data dimensions at a glance:

```
┌─────────────────────────────────────────────────────────────────────────┐
│ 1. PROTOCOL & PROVENANCE BADGE                                          │
│    [DOLOMITE MARGIN]  [ARBITRUM ONE]  [BLOCK #508,780,467]  [READY]     │
│    Borrower: 0xC358...624d (Masked public address)                      │
├─────────────────────────────────────────────────────────────────────────┤
│ 2. COLLATERAL & DEBT BREAKDOWN                                          │
│    Collateral: 100,576.93 PT-sUSDai ($99,903.77 USD)                   │
│    Debt:       79,300.34 USDC       ($79,300.34 USD)                    │
├─────────────────────────────────────────────────────────────────────────┤
│ 3. HEALTH & MARGIN RADAR                                                │
│    Health Factor:  1.0551  [CRITICAL: 5.22% buffer to liquidation]      │
│    Current LTV:    79.38%  |  Liquidation LTV: 85.00%                   │
│    Liquidation Price: $0.942 / PT  (Current Price: $0.993)              │
├─────────────────────────────────────────────────────────────────────────┤
│ 4. CASH-FLOW & NET CARRY METRICS                                        │
│    Collateral Yield: +15.53% APY  (PT pull-to-par accretion)            │
│    Borrow Drag:      -5.20% APY   (USDC borrow interest)                │
│    Net Carry:        +10.33% APY  (Positive Net Spread)                 │
│    Run-Rate Impact:  +$13.15 / day  |  +$399.57 / month                 │
├─────────────────────────────────────────────────────────────────────────┤
│ 5. MATURITY LIFECYCLE                                                   │
│    Asset: PT-sUSDai-15OCT2026                                           │
│    Maturity Clock: 19 days, 4 hours remaining                           │
├─────────────────────────────────────────────────────────────────────────┤
│ 6. ACTION FOOTER                                                        │
│    [VIEW POSITION DOSSIER & BACKTEST →] (Links to /positions/[id])      │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Card Visual States & Design System Tokens

The card styling follows the established brutalist/terminal aesthetic using high-contrast borders and functional color signals:

| Health Tier | Condition | Visual Indicator | Badge Style |
|---|---|---|---|
| **Critical** | $HF < 1.08$ | Crimson border (`#EF4444`), pulsing radar indicator | `CRITICAL RISK (≤ 8% BUFFER)` |
| **Warning** | $1.08 \le HF \le 1.20$ | Amber border (`#F59E0B`), steady warning badge | `ELEVATED RISK (8–20% BUFFER)` |
| **Healthy** | $HF > 1.20$ | Emerald border (`#10B981`), safe checkmark | `HEALTHY MARGIN (> 20% BUFFER)` |

### Cash-Flow Indicators:
- **Positive Carry (+)**: Emerald background tag (`+$399.57/mo`), indicating the position is earning net yield while holding borrow debt.
- **Negative Bleed (-)**: Rose background tag (`-$217.50/mo`), indicating debt interest exceeds collateral yield, bleeding equity daily.

---

## 4. Navigation & State Transition Contract

1. **Card Click Action**: Clicking anywhere on the card container transitions the user to `/positions/[id]` (passing the UUID snapshot ID).
2. **Persistence Guarantee**: If the snapshot already exists in the Postgres repository, `/positions/[id]` loads the stored immutable snapshot immediately.
3. **Deep Linking to Backtest**: Users seeking instant simulation can click `[QUICK SIMULATE]` which directly opens `/simulate/[positionId]`.
