# 02: Replace "live and wait" with a recorder → offline search → frozen-strategy pipeline

The fix is to stop waiting for the market to hand us a setup during supervised 25-minute rounds. Instead, keep recording, find any edge offline using conditional-on-fill EV, and only go live with a frozen, owner-approved strategy that runs unattended inside a budget envelope.

Everything below is a **proposal**. Changing the trading procedure or recall rules needs owner approval, per the workspace rules and `ownerApprovalRequiredForProcedure`.

## Stage 0: Always-on read-only recorder (no stake, no approval per run)

- **Markets:** ETH and BTC × 5m, 15m and 1h on Limitless. That is about 816 windows a day, against 70 windows in all live rounds so far.
- **Per window, every 2–5 s:** best bid/ask plus top-3 depth on both sides, last trades from the venue if exposed, Binance 1m, and the Chainlink round. Also derived z, side ahead, and pattern label (TREND/ORB/NO_WICK/WICK_AGAINST).
- **Output:** append-only JSONL per day plus the settled outcome. Reuse the existing scan code (`limitless-15m-readonly-scan-s2-20261110/scan.mjs` already reads both assets). Change the loop to continuous checkpoints rather than three fixed ones, and remove the 25-minute cap. Keep the RPC/API budget bounded per [memory: bounded live runs].
- **Why it matters:** this is the only way to measure **when a resting bid at price p would have been crossed, and what happened after**. Without that, the maker path, which is the only one with any positive signal, cannot be evaluated.

## Stage 1: Offline search with the right metric

The metric is **EV per USDC conditional on a simulated fill**, not win rate and not unconditional EV.

- Fill model: a resting bid at p fills when the ask trades down to p or below, or when the venue's trade print reaches p. Assume we are last in queue at that price, which is conservative.
- Adverse-selection check: compare the win rate of the side for filled vs unfilled simulated bids. Live so far: filled 0/2, unfilled 10/13.
- Candidates to test, pre-registered with `/eval-plan`, each with a max price from the lower CI:

| # | Hypothesis | Prior evidence | Why it might survive |
|---|---|---|---|
| H1 | Maker bid in band 0.50–0.65 with the z-gate | +0.095/USDC unconditional (n 57); live fills 0/2 | Strongest unconditional signal. Dies if conditional-on-fill EV < 0 |
| H2 | Fade the overpriced leader: buy the other side when cell q < mid − 0.10 | 80 live reads (provisional lesson `limitless-fade-overpriced-leader-hypothesis-20261111`) | Uses market overpricing instead of fighting it |
| H3 | ETH 15m maker with the z-gate | −0.026 at n 12; spread 0.051 | Tighter spread means a smaller hurdle |
| H4 | Late-window high-z (z ≥ 2, last 60–90 s) when ask < cell lower CI | Stats book shows 95% wins at z ≥ 2 | Only if the book lags. The latency study says it is absorbed in < 5 s, so expect a kill |

- **Promotion bar:** lower 95% CI of conditional-on-fill EV > 0 after fee + 0.02, with ≥ 100 simulated fills spread over ≥ 3 different days or sessions. Out-of-sample means walk-forward by day, as in the [ETH 5m walk-forward](../2026-11-07-eth5m-quant-walkforward/).
- **Kill bar:** if no hypothesis passes after about 7 days of recording, the honest conclusion is that this venue has no retail-accessible edge at this size. Stop spending live stake and move the effort to the probability-feed product (below).

## Stage 2: Frozen strategy plus a budget envelope (one owner approval)

- Freeze the passing strategy as a versioned config with a content hash: gates, z threshold, band, max price, and stake.
- The owner approves an **envelope** once: strategy hash, max stake per trade, max daily loss, max open orders, expiry date. The daemon runs whole sessions (no 25-minute cap) and appends to `limitless-maker-test-ledger.jsonl`.
- **No rule changes inside a version.** Any new lesson becomes a candidate for the next version, which goes back through Stage 1. This removes the R1→R25 churn.
- Kill switches stay in place: the per-setup live lower-CI win below max price after ≥ 20 fills, and the daily-loss cap.

## Stage 3: Ops fixes to make first (they cost rounds today)

1. **Cancel/reconcile:** treat "chain shows no fill AND the venue order is gone" as cancelled, and retry the cancel with backoff before aborting. 4 rounds died on `ORDER_UNRECONCILED`.
2. **Redeem after fill:** cancel residual open orders on that market before redeeming, so `OPEN_ORDER_BLOCKS_REDEMPTION` no longer fires (r20).
3. **Book-missing and error reads:** retry inside the checkpoint rather than passing the read (11 reads lost).

## Funnel metrics to track every day (so "luck" becomes measurable)

| Metric | Today | Target before going live |
|---|---|---|
| Windows recorded per day | ~12/h, only while supervised | ~816/day, unattended |
| Simulated fills per hypothesis | 0 | ≥ 100 |
| Conditional-on-fill EV (lower CI) | unknown; live 0/2 | > 0 |
| Filled vs unfilled side-win gap | −77 pts (0% vs 77%) | ≥ 0 |
| Rounds lost to ops | 4/19 | 0 |
| Strategy versions per 20 fills | ~1 per round | 1 |

## Build-with-products

- **Kinetic / probability feed:** recorder data plus the stats book become the calibration set for the probability-feed x402 PRD (`research/hypermove/2026-11-10-probability-feed-x402-prd`, referenced from the [price-action session](../2026-11-11-price-action-pattern-stats/README.md)). Fair-value-vs-book is sellable even when it is not tradeable at our size.
- **n-payment:** the frozen-strategy daemon's envelope matches PolicyEngine spend guards (per-trade cap, daily cap, expiry), so the owner envelope can reuse that policy shape instead of a bespoke one.
