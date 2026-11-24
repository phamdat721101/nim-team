# 02 — Measurements (2026-11-13, about 04:00–05:00 UTC, read-only)

Prices: ETH $1,995, BTC $70,381, ARB assumed $0.30, stables $1.

## F1 Pair excess (skim)
Scan: every pair's `token0/token1/getReserves` and both `balanceOf(pair)` via Multicall3 ([`skim.mts`](./evidence/scripts/skim.mts)). "Priced" covers only WETH, USDC, USDbC, DAI, USDT, USDC.e, cbBTC and WBTC legs.

| Factory | Pairs scanned (of total) | With excess | Priced excess | Note |
|---|---|---|---|---|
| Base Aerodrome | **30,002 (all)** | 72 | **$59.61** | Top: WETH/USDC $29.29, WETH/MEY $10.23, WETH/VVV $9.09, USDC/Fren Pet $8.14 |
| Base Uniswap v2 | 1,500 newest + 3,000 oldest (of 3,077,559) | 0 + 5 | $0 | 5 unpriced legs |
| Arbitrum Uniswap v2 | 8,889 (all) | 11 | $1.47 | |
| Arbitrum Camelot v2 | 4,454 (all) | 10 | $0 | unpriced legs |
| Arbitrum Sushi v2 | 3,000 oldest (of 32,963) | 29 | $0 | unpriced legs |

Why the top excess wasn't claimed ([`why.mts`](./evidence/scripts/why.mts), [`origin.mts`](./evidence/scripts/origin.mts)):
- **`skim()` simulated successfully** on 10 of the top 12 pools, at a gas cost of **$0.0008–0.002**. Two revert: a "Kingdom: Locked" token and a fee-on-transfer token ("Transfer amount must be greater…").
- **All four top pools were back to zero excess within minutes.** For WETH/USDC `0xcDAC…5C43`, the next `Sync` was a **retail swap** (`swapExactTokensForTokens` through the Aerodrome router, 2.015 USDC in). That swap absorbed the excess as extra input, so the trader, not a bot, got it.
- **Conclusion:** pair excess is transient. A snapshot of the entire Aerodrome factory holds about $60, and it disappears into the next trade. Claiming it means skimming in the block right after it appears, worth a few dollars at most.

## F2 Router leftovers
[`routers.mts`](./evidence/scripts/routers.mts): native ETH plus major tokens held by routers whose bytecode exposes public sweep paths.

| Router | Public sweep path (selectors found) | Balance |
|---|---|---|
| Base Universal Router v1.2 and v2 | `execute` (SWEEP command) | $0 |
| Base SwapRouter02 | `sweepToken`, `refundETH`, `unwrapWETH9` | 0.000000002 ETH |
| Base v3 NonfungiblePositionManager | `sweepToken`, `refundETH` | $0 |
| Base Aerodrome Router | none | $0 |
| Arbitrum Universal Router v1.2 and v2, SwapRouter02, v3 NPM | same as Base | $0 |

**Conclusion:** swept to zero within blocks. Already fully competed.

## F6 Dead float
[`dead.mts`](./evidence/scripts/dead.mts): each token contract's balance of other tokens. A WETH contract's own native ETH is its legitimate backing and is excluded.

| Chain | Contract holding | Stuck balance |
|---|---|---|
| Arbitrum | ARB token contract | **620,596 ARB (~$186k)**, 5,037 USDC, 2,507 USDT |
| Arbitrum | USDC contract | 5,750 USDT, 23,387 ARB (~$7k) |
| Arbitrum | USDT contract | 7,509 USDC, 352 ARB |
| Arbitrum | WETH contract | 30.5 WETH (~$61k), 184 USDC, 203 USDT, 53 ARB |
| Robinhood | USDG contract | **19,746 USDG** |
| Robinhood | WETH contract | 0.173 WETH, 10.7 USDG |
| Base | WETH contract | 1.87 WETH, 179 USDC, 0.0189 cbBTC |
| Base | cbBTC contract | 3,089 USDC |
| Base | USDC contract | 0.016 cbBTC, 0.0098 ETH |

No public rescue selector is visible in these contracts' bytecode. Several are proxies, so an admin-only rescue may exist in the implementation. **Total ≈ $0.30M, permanently unclaimable by anyone but an issuer admin.** This is the clearest example of float that exists *because* nobody can claim it.
