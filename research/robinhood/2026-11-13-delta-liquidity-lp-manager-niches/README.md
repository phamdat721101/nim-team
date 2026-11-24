# Session — LP managers (Delta Liquidity): revenue models and trading on top of their liquidity

**Date:** 2026-11-13 · **Topic:** [Robinhood Chain](../README.md) · **Mode:** read-only.

**Question:** Why do so many new LP and liquidity-management products appear (e.g. deltaliquidity.app/pools), how do they make money, and is there an instant-profit niche on top of their liquidity?

## Headline takeaways
1. LP managers monetize trading volume through fee cuts. Delta takes 7.5% of claimed swap fees, 1% of filled limit orders and a 1% vault fee. Proliferation is driven by near-free v4 pools and token launches.
2. Delta is small and quiet today (12 txs in 29 h, 213 limit orders ever, 21 vaults). Its liquidity sits in PONS, NET and memecoins at 0.3–0.9% fees.
3. Its public maintenance calls (`settle`, `harvest`) pay callers nothing.
4. The one "+$22.77" arbitrage was a pair-specific tax trap (3.3% buy / 5% sell on NET's v2 pair). This exposed an engine bug: token-behavior checks only sells into one pool per token.

## Files
| # | File | What it covers |
|---|---|---|
| 0 | [00-tldr.md](./00-tldr.md) | Summary |
| 1 | [01-why-lp-managers-and-revenue-models.md](./01-why-lp-managers-and-revenue-models.md) | Why managers proliferate; revenue models; Delta's scale |
| 2 | [02-delta-reverse-engineered.md](./02-delta-reverse-engineered.md) | Addresses from the app bundle; public functions; caller pay |
| 3 | [03-instant-profit-tests.md](./03-instant-profit-tests.md) | NET/PONS cycle scan, tax simulation, engine bug and fix |
| — | [evidence/](./evidence/) | Bundle extract, bytecode and selectors, activity/ladders/vaults/range-order data, cycle JSONL, simulation scripts |

## 4-state coverage
Context: [Nov-12 stock ground truth](../2026-11-12-tokenized-stock-flashloan-ground-truth/README.md) and the [census](../../all-defi-protocol/2026-11-13-one-dollar-flash-strategy-census-four-chains/README.md). Signals: [02](./02-delta-reverse-engineered.md), [03](./03-instant-profit-tests.md). Impact: [03 verdict](./03-instant-profit-tests.md#verdict). Build-with-products: the bidirectional tax-probe fix belongs in the flashloan skill ([03](./03-instant-profit-tests.md#why-the-engine-was-fooled-a-code-level-finding)). A "tax-aware pool safety" read-only check is also a natural OpenX/HyperMove x402 data endpoint.

## Limits
- 15 of 19 NET/PONS v4 pools had unresolved keys and weren't quoted.
- One block snapshot for the cycle scan.
- Delta's docs page rendered addresses client-side, so addresses come from the app bundle (verified on-chain by code presence and selectors).
- TVL figures come from third-party pages.

## Sources
- [Delta docs](https://deltaliquidity.app/docs) · [DefiLlama: Delta](https://defillama.com/protocol/delta) · [ourcryptotalk review](https://ourcryptotalk.com/blog/delta-liquidity-delta-review-2026) · [CoinMarketCap: deltaliquidity](https://coinmarketcap.com/currencies/deltaliquidity/)
- LP-manager fee benchmarks: [Beefy ETH CLMs](https://beefy.com/articles/eth-clms/) · [Chainscore: Arrakis vs manual LP](https://www.chainscorelabs.com/comparisons/dex-concentrated-vs-full-range-liquidity/protocol-owned-liquidity-integration/arrakis-finances-vaults-vs-manual-uniswap-v3-lp-management) · [Trading Strategy: Autonomous Liquidity USD](https://tradingstrategy.ai/vaults/autonomous-liquidity-usd)

## Locked sentence
*"LP managers like Delta earn a cut of the swap fees their users claim, not a return on capital. Trading on top of their liquidity turned up one apparent 232-basis-point arbitrage that was really a 3.3%/5% pair-specific token tax, a trap our engine's sell-only safety probe could not see."*
