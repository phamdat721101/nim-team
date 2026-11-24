# 02 — Concentrated Liquidity Tick Maps & Liquid Math Physics

## 1. Concentrated Liquidity Price Physics

In Uniswap v3 and PancakeSwap v3 CLMMs, price is determined by the discrete tick index $i$:
$$P(i) = 1.0001^i$$
The square root price representation stored in `slot0` as a fixed-point `Q64.96` number is:
$$\sqrt{P} = \frac{\text{sqrtPriceX96}}{2^{96}}$$

When swapping $\Delta x$ into a pool with active liquidity $L$:
$$\Delta \sqrt{P} = \frac{\Delta x \cdot 2^{96}}{L}$$
$$\sqrt{P_{\text{next}}} = \sqrt{P} + \Delta \sqrt{P}$$

---

## 2. Dynamic Slippage & Price Impact Function

For a multi-split tranche $\Delta x_k$ swapped in pool $k$:
$$\Pi(\Delta x_k) = \frac{\Delta x_k}{2 \cdot L_k \cdot \sqrt{P_k}} + \gamma_{\text{fee}, k}$$
Where $\gamma_{\text{fee}, k} \in \{0.0001, 0.0005\}$ represents the static LP fee (1 bps or 5 bps).

### Cross-Venue Spread Equation
When buying on Venue $A$ (PancakeSwap v3) and selling on Venue $B$ (Uniswap v3):
$$\Delta_{\text{spread}} = \frac{P_B - P_A}{P_A}$$
Net profit for tranche size $S$:
$$\text{Net}(S) = S \cdot \left(\Delta_{\text{spread}} - \gamma_A - \gamma_B\right) - \left(\kappa_A + \kappa_B\right) \cdot S^2$$
Where $\kappa_i = \frac{1}{2 L_i \sqrt{P_i}}$ is the marginal price impact slope.

---

## 3. Optimal Dynamic Tranche Sizing ($S^*$)

Setting $\frac{\partial \text{Net}}{\partial S} = 0$:
$$S^* = \max\left(0, \frac{\Delta_{\text{spread}} - (\gamma_A + \gamma_B)}{2 \cdot (\kappa_A + \kappa_B)}\right)$$

### Evaluation on Live Candidates
1. **DAI / USDC (PancakeSwap 1 bps $\to$ Uniswap 1 bps):**
   - Gross price edge: $\Delta_{\text{spread}} \approx +1.4\text{ bps}$ ($0.014\%$).
   - Round-trip LP fee toll: $\gamma_A + \gamma_B = 1\text{ bps} + 1\text{ bps} = 2.0\text{ bps}$ ($0.02\%$).
   - Net marginal edge: $+1.4 - 2.0 = -0.6\text{ bps}$.
   - On a $50.00 swap: Net fee loss is only $-0.0029\text{ USDC}$ ($0.29$ cents)!
2. **WBTC / USDC (PancakeSwap 5 bps $\to$ Uniswap 5 bps):**
   - Gross price edge: $\Delta_{\text{spread}} \approx +1.0\text{ bps}$.
   - Round-trip LP fee toll: $\gamma_A + \gamma_B = 5\text{ bps} + 5\text{ bps} = 10.0\text{ bps}$ ($0.10\%$).
   - Net marginal edge: $-9.0\text{ bps}$.
   - On a $50.00 swap: Net fee loss is $-0.0585\text{ USDC}$.

Combined fee friction across both $50 swaps:
$$\text{Total Fee Drag} = -0.0029 + -0.0585 = \mathbf{-\$0.0614\text{ USDC}}$$
Because the total fee toll on $100 volume was limited to $0.0614 USDC, a small buffer of $0.15 USDC in the executor contract was sufficient to ensure `endingBalance >= assets + minProfit`, preventing debt-lock and ensuring atomic repayment of the $110.00 USDC flash loan.
