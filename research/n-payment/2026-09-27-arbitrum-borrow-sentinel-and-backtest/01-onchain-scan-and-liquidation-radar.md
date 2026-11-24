# 01 — On-Chain Scan & Liquidation Radar (Arbitrum One)

**Topic:** [`n-payment`](../README.md)  
**Date:** 2026-09-27  
**Network:** Arbitrum One (Chain ID `42161`)  
**Scan Depth:** 100,000 blocks (`509,154,682` $\to$ `509,254,682`)  
**Pinned Block:** `509,254,682` (Nitro Sequencer Base Fee: `0.0201 Gwei`)  

---

## 1. Real-Time On-Chain Scanning Methodology

Using [`payment-skill`](file:///Users/phamdat/biz-team/bd-team/.agents/skills/n-payment/SKILL.md)'s Multicall3 ingestion pipeline, the Sentinel evaluated borrow positions across primary Arbitrum One credit markets:
1. **Aave v3 Pool:** [`0x794a61358D6845594F94dc1DB02A252b5b4814aD`](https://arbiscan.io/address/0x794a61358D6845594F94dc1DB02A252b5b4814aD)
2. **Aave v3 Protocol Data Provider:** [`0x69FA688f1Dc47d4B5d8029D5a35FB7a548310654`](https://arbiscan.io/address/0x69FA688f1Dc47d4B5d8029D5a35FB7a548310654)
3. **Dolomite Margin Protocol:** [`0x6Bd780E7fDf01D77e4d475c821f1e7AE05409072`](https://arbiscan.io/address/0x6Bd780E7fDf01D77e4d475c821f1e7AE05409072) (Market 60 Pendle PT-sUSDai)

```mermaid
flowchart TD
    A["Arbitrum One RPC (Block 509,254,682)"] --> B["Multicall3 Ingestion (100k Blocks)"]
    B --> C["Aave v3 getUserAccountData()"]
    B --> D["Dolomite Margin getAccountWei()"]
    C & D --> E["Sentinel Risk Engine"]
    E --> F{"Health Factor <= 1.15?"}
    F -- "No (HF > 1.15)" --> G["Safe Pool (Passive Monitor)"]
    F -- "Yes (HF <= 1.15)" --> H["High-Risk Liquidation Radar"]
    H --> I["Rank by Vulnerability & Liquidation Distance"]
```

### Mathematical Risk Formulation

For every active borrow position, the Sentinel calculates:

1. **Composite Health Factor ($HF$):**
   $$HF = \frac{\sum_{i} (\text{Collateral}_i \times P_i \times LT_i)}{\sum_{j} (\text{Debt}_j \times P_j)}$$
   where $P_i$ is oracle price and $LT_i$ is the liquidation threshold.

2. **Distance to Liquidation ($\Delta P_{\text{liq}}$):**
   $$\Delta P_{\text{liq}} = 1 - \frac{1}{HF}$$
   Represents the percentage drop in collateral value before the account becomes liquidatable ($HF \le 1.00$).

3. **Time-to-Drift ($TTL_{\text{drift}}$):**
   $$TTL_{\text{drift}} = \frac{HF - 1.00}{\text{Borrow APY}_{\text{weighted}} + \sigma_{\text{asset}} \sqrt{\Delta t}}$$
   Measures time until interest accrual and asset volatility push the account into liquidation.

---

## 2. Monitored High-Risk Accounts ($HF \le 1.15$)

| Rank | Account Address | Venue | Collateral (USD) | Debt (USD) | Health Factor ($HF$) | Buffer ($\Delta P_{\text{liq}}$) | Risk Classification |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **#1** | [`0x9f25248e8465...1E1b9052`](https://arbiscan.io/address/0x9f25248e8465a4a5106948615c6Db2ed1E1b9052) | Aave v3 | $46,601.12 | $37,060.29 | **`1.0227`** | **`2.22%`** | **IMMINENT LIQUIDATION** |
| **#2** | [`0xC358F7803a0a...Fe5e1624d`](https://arbiscan.io/address/0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d) | Aave v3 | $99,872.79 | $79,303.48 | **`1.0566`** | **`5.36%`** | **CRITICAL RISK** |
| **#3** | [`0x76E4772d1743...44C2576aA`](https://arbiscan.io/address/0x76E4772d17437b3fFA7B241eD56644844C2576aA) | Dolomite | $99,330.70 | $75,000.00 | **`1.1257`** | **`11.17%`** | **MATURITY DRIFT (Oct 15)** |
| **#4** | [`0x2E4634304d58...1A442c1D`](https://arbiscan.io/address/0x2E4634304d58856D003545BADbfef5ec1A442c1D) | Aave v3 | $814,043.08 | $592,239.82 | **`1.1338`** | **`11.80%`** | **CRITICAL RISK** |

---

## 3. Deep-Dive: Target Account Address 2 (`0xC358F780...`)

Address 2 was selected for detailed backtesting due to its high debt size ($79.3k), multi-token debt fragmentation, and extreme proximity to liquidation ($HF = 1.0566$, buffer of only $5.36\%$).

### Live Balance Sheet Breakdown (Block `509,254,682`)

```
========================================================================
Target Borrower : 0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d
Lending Protocol: Aave v3 Arbitrum (0x794a61358D6845594F94dc1DB02A252b5b4814aD)
========================================================================

1. COLLATERAL ASSETS:
   - WETH Collateral: 35.55 WETH ($93,794.20 USD @ live oracle)
   - USDC Collateral: 6,078.59 USDC ($6,078.59 USD @ $1.00)
   ---------------------------------------------------------------------
   TOTAL COLLATERAL : $99,872.79 USD
   Weighted Liq Thresh: 83.78%

2. BORROW DEBT ASSETS (Fragmented Across 3 Tokens):
   - USDC Debt      : 63,900.38 USDC ($63,900.38 USD)
   - WETH Debt      : 4.38 WETH      ($11,559.87 USD)
   - USDT Debt      : 3,840.09 USDT  ($3,840.09 USD)
   ---------------------------------------------------------------------
   TOTAL DEBT       : $79,303.48 USD

3. RISK PARAMETERS:
   - Initial Equity : $20,569.31 USD
   - Health Factor  : 1.0566
   - Distance to Liq: -5.36%
   - Liq Penalty    : 5.00% (Aave v3 liquidator incentive)
   - Est. Lost Cap  : $1,982.59 (penalty) + $1,586.07 (slippage) = $3,568.66 USD
========================================================================
```

### The Debt Fragmentation Trap

A retail or manual borrower attempting debt restructuring faces an unresolvable **liquidation trap**:
1. To withdraw collateral and avoid liquidation, the borrower must first pay down debt.
2. The debt is split across **three different assets** (USDC, WETH, USDT).
3. The borrower has no spare external liquidity to buy and repay these assets.
4. Any attempt to withdraw even $1 of collateral fails Aave's health factor check and reverts immediately.
5. Without flash liquidity, the borrower is locked in place, waiting for liquidators to harvest their position.
