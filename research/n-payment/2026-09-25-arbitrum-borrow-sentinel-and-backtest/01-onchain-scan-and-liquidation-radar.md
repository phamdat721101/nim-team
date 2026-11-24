# 01 — On-Chain Scan & Liquidation Radar (Arbitrum One)

**Topic:** [`n-payment`](../README.md)  
**Date:** 2026-09-25  
**Network:** Arbitrum One (Chain ID `42161`)  
**Scan Depth:** 100,000 blocks (`508,680,467` $\to$ `508,780,467`)  

---

## 1. Real-Time On-Chain Scanning Methodology

Using `payment-skill`'s Multicall3 pipeline, we ingested borrow, repay, collateral deposit, and liquidation events across the primary Arbitrum One credit markets:
1. **Aave v3 Pool:** [`0x794a61358D6845594F94dc1DB02A252b5b4814aD`](https://arbiscan.io/address/0x794a61358D6845594F94dc1DB02A252b5b4814aD)
2. **Aave v3 Protocol Data Provider:** [`0x69FA688f1Dc47d4B5d8029D5a35FB7a548310654`](https://arbiscan.io/address/0x69FA688f1Dc47d4B5d8029D5a35FB7a548310654)
3. **Dolomite Margin Protocol:** [`0x6Bd780E7fDf01D77e4d475c821f1e7AE05409072`](https://arbiscan.io/address/0x6Bd780E7fDf01D77e4d475c821f1e7AE05409072) (77 active markets)

```mermaid
flowchart TD
    A["Arbitrum One RPC (Block 508,780,467)"] --> B["Multicall3 Ingestion (100k Blocks)"]
    B --> C["Aave v3 getUserAccountData()"]
    B --> D["Dolomite Margin getAccountWei()"]
    C & D --> E["Sentinel Risk Engine"]
    E --> F{"Health Factor <= 1.15?"}
    F -- "No (HF > 1.15)" --> G["Safe Pool (Passive Monitor)"]
    F -- "Yes (HF <= 1.15)" --> H["High-Risk Liquidation Radar"]
    H --> I["Rank by Vulnerability & Liquidation Distance"]
```

### Mathematical Definitions

For every active borrow account, the Sentinel calculates:

1. **Composite Health Factor ($HF$):**
   $$HF = \frac{\sum_{i} (\text{Collateral}_i \times P_i \times LT_i)}{\sum_{j} (\text{Debt}_j \times P_j)}$$
   where $P$ is oracle price and $LT$ is liquidation threshold.

2. **Distance to Liquidation ($\Delta P_{\text{liq}}$):**
   $$\Delta P_{\text{liq}} = 1 - \frac{1}{HF}$$
   Represents the percentage drop in collateral value before the account becomes liquidatable ($HF \le 1.00$).

3. **Time-to-Drift ($TTL_{\text{drift}}$):**
   $$TTL_{\text{drift}} = \frac{HF - 1.00}{\text{Borrow APY}_{\text{weighted}} + \sigma_{\text{asset}} \sqrt{\Delta t}}$$
   Models how long before interest accrual and asset volatility push the account into liquidation.

---

## 2. Top Monitored High-Risk Accounts ($HF \le 1.15$)

| Rank | Account Address | Venue | Collateral (USD) | Debt (USD) | Health Factor ($HF$) | Buffer ($\Delta P_{\text{liq}}$) | Risk Classification |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **#1** | [`0x9f25248e8465...1E1b9052`](https://arbiscan.io/address/0x9f25248e8465a4a5106948615c6Db2ed1E1b9052) | Aave v3 | $47,213.06 | $36,880.74 | **`1.0333`** | **`3.22%`** | **IMMINENT LIQUIDATION** |
| **#2** | [`0xC358F7803a0a...Fe5e1624d`](https://arbiscan.io/address/0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d) | Aave v3 | $99,903.77 | $79,300.34 | **`1.0551`** | **`5.22%`** | **CRITICAL LIQUIDATION** |
| **#3** | [`0x76E4772d1743...44C2576aA`](https://arbiscan.io/address/0x76E4772d17437b3fFA7B241eD56644844C2576aA) | Dolomite | $99,330.70 | $75,000.00 | **`1.1257`** | **`11.17%`** | **MATURITY DRIFT (Oct 15)** |
| **#4** | [`0x2E4634304d58...1A442c1D`](https://arbiscan.io/address/0x2E4634304d58856D003545BADbfef5ec1A442c1D) | Aave v3 | $810,083.76 | $589,485.85 | **`1.1335`** | **`11.78%`** | **WHALE EXPOSURE** |

---

## 3. Deep-Dive: Target Account Address 2 (`0xC358F780...`)

Address 2 was selected as the primary target for backtesting due to its high institutional debt size ($79.3k), multi-token debt fragmentation, and extreme proximity to liquidation ($HF = 1.0551$, buffer of only $5.22\%$).

### Live Balance Sheet Breakdown (Block `508,780,467`)

```
========================================================================
Target Borrower : 0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d
Lending Protocol: Aave v3 Arbitrum (0x794a61358D6845594F94dc1DB02A252b5b4814aD)
========================================================================

1. COLLATERAL ASSETS:
   - WETH Collateral: 35.55 WETH ($93,825.18 USD @ $2,639.24/ETH)
   - USDC Collateral: 6,078.59 USDC ($6,078.59 USD @ $1.00)
   ---------------------------------------------------------------------
   TOTAL COLLATERAL : $99,903.77 USD
   Weighted Liq Thresh: 83.78%

2. BORROW DEBT ASSETS (Fragmented Across 3 Tokens):
   - USDC Debt      : 63,900.38 USDC ($63,900.38 USD)
   - WETH Debt      : 4.38 WETH      ($11,559.87 USD)
   - USDT Debt      : 3,840.09 USDT  ($3,840.09 USD)
   ---------------------------------------------------------------------
   TOTAL DEBT       : $79,300.34 USD

3. RISK PARAMETERS:
   - Initial Equity : $20,603.43 USD
   - Health Factor  : 1.0551
   - Distance to Liq: -5.22%
   - Liq Penalty    : 5.00% (Aave v3 liquidator incentive)
   - Est. Lost Cap  : $1,982.51 (penalty) + $1,582.94 (slippage) = $3,565.45
========================================================================
```

### The Debt Fragmentation Trap

A retail borrower attempting manual debt restructuring faces a severe **liquidation trap**:
1. To withdraw collateral and avoid liquidation, the borrower must first pay down debt.
2. The debt is split across **three different assets** (USDC, WETH, USDT).
3. The borrower has no spare capital outside the protocol to buy and repay these assets.
4. If the borrower tries to withdraw a small slice of collateral to sell for debt repayment, Aave's health factor check immediately reverts the transaction.
5. Consequently, the borrower is locked in place, waiting for liquidators to harvest their position.

This structural dead-end necessitates an **Atomic Flash Rollover Strategy**.
