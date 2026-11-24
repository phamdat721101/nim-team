# 01 — What the prediction-trading working logs actually taught

Sources: the 12 sessions listed in the [topic README](../README.md#sessions), plus `.nim/*-20261106-handoff.md`
(crypto-5m-candlestick, limitless-simulation, limitless-05usdc-trade, limitless-stop-loss,
prediction-markets-winners, cross-network-prediction) and `.nim/candidate-limitless-learning-20261107.json`.

## A. Verified (on-chain or live API evidence)

| # | Lesson | Evidence |
|---|---|---|
| 1 | Limitless API needs HMAC-SHA256 with **both** `LMTS_TOKEN_ID` + `LMTS_TOKEN_SECRET`; a token ID alone returns 401 | [report sheet 02](../2026-11-07-agent-learning-and-improvement-report-sheet/02-technical-failures-root-causes-and-remedies.md) |
| 2 | The API key owner must be the funding EOA; the profile must be set to `tradeWalletOption: "eoa"` | same |
| 3 | Two allowances are required: `CTFExchange` **and** `FeeModule` | same; approval tx in block 53968510 |
| 4 | An EOA redeems on-chain via `CTF.redeemPositions()`, not `POST /portfolio/redeem` | block 53971264 |
| 5 | Binary contracts have no stop-loss in the spot sense. Cap risk with **stake size** (stake = max loss) or an early sell | [stop-loss session](../2026-11-06-limitless-stop-loss-trade-execution/) |
| 6 | Live record: **1 trade, 1 win**, bought YES at $0.978133 → +$0.005595 (+2.2%) | [trade-won session](../2026-11-06-limitless-trade-won-and-redeemed/) |

## B. Not verified (model output or uncited claims, treat as hypotheses)

| Claim | Problem |
|---|---|
| "Classical 5m patterns win 50.8% over 210k intervals" / "50.2% over 500k candles" | No data or code; the two files contradict each other. **Superseded by the measurement in [03](./03-backtest-evidence.md).** |
| "Microstructure pipeline 61.4%, Sharpe +2.94, 24 months" | No dataset, no script, no OOS split recorded |
| "4-Minute Rule: >72% after minute 3.5" | Direction confirmed (side-of-open at minute 4 of 5m = 85–86%), but the conclusion is wrong: this is priced information, not edge |
| Monte Carlo ROI figures (+196.6%, 89.1% ruin, …) | Inputs assume a win rate that was never measured |
| Top-winner P&L figures (Théo $85M, etc.) | Press-level numbers; fine as context, not as strategy evidence |

## C. Process lessons

1. **A single win is not a win rate.** n = 1 at a $0.978 entry tells us nothing about edge.
   The +2.2% came from buying a contract that was already ~98% settled.
2. **The research loop produced confident numbers without data.** Any accuracy, Sharpe or ROI
   claim now needs a script and dataset in the session (this session ships
   `.nim/ttfm-candle-backtest-20261107.mjs` + its JSON output).
3. **Price ≠ probability edge.** Every future trade log should record: minute-k signal,
   calibrated p, ask, fee, and edge = p − ask − fee. Without these, wins and losses cannot be
   attributed to anything.
