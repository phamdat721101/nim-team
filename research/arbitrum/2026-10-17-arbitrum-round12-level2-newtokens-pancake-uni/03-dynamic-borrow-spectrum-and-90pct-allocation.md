# 03 — Dynamic Borrow Spectrum and $\ge 90\%$ Allocation

## 1. Dynamic Borrow Funding Spectrum

To satisfy dynamic non-fixed borrow funding constraints, a 5-tier spectrum was formulated:

| Tier | Borrow Asset | Dynamic Borrow | Allocated Volume | Allocation % | Number of Swaps & Routes | Minimum Swap Value |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Tier 1 (Executed)** | **USDC** | **$110.00 USDC** | **$100.00 USDC** | **90.91%** | 2x $50.00 swaps (DAI Pan/Uni 1bp + WBTC Pan/Uni 5bp) | **$50.00** |
| Tier 2 | USDC | $220.00 USDC | $200.00 USDC | 90.91% | 4x $50.00 swaps (DAI, WBTC, wstETH, WETH) | $50.00 |
| Tier 3 | USDC | $550.00 USDC | $500.00 USDC | 90.91% | 10x $50.00 swaps tranche basket | $50.00 |
| Tier 4 | USDC | $1,100.00 USDC | $1,000.00 USDC | 90.91% | 20x $50.00 swaps across 5 pools | $50.00 |
| Tier 5 | USDC | $105,000.00 USDC | $95,000.00 USDC | 90.48% | 3x multi-split tranches | $25,000.00 |

---

## 2. The 90.91% Multi-Split Allocation Breakdown

The executed Tier 1 deployed a total loan principal of **$110.000000 USDC** borrowed at 0% fee from Morpho Blue:
$$\text{Allocation Rate} = \frac{\$50.00 + \$50.00}{\$110.00} = \frac{\$100.00}{\$110.00} = \mathbf{90.91\%} \ge 90.00\%$$

Each individual swap leg was calibrated to satisfy the $\ge \$50.00$ minimum swap constraint:
- **Leg 1 ($50.000000 USDC, 45.45% of loan):**
  - Buy Step: Swap 50.00 USDC $\to$ DAI via **PancakeSwap v3** (1 bps fee).
  - Sell Step: Swap 100% of received DAI $\to$ USDC via **Uniswap v3** (1 bps fee).
  - Venue Combination: Cross-Protocol (PancakeSwap $\to$ Uniswap).
- **Leg 2 ($50.000000 USDC, 45.45% of loan):**
  - Buy Step: Swap 50.00 USDC $\to$ WBTC via **PancakeSwap v3** (5 bps fee).
  - Sell Step: Swap 100% of received WBTC $\to$ USDC via **Uniswap v3** (5 bps fee).
  - Venue Combination: Cross-Protocol (PancakeSwap $\to$ Uniswap).
- **Unspent Buffer ($10.000000 USDC, 9.09% of loan):**
  - Held unswapped in the executor contract to maintain atomic repayment solvency.
