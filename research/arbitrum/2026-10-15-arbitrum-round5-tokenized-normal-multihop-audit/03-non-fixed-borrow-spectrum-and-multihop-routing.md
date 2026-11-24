# 03 - Non-Fixed Borrow Spectrum & Multi-Hop Routing

## 1. Dynamic Borrow Funding Spectrum (> $100,000 USD)

To evaluate multi-asset liquidity across both dollar-pegged and ETH-denominated markets, Round 5 formulated a 4-tier institutional borrowing matrix exceeding **$100,000 USD**:

```
┌────────────────────────────────────────────────────────────────────────┐
│ INSTITUTIONAL BORROW SPECTRUM MATRIX (> $100,000 USD)                  │
├────────┬────────┬──────────────┬──────────────┬────────────────────────┤
│ Tier   │ Asset  │ Borrow Size  │ USD Equiv.   │ Topology & Route       │
├────────┼────────┼──────────────┼──────────────┼────────────────────────┤
│ TIER-1 │ USDC   │ $105,000     │ $105,000     │ Pegged 4-Hop: USDC ->  │
│        │        │              │              │ WETH -> wstETH -> USDC │
├────────┼────────┼──────────────┼──────────────┼────────────────────────┤
│ TIER-2 │ WETH   │ 45.00 WETH   │ ~$117,000    │ Non-USDC Multi-Hop:    │
│        │        │              │              │ WETH -> wstETH -> WETH │
├────────┼────────┼──────────────┼──────────────┼────────────────────────┤
│ TIER-3 │ WETH   │ 55.00 WETH   │ ~$143,000    │ Cross-DEX Arbitrage:   │
│        │        │              │              │ WETH (Pan) -> WETH(Uni)│
├────────┼────────┼──────────────┼──────────────┼────────────────────────┤
│ TIER-4 │ USDC   │ $125,000     │ $125,000     │ Multi-Split Parallel:  │
│        │        │              │              │ 50% wstETH + 50% USDe  │
└────────┴────────┴──────────────┴──────────────┴────────────────────────┘
```

---

## 2. Multi-Hop Route Topologies

### Topology A: Pegged 4-Hop Corridor (`USDC -> WETH -> wstETH -> WETH -> USDC`)
- **Leg 1**: Flash borrow $105,000 USDC from Morpho Blue (0% fee).
- **Leg 2**: Swap dynamic tranche ($100 USDC) to WETH via Uniswap v3 500 fee (0.05%).
- **Leg 3**: Swap WETH to wstETH via Uniswap v3 100 fee (0.01%).
- **Leg 4**: Swap wstETH back to WETH via Uniswap v3 100 fee (0.01%).
- **Leg 5**: Swap WETH back to USDC via Uniswap v3 500 fee (0.05%).
- **Cumulative Fee Hurdle**: $5\text{ bps} + 1\text{ bps} + 1\text{ bps} + 5\text{ bps} = \mathbf{12.0\text{ bps}}$ ($0.12\%$).
- **Test Output on $100**: Received $99.88 USDC (Round-trip fee loss: $0.12 USD).

### Topology B: Cross-DEX Non-USDC Arbitrage (`WETH -> wstETH (Pan) -> WETH (Uni)`)
- **Leg 1**: Flash borrow 45.00 WETH (~$117k USD) from Morpho Blue (0% fee).
- **Leg 2**: Buy wstETH on PancakeSwap v3 100 fee (1 bps) at price 1.2428 WETH/wstETH.
- **Leg 3**: Sell wstETH on Uniswap v3 100 fee (1 bps) at price 1.2460 WETH/wstETH.
- **Cumulative Fee Hurdle**: $1\text{ bps} + 1\text{ bps} = \mathbf{2.0\text{ bps}}$ ($0.02\%$).
- **Gross Dislocation**: $+26.0 \text{ bps}$.

---

## 3. The Hop vs. Fee Tradeoff

Adding hops through deep liquidity corridors (e.g. `WETH -> wstETH`) operates on a **1 bps fee tier**, whereas adding hops through exotic altcoins imposes **30 to 100 bps fee hurdles**. 

For institutional flash borrowing, multi-hop routes are viable **only when the additional hops traverse 1 bps or 5 bps pegged pools** that offer significantly deeper liquidity than direct illiquid pairs.
