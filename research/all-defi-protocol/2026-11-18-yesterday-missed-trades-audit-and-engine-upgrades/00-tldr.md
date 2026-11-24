# 00 - TL;DR: Yesterday (2026-11-17) Missed Trades Audit

## Executive Summary
A forensic query of the Morpho Blue indexer and on-chain receipts across all EVM networks for yesterday (full 24 hours of 2026-11-17) reveals **exactly 68 liquidations executed across the DeFi landscape**.

---

## 1. The Core Question: "Did We Miss Any Trade Yesterday?"

| Category | On-Chain Volume | Competitor Net PnL | Did We Execute? | Reason / Classification |
| :--- | :--- | :--- | :--- | :--- |
| **Base `cbXRP/USDC`** | 2 liquidations ($474.78 total debt) | **-$27.63 Net Loss** (Paid $75.11 gas) | ❌ Blocked | **Intentional Save:** Rejected by off-chain simulation shield due to negative EV. |
| **Robinhood Micro-Dust** | 14 liquidations ($0.01 to $1.54 debt) | +$0.05 to +$0.20 / trade | ❌ Ignored | **Intentional Filter:** Filtered by `$10.00` minimum debt threshold. |
| **Base `yoUSD/USDC`** | 2 liquidations ($841.63 & $562.11 debt) | **+$26.14 Net Profit** (+$13.72 & +$12.42) | ❌ Missed | **Real Miss:** Caused by stablecoin interest drift neglect & hardcoded fee 100. |
| **Arbitrum One** | 0 liquidations | $0.00 | N/A | No liquidations occurred on Arbitrum. |

---

## 2. Deep Dive: The Missed `yoUSD` Liquidations on Base

Two legitimate, highly profitable liquidations occurred on Base that our engine should have captured:

1. **Trade 1 (17:37:40 UTC):**
   - **Market:** `yoUSD/USDC` (LLTV: 91.5%)
   - **Borrower:** `0xB5BbbD06ee592b74cD02Fe5e9B2530f19B96bd66` *(Present in our registry!)*
   - **Repaid Debt:** **$841.63 USDC**
   - **Liquidator:** `0x5AC9bC14376BF2727C6211960Cf3cEC1e2f295bd` (Tx: `0x0c149e...`)
   - **Gross Liquidation Bonus:** ~$37.87 USD
   - **Gas Paid:** 0.007668 ETH ($24.15 USD at 28.85 gwei)
   - **Net Profit Captured by Competitor:** **+$13.72 USD**

2. **Trade 2 (18:43:16 UTC):**
   - **Market:** `yoUSD/USDC` (LLTV: 91.5%)
   - **Borrower:** `0x99917bCf84Bc3D846Dcb976e3f5cCc1d7329e28c` *(Present in our registry!)*
   - **Repaid Debt:** **$562.11 USDC**
   - **Liquidator:** `0x715A3219fE626e24Cd7325aC1d06008aB0eBbD47` (Tx: `0xdabff5...`)
   - **Gross Liquidation Bonus:** ~$25.29 USD
   - **Gas Paid:** 0.004086 ETH ($12.87 USD at 16.96 gwei)
   - **Net Profit Captured by Competitor:** **+$12.42 USD**

---

## 3. Why Our Sentinel Failed to Strike

```mermaid
flowchart TD
    subgraph "Root Cause 1: Static Stablecoin Assumption"
        A1["Borrower Ingested at HF 1.05"] --> A2["Oracle Price Ratio = livePrice / baselinePrice"]
        A2 -->|yoUSD is Pegged to $1.00| A3["Ratio = 1.00000 -> HF stays 1.05"]
        A3 --> A4["Sentinel NEVER queries on-chain position()"]
        A4 --> A5["Borrower interest accrues past 1.0000 undetected!"]
    end

    subgraph "Root Cause 2: Hardcoded Swap Venue"
        B1["Sentinel triggers liquidate()"] --> B2["Hardcoded: sellVenue 0 (Uniswap v3)"]
        B2 --> B3["Hardcoded: dexPoolFee 100 (0.01%)"]
        B3 --> B4["yoUSD trades on Aerodrome/Curve pool 0x464159..."]
        B4 --> B5["Uniswap v3 router reverts with transferF!"]
    end
```

---

## 4. Immediate Code Fixes Required
1. **Dynamic Interest Drift Polling for Stablecoin Pairs:**
   For stablecoin-collateralized markets (`yoUSD`, `spUSDG`, `sbUSDG`, `USDG`), do NOT rely solely on oracle price ratios. Calculate continuous interest accrual:
   $$\text{BorrowAssets}(t) = \text{BorrowShares} \times \frac{\text{TotalBorrowAssets}}{\text{TotalBorrowShares}}$$
   and poll on-chain positions every 60 seconds regardless of oracle movement.
2. **Dynamic Liquidity Pool Venue Resolution:**
   Replace hardcoded `sellVenue: 0` and `dexPoolFee: 100` with dynamic quoting across Uniswap v3 fee tiers (100, 500, 3000) and Aerodrome pools.
