# 01 — Live cascade autopsy: why the engine caught $0 while awake

**Window:** 2026-11-20 15:35Z → 2026-11-21 03:36Z (12 h). Ground truth from the Morpho API (`evidence/m.py`) and receipts (`evidence/cls.py`). Engine evidence from `scripts/logs/unified-alpha-engine.log` (it appends across restarts). Builds on [Nov 20 file 07](../2026-11-20-engine-log-forensics-and-flashloan-product-packaging/07-live-cascade-autopsy-and-profit-path-all-services.md) and [Nov 20 file 10](../2026-11-20-engine-log-forensics-and-flashloan-product-packaging/10-upgrade-plan-flashloan-execution.md). It does not repeat them.

## 1. Engine uptime in the window

| Span (UTC) | State |
|---|---|
| 15:21 → 17:26 Nov 20 | Running (one 5-min restart gap at 16:32) |
| 17:26 Nov 20 → 00:49 Nov 21 | Mac in Sleep / DarkWake (`pmset -g log`), log shows 15-min DarkWake ticks only |
| 00:49 → 02:01 | **Mac awake, engine not running** (71 min) |
| 02:01 → now | Running; restarted 03:09Z with the U1–U5 + "1-wei floor" build |

Uptime ≈ 3.5 h of 12 h (≈29%).

## 2. Ground truth

| When (UTC) | Chain | Liqs | Gross bonus | Engine |
|---|---|---|---|---|
| Nov 20 20–21Z | Base | 64 | $17.7k | asleep |
| Nov 20 20Z / 23Z | Robinhood | 3 | $0.8k | asleep |
| Nov 21 02Z | Base | 19 | $2.0k | up (02:01Z restart) |
| **Nov 21 03:31–03:34Z** | **Base, SVR (Atlas `0x583dcfef`, tx idx 2)** | 222 in 19 txs | **$855k** | **up** |
| **Nov 21 03:31–03:34Z** | **Base, public (non-SVR)** | 490 in 167 txs | **$84.7k gross / $73.2k net of gas** | **up** |
| Nov 21 03Z | Ethereum | 10 | $8.1k | not covered |
| Nov 21 03Z | World Chain | 226 | $1.1k | not covered |

ETH ≈ $1,576 (engine log). Gross = seized × price − repaid × price, from the Morpho API. Rows with |gross| > 50% of repay were zeroed as price outliers.

## 3. What the engine did during the 03:31Z cascade

| Fact | Value |
|---|---|
| First SVR liquidation | block 60207641, 03:31:43Z |
| First engine `BASE MORPHO INSOLVENCY DETECTED` | 03:31:55.986Z → **12.9 s ≈ 64 Base blocks late** |
| Detections 03:31–03:34Z | 284 Base Morpho |
| Simulations | 287, **259 reverted "position is healthy"** (already liquidated) |
| Sweep speed | ≈270 ms per target, `await`ed serially → a 284-target sweep takes ≈77 s |
| Strikes broadcast | 0 |

## 4. Root causes (ranked by dollars)

1. **SVR owns the first slice ($855k, 91%).** Same pattern as Nov 20. Only an Atlas solver bid reaches it. Unchanged.
2. **The public leftover ($73k net) is a priority-gas auction the engine is configured to lose.** Public winners sat at idx 3–12 of the SVR block and paid **198–1,650 gwei** priority (e.g. `0x51152e4b`: $28k gross on cbBTC/EURC, 966 gwei, 1.55 ETH gas). The engine caps priority at 2.5 / 6 / 15 gwei (`unified-alpha-engine.ts:1336-1338`). Everything won at < 20 gwei totalled **$716 net across 87 liquidations**. That is the ceiling for the current fee policy even with perfect latency.
3. **Detection is 13 s late by construction.** The trigger compares precomputed trigger prices with a Chainlink `latestRoundData` read that is throttled to 4 s (`:693`), inside one loop that also runs every other lane. It is not block- or event-driven.
4. **The strike path is serial.** `stepBaseLending` `await`s each strike (`:1224-1230`), so the 200th target is simulated ≈1 min after the first.
5. **Uptime.** $18.5k gross (Base $17.7k + Robinhood $0.8k) happened while the host slept.

## 5. Other lanes in the same log (since the 03:09Z restart)

| Lane | Telemetry | Verdict |
|---|---|---|
| DEX arb | 89 opps, 0 sims passed | Still the phantom mid-price signal from [Nov 19](../2026-11-19-engine-run-log-forensics-and-profit-path/README.md). Unchanged. |
| UniswapX | `ordersDetected 0, fillsExecuted 0`; logs "Awaiting decay block" 12–25 blocks ahead | Orders fill in ≈1 s, before the decay block arrives. See [02](02-zero-capital-fill-paths-without-a-public-slot.md). |
| Across relayer | 119 audited, 0 fills, float $1.33 | No-go, as in Nov 20 file 04. |
| Arb Aave | `0x1451b33d` flagged 6,000+ times | Trigger price disagrees with Aave's own HF; the U2 gate stops the sim. Log spam, no loss. |
| Robinhood | SPY trigger $62,079,379,792 | The decimals phantom from Nov 20 is still in the code. |

## 6. What would have changed the outcome today

| Change | Reachable today | Cost |
|---|---|---|
| Priority fee proportional to expected net (e.g. 30–60% of net, not a 15-gwei cap) | part of $73k, contested by ≥5 bots | needs ETH gas float: winners pre-paid up to 1.65 ETH per tx |
| Block-driven trigger (new-head / flashblock subscription, Morpho oracle `price()` per market) | removes the 13 s lag | code only |
| Parallel strike dispatch with a single-flight per borrower | removes the 77 s sweep | code only |
| Atlas SVR solver | the $855k slice, at ~90–99% bid-away | bond + solver ops (Nov 20 U2) |

None of these were applied in this session. This file is analysis only.
