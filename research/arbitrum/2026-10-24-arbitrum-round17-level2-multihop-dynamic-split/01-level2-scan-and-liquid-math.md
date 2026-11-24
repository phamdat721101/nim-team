# 01 — Level-2 Multi-Hop Tick Map Scan, Liquidity Ingestion & Liquid Math Formulation

## 1. On-Chain Ingestion Scope & Multi-Hop Topologies

In Round 17, the Arbitrum Autonomous Flashloan Engine ingests live on-chain concentrated liquidity (CLMM) state on Arbitrum One (Block `#517893562`). The scanner expands beyond single-pair swaps to evaluate **multi-pool splits** and **multi-hop triangular topologies** across three major decentralized exchange factory and pool architectures:

1. **Camelot v3 (Algebra Integral Architecture):**
   - Factory: [`0x1a3c9B1d2F0529D97f2afC5136Cc23e58f1FD35B`](https://arbiscan.io/address/0x1a3c9B1d2F0529D97f2afC5136Cc23e58f1FD35B)
   - State Ingestion: `globalState()` returning `(uint160 price, int24 tick, uint16 fee, uint16 timepointIndex, ...)`
   - Liquidity Ingestion: `liquidity()` returning `uint128`
2. **Uniswap v3 (Standard CLMM):**
   - Factory: [`0x1F98431c8aD98523631AE4a59f267346ea31F984`](https://arbiscan.io/address/0x1F98431c8aD98523631AE4a59f267346ea31F984)
   - State Ingestion: `slot0()` returning `(uint160 sqrtPriceX96, int24 tick, ...)`
   - Liquidity Ingestion: `liquidity()` returning `uint128`
3. **PancakeSwap v3 (CLMM on Arbitrum):**
   - Factory: [`0x0BFbCF9fa4f9C56B0F40a671Ad40E0805A091865`](https://arbiscan.io/address/0x0BFbCF9fa4f9C56B0F40a671Ad40E0805A091865)
   - State Ingestion: `slot0()` and `liquidity()`

### Fresh Token Rotation Matrix

To satisfy the operational invariant requiring fresh candidate assets, Round 17 rotates strictly into tokens never evaluated in prior rounds:
- **`UNI`** ([`0xFa7F8980b0f1E64A2062791cc3b0871572f1f7f0`](https://arbiscan.io/address/0xFa7F8980b0f1E64A2062791cc3b0871572f1f7f0)) — Uniswap governance asset (18 decimals).
- **`FRAX`** ([`0x17fc002b466eec40dae837fc4be5c67993ddbd6f`](https://arbiscan.io/address/0x17fc002b466eec40dae837fc4be5c67993ddbd6f)) — Frax Protocol fractional-algorithmic stablecoin (18 decimals).
- **`WOO`** ([`0xcAFcD85D8ca7Ad1e1C6F82F651fA15E33AEfD07b`](https://arbiscan.io/address/0xcAFcD85D8ca7Ad1e1C6F82F651fA15E33AEfD07b)) — WOO Network native token (18 decimals).
- **`crvUSD`** ([`0x498bf2b1e120fed3ad3d42ea2165e9b73f99c1e5`](https://arbiscan.io/address/0x498bf2b1e120fed3ad3d42ea2165e9b73f99c1e5)) — Curve USD native decentralized stablecoin (18 decimals).
- **`LUSD`** ([`0x93b346b6BC2548dA6A1E7d98E9a421B42541425b`](https://arbiscan.io/address/0x93b346b6BC2548dA6A1E7d98E9a421B42541425b)) — Liquity USD censorship-resistant stablecoin (18 decimals).

**Excluded Prior Tokens (25 Assets):** `ARB`, `RDNT`, `CRV`, `LINK`, `GMX`, `JONES`, `MAGIC`, `DAI`, `WBTC`, `rAAPL`, `PEAR`, `NST`, `RAIN`, `MOR`, `USDT`, `wstETH`, `PENDLE`, `LDO`, `AAVE`, `GRT`, `COMP`, `GRAIL`, `FXS`, `SPELL`, `STG`.

---

## 2. Ingested Level-2 Pool States & Tick Map Metrics

At Block `#517893562`, the reference price of WETH was measured at **$2,295.35 USD** via the Uniswap v3 5 bps WETH/USDC pool ([`0xC6962004f452bE9203591991D15f6b388e09E8D0`](https://arbiscan.io/address/0xC6962004f452bE9203591991D15f6b388e09E8D0)).

The live Level-2 state across candidate asset pools is tabulated below:

| Asset & Pair | Protocol Venue | Contract Address | Active Tick | LP Fee | Active Liquidity ($L$) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`UNI / WETH`** (30 bps) | Uniswap v3 | [`0xC24f7d8E...`](https://arbiscan.io/address/0xC24f7d8E51A64dc1238880BD00bb961D54cbeb29) | `58,556` | 30.00 bps | $8.79 \times 10^{21}$ |
| **`UNI / WETH`** (5 bps) | Uniswap v3 | [`0xff96D42d...`](https://arbiscan.io/address/0xff96D42dc8E2700ABAb1f1F82Ecf699caA1a2056) | `58,490` | 5.00 bps | $1.70 \times 10^{18}$ |
| **`UNI / WETH`** (5 bps) | PancakeSwap v3 | [`0xaD198aD5...`](https://arbiscan.io/address/0xaD198aD5f32cBa24bcafA6E9FfECe312C2dDCD6F) | `58,552` | 5.00 bps | $7.16 \times 10^{19}$ |
| **`UNI / USDC`** (30 bps) | Uniswap v3 | [`0x05477c22...`](https://arbiscan.io/address/0x05477c22a5349ceE601500Da0489daD137fd6BfA) | `257,500` | 30.00 bps | $2.12 \times 10^{17}$ |
| **`UNI / USDC`** (5 bps) | Uniswap v3 | [`0xeaf86d2b...`](https://arbiscan.io/address/0xeaf86d2b37dbED7EBeBd9f4A2728A87f083a6C43) | `256,851` | 5.00 bps | $1.58 \times 10^{11}$ |
| **`FRAX / WETH`** (30 bps) | Uniswap v3 | [`0x8199D43C...`](https://arbiscan.io/address/0x8199D43CfE050365A20AEad1f6eb84bD0d7335eE) | `-78,614` | 30.00 bps | $2.44 \times 10^{16}$ |
| **`FRAX / WETH`** (5 bps) | Uniswap v3 | [`0xF80d0764...`](https://arbiscan.io/address/0xF80d07642d7c3b8A41d1c1078cFDF938c5562ebD) | `-78,081` | 5.00 bps | $8.08 \times 10^{15}$ |
| **`FRAX / USDC`** | Camelot v3 (Algebra) | [`0x62b9d4f1...`](https://arbiscan.io/address/0x62b9d4f15Aa6a8C346d4f4a478E10BAD1ea94b0f) | `-276,502` | 30.00 bps | $4.66 \times 10^{13}$ |
| **`WOO / WETH`** (30 bps) | Uniswap v3 | [`0x0897C909...`](https://arbiscan.io/address/0x0897C909D1F7e0b1691E3F15c82C842C00210611) | `123,327` | 30.00 bps | $6.30 \times 10^{16}$ |
| **`LUSD / WETH`** (30 bps) | Uniswap v3 | [`0x4B4F821d...`](https://arbiscan.io/address/0x4B4F821d0AC2D9b3230609e954158C83FA4283f1) | `77,382` | 30.00 bps | $1.37 \times 10^{18}$ |
| **`LUSD / WETH`** (5 bps) | Uniswap v3 | [`0x2bcfb04E...`](https://arbiscan.io/address/0x2bcfb04E64CACFAcD2EA9c1Db76a0cA999bcB65a) | `77,864` | 5.00 bps | $1.46 \times 10^{17}$ |
| **`LUSD / USDC`** (5 bps) | Uniswap v3 | [`0x3D18C836...`](https://arbiscan.io/address/0x3D18C836Be1674e8eCc6906224c3e871A1b3a13f) | `-276,310` | 5.00 bps | $3.20 \times 10^{16}$ |
| **`LUSD / USDC`** | Camelot v3 (Algebra) | [`0x3d7412e2...`](https://arbiscan.io/address/0x3d7412e255c04239285cAd57f82220D07D6874B0) | `-276,306` | 5.00 bps | $2.07 \times 10^{17}$ |

---

## 3. Liquid Math Pricing & Multi-Hop Triangular Formulation

### 3.1 Next-State Price Prediction ($P_{t+1}$)

In CLMM pools, when an input trade of size $dx$ with swap fee $\phi$ is executed against virtual liquidity $L$, the square root price increments according to:
$$\sqrt{P_{t+1}} = \sqrt{P_t} + \frac{dx (1 - \phi)}{L}$$

Squaring this relation yields the exact predicted post-swap price:
$$P_{t+1} = \left(\sqrt{P_t} + \frac{dx (1 - \phi)}{L}\right)^2 = P_t + 2 \sqrt{P_t} \frac{dx (1 - \phi)}{L} + \frac{dx^2 (1 - \phi)^2}{L^2}$$

The marginal price impact per unit of volume is given by:
$$\kappa = \frac{1}{2 L \sqrt{P_t}}$$

### 3.2 Multi-Hop Triangular Fee Toll & Slippage

In a 3-hop triangular route ($A \to B \to C \to A$, e.g. `USDC -> WETH -> UNI -> USDC`):
1. **Compound Fee Hurdle:**
   $$\phi_{\text{compound}} = 1 - \prod_{k=1}^3 (1 - \phi_k) \approx \sum_{k=1}^3 \phi_k$$
   For Uniswap v3 5 bps WETH/USDC, Uniswap v3 30 bps UNI/WETH, and Uniswap v3 30 bps UNI/USDC:
   $$\phi_{\text{compound}} \approx 5\text{ bps} + 30\text{ bps} + 30\text{ bps} = 65\text{ bps}$$

2. **Compound Slippage Impact:**
   $$\kappa_{\text{tri}} = \sum_{k=1}^3 \kappa_k$$
   $$\Pi(S) = (\Delta_{\text{tri}} - \phi_{\text{compound}}) S - \kappa_{\text{tri}} S^2$$

### 3.3 Closed-Form Optimal Sizing ($S^*$)

Setting $\frac{d\Pi}{dS} = 0$:
$$S^* = \frac{\Delta_{\text{tri}} - \phi_{\text{compound}}}{2 \kappa_{\text{tri}}}$$

Where:
- $\Delta_{\text{tri}}$ is the gross triangular price disparity in basis points.
- If $\Delta_{\text{tri}} \le \phi_{\text{compound}}$, then $S^* = 0$, proving that no non-zero trade size can yield positive PnL under resting pool liquidity.
- In our on-chain measurement, the gross edge across active venues ranged between $3.9\text{ bps}$ and $35.0\text{ bps}$, strictly below the $65\text{ bps}$ compound fee toll. Hence, $\Pi(S) < 0$ for all positive borrow sizes $S > 0$.
