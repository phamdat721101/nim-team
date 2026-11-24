# 03 — Dynamic Borrow Spectrum (> $100k USD) & Convex Route Split Analysis

## 1. Dynamic Borrow Funding Spectrum

To satisfy the operator's macroeconomic sizing mandate while testing diverse market conditions, Round 20 evaluated a 6-tier borrow spectrum spanning both WETH and USDC on Arbitrum One:

| Tier | Asset | Borrow Amount | Notional Value (USD) | Active Allocation (96.0%) | Unused Buffer (4.0%) | Primary Lender Venue |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Tier 1** | **WETH** | **45.0 WETH** | **$103,631.28 USD** | **43.20 WETH ($99,486.03 USD)** | **1.80 WETH ($4,145.25 USD)** | Morpho Blue / Aave v3 |
| **Tier 2** | **WETH** | 55.0 WETH | $126,660.45 USD | 52.80 WETH ($121,594.04 USD) | 2.20 WETH ($5,066.42 USD) | Morpho Blue / Aave v3 |
| **Tier 3** | **WETH** | 75.0 WETH | $172,718.80 USD | 72.00 WETH ($165,810.05 USD) | 3.00 WETH ($6,908.75 USD) | Morpho Blue / Aave v3 |
| **Tier 4** | **USDC** | 110,000 USDC | $110,000.00 USD | 105,600 USDC ($105,600.00 USD) | 4,400 USDC ($4,400.00 USD) | Morpho Blue / Aave v3 |
| **Tier 5** | **USDC** | 140,000 USDC | $140,000.00 USD | 134,400 USDC ($134,400.00 USD) | 5,600 USDC ($5,600.00 USD) | Morpho Blue / Aave v3 |
| **Tier 6** | **USDC** | 175,000 USDC | $175,000.00 USD | 168,000 USDC ($168,000.00 USD) | 7,000 USDC ($7,000.00 USD) | Morpho Blue / Aave v3 |

All 6 tiers strictly exceed the $> \$100,000\text{ USD}$ institutional borrowing threshold.

---

## 2. Convex Route Split Formula

Under [`/prompt/flashloan-prompt.md`](file:///Users/phamdat/biz-team/bd-team/prompt/flashloan-prompt.md), parallel branches partition the borrowed principal to minimize quadratic price impact across available AMM pools:

$$\min_{w_1, w_2} \sum_{i=1}^2 \left( \phi_i w_i S + \kappa_i (w_i S)^2 \right) \quad \text{s.t.} \quad w_1 + w_2 = \alpha_{\text{deploy}} = 0.96$$

For the Tier 1 evaluation (45.0 WETH / $103,631.28 USD):
- **Total Borrowed:** $45.00\text{ WETH}$
- **Active Deployment:** $96.00\%$ ($43.20\text{ WETH}$ / $99,486.03 USD)
- **Unused Buffer:** $4.00\%$ ($1.80\text{ WETH}$ / $4,145.25 USD)
- **Tranche 1 (Uniswap v3 5 bps Pool `0xc696...`):**
  $$w_1 = 52.00\% \implies 23.40\text{ WETH}\quad (\$53,888.27\text{ USD})$$
- **Tranche 2 (Uniswap v3 30 bps Pool `0xc473...`):**
  $$w_2 = 44.00\% \implies 19.80\text{ WETH}\quad (\$45,597.76\text{ USD})$$

### Policy Compliance Verification
1. **Deployment Minimum ($\ge 95\%$):** Active volume is $96.00\%$, strictly satisfying the mandate.
2. **Branch Weight Minimum ($\ge 18\%$):** $w_1 = 52\%$ and $w_2 = 44\%$ both strictly exceed $18\%$.
3. **Swap Floor ($\gg \$100\text{ USD}$):** Tranche 1 ($53,888 USD) and Tranche 2 ($45,598 USD) are $> 450\times$ above the $100 USD floor.
4. **Lender Inventory Check:** Morpho Blue holds 181.5 WETH / $696.8k USDC, and Aave v3 holds 12,715 WETH / $45M USDC at Block `#518461501`, easily accommodating all borrow tiers.
