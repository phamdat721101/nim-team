# Session — DeFi income niches, reverse-engineered from the winners

**Date:** 2026-11-13 · **Topic:** [All DeFi protocol](../README.md) · **Mode:** read-only.

**Question:** Beyond yield farming, LP allocation/management, trading and prediction, what are all the ways to make money in DeFi? Which niches are real, judged by reverse engineering the contracts that are winning?

## Headline takeaways
1. On Base and Arbitrum, the biggest liquidation winners are FastLane Atlas solvers in oracle auctions (OEV/SVR). Robinhood is still first-come.
2. Winner code shows four non-obvious edges: exotic-collateral unwrapping, holding collateral instead of selling, Morpho pre-liquidations, and long-tail DEX-fork coverage.
3. A seven-family income catalog with evidence tags. For a $1 operator the order is: Robinhood liquidations → bug bounties and audit contests → x402 data APIs → keeper calls.
4. REA's EVM decoder is Linux-only, so a local fallback was used.

## Files
| # | File | What it covers |
|---|---|---|
| 0 | [00-tldr.md](./00-tldr.md) | Summary |
| 1 | [01-reverse-engineered-winning-bots.md](./01-reverse-engineered-winning-bots.md) | 9 winner contracts: interfaces and niches |
| 2 | [02-defi-income-catalog.md](./02-defi-income-catalog.md) | Full catalog, $1 ranking, exclusions |
| 3 | [03-order-filling-niches.md](./03-order-filling-niches.md) | Why big fillers win; measured order-filling niches (Robinhood no-exclusive Across routes, UniswapX late fills) |
| — | [evidence/](./evidence/) | `bytecode/*.hex`, `bytecode/selectors.json`, `scripts/extract_sels.py`, `scripts/preliq.mts` |

## 4-state coverage
Context: the [$1 census](../2026-11-13-one-dollar-flash-strategy-census-four-chains/README.md) and [Robinhood ground truth](../../robinhood/2026-11-12-tokenized-stock-flashloan-ground-truth/README.md). Signals: [01](./01-reverse-engineered-winning-bots.md). Impact: the [02 ranking](./02-defi-income-catalog.md#ranking-for-a-1-operator). Build-with-products: the x402 data-API row in [02 §E](./02-defi-income-catalog.md#e-building-and-distribution) (HyperMove/OpenX).

## Limits
- Interface-level reverse engineering only: selector names come from a public database, and 31% of the 216 unique selectors stay unnamed hex. There was no control-flow decompilation (REA EVM unavailable on macOS).
- Catalog rows tagged K are not measured. Keeper caller-fee flows are the main gap.
- The pre-liquidation scan covered about 1 h per chain; the Base RPC failed.

## Locked sentence
*"Reverse engineering this week's winning bots shows that Base and Arbitrum liquidations now clear through Atlas oracle auctions, while Robinhood still rewards whoever arrives first. Beyond farming and trading, the niches open to a one-dollar operator are first-come and exotic-collateral liquidations, security bounties, and selling the data itself."*
