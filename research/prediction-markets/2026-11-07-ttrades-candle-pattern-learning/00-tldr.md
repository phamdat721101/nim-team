# TL;DR — TTrades candle patterns, tested against the prediction-trading target

**Size: L.** Inputs: 12 prior prediction-markets sessions + `.nim` handoffs, the TTrades
education index (116 articles) plus 14 core articles read in full, and one bounded backtest
(30 days of BTC/ETH 1-minute data from public Binance klines, 8.9 s run).

## What a crypto "Up or Down" market actually asks

A Limitless `BTC/ETH Up or Down – 5m/15m/1h` contract settles YES when the window's close is
above its open (the "Price to Beat", per Chainlink 60s TWAP). **So each contract is a bet on
the colour of a single candle.** That makes candle reading the natural tool, and it is the
claim this session tests.

## Five findings

1. **TTFM is a liquidity framework that uses candles as triggers, not a set of standalone
   patterns.** Its core loop: a higher-timeframe point of interest, then a sweep of the prior
   candle's high or low, then a close back inside the range (Candle 2), then a CISD or
   protected swing, then expansion (Candle 3/4). TTrades itself says these patterns should
   never be traded without that context ([02](./02-ttfm-concept-map.md)).
2. **Measured: closed-candle rules alone do not predict the next candle's colour.** Across 7
   rules × 3 timeframes × 2 assets, hit rates run 41–54% (rows with n ≥ 100). None is reliably
   above 50%. Continuation-type rules and 5m CISD come in 1–7 points *below* 50%, which points
   to short-horizon mean reversion. Given about 60 cells tested and a 2–4% spread, that is
   not tradable ([03](./03-backtest-evidence.md)).
3. **Measured: within a candle, the strong signal is which side of the open price is on, and
   it rises with elapsed time.** At minutes 2/3/4 of a 5m window, accuracy is 73/79/86%. At
   minute 13 of a 15m window it is 89–90%, and at minute 55 of an hour it is 91–93%. The
   TTFM/AMD "manipulation wick then reclaim" filter adds nothing on top. A deep opposing wick
   *lowers* accuracy to 60–78%, which is consistent with TTFM's own wick-size rule.
4. **This accuracy is not edge.** The market price at minute k already reflects it. The one
   live winning trade bought YES at $0.978, which needs a hit rate above 97.8% to break even
   (before fees). Edge = calibrated hit rate − price paid. **Measuring it needs Limitless
   order-book history at minute k, which nobody has captured yet.** That is the next step.
5. **Correction to memory.** The Nov-6 session's "classical patterns 50.8% / microstructure
   61.4% / Sharpe +2.94 over 210k intervals" has no data or code behind it, and its own files
   disagree (50.2% / 500k in file 01 vs 50.8% / 210k in file 06). Its *direction*
   (patterns ≈ coin flip) now has a real measurement; its *numbers* should be treated as
   unverified.

## Rule for the trading agent

> Use TTFM for **context and invalidation**, not for prediction. Only take an Up/Down
> contract when the calibrated probability (side-of-open at minute k, discounted for a deep
> opposing wick) beats the ask by more than fees plus TWAP basis. Otherwise, pass.

Locked sentence: see [README](./README.md#locked-sentence).
