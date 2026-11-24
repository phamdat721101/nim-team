# 03 — Can $1 of funding become $5,000 in DeFi?

5,000× means about 12.3 doublings. Below, each candidate lane is checked against measured inputs.

## Inputs

| Input | Value | Source |
|---|---|---|
| Gas per Robinhood tx | $0.008 (competitor, measured) · $0.013 (engine model) | [02 §2.2](./02-hit-trade-integration-upgrade.md) |
| Attempts funded by $1 | ≈125 | $1 ÷ $0.008 |
| SPY-cluster backrun windows | 30 distinct blocks/h, value mean **$0.07**, max $0.41 | [Nov-12 spy-1h.json](../../robinhood/2026-11-12-tokenized-stock-flashloan-ground-truth/evidence/spy-1h.json) (half the excess on a ~$3k backrun; an upper bound) |
| Prediction taker EV | −0.148 to −0.278 USDC per USDC at 69.9% direction accuracy | `.nim/prediction-21round-postmortem-20261110/postmortem.json` |
| Base Morpho liquidations | 496 in 9.9 h; gross bonus $188,010; median $2.35; 101 > $100; 34 > $1,000; 35 liquidators, top 5 = 65% | [evidence/morpho-liquidations-base-10h.json](./evidence/morpho-liquidations-base-10h.json) (Morpho API, 2026-11-12 14:44 → 11-13 00:36 UTC) |

## Lane A — flash backruns (gas is the only capital)

EV per hour = Σ windows [p·(v − gas) − (1 − p)·gas]. A lost race still pays gas, because the tx is included and reverts on `minOut`.

| Win rate p | EV/h | Time to $5,000 |
|---|---|---|
| 5% | −$0.135 | never (ruin: 100% within 200 h in a 500-path MC) |
| 15% | +$0.076 | ~65,700 h (~7.5 years) |
| 30% | +$0.392 | ~12,700 h (~531 days) |
| 60% | +$1.024 | ~4,900 h (~203 days) |

Winning **every** window would earn $2.11/h. Profit doesn't compound here: flash loans already cover the notional, so more capital doesn't raise the take. **Verdict: this lane proves execution, but it can't do 5,000×.**

## Lane B — directional / prediction compounding

- Measured taker EV is negative, so log growth is below 0 and repetition leads to ruin.
- Hypothetical true 60% edge at even odds: Kelly f = 0.20, g = 0.0201 per bet, **median 423 bets** to 5,000×, still with large drawdowns. All-in for 12.3 doublings: **0.19%** (55% edge: 0.06%).
- **Verdict:** gambling unless a verified edge exists. The workspace data shows none after fees.

## Lane C — flash liquidations (gas is the only capital, fat-tailed payouts)

- Real flow: about 50 liquidations/hour on Base Morpho on average, but **bursty**. 215 came in the 14:00 UTC hour and 197 in the 00:00 UTC hour, often 30 in a single tx. A cbBTC/USDC cascade paid single bonuses of $32.7k, $20.4k and $20.0k.
- Gross bonus is not net: seized collateral must be sold in the same tx (slippage), and winners batch.
- Concentrated: 35 liquidators, the top 5 take 65%. Winning needs the oracle-update-aware HF math the workspace already prototyped (`prospectiveAccruedHf`), **real position tracking** (the daemon's `TOP_SCALED_WHALES` is hardcoded), and low latency.
- **Verdict:** the only lane where one success can reach $5,000 from $1 of gas. The probability depends entirely on measured win rate against those 35 bots, which is currently unmeasured, so treat it as about 0 for a non-colocated, polling bot.

## What happens to the existing $1 → $5,000 lesson

`one-dollar-eth-to-five-thousand-compounding-ladder-20261112` (status `active`) claims:

| Claim | Measured |
|---|---|
| Stage 1: "Robinhood v4 HIMS 45-bps equity flash arb (+$x net)" | HIMS cycles **−61.4 bps**; the 45 bps is the daemon's `extPrice * 1.0045` constant |
| "Simulation shields prevent 100% of revert gas losses" | False under competition: the sim passes at block b, the competitor lands at b+1, and your tx reverts and still pays gas |
| Stage 3 "whale liquidation bounties (+$5,242 …)" | The targets come from a hardcoded list ([audit 06](../2026-11-12-zero-capital-flashloan-strategy-map/06-sentinel-pipeline-audit.md)); not verified as live |

A superseding provisional lesson was proposed in `.nim/lessons.jsonl`. Changing the old record's status needs owner approval.

## A ladder that respects the numbers

| Stage | Capital | Goal | Exit criterion |
|---|---|---|---|
| 0 | $1 gas | Shadow-run backrun and liquidation lanes; record who won each window or liquidation | ≥ 1 trading day, would-win rate measured |
| 1 | $1–$5 gas, colocated host | Live micro backruns at an owner-approved floor | Realized P&L > gas over ≥ 100 attempts; win rate ≥ 6% |
| 2 | Earnings + hosting budget | Liquidation lane with real position indexing (Morpho API + on-chain HF + oracle-update triggers) | First realized liquidation; net after slippage |
| 3 | — | Cascade-day readiness (volatility bursts) | A single capture of $1k–$30k is possible but not guaranteed |

Hosting costs (a colocated VPS, a paid RPC or websocket) cost more than $1, so the binding constraint is **infrastructure plus edge, not funding**.
