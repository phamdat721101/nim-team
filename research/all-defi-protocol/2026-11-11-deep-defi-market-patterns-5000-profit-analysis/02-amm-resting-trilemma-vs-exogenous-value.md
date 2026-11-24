# The AMM Slippage Trilemma vs. Exogenous Value Transfers

## Why Resting Circular AMM Arbitrage Cannot Generate $5,000 Profit

A critical question asked by algorithmic traders is: *"Can we flash-borrow $500,000 on Uniswap v3 / Aerodrome / DeepBook, swap through a circular token route, and extract $5,000 net profit?"*

The empirical answer—verified across hundreds of rounds in `.nim/lessons.jsonl`—is **NO**. Resting circular AMM swaps are fundamentally bound by the **AMM Slippage-Fee Trilemma**:

```
                                  [AMM TRILEMMA]
                                         /\
                                        /  \
                                       /    \
                     [Trade Size] <-----------> [Slippage & Impact]
                                       \    /
                                        \  /
                                         \/
                                    [Swap Fees]
```

### 1. Mathematical Breakdown of the Trilemma
1. **Swap Fees ($\sum Fee$):**
   - Each AMM pool charges between 5 bps (0.05%), 30 bps (0.30%), or 100 bps (1.00%).
   - A standard 2-leg circular trade (e.g., $WETH \to AERO \to WETH$) incurs at least:
     $$\text{Fee Loss} = \text{Amount} \times (Fee_1 + Fee_2) \approx 0.10\% \text{ to } 0.60\%$$
   - On a $100,000 swap, fees alone extract **-$100 to -$600 USD**.
2. **Quadratic Slippage / Price Impact:**
   - In constant-product ($x \cdot y = k$) or concentrated liquidity (CLMM) pools, price impact scales quadratically with trade size relative to pool depth ($L$):
     $$\Delta P \approx \frac{\Delta x}{L}$$
   - Swapping $100,000 through a $2,000,000 pool moves the market by ~5.0%, guaranteeing that the return leg sells at a heavily depressed price.
3. **The Resting Parity Equilibrium:**
   - In quiet market conditions, automated market makers rest in equilibrium with centralized exchanges (Binance, Coinbase).
   - Any resting spread between two DEX pools is already within the fee band:
     $$|\text{Price}_A - \text{Price}_B| < Fee_A + Fee_B$$
   - Therefore, circular swaps on resting liquidity are mathematically guaranteed to return a negative yield.

### 2. Empirical Evidence from Repository Lessons
- **Lesson `sui-r37` (`sui-r37-hurdle-enforcement-and-liquidation-formula-20261020`):**
  > *"Attempting $\ge \$1,000\text{ USD}$ swaps or $>95\%$ borrow allocation on resting Sui CLMM pools without recognizing that resting spatial DEX arbitrage cannot bridge the 100 bps spread required for $>\$10$ profit, causing Move VM aborts."*
- **Lesson `sui-r38` (`sui-r38-multi-pool-split-and-liquidation-formula-20261020`):**
  > *"Splitting 95% borrow funding across multiple resting CLMM pools reduces price impact relative to single-pool sweeps but still incurs an empirical deficit of -$488.94 SUI (-$1,100.11 USD), triggering Move VM aborts."*
- **Lesson `sui-r39` (`sui-r39-resting-amm-trilemma-and-liquidation-formula-20261020`):**
  > *"Believing that expanding to non-USDC pools and multi-pool splitting can allow circular resting AMM swaps to clear $>\$10$ profit on $\$1,000+$ swaps; resting AMM circular swaps are bound by the Trilemma where quadratic slippage guarantees net deficits and uncatchable Move VM repayment aborts."*

---

## The Solution: Exogenous Value Transfers

To generate **$5,000+ net profit in a single atomic block**, the value extracted **must come from an external subsidizer**, NOT from circular AMM price slippage:

1. **Protocol Subsidies (Liquidation Incentives):** The profit is paid out of the borrower's collateral, guaranteed by protocol code (4.5% to 15.0% bonus).
2. **Structural Market Mispricings (LRT / Stablecoin Depegs):** The profit is paid by an urgent seller accepting a 1.0%–2.0% loss on secondary markets to exit immediately.
3. **Intent Auction Surplus (CoW Swap / 1inch Fusion):** The profit is paid from the user's maximum slippage allowance in a descending Dutch auction.
