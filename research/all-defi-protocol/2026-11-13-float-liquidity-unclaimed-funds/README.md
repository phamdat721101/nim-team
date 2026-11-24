# Session — Float liquidity: unclaimed funds in DeFi and how to claim them

**Date:** 2026-11-13 · **Topic:** [All DeFi protocol](../README.md) · **Mode:** read-only.

**Question:** Where does unused or unclaimed liquidity sit in DeFi protocols, why is it unclaimed, and can a strategy claim or trade it?

## Headline takeaways
1. Pair excess across all 30,002 Aerodrome pools is $60, and it's transient: the next swap absorbs it, often a retail trade.
2. Router leftovers: $0 (swept within blocks).
3. About $0.30M is permanently stuck in 9 token contracts (no public exit). Others' unclaimed funds aren't claim targets.
4. Actionable: excess-aware quoting in the flashloan engine, a check of your own unclaimed rewards (with consent), and arrival-rate measurement before any skim bot.

## Files
| # | File | What it covers |
|---|---|---|
| 0 | [00-tldr.md](./00-tldr.md) | Summary |
| 1 | [01-taxonomy-why-unclaimed.md](./01-taxonomy-why-unclaimed.md) | Seven float types, who may claim, why unclaimed |
| 2 | [02-measurements.md](./02-measurements.md) | Skim scan, router balances, dead float |
| 3 | [03-strategy.md](./03-strategy.md) | Lane table, excess-aware quoting design |
| — | [evidence/](./evidence/) | `skim.json`, `skim-full.json`, `why-aero.json`, `routers.json`, and scripts (`skim`, `why`, `origin`, `routers`, `dead`) |

## 4-state coverage
Context: [stale-intent lesson](../../../.nim/lessons.jsonl) and the [census](../2026-11-13-one-dollar-flash-strategy-census-four-chains/README.md). Signals: [02](./02-measurements.md). Impact and build-with-products: [03](./03-strategy.md). The excess-aware quoter is a flashloan-skill upgrade. A read-only "skimmable excess" feed could be an OpenX or HyperMove x402 data endpoint.

## Limits
- One snapshot. No arrival rate for excess events.
- Uniswap v2 on Base was sampled (4,500 of 3.08M pairs) and Sushi on Arbitrum 3,000 of 33k.
- Only major tokens were priced. Dead-float prices are approximate (ARB at $0.30).
- Robinhood v2/Solidly factories and Uniswap v4 direct transfers were not scanned.

## Locked sentence
*"DeFi's claimable float is already arbitraged to dust: all 30,002 Aerodrome pools held $60 of skimmable excess, which the next retail swap absorbed within minutes. The large float, like 620,596 ARB stuck inside the ARB contract, persists precisely because no one can claim it."*
