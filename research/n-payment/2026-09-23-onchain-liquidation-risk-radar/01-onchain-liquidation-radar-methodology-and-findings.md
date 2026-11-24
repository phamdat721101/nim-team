# 01 — On-Chain Liquidation Radar Methodology & Findings

**Topic:** [`n-payment`](../README.md)  
**Session:** `2026-09-23-onchain-liquidation-risk-radar`  

---

## 1. On-Chain Scanning Methodology

To detect upcoming liquidations across DeFi lending protocols on Arbitrum One, the scanning engine executes a 3-step pipeline:

```mermaid
flowchart TD
    subgraph Step1 ["1. Event Filter (Arbitrum One, 100k Blocks)"]
        AaveLogs["Scan Aave v3 Pool<br>Borrow(reserve, user, onBehalfOf, amount...)"]
        DolomiteLogs["Scan Dolomite Margin<br>LogBorrow / LogDeposit / LogIndexUpdate"]
    end

    subgraph Step2 ["2. Account Extraction & Deduplication"]
        UniqueBorrowers["Unique Borrower Addresses<br>(168 unique accounts identified)"]
    end

    subgraph Step3 ["3. Atomic State & Reserve Resolution"]
        AaveData["getUserAccountData(borrower)<br>Collateral, Debt, Health Factor, LT"]
        DataProvider["getUserReserveData(asset, borrower)<br>WETH, WBTC, USDC, GHO, wstETH breakdown"]
    end

    Step1 --> Step2 --> Step3
    Step3 --> Radar["Liquidation Risk Matrix<br>(Ranked by HF & Time-to-Liquidation)"]
```

### 1.1 Contracts Queried
- **Aave v3 Pool (Arbitrum One):** `0x794a61358D6845594F94dc1DB02A252b5b4814aD`
- **Aave Protocol Data Provider:** `0x69FA688f1Dc47d4B5d8029D5a35FB7a548310654`
- **Dolomite Margin:** `0x6Bd780E7fDf01D77e4d475c821f1e7AE05409072`
- **Pendle Market (OCT2026):** `0xcbf629c8d396b1261f81f55175afa010e94787d8`

---

## 2. Liquidation Time Mathematical Derivations

The "upcoming liquidation time" ($TTL$) for an on-chain position is determined by three interacting factors:

### 2.1 Model 1: Interest Accrual Drift Time ($TTL_{\text{drift}}$)
Assuming prices remain constant, debt expands continuously at the variable borrow rate $r_{\text{borrow}}$, while collateral yields at $r_{\text{supply}}$:

$$HF(t) = \frac{\text{Collateral}_0 \times P_C \times e^{r_{\text{supply}} t} \times \text{LT}}{\text{Debt}_0 \times P_D \times e^{r_{\text{borrow}} t}} = HF_0 \times e^{-(r_{\text{borrow}} - r_{\text{supply}}) t}$$

Liquidation occurs when $HF(t) = 1.00$. Solving for $t$:

$$TTL_{\text{drift}} = \frac{\ln(HF_0)}{r_{\text{borrow}} - r_{\text{supply}}} \times 365\text{ days}$$

For Position 1 (`0x9f25248e...`) with $HF_0 = 1.0337$, $r_{\text{borrow}} = 5.8\%$, and $r_{\text{supply}} = 1.2\%$:

$$TTL_{\text{drift}} = \frac{\ln(1.0337)}{0.058 - 0.012} \times 365 = \frac{0.03314}{0.046} \times 365 \approx \mathbf{263\text{ days}}$$

### 2.2 Model 2: Price Volatility Distance to Liquidation ($\Delta P_{\text{liq}}$)
In crypto markets, price volatility operates orders of magnitude faster than interest rate drift. The percentage price drop in collateral that instantly causes liquidation is:

$$\Delta P_{\text{liq}} = 1 - \frac{1}{HF_0}$$

| Current Health Factor ($HF_0$) | Required Collateral Drop ($\Delta P_{\text{liq}}$) | Expected Horizon (Daily $\sigma_{\text{ETH}} \approx 3.2\%$) | Urgency Classification |
|:---:|:---:|:---:|:---:|
| **`1.0337`** | **`-3.26%`** | **$< 24$ Hours ($1.0 \times \sigma$)** | `CRITICAL` |
| **`1.0508`** | **`-4.84%`** | **$< 48$ Hours ($1.5 \times \sigma$)** | `CRITICAL` |
| **`1.0566`** | **`-5.36%`** | **$< 72$ Hours ($1.7 \times \sigma$)** | `CRITICAL` |
| **`1.0606`** | **`-5.72%`** | **$< 4$ Days** | `HIGH` |
| **`1.1038`** | **`-9.40%`** | **$< 7$ Days ($3.0 \times \sigma$)** | `HIGH` |
| **`1.1335`** | **`-11.78%`** | **$< 14$ Days** | `WHALE_MONITOR` |

### 2.3 Model 3: Fixed-Duration Maturity Expiration ($TTM$)
For positions collateralized by fixed-yield assets such as **Pendle PT** or **Notional fCash**:
- At maturity ($t = T_{\text{expiry}}$), the discount collapses to zero and secondary market AMM liquidity vanishes.
- If the position is not rolled into the next epoch before $TTM \le 24\text{ hours}$, oracles switch to post-maturity underlying redemption rates, and collateral liquidity for partial liquidations freezes.
- **Position 7 (`0x76E4772D...`):** $TTM = \mathbf{21.37\text{ days}}$ (Expires Oct 15, 2026).

---

## 3. Deep-Dive: Portfolio Anatomy of Top At-Risk Positions

### 3.1 Position 1: `0x9f25248e8465a4a5106948615c6Db2ed1E1b9052` (Most Critical)
- **Current Health Factor:** **`1.0337`** (Buffer: **3.26%**)
- **Total Collateral:** **$47,271.09 USD**
  - `WETH`: 7.9912 WETH ($21,401.59 USD) — *Collateral Enabled*
  - `WBTC`: 0.2526 WBTC ($15,913.80 USD) — *Collateral Enabled*
  - `USD₮0`: 4,502.58 USDT ($4,502.58 USD) — *Collateral Enabled*
  - `LINK`: 32.41 LINK ($356.51 USD) — *Collateral Disabled*
  - `weETH`: 0.000014 weETH — *Residual*
- **Total Debt:** **$36,912.76 USD**
  - `GHO`: 9,468.73 GHO ($9,468.73 USD)
  - `WETH`: 5.8024 WETH ($15,539.69 USD)
  - `wstETH`: 2.2783 wstETH ($7,597.02 USD)
  - `WBTC`: 0.0480 WBTC ($3,024.00 USD)
  - `DAI`: 205.34 DAI ($205.34 USD)
  - `USDC`: 45.65 USDC ($45.65 USD)
- **Vulnerability:** Cross-asset multi-token debt. If ETH strengthens against BTC or if USDT depegs by 3.3%, the position will be liquidated on Aave v3.

### 3.2 Position 3: `0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d` (High Notional)
- **Current Health Factor:** **`1.0566`** (Buffer: **5.36%**)
- **Total Collateral:** **$95,199.52 USD**
  - `WETH`: 35.165 WETH ($94,177.30 USD)
  - `USDC`: 1,058.64 USDC ($1,058.64 USD)
- **Total Debt:** **$75,622.07 USD**
  - `USDC`: 63,859.48 USDC ($63,859.48 USD)
  - `WETH`: 4.3827 WETH ($11,737.59 USD)
  - `USDT`: 30.04 USDT ($30.04 USD)
- **Vulnerability:** Highly leveraged classic ETH bull borrow ($63.8k USDC borrowed against 35.16 ETH). An ETH price drop from current **$2,678** to **$2,534** triggers immediate liquidation.

### 3.3 Position 11: `0x2E4634304d58856D003545BADbfef5ec1A442c1D` (Whale Risk)
- **Current Health Factor:** **`1.1335`** (Buffer: **11.78%**)
- **Total Collateral:** **$810,083.76 USD**
  - `WETH`: 226.095 WETH ($605,514.00 USD)
  - `USDC`: 204,805.70 USDC ($204,805.70 USD)
- **Total Debt:** **$589,485.85 USD**
  - `WETH`: 153.516 WETH ($411,137.00 USD)
  - `USDC`: 178,509.33 USDC ($178,509.33 USD)
- **Vulnerability:** Large liquidation volume. An 11.78% drop in ETH ($2,678 $\to$ $2,362) triggers liquidation auctions of up to **$589k**, causing local secondary market slippage on Arbitrum.
