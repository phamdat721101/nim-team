# 04 — Mathematical Mechanics When Cash Flow Reverses

> *Rigorous mathematical modeling of market stress and flow reversal in Pendle-Morpho markets: rate sensitivity (duration risk), negative carry compounding, LLTV breach equations, and Liquidation Incentive Factor (LIF) mechanics.*

---

## 1. The Anatomy of "Dòng Tiền Đảo Chiều" (Flow Reversal)

In bull markets, positive yield spreads create a virtuous flywheel: high staking yields pump demand, borrow rates remain low, and leveraged carry trades earn outsized returns.

When capital flows reverse, **four mathematical forces converge simultaneously** to push leveraged borrowers into liquidation:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                   THE FOUR MATHEMATICAL FORCES OF FLOW REVERSAL                        │
├────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│   Force 1: Implied Rate Shock ──► d(P_pt)/dr < 0 ────────┐                             │
│            (Speculative YT demand dumps PT spot)         │                             │
│                                                          ▼                             │
│   Force 2: Negative Carry Accrual ──► r_borrow > r_fixed ──► [ LLTV BREACH INEVITABLE ]│
│            (Morpho debt index outpaces collateral)       ▲   borrowAssets > maxBorrow  │
│                                                          │                             │
│   Force 3: Secondary Market Depeg ──► P_underlying drops ┘                             │
│            (Basis compression / liquidity exit)                                        │
│                                                                                        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Mathematical Force 1: Interest Rate Duration & Convexity Risk

Pendle PT tokens are zero-coupon debt instruments. Their price sensitivity to changes in market interest rates is dictated by **Macaulay Duration**:

$$P_{\text{PT}}(r, \tau) = \frac{1}{(1 + r)^{\tau}}$$

Where:
- $r$ is the market implied yield ($r_{\text{implied}}$).
- $\tau = \frac{T - t}{365}$ is the annualized time to maturity.

### The First Derivative (Price Sensitivity):
$$\frac{\partial P_{\text{PT}}}{\partial r} = -\tau \cdot (1 + r)^{-(\tau + 1)} < 0$$

### Modified Duration ($D_{\text{mod}}$):
$$D_{\text{mod}} = \frac{\tau}{1 + r}$$

### Example Sensitivity Calculation:
Consider our audited market with **180 days to maturity** ($\tau = 0.493$ years) and initial implied rate $r_0 = 14.0\%$:
- **Initial PT Price:**
  $$P_0 = \frac{1}{(1 + 0.14)^{0.493}} = 0.9378$$
- **If Implied Rate Spikes to $r_1 = 28.0\%$ (+1,400 bps surge):**
  $$P_1 = \frac{1}{(1 + 0.28)^{0.493}} = 0.8872$$
- **Collateral Value Decline:**
  $$\Delta P = \frac{0.8872 - 0.9378}{0.9378} = -5.40\%$$

For a borrower leveraged at **83.0% LTV** in an **86.0% LLTV** market, a $-5.40\%$ drop in collateral value instantly pushes LTV to:
$$\text{New LTV} = \frac{0.83}{1 - 0.054} = \mathbf{87.74\%} > 86.0\% \implies \text{LIQUIDATION TRIGGERED}$$

---

## 3. Mathematical Force 2: Negative Carry Compounding

When cash flows reverse, lenders withdraw capital from Morpho Blue, causing market utilization ($U$) to surge toward $98\%$. Morpho's `AdaptiveCurveIRM` dynamically spikes the borrow rate:

$$r_{\text{borrow}}(t) = r_{\text{base}} + \text{rateAtTarget} \cdot \left( \frac{U}{U_{\text{target}}} \right)^\gamma$$

If borrow rate spikes to **$22.0\%$**, while the borrower's PT fixed yield is locked at **$16.5\%$**, the position enters **Negative Carry**:

$$\text{Net Spread} = 16.5\% - 22.0\% = -5.50\% \text{ per year}$$

### The Compounding Debt Equation:
$$\text{borrowAssets}(t) = \text{borrowShares} \times \text{borrowIndex}(0) \times e^{\int_0^t r_{\text{borrow}}(s) ds}$$

Every second, the borrower's debt expands exponentially while the collateral's principal token is capped at par redemption value ($1.00$). The gap between debt and liquidation threshold shrinks every hour until liquidation occurs automatically.

---

## 4. The Liquidation Invariant & Incentive Factor ($LIF$)

In Morpho Blue, liquidation is permitted if and only if the following strict inequality holds:

$$\text{borrowAssets} > \frac{\text{collateral} \times \text{oraclePrice}}{\text{ORACLE\_PRICE\_SCALE}} \times \frac{\text{LLTV}}{\text{WAD}}$$

### Liquidation Incentive Factor Formula:
To incentivize liquidators to step in before bad debt occurs, Morpho provides a discount on seized collateral ($LIF$):

$$LIF = \min\left( \frac{1}{1 - \text{LLTV} \cdot (1 - \beta)}, \text{maxLIF} \right)$$

Where $\beta$ is the liquidation fee parameter set by the protocol (typically $0.05$ or 5%).

For the audited market ($\text{LLTV} = 0.86$, $\beta = 0.05$):
$$LIF = \min\left( \frac{1}{1 - 0.86 \times 0.95}, 1.15 \right) = \min\left( \frac{1}{0.183}, 1.15 \right) = \mathbf{1.095} \quad (9.50\% \text{ Bonus})$$

### The Exact Seize Formula:
$$\text{seizedAssets} = \text{repaidAssets} \times \frac{LIF \cdot \text{ORACLE\_PRICE\_SCALE}}{\text{oraclePrice}}$$

### Bad Debt Boundary Condition:
Bad debt occurs if collateral value falls below the required debt repayment before a liquidator executes:
$$\text{Total Collateral} \times \text{oraclePrice} < \text{borrowAssets} \times LIF$$
When this boundary is crossed, Morpho's contract seizes $100\%$ of remaining collateral and assigns the shortfall to socialized bad debt, preventing contract insolvency.
