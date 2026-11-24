# 02 — Level-2 Tick Map & Concentrated Liquidity Telemetry

## 1. On-Chain Tick Map Telemetry

During block height `#515330472`, the following concentrated liquidity parameters were ingested on Arbitrum One:

| Pool | Venue | Fee Tier | Current Tick | Active Liquidity ($L$) | Geometric Mean Price |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **USDT / USDC** | Uniswap v3 | 0.01% (1 bps) | `12` | $3,251,780,251,762,213$ | $1\text{ USDT} \approx 1.0012\text{ USDC}$ |
| **wstETH / USDC** | Uniswap v3 | 0.05% (5 bps) | `-195744` | $5,263,044,212$ | $1\text{ wstETH} \approx 3,178.4\text{ USDC}$ |
| **wstETH / WETH** | Uniswap v3 | 0.01% (1 bps) | `2200` | $235,573,380,450,900,869,487,582$ | $1\text{ wstETH} \approx 1.2461\text{ WETH}$ |
| **cbBTC / WETH** | Uniswap v3 | 0.30% (30 bps) | `-265398` | $31,801,734,580,469$ | $1\text{ cbBTC} \approx 25.88\text{ WETH}$ |

---

## 2. Liquidity Depth Comparison: Stable vs Volatile Pools

The active liquidity of `USDT/USDC` ($3.25 \times 10^{15}$) is over **600,000x deeper** than `wstETH/USDC` ($5.26 \times 10^9$):
- In `USDT/USDC`, swapping $50,000 USD moves the price by only $0.015\text{ bps}$.
- In `wstETH/USDC`, swapping $50,000 USD moves the price by $3.89\text{ bps}$.

This asymmetry proves why dynamic partitioning must weight capital deployment by pool liquidity depth rather than blindly splitting 50/50 across divergent asset classes.
