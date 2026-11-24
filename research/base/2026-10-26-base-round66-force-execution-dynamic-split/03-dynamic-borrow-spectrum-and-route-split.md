# 03 — Dynamic Borrow Spectrum & Convex Route Split

## 1. Dynamic Borrow Spectrum (> $100,000 USD)

In accordance with `/prompt/flashloan-prompt.md`, the engine evaluated dynamic funding tiers strictly exceeding the $> \$100,000\text{ USD}$ floor from verified on-chain flash loan liquidity ([`dynamic-borrow-spectrum.json`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-26-base-round66-force-execution-dynamic-split/evidence/dynamic-borrow-spectrum.json)):

- **Reference ETH Valuation:** $2,324.9497\text{ USD}$ (timestamped from pinned Uniswap v3 5 bp pool `#53120605`).
- **Available Lender Capacity:** `84,395.52 WETH` (~$196.2M USD) and `$236.9M USDC` (Balancer v2); `18,487.55 WETH` (~$43.0M USD) (Aave v3).

### Spectrum Tiers

| Tier | Asset | Borrow Amount | Notional Value (USD) | Lender Available |
| :--- | :--- | :--- | :--- | :--- |
| **Tier 1** | **WETH** | **45.00 WETH** | **$104,622.74 USD** | **YES** |
| **Tier 2** | **WETH** | **55.00 WETH** | **$127,872.23 USD** | **YES** |
| **Tier 3** | **WETH** | **75.00 WETH** | **$174,371.23 USD** | **YES** |
| **Tier 4** | **USDC** | **110,000 USDC** | **$110,000.00 USD** | **YES** |
| **Tier 5** | **USDC** | **140,000 USDC** | **$140,000.00 USD** | **YES** |
| **Tier 6** | **USDC** | **175,000 USDC** | **$175,000.00 USD** | **YES** |

All 6 tiers comfortably exceed the $> \$100,000\text{ USD}$ requirement while remaining well within verified lender capacity.

---

## 2. Convex Route Split Formula Verification

To satisfy prompt constraints on parallel branch allocations, the engine evaluated Tier 1 (45.00 WETH, ~$104,623 USD) under the Route Split Formula:

1. **Total Deployment Allocation:**
   $$\alpha_{\text{deploy}} = 96.00\% \ge 95.00\%\quad (\text{PASSED})$$
   $$\text{Active Swapped Capital} = 45.00 \times 0.96 = 43.20\text{ WETH}\quad (\$100,437.83\text{ USD})$$
   $$\text{Unused Principal Retained} = 45.00 \times 0.04 = 1.80\text{ WETH}\quad (\$4,184.91\text{ USD})$$

2. **Parallel Branch Allocations:**
   - **Tranche 1 (Pool A - Uniswap v3 5 bp):**
     $$\omega_1 = 52.00\% \implies 23.40\text{ WETH}\quad (\$54,403.82\text{ USD})$$
     Constraint check: $\omega_1 = 52.00\% \ge 18.00\%$ and $\$54,403.82 \gg \$100\text{ floor}$ ($\text{PASSED}$).
   - **Tranche 2 (Pool B - Uniswap v3 30 bp):**
     $$\omega_2 = 44.00\% \implies 19.80\text{ WETH}\quad (\$46,034.00\text{ USD})$$
     Constraint check: $\omega_2 = 44.00\% \ge 18.00\%$ and $\$46,034.00 \gg \$100\text{ floor}$ ($\text{PASSED}$).

3. **Reconciliation:**
   $$\text{Total Principal} = \omega_1 + \omega_2 + \text{Unused} = 52.00\% + 44.00\% + 4.00\% = 100.00\%\quad (10,000\text{ bps})$$

---

## 3. Dynamic Weight Sensitivity

Consistent with active lesson [`flashloan-report-fixed-split-20261026`](file:///Users/phamdat/biz-team/bd-team/openx-flashloan/daily-reports/2026-10-26/04-learning-and-changed-state.md#L15), fixed 52/44 splits are policy artifacts rather than dynamic mathematical optima. On measured tick maps, optimal allocations across fee tiers range from 0/100 to 42/58 depending on relative depth (Base 30 bp pool is 16× deeper than 5 bp pool). However, across all split ratios, the weighted fee toll $\sum \omega_i \phi_i$ remains strictly higher than the 15.49 bps spot gap, confirming that route splitting cannot bypass the fundamental resting AMM trilemma.
