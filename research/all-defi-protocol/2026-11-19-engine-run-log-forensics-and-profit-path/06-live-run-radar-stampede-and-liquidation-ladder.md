# 06 — Live run 03:51Z→06:28Z: radar stampede, evaluation blind spots, and the liquidation ladder

**Window:** 2026-11-19 03:51Z → 06:28Z (follows the [00 TL;DR](00-tldr.md) window). **Code:** `scripts/unified-alpha-engine.ts` as running since 06:04Z (PID 59216).
**Evidence:** [`evidence/gt-0351z.py`](evidence/gt-0351z.py) (Aave logs + Morpho API ground truth), [`evidence/liquidation-ladder-coverage.py`](evidence/liquidation-ladder-coverage.py) (Morpho positions HF 1.0–1.111 vs registry vs engine evaluation).

## 1. Context — what ran

| Span (UTC) | State | Source |
|---|---|---|
| 04:11–04:43 | Pre-LST-fix build: 2,236 "INSOLVENCY DETECTED" → 1,994 `position is healthy`, 126 `transfer reverted`, 116 underflow (Arb Morpho K/USDC, HF 0.0000 junk rows) | log |
| 04:20–04:50, 05:24–06:05 | No heartbeat (restarts + host sleep; pmset: Maintenance Sleep/DarkWake until FullWake 05:57Z) | log + `pmset -g log` |
| 06:04→now | Current build: **0** insolvency lines, 1,434 CoW "matches" all `Net Inventory $0.00`, `fillsExecuted 0`, 1 RH TSLA oracle transmit (US market closed) | log |

The 04:11–04:43 storm was already root-caused in [05](05-lst-exchange-ratio-fix-and-zero-revert-daemon-production.md); the current build no longer emits it.

## 2. Signals — ground truth for the window

| Venue | Liquidations | Gross |
|---|---|---|
| Aave v3 Base + Arbitrum | 0 | $0 |
| Morpho Base / Arb / Robinhood | 3 (yoUSD ×2, thBILL) | **$2.00** |

**The whole market paid $2.** "No potential" in this window is correct, not a miss.

## 3. Impact — three defects in the current build that will matter on the next move

### D1. Trigger-radar refresh stampede (coverage is random)
- `stepBaseLending` fires `refreshEvmTriggerRadar()` when `now - lastEvmRefresh > 300_000`, but `lastEvmRefresh` is only set at the **end** of a refresh that takes ~30 s. Every 1.5 s loop launches another one.
- Log proof: 32 refreshes in 22 min, in bursts of ~8 (06:10:15→06:11:00, 06:16:18→06:17:06, 06:22:27→06:23:27).
- The bursts rate-limit the public RPC; per-position `readContract` failures fall into silent `catch {}` (lines 642, 699), and each finishing refresh **overwrites** `evmTargets` with its partial set.
- Result: Base thresholds per refresh = **20 … 812** (median ≈ 350). On a wick, whether a victim is armed is a coin flip.
- Fix (**applied 07:10Z**, engine restarted):
  - `refreshEvmTriggerRadar()` is now single-flight: a `radarRefreshing` guard, and `lastEvmRefresh` is stamped at the start.
  - A failed `market()` or `position()` read carries over the previously armed target instead of dropping it.
  - The ARMED line now logs `readFailures`, `carriedOver` and the refresh duration.

### D2. The engine evaluates only ETH/BTC-collateral vs USD-loan pairs
`getLiveCollateralPrice()` returns 0 for `benchmarkAsset 'OTHER'`, and the loop `continue`s. Listed Morpho positions within a 10% drop (HF 1.0–1.111):

| Market | Positions | Debt | Evaluated? |
|---|---|---|---|
| Base USDe/USDC | 20 | $329.6M | no |
| Arb syrupUSDG/USDG | 33 | $115.0M | no |
| **Base cbBTC/USDC** | 1,738 | **$103.9M** | yes |
| Base mGLO/USDC | 9 | $87.2M | no |
| Base wstETH/WETH · cbETH/WETH · weETH/WETH | 169 | $8.4M | no |
| Base WETH/USDC | 204 | $3.9M | yes |
| Base cbBTC/EURC · cbXRP/USDC · JitoSOL/SOL · LBTC/cbBTC | 185 | $4.6M | no |

The engine covers $108M of $655M (17%). The un-evaluated rows are mostly correlated or stable loops, which liquidate only on a depeg or through rate accrual. They are rare but large, with a small LIF (1.6–2.6%). The LST ratios are also hard-coded constants (`1.2495`, `1.1443`…), not read from the oracle.

### D3. Registry depth beyond −5%
For Base cbBTC/USDC, by debt:

| Drop | Live positions | In registry |
|---|---|---|
| −3% | 54 / $0.79M | 100% |
| −5% | 290 / $14.26M | 97% |
| −10% | 1,738 / $103.94M | **22%** ($22.8M, 391 positions) |

No position sits within −1%. The registry's `lastUpdatedHf ≤ 1.30` gate is not the cause, since 0 of the in-registry near-liq rows are filtered by it. The gap is positions never ingested.

## 4. Build-with-products — how profit is actually reachable

**Liquidation ladder, Base cbBTC/USDC.** LLTV 0.86 → LIF = 1/(0.3·0.86+0.7) = 1.0438, i.e. a 4.38% bonus. The figures below are gross ceilings before the PGA and swap cost:

| BTC move | Debt crossing HF 1 | Bonus pool (ceiling) |
|---|---|---|
| −1% | $0 | $0 |
| −3% | $0.79M | ≈ $35k |
| −5% | $14.3M | ≈ $625k |
| −10% | $103.9M | ≈ $4.5M |

Profit is therefore **volatility-gated**. On a flat tape like this window, the market pays about $2. On a ≥3% BTC wick it pays tens of thousands, and that pot goes to whoever is (a) awake, (b) armed on that victim, and (c) wins the Base priority-gas auction. The engine currently fails (a) intermittently (host sleep), fails (b) randomly (D1), and has never been tested on (c).

Ranked moves:
1. **Fix D1** (≈20 lines). Without it, every other upgrade is lottery-gated.
2. **Always-on host.** The 22:50Z wick ($337, see [00](00-tldr.md)) and the 05:24–06:05 sleep both fell outside uptime.
3. **Deepen the cbBTC/USDC census to −10%** (D3). That is 1,347 missing positions, $81M of debt.
4. **Event-driven arming.** Subscribe to the Chainlink BTC/USD `AnswerUpdated` on Base and re-evaluate only the precomputed ladder bucket that the new price crosses (the RH-lane pattern), instead of polling.
5. **PGA-aware bid.** Bid priority fee = f(bonus − swap cost), measured against the winners' `effectiveGasPrice`.
6. Later, for the D2 lane: read LST/stable exchange rates from the market oracle, and add accrual-time-to-HF<1 for correlated loops.

**Success gate:** on the next ≥3% BTC 1-hour move, the engine logs an armed hit on ≥80% of the Morpho Base cbBTC/USDC victims in the ground-truth scan, and lands ≥1 non-reverting liquidation.

## Locked sentence

*"On a flat tape the entire Base + Arbitrum + Robinhood liquidation market paid $2 in 2.6 hours. Profit only exists on ≥3% BTC moves, which unlock $0.8M–$14M of cbBTC debt. The engine's radar currently arms a random 20–812 of its Base targets because its own refresh loop stampedes the RPC."*
