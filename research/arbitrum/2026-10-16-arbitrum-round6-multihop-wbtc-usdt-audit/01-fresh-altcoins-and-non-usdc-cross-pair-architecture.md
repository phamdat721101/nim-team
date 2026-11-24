# 01 — Fresh Altcoins & Non-USDC Cross-Pair Architecture

## Selection Rationale for Fresh Altcoins

In accordance with strict token isolation rules, Round 6 rotated completely into fresh high-liquidity altcoins on Arbitrum One:

1. **Wrapped Bitcoin (`WBTC`)**: `0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f`
   - Deepest non-ETH asset on Arbitrum One ($200M+ TVL).
   - Supported directly in Morpho Blue with 69.35 WBTC available for borrowing.
2. **Tether USD (`USDT`)**: `0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9`
   - Second largest stablecoin on Arbitrum ($1B+ TVL).
   - Enables high-liquidity non-USDC cross-pairs (`WBTC / USDT`).
3. **Chainlink (`LINK`)**: `0xf97f4df75117a78c1A5a0DBb814Af92458539FB4`
4. **Dai (`DAI`)**: `0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1`
5. **GMX (`GMX`)**: `0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a`

## Non-USDC Cross-Pair Route Topology

Rather than trading purely against USDC, Round 6 expanded the execution path across an intermediate non-USDC pair:

```mermaid
flowchart LR
    A["Morpho Blue Flash Loan<br>($105,000.00 USDC)"] --> B["Leg 1: USDC -> WBTC<br>(Uniswap v3 5 bps)"]
    B --> C["Leg 2: WBTC -> USDT<br>(Uniswap v3 5 bps Non-USDC Pair)"]
    C --> D["Leg 3: USDT -> USDC<br>(Uniswap v3 1 bps)"]
    D --> E["Atomic Loan Repayment<br>(0% Fee to Morpho Blue)"]
```

### Empirical Micro-Gain on Non-USDC Cross-Pair

Simulating the route via Uniswap v3 Quoter revealed an empirical finding on the non-USDC cross-pair:
- **Leg 1**: `1,000.00 USDC` swapped into `0.01219006 WBTC`.
- **Leg 2 (Non-USDC Pair `WBTC/USDT`)**: `0.01219006 WBTC` swapped into **`1,000.156342 USDT`**.
  - Notice that Leg 2 produced **+0.156342 USDT** positive micro-spread due to a favorable tick disparity in the `WBTC/USDT` pool!
- **Leg 3**: `1,000.156342 USDT` swapped into `998.82013 USDC` across the 1 bps `USDT/USDC` pool.
- Net result across 3 hops: `998.82013 USDC` (-11.80 bps net deficit against 11 bps cumulative fees).
