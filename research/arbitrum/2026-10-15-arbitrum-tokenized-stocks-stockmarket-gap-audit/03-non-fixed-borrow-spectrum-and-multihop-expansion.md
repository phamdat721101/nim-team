# 03 - Non-Fixed Borrow Spectrum & Multi-Hop Expansion

## 1. Dynamic Borrow Funding Spectrum (> $100,000 USD)

To prevent reliance on a single asset or fixed capital size, Round 4 formulated a 4-tier institutional borrowing matrix exceeding **$100,000 USD** in principal:

```
┌────────────────────────────────────────────────────────────────────────┐
│ INSTITUTIONAL BORROW SPECTRUM MATRIX (> $100,000 USD)                  │
├────────┬────────┬──────────────┬──────────────┬────────────────────────┤
│ Tier   │ Asset  │ Borrow Size  │ USD Equiv.   │ Topology & Route       │
├────────┼────────┼──────────────┼──────────────┼────────────────────────┤
│ TIER-1 │ USDC   │ $105,000     │ $105,000     │ Cyclical: USDC ->      │
│        │        │              │              │ bNVDA -> USDC          │
├────────┼────────┼──────────────┼──────────────┼────────────────────────┤
│ TIER-2 │ USDC   │ $125,000     │ $125,000     │ Multi-Split: 50% bNVDA │
│        │        │              │              │ + 50% bCSPX            │
├────────┼────────┼──────────────┼──────────────┼────────────────────────┤
│ TIER-3 │ USDC   │ $150,000     │ $150,000     │ Triangular Stock Index:│
│        │        │              │              │ USDC -> bCSPX -> bIB01 │
├────────┼────────┼──────────────┼──────────────┼────────────────────────┤
│ TIER-4 │ WETH   │ 45.00 WETH   │ ~$117,000    │ Non-USDC Multi-Hop:    │
│        │        │              │              │ WETH -> bNVDA -> USDC  │
└────────┴────────┴──────────────┴──────────────┴────────────────────────┘
```

---

## 2. Multi-Split Parallel Routing vs. Single Pool Exhaustion

When executing an arbitrage of $100k+, routing 100% of the capital through a single pool often exhausts the active tick, resulting in unacceptable slippage.

### Parallel Split Topology

By splitting the $125k borrow into two orthogonal tokenized equities (Tier 2):
$$\Delta x_1 = \$62,500 \to \text{Pool}(\text{USDC} / \text{bNVDA})$$
$$\Delta x_2 = \$62,500 \to \text{Pool}(\text{USDC} / \text{bCSPX})$$

Total price impact is reduced by approximately $50\%$:
$$\text{PriceImpact}_{\text{split}} = \frac{1}{2} \left( \frac{\Delta x_1}{L_1} + \frac{\Delta x_2}{L_2} \right) \ll \frac{\Delta x_{\text{total}}}{L_1}$$

This multi-pool partitioning allows institutional capital to enter on-chain equity markets without distorting individual tick prices.

---

## 3. The Hop-Slippage Paradox: Can Adding Hops Reduce Slippage?

A common question in DEX routing is whether adding intermediate hops reduces overall slippage.

### The Physics of Intermediate Hops

1. **When Additional Hops Reduce Slippage**:
   - If direct pool $A \to C$ has extremely shallow liquidity ($L_{AC} \approx 0$), routing through high-depth liquid hub assets ($A \to B \to C$, where $B$ is WETH or USDC) encounters vastly deeper pools ($L_{AB} \gg L_{AC}$ and $L_{BC} \gg L_{AC}$).
   - The reduction in price impact from using deep pools exceeds the marginal cost of the second pool's fee.

2. **The Fee Hurdle Penalty**:
   - Each hop incurs a multiplicative swap fee:
     $$\eta_{\text{total}} = \prod_{i=1}^n (1 - f_i)$$
   - For a 2-hop route with 5 bps pools: $\text{Fee Hurdle} \approx 10 \text{ bps}$.
   - For a 3-hop route with 5 bps pools: $\text{Fee Hurdle} \approx 15 \text{ bps}$.
   - For a 4-hop route with 30 bps pools: $\text{Fee Hurdle} \approx 120 \text{ bps}$.

3. **Conclusion for Tokenized Stocks**:
   Adding hops is beneficial **only when routing through institutional liquidity hubs** (e.g., `USDC -> bCSPX -> bIB01 -> USDC`). Routing through exotic illiquid altcoins to create arbitrary 4+ hop routes increases the fee hurdle without providing deeper liquidity, guaranteeing a net loss.
