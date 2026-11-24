# 01 — Level-2 Multi-Hop Tick Map Scan, Liquidity Ingestion & Liquid Math Formulation

## 1. On-Chain Ingestion Scope & Multi-Hop Topologies

In Round 18, the Arbitrum Autonomous Flashloan Engine ingests live on-chain concentrated liquidity (CLMM) state on Arbitrum One (Block `#518144155`). The scanner expands beyond single-pair swaps to evaluate **multi-pool splits** and **multi-hop triangular topologies** across three major decentralized exchange factory and pool architectures:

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

To satisfy the operational invariant requiring fresh candidate assets, Round 18 rotates strictly into tokens never evaluated in prior rounds:
- **`BAL`** ([`0x040d1EdC9569d4Bab2D15287Dc5A4F10F56a56B8`](https://arbiscan.io/address/0x040d1EdC9569d4Bab2D15287Dc5A4F10F56a56B8)) — Balancer Protocol governance token (18 decimals).
- **`weETH`** ([`0x35751007a407ca6FEFfE80b3cB397736D2cf4dbe`](https://arbiscan.io/address/0x35751007a407ca6FEFfE80b3cB397736D2cf4dbe)) — ether.fi Liquid Restaked ETH (18 decimals).
- **`USDe`** ([`0x5d3a1Ff2b6BAb83b63cd9AD0787074081a52ef34`](https://arbiscan.io/address/0x5d3a1Ff2b6BAb83b63cd9AD0787074081a52ef34)) — Ethena synthetic dollar (18 decimals).
- **`WINR`** ([`0xd77b108d4f6cefaa0cae9506a934e825becca46e`](https://arbiscan.io/address/0xd77b108d4f6cefaa0cae9506a934e825becca46e)) — WINR Protocol gaming ecosystem asset (18 decimals).
- **`ezETH`** ([`0x2416092f143378750bb29b79eD961ab195CcEea5`](https://arbiscan.io/address/0x2416092f143378750bb29b79eD961ab195CcEea5)) — Renzo Liquid Restaked ETH (18 decimals).

**Excluded Prior Tokens (30 Assets):** `ARB`, `RDNT`, `CRV`, `LINK`, `GMX`, `JONES`, `MAGIC`, `DAI`, `WBTC`, `rAAPL`, `PEAR`, `NST`, `RAIN`, `MOR`, `USDT`, `wstETH`, `PENDLE`, `LDO`, `AAVE`, `GRT`, `COMP`, `GRAIL`, `FXS`, `SPELL`, `STG`, `UNI`, `FRAX`, `WOO`, `crvUSD`, `LUSD`.

---

## 2. Ingested Level-2 Pool States & Tick Map Metrics

At Block `#518144155`, the reference price of WETH was measured at **$2,329.73 USD** via the Uniswap v3 5 bps WETH/USDC pool ([`0xC6962004f452bE9203591991D15f6b388e09E8D0`](https://arbiscan.io/address/0xC6962004f452bE9203591991D15f6b388e09E8D0)).

The live Level-2 state across candidate asset pools is tabulated below:

| Asset & Pair | Protocol Venue | Contract Address | Active Tick | LP Fee | Active Liquidity ($L$) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`BAL / WETH`** (30 bps) | Uniswap v3 | [`0x6f7341a7...`](https://arbiscan.io/address/0x6f7341a7091329E8207EEE04fD6638330BCA2ee3) | `-99,612` | 30.00 bps | $5.29 \times 10^{16}$ |
| **`weETH / WETH`** | Camelot v3 (Algebra) | [`0x293DFD99...`](https://arbiscan.io/address/0x293DFD996d5cd72Bed712B0EEAb96DBE400c0416) | `1,005` | 0.50 bps | $2.64 \times 10^{22}$ |
| **`weETH / WETH`** (5 bps) | Uniswap v3 | [`0xd90660A0...`](https://arbiscan.io/address/0xd90660A0b8Ad757e7C1d660CE633776a0862b087) | `984` | 5.00 bps | $5.32 \times 10^{16}$ |
| **`weETH / WETH`** (30 bps) | Uniswap v3 | [`0xA169d1aB...`](https://arbiscan.io/address/0xA169d1aB5c948555954D38700a6cDAA7A4E0c3A0) | `979` | 30.00 bps | $3.74 \times 10^{21}$ |
| **`USDe / WETH`** | Camelot v3 (Algebra) | [`0xeeCdC028...`](https://arbiscan.io/address/0xeeCdC028b2A3B132271eCFea3b32F4f5d8D8d0DF) | `-78,215` | 45.09 bps | $1.69 \times 10^{17}$ |
| **`USDe / USDC`** | Camelot v3 (Algebra) | [`0xc23f308C...`](https://arbiscan.io/address/0xc23f308CF1bFA7efFFB592920a619F00990F8D74) | `-276,328` | 1.00 bps | $1.12 \times 10^{19}$ |
| **`WINR / WETH`** | Camelot v3 (Algebra) | [`0x695eb090...`](https://arbiscan.io/address/0x695eb0907cACAE045D32838dc152Ee7696e49B06) | `138,421` | 106.18 bps | $4.11 \times 10^{18}$ |
| **`WINR / WETH`** (30 bps) | Uniswap v3 | [`0x102Aa719...`](https://arbiscan.io/address/0x102Aa719FbCE3E9BB0366066Be29D47c3e41B5cE) | `116,141` | 30.00 bps | $1.04 \times 10^{13}$ |
| **`ezETH / WETH`** | Camelot v3 (Algebra) | [`0xaA45265A...`](https://arbiscan.io/address/0xaA45265A94C93802BE9511E426933239117E658f) | `823` | 1.00 bps | $2.12 \times 10^{21}$ |
| **`ezETH / WETH`** (5 bps) | Uniswap v3 | [`0x273e16a8...`](https://arbiscan.io/address/0x273e16a801476b40B3d27bb409fae66f2860d20C) | `785` | 5.00 bps | $3.38 \times 10^{14}$ |
| **`ezETH / WETH`** (30 bps) | Uniswap v3 | [`0xf7194bC6...`](https://arbiscan.io/address/0xf7194bC65299Cc29D368BB49bd22fc3F3258D139) | `659` | 30.00 bps | $5.17 \times 10^{16}$ |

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

In a 3-hop triangular route ($A \to B \to C \to A$, e.g. `USDC -> WETH -> weETH -> USDC`):
1. **Compound Fee Hurdle:**
   $$\phi_{\text{compound}} = 1 - \prod_{k=1}^3 (1 - \phi_k) \approx \sum_{k=1}^3 \phi_k$$
   For Uniswap v3 5 bps WETH/USDC, Camelot v3 0.5 bps weETH/WETH, and Uniswap v3 30 bps weETH/USDC:
   $$\phi_{\text{compound}} \approx 5\text{ bps} + 0.5\text{ bps} + 30\text{ bps} = 35.5\text{ bps}$$

2. **Compound Slippage Impact:**
   $$\kappa_{\text{tri}} = \sum_{k=1}^3 \kappa_k$$
   $$\Pi(S) = (\Delta_{\text{tri}} - \phi_{\text{compound}}) S - \kappa_{\text{tri}} S^2$$

### 3.3 Closed-Form Optimal Sizing ($S^*$)

Setting $\frac{d\Pi}{dS} = 0$:
$$S^* = \frac{\Delta_{\text{tri}} - \phi_{\text{compound}}}{2 \kappa_{\text{tri}}}$$

Where:
- $\Delta_{\text{tri}}$ is the gross triangular price disparity in basis points.
- If $\Delta_{\text{tri}} \le \phi_{\text{compound}}$, then $S^* = 0$, proving that no non-zero trade size can yield positive PnL under resting pool liquidity.
- In our on-chain measurement at Block `#518144155`, the gross edge across active venues ranged between $3.5\text{ bps}$ and $38.0\text{ bps}$, strictly below the compound fee tolls. Hence, $\Pi(S) < 0$ for all positive borrow sizes $S > 0$.
