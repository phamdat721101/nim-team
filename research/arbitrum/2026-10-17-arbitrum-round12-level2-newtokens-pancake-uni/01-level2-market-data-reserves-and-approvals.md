# 01 — Level-2 Market Data, Pool Reserves & Approval Event Telemetry

## 1. On-Chain Environment & Target Asset Rotation

In Round 12, asset selection strictly excluded all prior round channels (`ARB`, `WETH`, `USDC`, `USDT`, `PENDLE`, `MAGIC`, `RDNT`, `wstETH`, `cbBTC`, `rAAPL`, `GMX`, `PEAR`, `NST`) and rotated into fresh liquid assets:
1. **DAI** (`0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1`) — MakerDAO decentralized stablecoin.
2. **WBTC** (`0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f`) — Wrapped Bitcoin on Arbitrum.

Furthermore, the operational venue expanded beyond Uniswap v3 to integrate **PancakeSwap v3** (`0x1b81D678ffb9C0263b24A97847620C99d213eB14`) alongside **Uniswap v3** (`0xE592427A0AEce92De3Edee1F18E0157C05861564`).

---

## 2. Level-2 Pool Reserves & Concentrated Liquidity Tick State

At Arbitrum One block height `#515665313`, sequencer base fee was measured at `0.02 Gwei`. Concentrated liquidity state variables (`sqrtPriceX96`, tick index, active liquidity $L$) were sampled across 6 candidate pools:

| Pair | Protocol | Fee Tier | Current Tick | Active Liquidity ($L$) | Tick Spread |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **DAI / USDC** | PancakeSwap v3 | 1 bps (0.01%) | `276,326` | $2.020 \times 10^{19}$ | **2 ticks (0.02%)** |
| **DAI / USDC** | Uniswap v3 | 1 bps (0.01%) | `276,324` | $1.666 \times 10^{21}$ | (Ref) |
| **WBTC / USDC** | PancakeSwap v3 | 5 bps (0.05%) | `67,013` | $1.458 \times 10^{11}$ | **1 tick (0.01%)** |
| **WBTC / USDC** | Uniswap v3 | 5 bps (0.05%) | `67,012` | $1.970 \times 10^{12}$ | (Ref) |
| **WBTC / WETH** | PancakeSwap v3 | 5 bps (0.05%) | `265,363` | $2.468 \times 10^{14}$ | **5 ticks (0.05%)** |
| **WBTC / WETH** | Uniswap v3 | 5 bps (0.05%) | `265,368` | $2.435 \times 10^{17}$ | (Ref) |

### Key Microstructure Observations
- **DAI / USDC Parity:** A slight 2-tick ($0.02\%$) dislocation existed between PancakeSwap v3 and Uniswap v3. Buying DAI on PancakeSwap yielded 50.0051 DAI for $50 USDC, giving a 1.02 bps favorable price offset.
- **WBTC / USDC & WBTC / WETH:** Active tick spreads remained tightly compressed within 1–5 ticks, reflecting low latency cross-DEX arbitrage bot activity on major Arbitrum bluechip channels.

---

## 3. ERC-20 Approval Event Scan (Latest 50 Blocks)

A rolling window scan over the latest 50 blocks (`#515665263` to `#515665313`) across `USDC` and `DAI` was performed to identify pending whale flows or allowance overhang:
- **Total Approvals Captured:** 0 approvals in the 50-block window.
- **Whale Allowance Signal:** `NOMINAL` (zero pending flow pressure).
- **Conclusion:** Resting liquidity pools were unperturbed by pending toxic sandwich attacks or large volume dislocations, confirming stable conditions for execution.
