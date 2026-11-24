# Measured economics and false edges

The [machine-readable results](08-profitability-results.json) contain10 binary books and2 NegRisk groups/6 child books. Twelve independent arithmetic checks pass. Captures were sequential and are historical; they were not execution simulations. Sizes were converted once from raw1e6 units. All fee estimates use the documented standard500bps collateral programme, not an authenticated profile discount or a mined fee receipt.

## Fee and break-even examples

The [migration specification](https://docs.limitless.exchange/developers/migrate-to-new-trading-venues) defines `fee = rateBps × N × (S−N) / (10000 × S)`, rounded half-up to10 raw USDC units per match. Here N is matched USDC notional and S shares in raw6-decimal units. The documented100shares@40c example costs40USDC plus1.20USDC. A1-share50c buy costs0.5125USDC at the standard rate before gas, so holding it to a1USDC binary payout needs q>51.25% merely to break even. A same-price taker round trip loses0.025USDC per share before gas.

Both inspected fee-module getters instead expose a1000bps **notional cap**. That permits a broader maximum than the documented curve; for a50c share, the cap alone permits up to0.05USDC fee. It does not prove this amount will be charged. Standard pricing, profile cap, approval reserve and on-chain maximum are four different values. A5% buy reserve is not the actual fee and is not the sampled on-chain cap.

Match grouping and maker-fill floor arithmetic can change raw-unit fees. The calculator estimates visible-book notional and one aggregated match; it does not reproduce unknown operator match grouping. Gas, queue position, stale data and cross-leg fills are omitted, making negative basket results especially useful for rejecting candidates, not approving trading.

## Binary pair samples

For an uncrossed merged book, buying YES at ask a and mirrored NO at1−bid b costs `1 + a − b` before fees. The same liquidity cannot be counted again as an independent NO venue.

| Market |1-share pair margin after standard fees, before gas |
|---|---|
| btc-up-or-down-5-min-1794051600 | INSUFFICIENT_TWO_SIDED_DEPTH |
| eth-up-or-down-5-min-1794051600 | INSUFFICIENT_TWO_SIDED_DEPTH |
| eth-up-or-down-15-min-1794051000 | INSUFFICIENT_TWO_SIDED_DEPTH |
| btc-up-or-down-15-min-1794051000 | INSUFFICIENT_TWO_SIDED_DEPTH |
| bnb-up-or-down-hourly-p-1794038735108 | -0.05193 USDC |
| doge-up-or-down-hourly-p-1794038729737 | -0.20103 USDC |
| xrp-up-or-down-hourly-p-1794038720118 | -0.09678 USDC |
| solana-up-or-down-hourly-p-1794038718973 | -0.12857 USDC |
| eth-up-or-down-hourly-p-1794038713502 | -0.06875 USDC |
| btc-up-or-down-hourly-p-1794038708238 | -0.08142 USDC |

No positive pair margin was found in these samples. This does not establish that a positive route can never occur elsewhere.

## Actual three-outcome NegRisk samples

| Group | Buy all YES: margin vs1USDC | Buy all NO: margin vs2USDC |
|---|---|---|
| efl-champ-bristol-city-vs-norwich-1793869208202 | -0.08184 USDC | -0.09885 USDC |
| epl-leeds-vs-tottenham-1793610019441 | -0.07368 USDC | -0.04296 USDC |

These are1share per child. Both groups' conversion fees were0 at the pinned block; unknown/changed fees, gas and fill risk still need fresh validation. A valid NegRisk route can have a deterministic payoff identity while its execution remains non-atomic and loss-making.

## Other seductive false edges

- `lastTradePrice`, midpoint and adjustedMidpoint are not interchangeable executable prices. One captured book had lastTradePrice0.625, adjustedMidpoint0.4845, no bids and best ask0.021. The endpoint provides no guaranteed freshness bound; the discrepancy is not a free arbitrage proof.
- All10 sampled markets reported effectiveDailyReward0 even though reward-related flags existed. Maker rebate settings were0.3 on short-cadence samples and1 on hourly samples. Settings are not earned revenue: actual eligible maker fills, deductions and payout funding determine it.
- Cross-venue metadata included external slugs/providers, but the attempted Polymarket metadata lookup failed. Contract equivalence and any cross-venue profit remain unverified. A shared event title or externalSlug is not sufficient.
- A directional winning trade, candle pattern, stop-loss or take-profit threshold is not statistical evidence of positive expectancy. Historical best winners are a selected sample. There was no new funded trade or PnL claim here.
