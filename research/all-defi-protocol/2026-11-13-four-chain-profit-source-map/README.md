# Session — Four-chain profit-source map beyond liquidation

**Date:** 2026-11-13 · **Topic:** [All DeFi protocol](../README.md) · **Mode:** read-only; no signer, no transactions.

**Question:** Why is the engine working with lending pools for liquidation only, and what are all the current profit sources on Base, Sui, Arbitrum and Robinhood, using social, DefiLlama and other DeFi data providers?

## Headline takeaways
1. Liquidation is the only large income that is atomic and needs no capital, so a flash-loan engine gravitates to it. It is a minority of on-chain income on every chain.
2. Robinhood Chain is now the #2 fee chain of the four ($9.1M/7d, $3.9B DEX volume), and it funds the most incentives per TVL ($101.5k/day on Merkl).
3. The best new non-liquidation sources:
   - Merkl-incentivized Uniswap V4 stock-pair LP on Robinhood (17–57% APR on small pools).
   - Stock-perp funding carry against Lighter, plus LIT points.
4. Base and Arbitrum income is either crowded passive yield or auction-won MEV. Sui is small ($0.7M/7d) and led by Ember RWA vaults and lending.

## Files
| # | File | What it covers |
|---|---|---|
| 0 | [00-tldr.md](./00-tldr.md) | Summary |
| 1 | [01-where-the-money-flows.md](./01-where-the-money-flows.md) | Fees/DEX/TVL by chain and category, yields, Merkl budgets, Lighter funding, social signals |
| 2 | [02-profit-source-catalog.md](./02-profit-source-catalog.md) | All sources by required resource (atomic / capital × time / hedge / attention / service), status, ranking |
| 3 | [03-flash-loan-plus-borrow-fit.md](./03-flash-loan-plus-borrow-fit.md) | Which sources a flash loan can fund (atomic only) vs flash-assembled leverage on a Morpho borrow; RH borrow rates and loop/LP/carry math |
| — | [evidence/](./evidence/) | DefiLlama summaries, yield pools ≥$250k, Merkl live opportunities, Lighter funding rates |

## 4-state coverage
- **Context:** [census](../2026-11-13-one-dollar-flash-strategy-census-four-chains/README.md), [income niches](../2026-11-13-defi-income-niches-reverse-engineered/README.md), [sentinel 04](../2026-11-13-sentinel-upgrade-log-analysis/04-why-no-potential-points.md).
- **Signals:** [01](./01-where-the-money-flows.md).
- **Impact and build-with-products:** [02](./02-profit-source-catalog.md) ranking. The pool/APR/funding scanner doubles as a paid read-only "yield router" endpoint for OpenX/HyperMove agents.

## Limits
- DefiLlama does not index Robinhood Uniswap v3/v4 pools as yield pools. Robinhood LP APRs come from Merkl only.
- The DefiLlama derivatives endpoint is paywalled, so perp volumes weren't pulled.
- The Lighter funding-rate unit is unverified. Rates are a single snapshot.
- Social search returned mostly 2–4-month-old posts. Campaign status (Lighter LIT, Arcus points, DRIP) needs checking on official channels.
- Today is a volatility day (Base cascade), so the organic APRs are inflated.

## Locked sentence
*"A flash-loan engine only sees liquidations because they are the one zero-capital, atomic income on-chain. On Base, Arbitrum, Robinhood and Sui the larger money is in LP fees, incentives, perp funding and launchpads, and Robinhood Chain now pays the most of it per dollar deployed."*
