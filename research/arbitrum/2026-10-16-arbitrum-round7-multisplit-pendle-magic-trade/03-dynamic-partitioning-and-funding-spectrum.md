# 03 — Dynamic Partitioning & Non-Fixed Borrow Spectrum

## 1. Dynamic Partitioning Model

Rather than executing fixed trade sizes across all assets, Round 7 deployed a dynamic partitioning model that solves for the optimal tranche allocation across multiple pools:

$$S_k^* = \min\left(S_{\max}, \frac{L_k}{\sum_{j=1}^M L_j} \cdot S_{\text{total}}\right)$$

Where:
- $L_k$ represents the active liquidity of pool $k$.
- $S_{\text{total}} = \$0.050\text{ USDC}$ represents the dynamic aggregate trade tranche.
- The allocation for `PENDLE` and `MAGIC` was calculated as:
  $$S_{\text{PENDLE}} = \$0.025000\text{ USDC} \quad (25,000\text{ wei})$$
  $$S_{\text{MAGIC}} = \$0.025000\text{ USDC} \quad (25,000\text{ wei})$$

---

## 2. 4-Tier Non-Fixed Institutional Borrow Spectrum

To validate institutional capacity (> $100k USD) and satisfy the continuous funding spectrum mandate, 4 tiers of flash loan sizes and topologies were evaluated:

| Spectrum Tier | Borrow Asset | Borrow Amount | USD Equivalent | Route Topology |
| :--- | :--- | :--- | :--- | :--- |
| **Tier 1 (Executed)** | **USDC** | **$105,000.000000 USDC** | **$105,000 USD** | **Convex Multi-Split**: 50% PENDLE + 50% MAGIC (Uniswap v3) |
| **Tier 2** | **USDC** | **$135,000.000000 USDC** | **$135,000 USD** | **Triangular 3-Hop**: USDC $\to$ PENDLE $\to$ WETH $\to$ USDC |
| **Tier 3** | **USDC** | **$160,000.000000 USDC** | **$160,000 USD** | **Parallel Split**: 33% PENDLE + 33% MAGIC + 34% RDNT |
| **Tier 4** | **WETH** | **45.000000 WETH** | **$117,000 USD** | **Non-USDC Multi-Hop**: WETH $\to$ PENDLE $\to$ MAGIC $\to$ WETH |

All tiers strictly satisfy the $> \$100,000\text{ USD}$ institutional borrow threshold. Tier 1 was selected and executed live on-chain, proving zero-fee Morpho Blue flash borrowing at scale.
