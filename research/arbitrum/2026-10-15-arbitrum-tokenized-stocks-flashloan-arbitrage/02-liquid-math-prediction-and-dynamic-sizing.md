# 02 — Liquid Math Prediction, Price Impact Physics & Dynamic Position Sizing

## 1. Concentrated Liquidity Mathematical Formulation

In Uniswap v3 and concentrated liquidity market makers, the relation between capital input $\Delta x$, price change $\Delta \sqrt{P}$, and active liquidity $L$ is governed by:

$$L = \frac{\Delta x}{\Delta \left(\frac{1}{\sqrt{P}}\right)} = \frac{\Delta y}{\Delta \sqrt{P}}$$

When executing an arbitrage trade of size $\Delta x$ into a pool with liquidity $L$ and initial price $P_t$:

1. **Marginal Price Movement (Slippage)**:
   $$\text{Price Impact (bps)} = \frac{\Delta x \cdot \sqrt{P_t}}{L + \Delta x \cdot \sqrt{P_t}} \times 10,000 \approx \frac{\Delta x}{L} \times 10,000$$

2. **Predicted Next Price State $P_{t+1}$**:
   $$P_{t+1} = P_t \times \left(1 + \frac{\Delta x \sqrt{P_t}}{L}\right)^2$$

3. **Protocol Fee Drag**:
   $$\text{Fee Amount (\USD)} = \Delta x \times \sum_{i=1}^{N} f_{\text{pool}, i}$$

Unlike price impact, which is non-linear and quadratic beyond tick boundaries, pool fees scale strictly linearly.

---

## 2. Dynamic Position Sizing Sweep on `TSLAus` ($278M Depth)

Using the real-time on-chain parameters of the `TSLAus / USDC` 1-bps pool ($L = 790,828,927,913,490$):

| Tranche Size ($\Delta x$) | Nominal Notional | Predicted Price Impact | Cumulative Fee (1 bps) | Predicted Next Price ($P_{t+1}$) | Active Tick Traversal | Outcome |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **$1.00** | Micro Tranche | **0.0000 bps** | $0.0001 | $236.5659 | 0 ticks | Optimal / Zero Slippage |
| **$10.00** | Dynamic Tranche | **0.0001 bps** | $0.0010 | $236.5659 | 0 ticks | Optimal / Zero Slippage |
| **$100.00** | Dynamic Tranche | **0.0013 bps** | $0.0100 | $236.5659 | 0 ticks | Optimal / Safe Execution |
| **$1,000.00** | Mid Tranche | **0.0126 bps** | $0.1000 | $236.5662 | 0 ticks | Minor Dispersion |
| **$10,000.00** | Large Tranche | **0.1264 bps** | $1.0000 | $236.5689 | 1 tick | Tick Crossing Detected |
| **$105,000.00** | Full Flash Borrow | **1.3277 bps** | $10.5000 | $236.5973 | 3+ ticks | Tick Exhaustion |

---

## 3. Mathematical Takeaways

1. **The Dynamic Sizing Law**:
   Borrowing institutional capital ($> \$100\text{k}$) does not mean swapping the entire principal in a single market order. In concentrated liquidity, swapping $105k directly against resting pools burns $10.50 in fees and triggers tick exhaustion.
2. **Optimal Dynamic Partitioning**:
   By partitioning borrow capital into dynamic execution tranches $S^* \le \$1,000$, the trader captures liquidity within the active tick boundary with **$\le 0.0126\text{ bps}$ price impact**, eliminating spread and slippage penalties.
3. **Multi-Split Execution**:
   To deploy larger notionals without slippage penalty, capital must be split across parallel pools (e.g. 50% `TSLAus` 100 fee + 50% `COIN.dw` 3000 fee) rather than crammed into a single pair.
