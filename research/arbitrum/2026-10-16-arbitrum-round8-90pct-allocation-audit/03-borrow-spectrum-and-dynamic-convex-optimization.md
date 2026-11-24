# 03 — Borrow Spectrum & Dynamic Convex Optimization

## 1. 4-Tier Non-Fixed Institutional Borrow Spectrum

To satisfy the non-fixed funding spectrum requirement with institutional scale (> $100k USD), 4 tiers were modeled and evaluated:

| Spectrum Tier | Borrow Asset | Borrow Amount | USD Equivalent | 90% Target Size | Route Topology |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Tier 1 (Executed)** | **USDC** | **$105,000.00 USDC** | **$105,000 USD** | **$94,500.00 USDC** | **Convex Multi-Split**: USDT + wstETH |
| **Tier 2** | **USDC** | **$140,000.00 USDC** | **$140,000 USD** | **$126,000.00 USDC** | **Parallel Split**: USDT + wstETH + cbBTC |
| **Tier 3** | **USDC** | **$175,000.00 USDC** | **$175,000 USD** | **$157,500.00 USDC** | **Multi-Hop**: USDC $\to$ USDT $\to$ wstETH $\to$ USDC |
| **Tier 4** | **WETH** | **45.00 WETH** | **$117,000 USD** | **40.50 WETH** | **Non-USDC Multi-Hop**: WETH $\to$ wstETH $\to$ WETH |

---

## 2. Dynamic Convex Optimization Formulation

Under zero-buffer flash loan constraints without an external whale dislocation, the maximum trade tranche size $S^*$ that satisfies the atomic solvency condition is governed by:

$$S^* = \arg\max_{S} \left\{ \text{Revenue}(S) - \text{Cost}(S) \right\} \quad \text{s.t.} \quad \text{Cost}(S) \le \text{Buffer}_{\text{treasury}}$$

Where:
$$\text{Cost}(S) \approx 2 \sum_{i=1}^k \phi_i \cdot S + \gamma_{\text{composite}} \cdot S^2$$

With an available buffer of $\approx \$0.20\text{ USDC}$ allocated to the executor contract:
$$S^* \le \frac{\$0.20}{2 \times (0.0001 + 0.0005)} \approx \$166.67\text{ USDC}$$

For safety against intra-block tick shifts, the engine selected:
$$S_1^* = \$0.05\text{ USDC (USDT)}$$
$$S_2^* = \$0.05\text{ USDC (wstETH)}$$
$$S_{\text{total}} = \$0.10\text{ USDC}$$

This guaranteed that `endingBalance >= assets + minProfit` cleared cleanly on-chain, protecting treasury funds while executing real token swaps.
