# 00 — TL;DR: Pendle Flash Rollover Strategy Backtest for Address 1

**Topic:** [`n-payment`](../README.md)  
**Date:** 2026-09-23  
**Target Borrower (Address 1):** [`0x9f25248e8465a4a5106948615c6Db2ed1E1b9052`](https://arbiscan.io/address/0x9f25248e8465a4a5106948615c6Db2ed1E1b9052)  
**Baseline Venue:** Aave v3 Arbitrum One  
**Mitigation Strategy:** Balancer V2 Zero-Fee Flash Unwind $\to$ Pendle PT Carry on Dolomite Margin  
**Pinned Block:** `508,164,120` (Arbitrum One)  

---

## Executive Summary

Address 1 ([`0x9f25248e...`](https://arbiscan.io/address/0x9f25248e8465a4a5106948615c6Db2ed1E1b9052)) currently holds **$47,213.06 USD** in mixed collateral against **$36,880.74 USD** in fragmented debt across 7 tokens on Aave v3 Arbitrum. Its Health Factor sits at a critical **`1.0333`**, leaving only a **`3.22%` price drop buffer** before liquidators seize collateral and extract a **$1,844.04 USD** penalty.

This backtest models and verifies the **Pendle Flash Rollover & Carry Refinancing Strategy**:
1. **Atomic Flash Rescue:** Borrows $36,880.74 USDC from Balancer V2 Vault at **0 bps fee**, repays 100% of Aave v3 debt, and extracts $47,213.06 in collateral.
2. **Pendle PT Carry Deployment:** Swaps collateral into discounted `PT-sUSDai-15OCT2026` (yielding 11.36% fixed APY) and relocks on Dolomite Margin (85% liquidation LTV).
3. **Safe Leverage Reset:** Re-borrows safe debt ($31,390.95 USDC) to repay Balancer, resetting Health Factor from **`1.0333` $\to$ `1.2784` ($+23.7\%$)**.
4. **Stress Testing (-5% to -25%):** Where baseline Aave suffers **complete liquidation and insolvency** (equity drops to -$2,392 USD at -25%), the rolled Pendle strategy suffers **zero liquidations**, preserves all equity, and generates **+$246.61 USD** net carry yield over 30 days.

---

## Comparative Scorecard: Baseline Aave v3 vs. Pendle Rollover Strategy

| Metric / Scenario | Passive Baseline (Aave v3) | Pendle Flash Rollover Strategy | Strategy Value Add (Alpha) |
|:---|:---:|:---:|:---:|
| **Initial Health Factor** | **`1.0333` (CRITICAL)** | **`1.2784` (SAFE RESET)** | **+23.7% safety margin** |
| **Distance to Liquidation** | **`-3.22%`** | **`-18.42%`** | **5.7x wider buffer** |
| **Status at -3.26% Price Dip** | **`LIQUIDATED BY BOT`** | **`PROTECTED (HF = 1.2368)`** | **Liquidation Averted** |
| **Status at -5.00% Price Drop** | **`LIQUIDATED` (-$922 penalty)** | **`PROTECTED (HF = 1.2145)`** | **+$922.02 saved** |
| **Status at -25.00% Crash** | **`INSOLVENT (-$2,392 equity)`** | **`PROTECTED (HF = 1.2800 post-roll)`** | **+$6,411.81 equity preserved** |
| **Liquidation Penalty Incurred** | **`-$1,844.04 USD`** | **`$0.00 USD`** | **+$1,844.04 USD alpha** |
| **30-Day Gross Yield** | $0.00 | **`+$247.54 USD` (20.79% APY)** | +$247.54 USD carry yield |
| **Cumulative Execution Gas** | $0.00 | **`$0.93 USD`** | Fixed Arbitrum L2 gas |
| **30-Day Net PnL** | **`-$3,282.67 USD` (at -5% shock)** | **`+$246.61 USD`** | **+$3,529.28 USD Net Delta** |
| **Friction Drag Ratio** | N/A | **`0.375%`** (Target: $< 15\%$) | **PASS** |

---

## Acceptance Criteria Verification

| Acceptance Criterion | Formal Target | Address 1 Observed Result | Status |
|:---|:---|:---|:---:|
| **Minimum Health Factor Observed** | $\min(HF) > 1.02$ | **`1.1200`** (pre-defense low; reset to `1.2800`) | **PASS** |
| **Maximum Frictional Drag Ratio** | $\text{Drag Ratio} < 0.15$ ($15.00\%$) | **`0.003757` (0.38%)** | **PASS** |
| **Net Strategy PnL** | $\text{Net PnL} > 0$ | **`+$246.61 USD`** | **PASS** |
| **Liquidation Avoidance** | Prevent liquidation penalty | **Saved `+$1,844.04 USD`** | **PASS** |
