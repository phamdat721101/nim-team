# Session — $4 paper trade using Fomo's Dacity market feed

Observed 2026-11-14, 08:44–08:47 UTC. This corrects the earlier [FOOD external-pool proxy](../2026-11-14-live-four-dollar-paper-trade/README.md): Dacity Coin was selected from [Fomo's own public memecoin feed](https://fomo.family/crypto/memecoins), and its exact Solana mint was checked in a finalized transaction. No Fomo account trade or executable quote was available.

Continuation at **11:43 UTC**: Fomo displayed Dacity at $0.00223. Holding the original paper position through that mark gives about $4.0024 on the lowest-fee route or $2.2583 on another ordinary route. Display rounding alone puts the lowest-fee outcome between approximately $3.9835 and $4.0213; therefore no net profit is confirmed. See [continued observation](03-continued-fomo-feed-observation.md).

## Takeaways

- Fomo's rounded Dacity price moved from **$0.00212** to **$0.00213** over three minutes. That is a nominal +0.47% change in the displayed marks, with rounding uncertainty.
- A $4 buy and full exit at those displayed marks would return about **$3.82** on Fomo's lowest-fee Solana route or **$2.11** on another ordinary route, *before* spread, slippage, token tax or route changes. Both are modeled losses.
- Reaching $500 from $4 would still need **128.85×–164.76×** executable appreciation under the same fee-only assumptions. The short Fomo-feed observation does not validate that return.
- The public Buy button showed a sign-up dialog and token details, not a $4 quote. Actual token availability, order minimum, route, execution and sell quote remain unverified.

## Files

| File | Purpose |
| --- | --- |
| [00-tldr.md](00-tldr.md) | Result and limits |
| [01-fomo-feed-and-chain-evidence.md](01-fomo-feed-and-chain-evidence.md) | Fomo prices, token identity and finalized on-chain transaction |
| [02-four-dollar-paper-model.md](02-four-dollar-paper-model.md) | Reproducible fee-only calculation and $500 hurdle |
| [03-continued-fomo-feed-observation.md](03-continued-fomo-feed-observation.md) | Original paper position marked at 11:43 UTC and new Fomo watchlist baseline |

## Cross-references

- [Fomo fee documentation](https://help.fomo.family/en/articles/14436214-trading-fees-on-fomo)
- [Earlier $4 mathematical model](../2026-11-14-sub-10-to-1000-trading/02-fee-adjusted-math.md)

**Locked sentence:** The original Dacity paper position approached the lowest-fee route's break-even point at 11:43 UTC, but rounded feed marks and missing executable quotes prevent confirmation of net profit or a $500 path.
