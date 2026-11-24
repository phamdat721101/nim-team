# 02 — $4 Dacity paper model

## Calculation

Use the two **rounded Fomo-feed marks**: $0.00212 at 08:44 UTC and $0.00213 at 08:47 UTC. Their nominal ratio is `0.00213 / 0.00212 = 1.00471698` (+0.4717%). Assume a $4 USDC balance already credited, a buy at the first mark, a full sell at the second, the same Fomo Solana fee route both times, and zero spread, pool fee, price impact, token tax or other cost. This is an optimistic paper model, not an order quote. [Fomo feed](https://fomo.family/crypto/memecoins), [fee schedule](https://help.fomo.family/en/articles/14436214-trading-fees-on-fomo).

| Fee route assumed for both orders | Buy fee | Marked token value at 08:47 | Sell fee | Estimated cash after sale | Net result from $4 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Lowest-fee Solana route | $0.10 | `$3.90 × 1.00471698 = $3.9184` | $0.10 | **$3.8184** | **−$0.1816 (−4.54%)** |
| Other ordinary Solana route | $0.95 | `$3.05 × 1.00471698 = $3.0644` | $0.95 minimum | **$2.1144** | **−$1.8856 (−47.14%)** |

The two displayed prices are rounded to $0.00001. Even under conventional nearest-$0.00001 rounding that favors the paper trade, the highest plausible mark ratio is below `0.002135 / 0.002115 = 1.0094563`. That would return at most about **$3.8369** or **$2.1288** after the modeled fees. Thus the *negative fee-only result* is robust to this display rounding, but the exact cents are not. Actual Fomo routes and fills could differ. [Fee schedule](https://help.fomo.family/en/articles/14436214-trading-fees-on-fomo), [quote versus fill](https://help.fomo.family/en/articles/17832634-why-did-my-trade-fill-at-a-different-price-than-the-quote).

## $500 hurdle

With Fomo's published 0.50% fee for a $500-scale Solana sale, $4 of starting cash needs **128.85×** appreciation after a $0.10 buy fee or **164.76×** after a $0.95 buy fee, before other costs. From the first rounded Dacity mark, the corresponding prices are about **$0.27316** and **$0.34929** per token. Scaling Fomo's first reported $2.08M market cap with constant supply implies about **$268.0M** or **$342.7M** market cap. These are necessary price scenarios, not forecasts or evidence that an exit would exist. [Fomo fee schedule](https://help.fomo.family/en/articles/14436214-trading-fees-on-fomo), [Fomo market feed](https://fomo.family/crypto/memecoins).

**Missing for execution verification:** authenticated Fomo buy preview for exactly $4, token tax, live route and fee, order minimum, actual fill, and a position-size sell quote. The public Buy dialog exposed none of these. A $4 deposit may also face a network-specific minimum shown only in-app. [Deposit guide](https://help.fomo.family/en/articles/14434419-depositing-with-crypto-usdc). No money was deposited or traded in this session.
