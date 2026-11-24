# Drawdown model and dated replay

Each example starts with the same USD value. Let `r = XRP_price_end / XRP_price_start` and let `y` be the compounded yield in XRP-equivalent units over the holding period. USD return from XRP-linked yield is `r × (1 + y) − 1`. The token-unit gain needed to offset a price decline is `1/r − 1`. At **−30%**, that requires **42.86%** more XRP units over the same period.

For a hypothetical fee-free, equal-value constant-product XRP/RLUSD LP, end value divided by start value is `sqrt(r)`, assuming arbitrage keeps the pool near fair price and RLUSD holds its peg. The matched 50/50 benchmark is `(1+r)/2`. A 25% stable buffer benchmark is `0.75r + 0.25`. These are modeled terminal values. Actual LP deposits, prices, withdrawals, fees, custody losses and depegs can change outcomes.

| XRP price move | Hold XRP | XRP yield at 4% APY over 30d | 50/50 LP, before fees | 25% stable buffer, before costs |
| ---: | ---: | ---: | ---: | ---: |
| −50% | −50.00% | −49.84% | −29.29% | −37.50% |
| −30% | −30.00% | −29.77% | −16.33% | −22.50% |
| −10% | −10.00% | −9.71% | −5.13% | −7.50% |
| Flat | 0.00% | +0.32% | 0.00% | 0.00% |
| +20% | +20.00% | +20.39% | +9.54% | +15.00% |

At −30%, a matched 50/50 hold loses 15%. The fee-free LP loses 16.33% of initial value, a 1.33 percentage-point gap. LP fee revenue should be compared against that inventory benchmark. At 4% annual compounded XRP yield, the modeled **30-day USD break-even price drop is about 0.32%** before costs. If entry plus exit friction exceeds the 30-day token gain, the yield leg may return fewer units than holding.

## Replay of recent XRP price decline

DefiLlama returned 31 daily reference points from **October 22 00:00 UTC ($1.3650577)** through **November 21 00:00 UTC ($0.9092905)**. The elapsed period was 30 days and terminal return was **−33.39%**. The timestamps are aggregator observations. These are modeled comparisons using that observed price change, with no claim of historical investable performance.

| Counterfactual applied to that price change | Terminal USD return |
| --- | ---: |
| Unchanged XRP units | −33.39% |
| XRP units accrue at an assumed 4% APY | −33.17% |
| 50/50 constant-product XRP/RLUSD LP, fee-free | −18.38% |
| 25% stable buffer, at par | −25.04% |

Offsetting that price decline solely through XRP-unit yield would require **50.12%** growth over 30 days. The calculation assumes yield arrives without loss of principal. [Price series](https://coins.llama.fi/chart/coingecko:ripple?start=1792627200&span=31&period=1d&searchWidth=6h) · [Replay inputs](./05-replay-input.json)

## A real option quote as a separate example

Deribit public data at **08:05:33.968 UTC on November 21** showed open `XRP_USDC-25DEC26-0d8-P`, December 25 08:00 UTC expiry, **0.80 USDC** strike, **0.0395 / 0.0435 USDC per XRP** bid/ask, **0.89122 USDC** reference index, and **1,000 XRP contract size/minimum order amount**. The top ask displayed 72,000 XRP. Confirm units and fees against the current venue contract before using a live quote. The snapshot establishes displayed liquidity only. [Instrument API](https://www.deribit.com/api/v2/public/get_instrument?instrument_name=XRP_USDC-25DEC26-0d8-P) · [Book API](https://www.deribit.com/api/v2/public/get_order_book?instrument_name=XRP_USDC-25DEC26-0d8-P&depth=5) · [Option contract spec](https://support.deribit.com/hc/en-us/articles/31424932728093-Linear-USDC-Options)

Normalize to **10,000 XRP units** and charge the observed ask as premium. The mark-to-index starting value is 8,912.20 USDC, plus the **435 USDC** premium funded separately. To compare the two legs on one row, the table deducts the up-front premium from terminal proceeds.

| Expiry index, USDC | Spot value | Put payoff after premium | Combined value net of premium |
| ---: | ---: | ---: | ---: |
| 0.45 | 4,500 | +3,065 | 7,565 |
| 0.65 | 6,500 | +1,065 | 7,565 |
| 0.80 | 8,000 | −435 | 7,565 |
| 0.89122 | 8,912.20 | −435 | 8,477.20 |
| 1.10 | 11,000 | −435 | 10,565 |

The contractual strike supports a modeled **0.7565 USDC/XRP** terminal floor after premium and before trading fees, settlement or funding differences, custody/eligibility and price-index mismatch. The put itself has a positive net payoff below 0.7565. The whole portfolio can still lose USD value. Outcome protection expires with the instrument. The option series has a different observation clock from the XRPL ledger and the 30-day spot replay.
