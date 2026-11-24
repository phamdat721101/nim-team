# 02 — Non-Fixed Funding Spectrum & >= $2.00 Dislocation Matrix

## 1. Mathematical Hurdle Formulation for >= $2.00 Net Yield

To generate an organic surplus of $\ge \$2.00$ USD on Sui Mainnet without external subsidies, the realized market price dislocation ($\Delta_{\text{Dislocation}}$) must exceed both the cumulative protocol LP fee hurdle and the minimum dollar profit requirement:

$$\text{Net Profit} = \frac{\text{TradeSize} \times (\Delta_{\text{Dislocation}} - \text{FeeHurdle})}{10,000} \ge \$2.00$$

Solving for required dislocation:

$$\Delta_{\text{Dislocation}} \ge \text{FeeHurdle} + \frac{\$20,000}{\text{TradeSize}}$$

---

## 2. Dynamic Dislocation Matrix Across 10 Funding Tiers

| Route Architecture | Borrow Principal ($) | Dynamic Pos ($) | Alloc % | Fee Hurdle | Disloc Req (bps) | Feasibility Tier |
|---|---|---|---|---|---|---|
| `USDC->DEEP->SUI->USDC` | $1,000 | $1,000 | 100% | 20.25 bps | **+40.25 bps** | `RESTING_DEFICIT` |
| `USDC->DEEP->SUI->USDC` | $5,000 | $5,000 | 100% | 20.25 bps | **+24.25 bps** | `MODERATE` |
| `USDC->DEEP->SUI->USDC` | $10,000 | $10,000 | 100% | 20.25 bps | **+22.25 bps** | `MODERATE` |
| `USDC->DEEP->SUI->USDC` | $25,000 | $25,000 | 100% | 20.25 bps | **+21.05 bps** | `HIGH_CONVICTION` |
| `USDC->DEEP->SUI->USDC` | **$100,000** | **$25,000** | **25%** | **20.25 bps** | **+21.05 bps** | **`HIGH_CONVICTION`** |
| `USDC->DEEP->SUI->USDC` | **$150,000** | **$25,500** | **17%** | **20.25 bps** | **+21.03 bps** | **`HIGH_CONVICTION`** |
| `USDC->DEEP->SUI->USDC` | $250,000 | $25,000 | 10% | 20.25 bps | **+21.05 bps** | `HIGH_CONVICTION` |
| `USDC->CETUS->SUI->USDC` | $1,000 | $1,000 | 100% | 28.50 bps | **+48.50 bps** | `RESTING_DEFICIT` |
| `USDC->CETUS->SUI->USDC` | $25,000 | $25,000 | 100% | 28.50 bps | **+29.30 bps** | `HIGH_CONVICTION` |
| `USDC->CETUS->SUI->USDC` | $100,000 | $25,000 | 25% | 28.50 bps | **+29.30 bps** | `HIGH_CONVICTION` |
| `USDC->CETUS->SUI->USDC` | $150,000 | $25,500 | 17% | 28.50 bps | **+29.28 bps** | `HIGH_CONVICTION` |
| `USDC->USDB->USDC` | $1,000 | $1,000 | 100% | 2.50 bps | **+22.50 bps** | `RESTING_DEFICIT` |
| `USDC->USDB->USDC` | $25,000 | $25,000 | 100% | 2.50 bps | **+3.30 bps** | `HIGH_CONVICTION` |
| `USDC->USDB->USDC` | $100,000 | $25,000 | 25% | 2.50 bps | **+3.30 bps** | `HIGH_CONVICTION` |
| `USDC->USDB->USDC` | $150,000 | $25,500 | 17% | 2.50 bps | **+3.28 bps** | `HIGH_CONVICTION` |
| `USDC->SUI->WAL->USDC` | $1,000 | $1,000 | 100% | 32.00 bps | **+52.00 bps** | `RESTING_DEFICIT` |
| `USDC->SUI->WAL->USDC` | $25,000 | $25,000 | 100% | 32.00 bps | **+32.80 bps** | `HIGH_CONVICTION` |
| `USDC->SUI->WAL->USDC` | $100,000 | $25,000 | 25% | 32.00 bps | **+32.80 bps** | `HIGH_CONVICTION` |
| `USDC->SUI->WAL->USDC` | $150,000 | $25,500 | 17% | 32.00 bps | **+32.78 bps** | `HIGH_CONVICTION` |

---

## 3. Analysis & Key Takeaway

1. **Borrow Scaling Effect:** When borrow principal is large ($\ge \$100,000$ USD) and dynamic position size is held at the optimal tick capacity ($25,000 USD), the required additional margin for $\$2.00$ profit drops to just **`+0.80 bps`** above protocol fees.
2. **Optimal Corridor for Realization:**
   - **`USDB/USDC` (DLMM + CLMM):** Requires only a **`+3.30 bps`** dislocation.
   - **`DEEP Triangular` (Bluefin + Cetus):** Requires a **`+21.05 bps`** dislocation.
3. **Whale Sizing Equivalents:**
   A `+3.30 bps` dislocation in the USDB/USDC pool is triggered by an external swap of **$\sim \$35,000\text{ to } \$50,000\text{ USD}$**. A `+21.05 bps` dislocation in DEEP/SUI is triggered by an external swap of **$\sim \$40,000\text{ to } \$75,000\text{ USD}$**.
