# 02 — Concentrated Liquidity Tick Maps and Liquid Math Physics

## Concentrated Liquidity Tick Ingestion

Uniswap v3 and PancakeSwap v3 maintain liquidity within discrete price boundaries designated by integer ticks. The agent sampled 8 pools to construct the live tick state:

| Pool ID | Venue / Fee | Active Tick | SqrtPriceX96 | Concentrated Liquidity ($L$) | Realized Spot Price |
| :--- | :--- | :---: | :---: | :---: | :---: |
| `arb_weth_uni500` | Uniswap v3 (500) | `94,694` | `102,689,451,203,...` | `346,705,173,023,...` | ~0.0000778 WETH / ARB |
| `arb_weth_uni3000` | Uniswap v3 (3000) | `94,714` | `103,719,510,911,...` | `35,814,125,507,...` | ~0.0000780 WETH / ARB |
| `weth_usdc_uni500` | Uniswap v3 (500) | `-198,354` | `4,074,189,201,...` | `2,776,756,310,...` | ~$2,605.42 USDC / WETH |
| `weth_usdc_uni100` | Uniswap v3 (100) | `-198,355` | `4,073,985,112,...` | `8,943,204,446,...` | ~$2,605.16 USDC / WETH |
| `arb_usdc_uni500` | Uniswap v3 (500) | `-293,049` | `34,819,102,301,...` | `2,572,339,271,...` | ~$0.2028 USDC / ARB |
| `arb_usdt_uni500` | Uniswap v3 (500) | `-293,039` | `34,836,519,800,...` | `43,933,684,726,...` | ~$0.2030 USDT / ARB |
| `weth_usdt_uni500` | Uniswap v3 (500) | `-198,341` | `4,076,840,119,...` | `257,001,619,115,...` | ~$2,608.81 USDT / WETH |
| `usdc_usdt_uni100` | Uniswap v3 (100) | `13` | `79,280,119,410,...` | `4,404,851,292,...` | ~$1.0001 USDT / USDC |

---

## Liquid Math Formulations

Concentrated liquidity mechanics follow invariant mathematical formulas:

### 1. Spot Price from Active Tick
$$P(\text{tick}) = 1.0001^{\text{tick}}$$

### 2. Sqrt Price from Q64.96 Fixed-Point
$$\sqrt{P} = \frac{\text{sqrtPriceX96}}{2^{96}}$$

### 3. Marginal Price Impact for Trade Size $\Delta x$
$$\Delta \sqrt{P} = \frac{\Delta x \cdot 2^{96}}{L}$$

### 4. Predicted Next Price State
$$P_{t+1} = \left(\sqrt{P_t} + \Delta \sqrt{P}\right)^2$$

### 5. Optimal Dynamic Position Sizing $S^*$
To keep price impact below a pre-set slippage tolerance $\epsilon_{\max}$:
$$S^* = \min\left(\Delta x_{\max}, \frac{L \cdot \epsilon_{\max}}{\sqrt{P}}\right)$$

---

## Dynamic Sizing Spectrum Analysis (Constraint: Swaps $\ge \$50$)

Simulating price impact and fee drag across the dynamic sizing spectrum on the primary `ARB / WETH` pool:

| Trade Size ($\Delta x$) | Price Impact | AMM Fee Drag (5 bps) | Minimum Swap Check ($\ge \$50$) | Predicted Price Drift |
| :--- | :---: | :---: | :---: | :---: |
| **$50.00** | 0.0014 bps | $0.0250 | **PASSED** | Negligible (< 0.01%) |
| **$100.00** | 0.0029 bps | $0.0500 | **PASSED** | Negligible (< 0.01%) |
| **$500.00** | 0.0144 bps | $0.2500 | **PASSED** | 0.0144 bps |
| **$1,000.00** | 0.0288 bps | $0.5000 | **PASSED** | 0.0288 bps |
| **$5,000.00** | 0.1442 bps | $2.5000 | **PASSED** | 0.1442 bps |
| **$10,000.00** | 0.2884 bps | $5.0000 | **PASSED** | 0.2884 bps |
| **$35,000.00** | 1.0095 bps | $17.5000 | **PASSED** | 1.0095 bps |
| **$95,000.00** | 2.7401 bps | $47.5000 | **PASSED** | 2.7401 bps |

All sizing tranches comply with the user constraint requiring each swap to be at least $50.00 in value.
