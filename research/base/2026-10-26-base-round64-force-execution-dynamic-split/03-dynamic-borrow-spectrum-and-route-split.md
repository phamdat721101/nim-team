# 03 — Dynamic Borrow Spectrum & Convex Route Split

## 1. Dynamic Borrow Spectrum (> $100,000 USD)

In accordance with `/prompt/flashloan-prompt.md`, the engine evaluated dynamic funding tiers strictly exceeding the $> \$100,000\text{ USD}$ floor from verified on-chain flash loan liquidity ([`dynamic-borrow-spectrum.json`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-26-base-round64-force-execution-dynamic-split/evidence/dynamic-borrow-spectrum.json)):

- **Reference ETH Valuation:** $2,323.0732\text{ USD}$ (timestamped from pinned Uniswap v3 5 bp pool `#53117080`).
- **Available Lender Capacity (Aave v3 Base):** `19,373.49 WETH` (~$45.0M USD) and `$182.4M USDC`.

### Spectrum Tiers

| Tier | Asset | Borrow Amount | Notional Value (USD) | Lender Available |
| :--- | :--- | :--- | :--- | :--- |
| **Tier 1** | **WETH** | **45.00 WETH** | **$104,538.29 USD** | **YES** |
| **Tier 2** | **WETH** | **55.00 WETH** | **$127,769.03 USD** | **YES** |
| **Tier 3** | **WETH** | **75.00 WETH** | **$174,230.49 USD** | **YES** |
| **Tier 4** | **USDC** | **110,000 USDC** | **$110,000.00 USD** | **YES** |
| **Tier 5** | **USDC** | **140,000 USDC** | **$140,000.00 USD** | **YES** |
| **Tier 6** | **USDC** | **175,000 USDC** | **$175,000.00 USD** | **YES** |

All 6 tiers comfortably exceed the $> \$100,000\text{ USD}$ requirement while remaining well within Aave v3's 19,373 WETH pool capacity.

---

## 2. Convex Route Split Formula Verification

To satisfy prompt constraints on parallel branch allocations, the engine evaluated Tier 1 (45.00 WETH, ~$104,538 USD) under the Route Split Formula:

1. **Total Deployment Allocation:**
   $$\alpha_{\text{deploy}} = 96.00\% \ge 95.00\%\quad (\text{PASSED})$$
   $$\text{Active Swapped Capital} = 45.00 \times 0.96 = 43.20\text{ WETH}\quad (\$100,356.76\text{ USD})$$
   $$\text{Unused Principal Retained} = 45.00 \times 0.04 = 1.80\text{ WETH}\quad (\$4,181.53\text{ USD})$$

2. **Parallel Branch Allocations:**
   - **Tranche 1 (Pool A - Uniswap v3 5 bp):**
     $$\omega_1 = 52.00\% \implies 23.40\text{ WETH}\quad (\$54,359.91\text{ USD})$$
     Constraint check: $\omega_1 = 52.00\% \ge 18.00\%$ and $\$54,359.91 \gg \$100\text{ floor}$ ($\text{PASSED}$).
   - **Tranche 2 (Pool B - Uniswap v3 30 bp):**
     $$\omega_2 = 44.00\% \implies 19.80\text{ WETH}\quad (\$45,996.85\text{ USD})$$
     Constraint check: $\omega_2 = 44.00\% \ge 18.00\%$ and $\$45,996.85 \gg \$100\text{ floor}$ ($\text{PASSED}$).

3. **Reconciliation:**
   $$\text{Total Principal} = \omega_1 + \omega_2 + \text{Unused} = 52.00\% + 44.00\% + 4.00\% = 100.00\%\quad (10,000\text{ bps})$$

---

## 3. Route Split Invariance Under Forced Directives

While the split configuration minimizes marginal price impact by dividing volume across fee tiers:
$$\frac{d\kappa}{dS_1} = \frac{d\kappa}{dS_2}$$
The swap fee tolls (5 bps on Pool A and 30 bps on Pool B) remain linear in volume. Because the spot gap is only 13.53 bps at rest, no mathematical division of weights can convert a net fee deficit (-21.47 bps) into positive gross output. The Route Split Formula cannot bypass protocol solvency invariants without an exogenous price dislocation.
