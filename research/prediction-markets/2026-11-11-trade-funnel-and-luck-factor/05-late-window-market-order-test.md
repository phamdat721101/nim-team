# 05: Market order near expiry: tested

**Question (owner):** instead of limit orders, buy the leading side with a market order near expiry, when the result is nearly known.

**Scripts:** `.nim/limitless-late-window-20261111/`. `capture.mjs` is a 45-minute read-only book capture (no signer, no orders). `fetch1s.py` downloads Binance 1s data. `late.py` builds the odds table, and `join.py` joins captured books to it. Outputs are `late-results.json`, `join.json` and `capture.jsonl`.

## Settlement rule (from market metadata)

- Limitless ETH/BTC Up/Down resolves on the **Chainlink 60-second TWAP** at close vs the same TWAP at open. In the last 60 s, part of the closing average is already fixed.
- Market metadata shows `isPolyArbitrage: true` (mirrors Polymarket `eth-updown-5m-*`), `takerDelayMs: 250` and `makerRebateMult: 0.3`.

## True odds from Binance 1s history (6 days; fitted on the first 3, tested on the last 3)

| Check | Result |
|---|---|
| Binance 1s 60-s TWAP proxy vs venue outcome | **73/73** ETH 5m live windows and **26/26** captured windows agree |
| Leader at 60 s left, z 1–1.5 (ETH 5m) | wins 90.1% (n 71); fair max price 0.79 |
| Leader at 30 s left, z ≥ 5 (about 70% of windows) | wins **602/602**; lower 95% bound 0.994; fair max price 0.983 |
| Leader at 5–15 s left, z ≥ 5 | wins 100% (n ≈ 760–840); fair max price ≈ 0.984 |

## What the book offered (26 windows, 653 reads, ETH/BTC × 5m/15m)

| Time left | Reads | Leader won | Leader had any offer | Offers priced below the fair max price |
|---|---|---|---|---|
| 60–90 s | 197 | 93% | 74 (38%) | **0** |
| 30–60 s | 217 | 99% | 35 (16%) | **0** |
| 10–30 s | 146 | 100% | **3 (2%)**, avg 0.994 | **0** |
| 0–10 s | 93 | 100% | **0** | 0 |

**Market-order rule** (buy the leader when ask + fee < lower-CI fair): **0 trades in 26 windows.**

## Conclusion

- Near expiry, the leader's outcome really is close to known, and our proxy reproduces the venue's settlement exactly.
- **The quoting bot knows this too.** The leader's offer disappears as certainty rises: 38% of reads have one at 60–90 s, 2% at 10–30 s, and none in the last 10 s. When an offer does exist, it is at or above fair value. The only offers left are for the losing side.
- A market order near expiry therefore has nothing profitable to take on Limitless. The 250 ms taker delay protects any stale quote. **Drop this path.**
- **Limits:** this is one 45-minute session on 2026-11-11, at one hour of day. The lower-CI fair price is conservative; a point-estimate rule could find a handful of offers in the 60–90 s bucket at 1–2 cents of edge, which is below the fee + latency risk.
