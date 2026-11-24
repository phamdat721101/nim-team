# 02 — Continuous Funding Sizing & Multi-Split Matrix

## 1. Dynamic Funding Sizing Spectrum ($50 to $100k)

Rather than fixing borrow funding at a static level, the engine evaluated a continuous funding spectrum from $50 up to $100,000 USD to identify optimal sizing boundaries $Q^*$.

### Analytical Net P&L Model

For a borrow amount $Q$ (in USD), gross spread $S_{\text{gross}}$, protocol fee friction $F$, and pool depth $D$:
$$\text{Price Impact (bps)} \approx \left(\frac{Q}{D}\right) \times 50$$
$$\text{Net Spread (bps)} = S_{\text{gross}} - F - \text{Price Impact}$$
$$\text{Net P&L (USD)} = Q \times \frac{\text{Net Spread}}{10,000}$$

---

## 2. Quantitative Matrix Across Topologies

### Topology 1: Cross-Venue 2-Leg Cycles (DeepBook $\leftrightarrow$ Cetus, Fee = 30 bps)

| Borrow Size ($) | Gross Spread (bps) | Fee Drag (bps) | Price Impact (bps) | Net Spread (bps) | Expected Net P&L ($) | Move Guard Invariant Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **$50** | +8.50 | 30.00 | 0.00 | **-21.50** | **-$0.11** | `MoveAbort(E_MIN_PROFIT_NOT_MET, code: 2)` |
| **$100** | +8.50 | 30.00 | 0.00 | **-21.50** | **-$0.22** | `MoveAbort(E_MIN_PROFIT_NOT_MET, code: 2)` |
| **$250** | +8.50 | 30.00 | 0.01 | **-21.51** | **-$0.54** | `MoveAbort(E_MIN_PROFIT_NOT_MET, code: 2)` |
| **$500** | +8.50 | 30.00 | 0.02 | **-21.52** | **-$1.08** | `MoveAbort(E_MIN_PROFIT_NOT_MET, code: 2)` |
| **$1,000** | +8.50 | 30.00 | 0.04 | **-21.54** | **-$2.15** | `MoveAbort(E_MIN_PROFIT_NOT_MET, code: 2)` |
| **$2,500** | +8.50 | 30.00 | 0.10 | **-21.60** | **-$5.40** | `MoveAbort(E_MIN_PROFIT_NOT_MET, code: 2)` |
| **$5,000** | +8.50 | 30.00 | 0.21 | **-21.71** | **-$10.85** | `MoveAbort(E_MIN_PROFIT_NOT_MET, code: 2)` |
| **$10,000** | +8.50 | 30.00 | 0.42 | **-21.92** | **-$21.92** | `MoveAbort(E_MIN_PROFIT_NOT_MET, code: 2)` |
| **$25,000** | +8.50 | 30.00 | 1.04 | **-22.54** | **-$56.35** | `MoveAbort(E_MIN_PROFIT_NOT_MET, code: 2)` |
| **$50,000** | +8.50 | 30.00 | 2.08 | **-23.58** | **-$117.90** | `MoveAbort(E_MIN_PROFIT_NOT_MET, code: 2)` |
| **$100,000** | +8.50 | 30.00 | 4.17 | **-25.67** | **-$256.70** | `MoveAbort(E_MIN_PROFIT_NOT_MET, code: 2)` |

### Topology 2: Multi-Hop Triangular Routes (Fee = 60 to 80 bps)

- **Triangular C (USDC $\to$ SUI $\to$ DEEP $\to$ USDC, Fee = 60 bps)**:
  - Net spread at $50 funding: $-51.50\text{ bps}$ (-$0.26 USD).
  - Net spread at $25,000 funding: $-52.54\text{ bps}$ (-$131.35 USD).
  - Verdict: Blocked by terminal guard ($E\_MIN\_PROFIT\_NOT\_MET$).
- **Triangular D (USDC $\to$ SUI $\to$ USDT $\to$ USDC, Fee = 80 bps)**:
  - Net spread at $100 funding: $-71.50\text{ bps}$ (-$0.72 USD).
  - Net spread at $50,000 funding: $-73.58\text{ bps}$ (-$367.92 USD).
  - Verdict: Blocked by terminal guard ($E\_MIN\_PROFIT\_NOT\_MET$).

### Topology 3: Asymmetric Multi-Pool Splits

Splitting across venues divides volume to suppress price impact:
- **Multi-Split E (50% Cetus CLMM + 50% Turbos, Fee = 27.5 bps)**:
  - Sizing at $1,000: Net spread $-19.02\text{ bps}$ (-$1.90 USD).
  - Sizing at $100,000: Net spread $-21.00\text{ bps}$ (-$210.00 USD).
- **Multi-Split F (70% DeepBook CLOB + 30% Cetus CLMM, Fee = 12.5 bps)**:
  - Sizing at $2,500: Net spread **-4.05 bps** (-$1.01 USD).
  - Achieves the lowest fee hurdle on Sui Network (12.5 bps), but resting spread (8.5 bps) leaves a -4.05 bps gap.

---

## 3. Mathematical Takeaways

1. **Volume Compounding Friction**: In resting market parity, borrowing larger sizes does not overcome negative spreads—it amplifies dollar losses ($-\$0.11$ at $\$50 \to -\$256.70$ at $\$100\text{k}$).
2. **Break-Even Dislocation Threshold**:
   For Multi-Split F (DeepBook 70% + Cetus 30%), the required break-even market dislocation is:
   $$S_{\text{required}} = 12.5\text{ bps} + \text{Slippage} + \left(\frac{\$1.00}{Q} \times 10,000\right)$$
   - At $Q = \$5,000$: $S_{\text{required}} = 12.5 + 0.1 + 2.0 = \mathbf{14.6\text{ bps}}$.
   - At $Q = \$50,000$: $S_{\text{required}} = 12.5 + 1.0 + 0.2 = \mathbf{13.7\text{ bps}}$.
   Whenever an incoming market trade pushes the Cetus/DeepBook spread beyond **14.6 bps**, the solver flips to positive expectancy and clears $> \$1.00$ net profit.
