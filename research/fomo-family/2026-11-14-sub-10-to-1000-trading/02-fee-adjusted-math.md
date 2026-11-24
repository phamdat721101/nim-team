# 02 — Fee-adjusted $1,000 hurdle

## Assumptions and formula

The starting budget is **$9.99**, because the question says *less than* $10. Assume a token priced in USDC, no prior holding, no referral discount, no creator tax, no adverse fill, sufficient sell liquidity, and no other costs. Fomo says its shown fee is inside the entered trade total. Its Solana route can vary by trade; the lowest-fee route charges 2% for a $5–$47.50 buy, while other routes charge 0.50% with a $0.95 minimum. For a large sale above $190, the published fee is 0.50%. [Official schedule, checked 2026-11-14](https://help.fomo.family/en/articles/14436214-trading-fees-on-fomo).

Let `M` be the token's executable price multiple at sale versus the executed buy price. Under these deliberately favorable assumptions:

`cash after sale = ($9.99 − buy fee) × M × (1 − 0.005)`.

| Solana route at purchase | Buy fee | Token cost basis | Cash at 100× after 0.5% sale fee | M needed for $1,000 |
| --- | ---: | ---: | ---: | ---: |
| Lowest-fee route | $0.1998 (2%) | $9.7902 | $974.12 | **102.66×** |
| Other ordinary route | $0.95 minimum | $9.04 | $899.48 | **111.18×** |

The target multiples are `1000 / (cost basis × 0.995)`, rounded only for display. The $0.95 minimum consumes about **9.51%** of a $9.99 order. If the input balance is smaller than $9.99, the required multiple rises. The model does not establish that a $9.99 buy passes the app's token/network minimum at the moment of trade. [Fees](https://help.fomo.family/en/articles/14436214-trading-fees-on-fomo), [Quick Trades minimum behavior](https://help.fomo.family/en/articles/17831974-quick-trades-trading-in-one-tap).

## Sensitivity, not a forecast

If the effective sale proceeds are reduced by another 10% through slippage and/or creator tax, the required multiples become about **114.06×** and **123.53×**. This is the same formula with an additional `0.90` sale factor; it is a hypothetical stress case, not a quoted Fomo fee. If the token falls 90%, the favorable-route model returns about $0.97 before any minimum-sell restriction, so the app may not route the sale. [Slippage](https://help.fomo.family/en/articles/17831977-slippage-settings), [token tax and fees](https://help.fomo.family/en/articles/14436214-trading-fees-on-fomo), [minimum sell](https://help.fomo.family/en/articles/15171789-what-happens-to-small-remaining-balances).

On Base and other non-Solana networks, Fomo lists 0.50% per trade **plus network fees**. Therefore the Solana numerical results must not be reused for a Base order. Obtain both live quotes, including network fee and token tax, before calculating the real hurdle. [Fees](https://help.fomo.family/en/articles/14436214-trading-fees-on-fomo).

## Follow-up: $4 to $500

Checked against the same [Fomo fee schedule](https://help.fomo.family/en/articles/14436214-trading-fees-on-fomo) on 2026-11-14. A $4 Solana buy falls below $5, so the lowest-fee route charges $0.10. Another ordinary route charges its $0.95 minimum. At a $500-scale sale, the published rate is 0.50%. Assume that fee is deducted from proceeds, with no token tax, slippage, or other costs.

| Buy route | $4 minus buy fee | Net cash after a 100× token move | Executable token multiple needed for $500 net |
| --- | ---: | ---: | ---: |
| Lowest-fee Solana route | $3.90 | $388.05 | **128.85×** |
| Other ordinary Solana route | $3.05 | $303.48 | **164.76×** |

The calculation is `500 / (invested amount × 0.995)`; the multiple is relative to the executed purchase price. If token tax or sale slippage takes another 10% of proceeds, the hurdles rise to about 143.17× and 183.06×. These are scenario thresholds, not a prediction. The route can change between orders.

An alternative *mathematical* path is to reinvest all proceeds after every exact 2× sale. Applying the published fee schedule to each buy and sell, a fixed lowest-fee route would cross $500 after **eight consecutive doubles** (about $818.06); the other fixed route after **nine** (about $587.50). This assumes no losing round and zero extra execution costs. It does not establish a repeatable trading signal. [Fomo fee schedule](https://help.fomo.family/en/articles/14436214-trading-fees-on-fomo), [exit failure modes](https://help.fomo.family/en/articles/14728938-why-can-t-i-buy-or-sell-this-token).

**Funding and order feasibility must be checked first.** Fomo says its deposit screen displays a network-specific minimum where one applies; the public [USDC deposit guide](https://help.fomo.family/en/articles/14434419-depositing-with-crypto-usdc) does not establish that every $4 transfer will be credited. Discover's Quick buy amount can be set from $2, but its button is disabled below a chain-specific minimum or when cash is insufficient. Its one-click flow skips the token page's price-impact review. Confirm the live deposit minimum and full token-page quote before treating the model as executable. [Discover guide](https://help.fomo.family/en/articles/18098507-discover-on-the-fomo-web-app).

Once credited, Fomo says its single cash balance can buy tokens on any of its supported chains, so a Base USDC deposit can fund a Solana token purchase through the app. A **Base token trade** has a different fee calculation: 0.50% Fomo fee on each side plus network fees, which must come from the live quote. [Supported chains](https://help.fomo.family/en/articles/14436558-supported-chains), [fees](https://help.fomo.family/en/articles/14436214-trading-fees-on-fomo).
