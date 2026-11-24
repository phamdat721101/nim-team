# 01 — Run log vs on-chain ground truth (Nov 18 16:00Z → Nov 19 03:51Z)

## Context

- Engine: `scripts/unified-alpha-engine.ts` (1,011 lines). It runs as PID 37296, `npm exec tsx` on the owner's Mac.
- Log: `scripts/logs/unified-alpha-engine.log` (555 lines, 270 heartbeats).
- Prior session: [2026-11-18 engine no-profit root cause](../2026-11-18-engine-no-profit-root-cause-and-profit-path/00-tldr.md) and its [re-audit](../2026-11-18-engine-no-profit-root-cause-and-profit-path/05-unified-engine-reaudit.md).

## 1. What the engine logged

The line types were histogrammed with numbers normalized.

| Count | Line | Meaning |
|---|---|---|
| 270 | `[HEARTBEAT] … ALL_4_LANES_ARMED` | Liveness only. It reports that lanes exist, not that they work. |
| 87 | `🔄 [COW NETTING MATCH] … Fee: 0.00 bps \| Net Inventory: $0.00` | Every match is $0 / 0 bps. Same deposit pair re-logged each cycle. Noise, `fillsExecuted: 0`. |
| 40 | `🎯 [ROBINHOOD ORACLE TRANSMIT]` | Oracle updates seen correctly (COIN/NVDA/TSLA/GOOGL/AAPL). No stock position crossed its trigger. |
| 30 | `⏭️ [RH RESUME] N blocks behind` | Wake-from-sleep catch-up. |
| 10 | `⚠️ [RH LANE] RPC/HTTP request failed` | Transient. |
| **0** | any Base/Arb liquidation line (`INSOLVENCY DETECTED`, `MULTICALL SUCCESS`, `TX BROADCASTED`) | **The EVM lane never logged once, success or failure.** |

## 2. Uptime (heartbeat gaps × `pmset -g log`)

- Window 16:06Z → 03:51Z = **705 min. The engine was alive for 259 min (37%).**
- Gaps: 17:42–19:43Z (16-min DarkWake cadence), **19:43–23:49Z (4 h, full sleep)**, 23:49–01:05Z (DarkWake).
- `pmset` confirms that every gap is Sleep/DarkWake. The Mac woke at 08:05 local (01:05Z).

## 3. What the chain actually paid in the same window

Scripts: [`evidence/gt.py`](evidence/gt.py) and [`evidence/aave.py`](evidence/aave.py). Raw data: [`evidence/gt.json`](evidence/gt.json).
- Morpho rows come from the Blue API `marketTransactions`.
- Aave rows come from `LiquidationCall` logs on arb1 and Base publicnode, priced at current Aave oracle prices, so they are approximate.

| Time (Z) | Chain / protocol | Pair | Repay | Gross bonus | Engine state | Victim in registry? |
|---|---|---|---|---|---|---|
| 16:21 | Arb / Aave | DAI/USDC ×2 | $19 | $0.87 | down (pre-restart) | no |
| **16:40** | Arb / Aave | WETH/USDC | $382 | **$28.18** | **UP** (started 16:39:21) | **no** |
| 16:40 | Arb / Aave | WETH/USDC | $7 | $0.54 | UP | no |
| **22:50** | **Base / Morpho** | **cbBTC/USDC ×11** (one batch tx by `0x11E89279`) | $3,515 | **$210.74** | **asleep** | 6 of 11, all with **stale HF 1.004–1.005** |
| **22:50** | **Arb / Aave** | **WBTC/USD₮0** | $1,572 | **$126.66** | **asleep** | **no** |
| other | Morpho Base/Arb/RH | yoUSD, USR, RLP, thBILL, rETH, sbUSDG… | ~$40 | −$8 (net) | mixed | n/a, dust or zombies |
| other | Base / Aave | WETH, cbBTC | $7 | $0.41 | mixed | no |

**Total: about $360 gross. $337 (94%) came from a single BTC wick at 22:50Z, when the Mac was asleep. The only sizeable awake miss was $28 (Arb Aave WETH at 16:40Z).** Base Morpho is a priority-gas auction ([Nov 18 finding](../2026-11-18-engine-no-profit-root-cause-and-profit-path/01-evidence.md)), so net is lower than gross. Arbitrum is FCFS, so there net ≈ gross minus about $0.05 of gas.

## 4. Why the engine could not have caught it even when awake (verified in code)

1. **The EVM lane never reads health factor from the chain.**
   - `stepBaseLending`/`stepArbitrumLending` (`scripts/unified-alpha-engine.ts:542-693`) iterate registry rows and use `b.lastUpdatedHf`. There is no `position()`, oracle, or `getUserAccountData` call in the loop.
   - So "HF" is whatever the last registry sync wrote.
2. **Registry HF is stale by design.**
   - Morpho rows come from the Morpho API `marketPositions(healthFactor_lte: 1.25)`, and `lastUpdatedHf: p.healthFactor || 1.0` (`sync-all-borrower-registries.ts:127,193,259`). A null HF becomes 1.0.
   - No Morpho row has `lastUpdatedTimestamp` (0 / 3,649), so the interest-accrual fix at `:548-552` is a no-op.
   - The 6 cbBTC victims still read **HF 1.005 after being liquidated**.
3. **The re-sync doesn't take effect.**
   - `:953-956` fires `syncBorrowerRegistry()` and `syncAaveBorrowers()` without `await`, then immediately reads `borrowerRegistry.getAll()`.
   - The new data lands one cycle later at best: ≥30 min, effectively 30–60 min. Liquidations are taken within the same block as the oracle update.
4. **Aave coverage is tiny and biased.**
   - `syncAaveBorrowers` only indexes users who emitted a `Borrow` event in the last 150k Arb blocks (~10 h) / 30k Base blocks (~1.7 h at 0.2 s).
   - Result: **47 Arb Aave rows and 0 Base Aave rows** (Base uses `base.llamarpc.com`).
   - **All 8 Aave victims were outside the registry.**
5. **The registry is polluted, and failures are silent.**
   - 103 Base rows and 66 Arb Morpho rows read HF < 1. Their summed "debt" is **$259M and $34.4B**, which is impossible: decimals and price are broken, and the rows are USR/PT-USR/RLP/wbCOIN/TOSHI/KTA zombies.
   - Every 400 ms tick re-simulates them. The `catch (simErr)` blocks (`:593`, `:643`, `:687`) set a cooldown and **log nothing**. That is why the log has zero EVM lines.
6. **Base strike args can't be profitable.**
   - `repaidShares: 1n`, with a hardcoded `sellVenue 0 / dexPoolFee 100` (`:575-578`). This is unchanged since the Nov 17/18 audits.
   - Base Aave rows (`chainId 8453`, `protocol aave_v3`) would be routed into the Morpho executor, because `stepBaseLending` has no protocol branch.
7. **The competitor batch-liquidated.**
   - `0x11E89279` cleared 10 cbBTC/USDC borrowers in one tx (`0xdce50cdd…`).
   - Our executor takes one borrower per call, so on a Base PGA it would pay roughly 10× the gas for the same seizure.

## 5. Robinhood and relayer lanes: correct "no opportunity"

- **RH:** 95–96 cached stock triggers, 40 oracle updates, 0 crossings. The only RH Morpho liquidation in the window was sbUSDG dust (−$0.10). No miss.
- **Relayer:** 86 intents audited, 0 fills. The 87 "CoW matches" are $0 / 0 bps by construction. That is not lost money, but it is log noise that hides real signal.
