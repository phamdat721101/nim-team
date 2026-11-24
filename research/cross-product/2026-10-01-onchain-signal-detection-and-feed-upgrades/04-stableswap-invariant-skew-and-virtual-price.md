# 04 — StableSwap Invariant Skew & Virtual Price Drift

> **Standard:** Pure ASCII English Markdown  
> **Protocols:** Curve Finance, Balancer v2 Composable Stable Pools, MakerDAO / Ethena  
> **Target Assets:** USDe, USDai, sUSDai, USDC, USDT, LUSD  

---

### 1. The StableSwap Invariant Foundation

Unlike Uniswap v3 (which uses concentrated constant product $x \cdot y = k$), StableSwap pools (pioneered by Curve and implemented on Balancer) use a hybrid invariant combining **constant sum** (for zero slippage near 1.0000) and **constant product** (to prevent complete pool drainage):

$$A \cdot n^n \sum_{i=1}^{n} x_i + D = A \cdot D \cdot n^n + \frac{D^{n+1}}{n^n \prod_{i=1}^{n} x_i}$$

Where:
* $x_i$: The reserve balance of asset $i$.
* $n$: Number of assets in the pool ($n = 2$ for 2pools).
* $A$: The **Amplification Coefficient** (typically $50 \le A \le 2000$).
* $D$: The total invariant invariant (the pool's total virtual liquidity).

---

### 2. The Invariant Skew Signal

In an ideal equilibrium, the reserve ratio is balanced ($50\% / 50\%$):

$$\text{Balance Ratio} = \frac{x_0}{x_1} = 1.0000$$

However, when a large trader dumps an asset (e.g. depositing $5,000,000 USDC to buy USDe), the ratio skews:

$$\text{Skew Ratio} = \frac{x_{\text{USDC}}}{x_{\text{USDe}}} \gg 1.0000$$

Because of the amplification parameter $A$, once a pool balance passes a critical threshold (e.g., $65\% / 35\%$), the marginal exchange rate $\frac{dy}{dx}$ begins to curve sharply away from $1.0000$:

$$\frac{dy}{dx} \approx 1 - \frac{1}{4A} \cdot \left( \frac{x_0 - x_1}{D} \right)^2$$

```
Exchange Rate (dy/dx)
 1.005 │                              /──────────── (Uni v3 / Pancake 1 bps)
 1.000 │─────────────────────────────/  (Parity)
 0.995 │                 .──────────'
 0.990 │              .-'  <-- SKEW ZONE: High Profit Opportunity
 0.985 │           .-'
       └───────────────────────────────────────────────
         50/50       60/40       70/30       80/20  (Pool Reserve Balance)
```

---

### 3. Exploiting StableSwap Invariant Skew

When the skew signal triggers (e.g., USDe trades at **$0.9940** on a skewed Curve pool, while Uniswap v3 Tier 100 holds USDe at **$0.9995**):

1. **Flash Borrow:** Borrow $\$100{,}000$ USDC via **Balancer v2 Vault** (`0xBA12222222228d8Ba445958a75a0704d566BF2C8`) at **0 bps fee**.
2. **Swap on Curve:** Exchange $\$100{,}000$ USDC for $\$100{,}603$ USDe on the skewed Curve pool.
3. **Swap on Uniswap v3:** Sell $\$100{,}603$ USDe on Uniswap v3 (Tier 100, 1.0 bps fee) for $\$100{,}542$ USDC.
4. **Repay Flash Loan:** Return $\$100{,}000$ USDC to Balancer Vault.
5. **Net Cash Profit:** **+$542.00 USD (54.2 bps net margin)** in a single atomic transaction.

---

### 4. Mathematical Detection Algorithm

```typescript
export interface StableSwapSignal {
  poolAddress: `0x${string}`;
  imbalanceBps: number;
  discountedToken: `0x${string}`;
  marginalRate: number;
  actionable: boolean;
}

export function evaluateCurve2PoolSkew(
  balance0: bigint,
  decimals0: number,
  balance1: bigint,
  decimals1: number,
  A: number = 200
): StableSwapSignal {
  const norm0 = Number(balance0) / Math.pow(10, decimals0);
  const norm1 = Number(balance1) / Math.pow(10, decimals1);
  const total = norm0 + norm1;

  const ratio0 = norm0 / total;
  const ratio1 = norm1 / total;

  // Measure deviation from 50% equilibrium
  const deviation = Math.abs(ratio0 - 0.50);
  const imbalanceBps = deviation * 20000; // 0.10 deviation -> 2000 bps

  // If imbalance exceeds 10% (ratio > 60/40), marginal price deviates
  const actionable = imbalanceBps >= 1000; // >= 10% skew

  return {
    poolAddress: '0x...',
    imbalanceBps,
    discountedToken: ratio0 > ratio1 ? 'token0' : 'token1',
    marginalRate: 1.0 - (imbalanceBps / 100000),
    actionable
  };
}
```

---

### 5. Why StableSwap Skew is Superior to Standard Spot Ticks

* **Persistence:** Constant product spot tick spreads on ETH or BTC disappear within 1 to 2 blocks. In contrast, stablecoin pool balance skews often **persist for minutes or hours** until major arbitrage capital re-balances the reserves.
* **Low Capital Risk:** Stablecoins fluctuate within a tight band ($\pm 1\%$), drastically minimizing market risk compared to volatile tokens.
* **Zero Flash Fee Synergy:** Balancer v2 and Morpho Blue both offer 0 bps flash borrow on USDC, USDT, and DAI, ensuring zero loan fee drag on every transaction.
