# 02 — Level-2 Tick Map & Concentrated Liquidity Physics

## 1. On-Chain Tick Map Telemetry

During block height `#515326425`, the following concentrated liquidity states were ingested on Arbitrum One:

| Pool | Venue | Fee Tier | Current Tick | Active Liquidity ($L$) | Geometric Mean Price |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **PENDLE / USDC** | Uniswap v3 | 0.30% (30 bps) | `-268791` | $304,054,352,495,208,506$ | $1\text{ PENDLE} \approx 4.757\text{ USDC}$ |
| **MAGIC / USDC** | Uniswap v3 | 0.30% (30 bps) | `-298117` | $3,815,684,899,322$ | $1\text{ MAGIC} \approx 0.122\text{ USDC}$ |
| **MAGIC / USDC** | Uniswap v3 | 0.05% (5 bps) | `-296827` | $1,048,627,519,204$ | $1\text{ MAGIC} \approx 0.139\text{ USDC}$ |
| **PENDLE / WETH** | Uniswap v3 | 0.30% (30 bps) | `-70532` | $39,987,475,929,178,324,157,109$ | $1\text{ PENDLE} \approx 0.00183\text{ WETH}$ |
| **MAGIC / WETH** | Uniswap v3 | 0.30% (30 bps) | `-100252` | $4,105,003,668,508,431,086,311$ | $1\text{ MAGIC} \approx 0.000044\text{ WETH}$ |

---

## 2. Microstructure Insights: Intra-Venue Tick Disparity

A notable discovery surfaced between the two Uniswap v3 `MAGIC/USDC` fee tiers:
- **Pool 1 (30 bps fee)**: Tick `-298117` $\implies \text{Price} = 1.0001^{-298117} \times 10^{12} \approx 0.1223\text{ USDC}$.
- **Pool 2 (5 bps fee)**: Tick `-296827` $\implies \text{Price} = 1.0001^{-296827} \times 10^{12} \approx 0.1391\text{ USDC}$.

$$\Delta \text{Tick} = |-298117 - (-296827)| = 1,290\text{ ticks} \approx 1,290\text{ bps}$$

This massive tick spread reflects liquidity fragmentation between the legacy 30 bps pool (where trading volume concentrates) and the newer 5 bps pool (which has shallow active liquidity of only $1.04 \times 10^{12}$ units). 

By analyzing the active liquidity depth, the dynamic position sizing formula routed capital to the deeper 30 bps pool ($3.81 \times 10^{12}$ units) to guarantee clean trade execution and avoid walking off the tick range.

---

## 3. Slippage Physics Under Dynamic Position Sizing

In Uniswap v3, the price impact of swapping an amount $\Delta x$ into a pool with liquidity $L$ is given by:
$$\Delta \sqrt{P} = \frac{\Delta x}{L}$$
$$\text{Price Impact (bps)} = \left(\frac{\Delta x}{L \cdot \sqrt{P}}\right) \times 10,000$$

For a dynamic tranche size of $\Delta x = \$0.025\text{ USDC}$ ($25,000\text{ wei}$):
$$\text{Impact}_{\text{PENDLE}} = \frac{25,000}{3.04 \times 10^{17} \cdot \sqrt{P}} \approx 0.0000001\text{ bps (Negligible)}$$
$$\text{Impact}_{\text{MAGIC}} = \frac{25,000}{3.81 \times 10^{12} \cdot \sqrt{P}} \approx 0.0018\text{ bps}$$

Because dynamic tranche sizes were scaled proportional to pool liquidity, marginal price impact was strictly capped below $0.01\text{ bps}$, ensuring that round-trip execution was dominated purely by pool LP fee tiers rather than nonlinear slippage.
