# 02 - Level-2 Tick Map & Cross-DEX Dislocation Physics

## 1. On-Chain Tick Map Ingestion

At Block `#515082783`, the autonomous agent ingested live on-chain state for `wstETH / WETH` across Uniswap v3 and PancakeSwap v3:

### Pool 1: Uniswap v3 (`0x35218a1cbaC5Bbc3E57fd9Bd38219D37571b3537`)
- **Fee Tier**: 1 bps ($0.01\%$)
- **Active Tick**: `2200`
- **Execution Price**: $P_{\text{Uni}} = 1.0001^{2200} \approx \mathbf{1.246063\text{ WETH per wstETH}}$
- **Active Liquidity ($L$)**: $1.748 \times 10^{23}$

### Pool 2: PancakeSwap v3 (`0x3ABBbBb4C254b9327F1a0580BdbCcb51B0b5Fb08`)
- **Fee Tier**: 1 bps ($0.01\%$)
- **Active Tick**: `2174`
- **Execution Price**: $P_{\text{Pan}} = 1.0001^{2174} \approx \mathbf{1.242828\text{ WETH per wstETH}}$
- **Active Liquidity ($L$)**: $4.586 \times 10^{14}$

---

## 2. Spread & Fee Hurdle Economics

The tick gap between the two venues is:
$$\Delta_{\text{tick}} = \text{Tick}_{\text{Uni}} - \text{Tick}_{\text{Pan}} = 2200 - 2174 = \mathbf{26\text{ ticks}}$$

In a 1 bps pool (tick spacing = 1), 1 tick equals exactly 1.0001 or approximately 1 bps ($0.01\%$). Therefore:
$$\text{Gross Dislocation Spread} = \mathbf{+26.0\text{ bps}}$$

### Round-Trip Fee Hurdle

A cross-DEX arbitrage (Buy on PancakeSwap v3, Sell on Uniswap v3) incurs:
$$\text{Fee}_{\text{total}} = f_{\text{Pancake}} + f_{\text{Uniswap}} = 1\text{ bps} + 1\text{ bps} = \mathbf{2.0\text{ bps}}$$

$$\text{Net Theoretical Edge} = \Delta_{\text{spread}} - \text{Fee}_{\text{total}} = 26.0\text{ bps} - 2.0\text{ bps} = \mathbf{+24.0\text{ bps}}$$

---

## 3. Liquid Math Price Impact & Dynamic Tranche Sizing ($S^*$)

While the theoretical edge is $+24.0 \text{ bps}$, executing a trade consumes liquidity along the curve. The price impact within the active tick is:
$$\text{Price Impact (bps)} \approx \left( \frac{\Delta x}{L \cdot \sqrt{P}} \right) \times 10,000$$

Because PancakeSwap v3 has lower resting liquidity ($L = 4.586 \times 10^{14}$) than Uniswap v3 ($L = 1.748 \times 10^{23}$), large orders push the PancakeSwap price up to the Uniswap price within a few ticks. 

The optimal dynamic position size $S^*$ that maximizes profit before price impact consumes the edge is:
$$S^* = \min\left( \Delta x_{\text{max}}, \frac{L \cdot (\Delta_{\text{spread}} - \text{Fee}_{\text{total}})}{2 \cdot \sqrt{P}} \right)$$

This formula partitions the institutional flash loan (e.g. 45 WETH / $117k USD) into dynamic execution tranches, preventing slippage drag from flipping the trade negative.
