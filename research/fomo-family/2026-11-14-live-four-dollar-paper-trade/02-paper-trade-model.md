# 02 — $4 paper-trade model

## Inputs

- Starting cash: $4 USDC, assumed already credited and available for spot trading.
- Token: FOOD mint `FTu55MyigXns96jz4nTCDDiTCjYJjyrHSceCgG9Upump`, observed in the [FOOD/SOL pool](https://www.geckoterminal.com/solana/pools/2XhQqp1vDVxtaa21bPsekQF5gjts9euqRPSZ6Urs41qk).
- Entry and exit marks: $0.0008664 and $0.0008738 per FOOD, respectively, from two GeckoTerminal page observations. Ratio `0.0008738 / 0.0008664 = 1.00854109` (+0.854%). These are **displayed marks**, not buy and sell fills.
- Fomo fees: [published Solana tiers](https://help.fomo.family/en/articles/14436214-trading-fees-on-fomo). Assume the same route is available on both sides and no referral discount, token tax, DEX fee, spread, slippage or additional cost. This is optimistic.

## Paper cash after exit

| Route assumed on both sides | Buy fee | Token value at second mark | Sell fee at that value | Paper cash received | Paper PnL on $4 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Lowest-fee route | $0.10 | `$3.90 × 1.00854109 = $3.9333` | $0.10 | **$3.8333** | **−$0.1667 (−4.17%)** |
| Other ordinary route | $0.95 | `$3.05 × 1.00854109 = $3.0761` | $0.95 minimum | **$2.1261** | **−$1.8739 (−46.85%)** |

Because Fomo can change the route between orders, the two rows are scenarios, not a guaranteed interval. The high-fee-route result is barely above Fomo's [2 USDC minimum sell on most networks](https://help.fomo.family/en/articles/15171789-what-happens-to-small-remaining-balances); actual execution costs or a price fall could make the sale unroutable. The true executable result may be lower, or no trade may be available.

## What $500 would require

At a sale large enough for the published 0.50% Solana tier, the fee-only target multiple is `500 / ((4 − buy fee) × 0.995)`: **128.85×** on the lowest-fee buy route or **164.76×** on the other ordinary buy route. From the first displayed FOOD price, those ratios correspond to about **$0.11164** or **$0.14275** per FOOD. At the first displayed $866.4K market capitalization, a simple constant-supply scaling would imply roughly **$111.6M** or **$142.7M** market capitalization. Neither figure predicts that those prices can be reached or sold into. [Pool source](https://www.geckoterminal.com/solana/pools/2XhQqp1vDVxtaa21bPsekQF5gjts9euqRPSZ6Urs41qk), [Fomo fees](https://help.fomo.family/en/articles/14436214-trading-fees-on-fomo).

At an unchanged mark, a fee-only immediate round trip would return **$3.80** on the lowest-fee route or **$2.10** on the other route. This is the cost floor before pool execution friction. The short observed mark gain was insufficient even to clear that floor on the lowest-fee route.

**Conclusion:** Public chain activity confirms a live pool, while the observed short-window paper trade lost money after modeled Fomo fees. A live Fomo quote, both-side settlement data and a complete trade cohort would be needed to test the proposed strategy's actual profitability or repeatability.
