# 02 — TTrades Fractal Model (TTFM): concept map for candle-based next-move analysis

Source index: <https://ttrades.com/trading-education-center/> (116 articles, fetched 2026-11-07).
Articles read in full are linked inline. Quotes are verbatim from those pages. TTrades
publishes **no performance data**, apart from one page quoting a 40–80% backtest win rate at
2R+ ([playbook](https://ttrades.com/fractal-model-playbook-aligning-daily-hourly-and-5-minute-charts/)).

## 1. The candle (atom)

[OHLC basics](https://ttrades.com/understanding-candles-open-high-low-close/) ·
[wick sizes](https://ttrades.com/understanding-wick-sizes-reversals-and-expansion-candles-in-price-action/)

| Type | Shape | Implication for next move |
|---|---|---|
| **Expansion / directional** | Large body, small wicks, high/low formed early, closes near extreme | "favor continuation setups" |
| **Reversal** | Large opposing wick (opposing run) ≥ body; closes near open | "warn of shifts in trend at relevant levels"; target = the open or nearby liquidity |
| **Indecision** | Wicks on both sides, small body | Consolidation: avoid, or fade a deviation back to the open |

**Wick-size rule**: "Small wicks support further expansion"; "Large wicks limit expansion
potential because the range has already been exhausted." Timing matters too: an early
shallow opposing run leaves time for expansion.

## 2. The 4-candle sequence (molecule)

"The market cannot reverse without forming a swing high or swing low."

| Candle | Role | Rule |
|---|---|---|
| C1 | Before the swing | Its high/low is the liquidity to be swept |
| **C2** | Swing / reversal | [Closure](https://ttrades.com/understanding-candle-2-closures-within-the-fractal-model/): sweeps C1 high/low **and closes back inside C1's range**. "Candle 2 closures only matter when they form at a higher-time-frame point of interest." C3 should respect C2's wick midpoint (EQ) |
| **C3** | Confirmation / expansion | [C3 closure](https://ttrades.com/candle-3-closure-a-complete-guide-to-identifying-continuations-and-reversals/): if C2 gave no closure, C3 closes through C2's body without sweeping C2's high/low. Continuation closure = closes beyond prior high/low |
| **C4** | Expansion to trade | [C4](https://ttrades.com/ttrades-fractal-model-candle-4/): wicks into the correct half of C3 (upper half if bullish), then expands. "Expansions do not tolerate deep retracements" |

**Next-candle bias** ([next day model](https://ttrades.com/next-day-model-a-fractal-way-to-build-trading-bias/)):
sweep + close back inside → reversal; close beyond the prior high/low → continuation; after
about 3 expansions, expect a phase change (retracement, consolidation or reversal).

## 3. Confirmation layer

- **CISD** ([def](https://ttrades.com/understanding-the-change-in-state-of-delivery-cisd/)): a close through "the opening price of the first candle in the sequence" of opposing-colour candles, usually right after a liquidity sweep.
- **Protected swing** ([def](https://ttrades.com/protected-swings-understanding-trends-and-invalidations/)): "a high or low you expect to hold if the current trend continues". Created when price sweeps a high or low (or taps an FVG) and then closes through the opposing candle series. **This is the stop and invalidation level.**
- **Ideal Formation** ([def](https://ttrades.com/ttrades-ideal-formation-high-probability-swing-points/)): a C2 or C3 closure that *simultaneously* creates a protected swing. "Should never be traded as a standalone pattern."
- **PSP / SMT** ([PSP](https://ttrades.com/using-psp-to-confirm-swing-points-ttfm/)): a difference in candle closures (PSP) or swing prices (SMT) between correlated assets (e.g. BTC vs ETH). "designed to confirm, not predict."

## 4. Time layer

- **Power of Three / AMD** ([def](https://ttrades.com/ict-power-of-three-amd-accumulation-manipulation-distribution-explained/)): accumulation (Asia), manipulation wick (London), distribution body (NY). Bullish = Open→Low→High→Close (wick below the open, then expansion up).
- **Timeframe alignment** ([playbook](https://ttrades.com/fractal-model-playbook-aligning-daily-hourly-and-5-minute-charts/)): Daily bias → 1H CISD + POI in the correct half of the prior day's range → 5m CISD entry; stop at the protected swing; target ≥2R. "Never drop to the hourly until you have a one-sided daily bias."
- Session entry charts for C2: Asia 1H/30m, London 1H/30m/15m, NY 15m/5m.

## 5. Mapping to the prediction-market target

| TTFM concept | Up/Down-market translation |
|---|---|
| Candle colour | The contract outcome (close > open = YES) |
| AMD (O-L-H-C) | Price dips below Price-to-Beat, then reclaims → favours YES |
| Wick-size rule | Deep opposing run before reclaim → lower confidence (confirmed in [03](./03-backtest-evidence.md)) |
| Protected swing / C2 on the higher timeframe | Context filter: only take YES while the 1H protected low holds |
| Fractal alignment | 5m contract inside a 15m candle inside a 1H candle: same-colour bias across all three |
| Backtest discipline ([how-to](https://ttrades.com/how-to-backtest-a-clear-step-by-step-approach/)) | One model, no rule bending, journal every trade, large sample |

## 6. What TTFM does not give you

No numeric thresholds ("strongly", "shallow" and "POI" are left to the reader), no stated
invalidation for CISD or C4, and no edge measurement. The site also sells mentorship and
indicators. Any agent use of TTFM needs explicit numeric definitions, like the ones in the
backtest script.
