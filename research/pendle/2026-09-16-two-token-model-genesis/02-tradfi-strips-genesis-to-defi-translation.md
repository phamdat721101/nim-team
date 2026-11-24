# 02 — From Wall Street STRIPS to DeFi: The Genesis of the Two-Token Model

**Topic:** [Pendle](../README.md)  
**Session:** `2026-09-16-two-token-model-genesis`  
**Date:** 2026-09-16  

---

## 1. The TradFi Blueprint: 1980s Wall Street Bond Stripping (STRIPS)

To understand how Pendle was conceived, one must examine the history of interest rate derivatives on Wall Street.

Prior to the 1980s, US Treasury bonds were issued as physical certificates with attached interest coupons. Investors holding a 10-year Treasury bond collected semi-annual coupon checks and the principal at maturity. However, institutional investors faced a core dilemma: **reinvestment risk**. When interest rates fell, the cash collected from coupons had to be reinvested at lower prevailing rates, dragging down the investor's total return.

In 1982, investment banks engineered a revolutionary solution:
- **Merrill Lynch** created **TIGRs** (*Treasury Investment Growth Receipts*).
- **Salomon Brothers** created **CATS** (*Certificates of Accrual on Treasury Securities*).

The banks physically separated ("stripped") the bond's principal certificate from its individual coupon sheets. They sold:
1. **The Corpus (Principal)**: Sold at a discount as a **Zero-Coupon Bond**. The buyer pays $600 today to receive $1,000 in 10 years, locking in a guaranteed compound rate with zero reinvestment risk.
2. **The Coupons (Interest)**: Sold as independent cash-flow annuities to investors needing specific payouts at specific future calendar dates.

In 1985, the US Department of the Treasury formalized this mechanism directly into the book-entry government securities system under the acronym **STRIPS** (*Separate Trading of Registered Interest and Principal of Securities*). STRIPS quickly grew into a foundational multi-trillion dollar market underpinning global institutional portfolio management.

```
+-----------------------------------------------------------------------------------+
|                           TRADITIONAL TREASURY BOND                               |
|                     [ Principal ($1,000) at Maturity T ]                          |
|             + [ Coupon 1 ] + [ Coupon 2 ] + ... + [ Coupon N ]                    |
+-----------------------------------------------------------------------------------+
                                         |
                                         | (STRIPS Decomposition)
                                         v
         +-------------------------------+-------------------------------+
         |                                                               |
         v                                                               v
[ Principal Corpus ]                                            [ Coupon Strips ]
Zero-Coupon Bond (Trades at discount)                           Pure Cash-Flow Annuity
Guarantees fixed return to maturity                             Speculative & duration-matched
```

---

## 2. The 2020 DeFi Epiphany: "Benchmark" to "Pendle"

In late 2020, during the height of DeFi Summer, **TN Lee** (formerly head of business development at Kyber Network) and **Vu Nguyen** (former CTO at Digix DAO), alongside core developers GT and YK, were analyzing the explosive growth of Compound, Aave, and Yearn Finance.

They observed a profound paradox:
> In traditional finance, the interest rate derivatives market ($> \$500\text{ Trillion}$ notional) is roughly $4\times$ larger than the global equity market. Yet in DeFi, despite hundreds of millions of dollars flowing into Compound and Aave, **the interest rate derivative market was effectively zero**. 100% of capital was trapped in floating-rate money markets.

TN Lee and Vu Nguyen recognized that a yield-bearing token in DeFi (such as Compound's `cUSDC` or Aave's `aUSDC`) is fundamentally **a bond with perpetual, variable coupons**:
- It holds principal collateral.
- It generates continuous, variable interest cash flows block-by-block.

The conceptual hurdle in DeFi was that money market tokens have **no maturity date**; they compound continuously into infinity.

### The Breakthrough Idea
To translate Wall Street bond stripping to Ethereum, the team realized they simply had to **introduce an artificial expiration boundary ($T$)**:

1. Take any yield-bearing token (Compound `cToken`, Aave `aToken`, Yearn `yVault`).
2. Wrap it with an agreed future maturity timestamp ($T$).
3. Mathematically split that wrapped asset into two separate ERC-20 tokens:
   - **Principal Token (PT)**: Entitles the bearer to the original underlying collateral at timestamp $T$.
   - **Yield Token (YT)**: Entitles the bearer to all variable interest accrued by the collateral between the minting block and timestamp $T$.

Initially developing under the stealth project name **"Benchmark"** in November 2020, the team rebranded the protocol to **Pendle** prior to their testnet rollout. The name "Pendle" was chosen to symbolize a **pendulum** swinging between principal value and fluctuating interest rates—maintaining continuous market equilibrium through automated arbitrage.

Pendle officially launched on the Ethereum mainnet in **June 2021**.

---

## 3. The Two-Token Mathematical Abstraction

The core protocol identity is an immutable mathematical invariant:

$$\text{1 Yield-Bearing Asset (YBA)} \iff 1\text{ PT} + 1\text{ YT} \quad (\text{Maturity } T)$$

```
                                  [ 100 USDC ]
                                       |
                                       v (Deposit into Aave v2)
                                 [ 100 aUSDC ]
                                       |
                                       v (Deposit into Pendle, Maturity: Dec 31)
                    +------------------+------------------+
                    |                                     |
                    v                                     v
          [ 100 PT-aUSDC-Dec31 ]                [ 100 YT-aUSDC-Dec31 ]
   - Trades at a discount (< $1.00)       - Collects all Aave lending interest
   - Redeemable 1:1 for 100 USDC on Dec 31- Value decays toward $0.00 on Dec 31
   - Zero exposure to floating rate drop  - Extreme capital leverage on yield spikes
```

### The Conservation of Value
At any timestamp $t \le T$, the sum of the market price of 1 PT and 1 YT must equal the current market price of the underlying asset:

$$P_{\text{PT}}(t) + P_{\text{YT}}(t) = P_{\text{Underlying}}(t)$$

If $P_{\text{PT}}(t) + P_{\text{YT}}(t) < P_{\text{Underlying}}(t)$:
- Arbitrageurs buy 1 PT and 1 YT from the secondary market at a discount.
- Combine and burn them via the Pendle contract to redeem 1 full unit of the underlying asset.
- Pocket the risk-free arbitrage profit.

If $P_{\text{PT}}(t) + P_{\text{YT}}(t) > P_{\text{Underlying}}(t)$:
- Arbitrageurs deposit 1 unit of underlying asset to mint 1 PT + 1 YT.
- Sell both tokens separately on the secondary market.
- Pocket the premium.

This tight no-arbitrage boundary ensures that the two-token model remains dynamically pegged to real underlying collateral at all times.

---

## 4. How the Model Solves Each User Persona's Problem

### 1. The Fixed-Rate Investor (Zero-Coupon Bond Buyer)
- **Action**: Buys `PT-aUSDC` at a discounted market price (e.g., $\$0.92$ with 1 year to maturity).
- **Yield Calculation**:
  $$\text{Implied Fixed APY} = \left(\frac{1.00}{0.92}\right)^{\frac{365}{365}} - 1 = 8.69\%$$
- **Outcome**: The buyer has locked in a guaranteed $8.69\%$ return in USDC. Even if Aave's utilization drops to zero and lending APY falls to $0.01\%$, the PT contract holds the collateral necessary to pay out $\$1.00$ on the maturity date. Floating rate volatility is completely eliminated.

### 2. The Yield Speculator / Maximizer (Long Yield)
- **Action**: Buys `YT-aUSDC` for $\$0.08$.
- **Mechanics**: Holding 100 YT entitles the user to the variable interest generated by 100 aUSDC. But the user only spent $100 \times \$0.08 = \$8.00$.
- **Leverage Factor**:
  $$\text{Leverage} = \frac{\text{Underlying Value}}{\text{YT Price}} = \frac{\$1.00}{\$0.08} = 12.5\times$$
- **Outcome**: If borrowing demand on Aave surges and floating APY averages $20\%$ over the year, the 100 YT tokens collect $\$20.00$ in cash flows on an initial $\$8.00$ outlay—yielding a net profit of $\$12.00$ ($+150\%$ return). In contrast, holding 100 aUSDC directly would have only earned a $20\%$ return on $\$100$.

### 3. The Yield Monetizer (Instant Upfront Cash)
- **Action**: A liquidity provider or DAO with 1,000,000 aUSDC deposits their collateral into Pendle, mints 1,000,000 PT and 1,000,000 YT, and immediately sells the 1,000,000 YT on the market for $\$80,000$ cash today.
- **Outcome**: The user locks in $\$80,000$ in risk-free, upfront liquidity today, completely hedging against future interest rate collapses, while holding their 1,000,000 PT tokens to reclaim their full 1,000,000 USDC principal at maturity.

---

## 5. Summary of the Conceptual Leap

| Dimension | Compound / Aave Alone | Pendle Two-Token Strip |
|---|---|---|
| **Instrument Type** | Perpetual floating-rate money market | Fixed-term stripped principal + interest derivative |
| **Cash Flow Profile** | Erratic, block-by-block reactive yield | Guaranteed zero-coupon redemption (PT) OR levered floating yield (YT) |
| **Duration** | $t = \infty$ (undated) | Discrete maturity date ($T$) |
| **Rate Certainty** | $0\%$ certainty (pure float) | $100\%$ certainty on PT; isolated risk on YT |
| **TradFi Analogue** | Commercial bank savings account | US Treasury STRIPS / Fixed Income Derivatives |

By introducing this two-token abstraction, Pendle created the missing primitive that transformed DeFi lending from a chaotic casino of fluctuating yields into a programmable, institution-grade fixed-income market.
