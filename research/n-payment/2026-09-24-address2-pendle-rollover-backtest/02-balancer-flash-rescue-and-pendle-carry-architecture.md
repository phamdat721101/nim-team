# 02 — Balancer Flash Rescue & Pendle Carry Architecture

**Topic:** [`n-payment`](../README.md)  
**Session:** `2026-09-24-address2-pendle-rollover-backtest`  

---

## 1. The Pendle Flash Rollover Architecture

To rescue Address 2 from imminent liquidation without requiring external capital injection, the strategy orchestrates an atomic refinancing transaction using a **Balancer V2 Flash Loan**:

```mermaid
sequenceDiagram
    autonumber
    participant Sentinel as Sentinel Bot / Keeper
    participant Balancer as Balancer V2 Vault (0xBA12...)
    participant Aave as Aave v3 Pool (0x794a...)
    participant Uniswap as DEX Aggregator (Uniswap / 1inch)
    participant Pendle as Pendle AMM (0xcbf6...)
    participant Dolomite as Dolomite Margin (0x6Bd7...)

    Sentinel->>Balancer: flashLoan(recipient, tokens=[USDC], amount=75,689.32 USDC)
    Balancer->>Sentinel: transfer(75,689.32 USDC)
    Note over Sentinel: Convert USDC to debt mix via 1inch
    Sentinel->>Aave: repay() 100% all 3 debts ($75,689.32)
    Note over Aave: Debts cleared. All $95,518.09 collateral unlocked.
    Sentinel->>Aave: withdraw() 35.546 WETH, 58.6 USDC
    Sentinel->>Uniswap: Swap collateral to sUSDai
    Sentinel->>Pendle: swapExactSyForPt(sUSDai, PT-sUSDai-15OCT2026)
    Note over Pendle: Mint 96,161.70 PT at 11.36% APY discount
    Sentinel->>Dolomite: depositAccountWei(Market 60, 96,161.70 PT)
    Note over Dolomite: Collateral locked at 85% Liquidation LTV
    Sentinel->>Dolomite: borrowAccountWei(Market 17, 63,429.98 USDC)
    Dolomite->>Sentinel: transfer(63,429.98 USDC)
    Note over Sentinel: Rebalance residual equity to repay Balancer
    Sentinel->>Balancer: transfer(75,689.32 USDC)
    Note over Balancer: Flash loan settled at 0 fee. Health Factor reset to 1.28.
```

---

## 2. Refinancing & Rebalancing Mechanics

### 2.1 Safe Leverage Target
On Dolomite Margin, Pendle PT collateral (`dPT`, Market `60`) provides an **`85.00%`** liquidation threshold.

To establish a resilient buffer against market volatility, the strategy sets a target Health Factor of:

$$HF_{\text{target}} = \mathbf{1.2800}$$

The maximum safe debt permitted under this target is:

$$\text{Debt}_{\text{safe}} = \frac{\text{Collateral}_{\text{USD}} \times \text{LTV}_{\text{liq}}}{HF_{\text{target}}} = \frac{\$95,518.09 \times 0.85}{1.2800} = \mathbf{\$63,429.98\text{ USD}}$$

### 2.2 Balance Sheet Comparison

| Balance Sheet Item | Before Rescue (Aave v3) | After Restructuring (Dolomite / Pendle) | Delta / Improvement |
|:---|:---:|:---:|:---:|
| **Collateral Value** | $95,518.09 USD (Volatile WETH) | **$95,518.09 USD (Fixed-Yield PT)** | Hedged / Par Accrual |
| **Total Debt** | $75,689.32 USD (USDC + WETH + USDT) | **$63,429.98 USD (Consolidated USDC)** | **-$12,259.34 USD Debt Reduced** |
| **Net Equity** | $19,828.77 USD | **$32,088.11 USD** | **+$12,259.34 USD Equity Buffer** |
| **Liquidation LTV** | 83.99% | **85.00%** | **+1.01% Higher Threshold** |
| **Health Factor** | **`1.0600` (CRITICAL)** | **`1.2800` (SAFE)** | **`+20.75%` Safety Increase** |
| **Liquidation Distance** | **`-5.66%`** | **`-21.88%`** | **3.9x Volatility Cushion** |

---

## 3. Automated Lifecycle Rollover into `PT-sUSDai-25FEB2027`

Because the selected asset is a Pendle Principal Token with an expiration date of **October 15, 2026 (21.4 days remaining)**, the strategy's automated lifecycle engine executes the following rollover rules:

1. **Continuous Carry Accrual:** Over the 21.4 days leading to maturity, the PT pulls to par, capturing the fixed 11.36% APY discount.
2. **24-Hour Roll Trigger:** When $TTM \le 86,400\text{ seconds}$ (October 14, 2026), the sentinel triggers an automated epoch extension roll:
   - Redeems mature `PT-OCT26` at par ($1.00$ ratio).
   - Mints `PT-sUSDai-25FEB2027` at market discount price ($0.9609$), extending duration by 133 days.
   - Caps execution slippage at $\le 20\text{ bps}$.
   - Maintains the consolidated USDC debt on Dolomite Margin with zero interruption.
