# 07 — Radar fix verified, $1.58 market, and the new DEX-arb lane's phantom spreads

**Window:** 2026-11-19 07:14Z → 13:23Z. Follows [06](06-live-run-radar-stampede-and-liquidation-ladder.md).
**Evidence:**
- [`evidence/gt-0714z.py`](evidence/gt-0714z.py): ground truth for this window.
- [`evidence/dex-arb-probe/`](evidence/dex-arb-probe/): read-only probes. `probe.ts` and `one.ts` run the scan and simulate, `raw.ts` reads raw ticks and depth, and `quote.ts` quotes the real round trip. None of them broadcast.

## 1. Context — what ran

| Item | Value |
|---|---|
| Uptime | 226 awake minutes. Gaps: 10:04→12:16Z (132 min), 12:42→12:44Z (restart) |
| Restarts | 07:18Z (owner), 12:09Z, 12:15Z, 12:43Z (new build: **5 lanes**, adds `lib/dex-arbitrage-scanner.ts`) |
| Radar (06 fix D1) | **Verified.** 49 rebuilds, all ≈5.4 min apart, no overlap. `readFailures=0` on every rebuild after the first (72 on the cold start). Base armed 812→824, stable. |
| Insolvency lines | 0 |
| Relayer | 28,792 CoW "matches" at $0 net, 339 Across ingests, 0 fills |
| DEX-arb lane (12:43Z→) | `oppsDetected` 394, `tradesExecuted` 0, no log lines at all |

## 2. Signals — ground truth for the window

| Venue | Liquidations | Gross |
|---|---|---|
| Morpho Base | 3 cbBTC/USDC (repay $5, $7, $19) and 2 yoUSD | $1.38 |
| Aave Arb | 1 USDC/USDC ($4) | $0.20 |
| Aave Base | 0 | $0 |
| **Total** | | **$1.58** |

- BTC traded between $62,322 and $64,014 since 03Z (2.7% range); its widest 1-hour candle was 1.44%.
- ETH ranged 2.9%, with a widest 1-hour candle of 1.74%.
- Per the [06 ladder](06-live-run-radar-stampede-and-liquidation-ladder.md), nothing liquidates before a ≈3% move.
- The engine skipped the cbBTC dust hits on purpose, because of its `lastDebtUsd ≥ 50` filter. That is correct: each was worth under $1.

## 3. Impact — the DEX-arb lane cannot make money as written

`DexArbitrageScanner` flags an opportunity when `spread − fixed fee friction > 1 bps`. On Arbitrum the spread is the difference between the two pools' slot0 ticks; on Base it is the mid-price difference. It then simulates a $1k Morpho-flash round trip, and broadcasts if the simulation passes. Read-only probes during the window:

| Pair | What the scanner sees | Executable reality |
|---|---|---|
| Arb WETH/USDC (Uni 100 vs Pancake 100) | Tick diff 4, "net +2 bps", fires about every 3 scans | Round trip with real quoters: **−$18 to −$20 on $1,000** (≈ −1.9%), and −$0.16 to −$0.21 on $100. Fee-100 pools on Arb are too thin, so in-range liquidity is consumed within a few ticks. Every simulation reverts. |
| Arb ARB/USDC (Uni 500 vs Pancake 500) | Tick diff 10 against 10 bps friction | Net 0, never fires |
| Arb wstETH/WETH (Uni 100 vs Camelot) | Ticks identical (2223/2223) | Never fires |
| Base WETH/USDC (Uni 500 vs Aero vAMM) | Persistent 25–27 bps mid spread against 35 bps friction | The Aero pool holds 287 WETH / $518k. $1,000 → 0.55087 WETH costs ≈ 49 bps (30 fee + ≈19 impact). Never fires, and would lose if it did. |

Defects:
1. **Depth-blind spread.** A mid-price tick difference is not an executable edge. The engine must quote the exact round trip at size before flagging anything.
2. **Silent simulation reverts.** `catch { return false; }` means 394 failed "opportunities" produce zero log lines. This is the same anti-pattern recorded in memory for the liquidation lane on Nov 18.
3. **Wrong pool choice.** The deep Arb WETH/USDC pool is fee 500, not fee 100. Persistent spreads between a deep venue and a thin one are the thin pool's own fee and impact band, not an arbitrage.

The only reason no money was lost is that the on-chain `minProfit` check and the simulation reject every attempt. There is no risk of loss, and no upside.

## 4. Build-with-products — where profit is actually reachable

Unchanged from [06](06-live-run-radar-stampede-and-liquidation-ladder.md): **profit is volatility-gated liquidation, not polling arbitrage.** With D1 fixed, the next moves are:
1. **An always-on host.** The 10:04→12:16Z gap is the third multi-hour outage today.
2. Deepen the cbBTC/USDC census to −10%. The registry holds 22% of that debt.
3. Event-driven arming on the Base BTC/USD `AnswerUpdated` event.
4. A priority-fee bid set from the expected bonus.
5. **Demote the DEX lane to detect-only.** Make its trigger a quoted round-trip P&L at size, net of gas, rather than a tick difference, and log every simulation revert with its reason. Until that is done, it is CPU and RPC spend with an expected value of zero. Polling cannot win a stable cross-DEX spread against same-block searchers anyway; see the Robinhood findings in [Nov 17 session](../2026-11-17-engine-log-forensics-and-stock-flashloan-arb-feasibility/).

**Success gate (unchanged):** on the next BTC move of 3% or more within an hour, the engine is armed on ≥80% of the ground-truth Base cbBTC/USDC victims and lands ≥1 non-reverting liquidation.

## Locked sentence

*"With the radar fixed and stable at 818 armed Base positions, the engine correctly saw nothing in a six-hour window where the whole market paid $1.58. The new DEX-arb lane's 394 'opportunities' are tick-difference artefacts of thin fee-100 pools that lose 1.9% on a real $1k round trip."*
