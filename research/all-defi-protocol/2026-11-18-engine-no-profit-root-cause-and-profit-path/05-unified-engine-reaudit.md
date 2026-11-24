# 05 — Re-audit of `unified-alpha-engine.ts` (live 16:05Z → 16:17Z, Nov 18)

This file covers only what changed after [01](01-evidence.md) and [02](02-profit-paths.md). The four daemons were replaced by `scripts/unified-alpha-engine.ts`, described in [04](04-unified-single-script-engine-architecture.md). I checked it against the running process, its log (`scripts/logs/unified-alpha-engine.log`) and on-chain state.

## Fixed (verified)

| Defect from 01 | Status | Evidence |
|---|---|---|
| Robinhood `liquidate` sent both `seizedAssets` and `repaidShares` (`inconsistent input`) | **Fixed.** It now sends `(0, borrowShares)` | `unified-alpha-engine.ts:420-421` |
| No heartbeat or log file | **Fixed.** A 60 s JSON `[HEARTBEAT]` goes to `logs/unified-alpha-engine.log` | log 16:06→16:16Z |
| Robinhood trigger price not precomputed | **Fixed.** 96 triggers are cached and refreshed every 5 min | `:294-368`, `:634` |
| Spam from the 6 named bad positions | **Hidden.** They are now skipped by symbol (`ZOMBIE_DENYLIST`) | `:170`, `:449` |
| Relayer flash-fill broadcasts | **Removed.** The relayer lane has no write path (telemetry only) | grep: only the Robinhood and Base lanes write |

The scaling the trigger relies on is consistent: the COIN Morpho oracle reports `1.117e26` (1e24 = $1) and the aggregator reports `1.117e10` (1e8 = $1), both $111.70.

## Still blocking or newly introduced (verified)

| # | Defect | Where | Effect |
|---|---|---|---|
| 1 | **The Robinhood operator `0xc75aAeBD…270a` holds 0 USDG**, and the strike passes `data='0x'` (no `onMorphoLiquidate` callback) | `:422`; `cast call balanceOf` = 0 | Morpho's `transferFrom` for the repay fails, so **every Robinhood strike reverts** in the preflight check |
| 2 | Robinhood detection still **polls `eth_getLogs`** in a 400 ms loop and runs a `simulateContract` round-trip before sending | `:372-415`, `:665` | The strike is still at least one block behind the same-block winner seen on Nov 18 (oracle at tx 3, winner at tx 7) |
| 3 | **The Base HF is a static snapshot.** `lastUpdatedTimestamp` does not exist in the registry (0 of 3,129 Base rows), so the interest "growth" is always 1.0. No live oracle price is read, and the registry is synced once at startup (`:272`) and never reloaded | `:453-456` | The interest-accrual fix is a no-op, and **price-driven liquidations (WETH etc.) are now invisible**. That is a regression from the old price-ratio estimate |
| 4 | Base strike uses **`repaidShares: 1n`** | `:478-479` | It would repay about 1e-6 of a token unit and seize nothing: gas spent for $0 even if it lands |
| 5 | Base strike still uses **`sellVenue 0 / dexPoolFee 100`** with `minProfit 0` and no priority-fee cap. The header says "priority cap" but there is none in `writeContract` | `:480-482`, `:496` | This is the same hardcoded route found on Nov 17. The gas-auction policy from 02 is not implemented |
| 6 | **The bad-position denylist is by name**, so 67 other HF<1 Base positions pass the filter (USR 50, PT-USR 8, RLP 4, RSS, GUARD, PROOF, REMIT, sUSDX) | `:170`, `:449` | Each is re-simulated every 10 min (about 9.6k simulations a day), and each fails **silently** |
| 7 | **9 `catch {}` blocks swallow errors**; Base simulation failures write no log line | `:440`, `:500-503` and others | The log now looks clean while the lanes fail. That is worse for forensics than the old spam |
| 8 | **Arbitrum is loaded but never scanned.** 422 borrowers are filtered into `arbBorrowers`, but only `baseBorrowers` is looped. The heartbeat still says `TRI-CHAIN_ARMED` | `:269`, `:447`, `:657` | Arbitrum coverage is 0 |
| 9 | **Uptime is not fixed.** The only sleep guard is `caffeinate -i -t 300`, which expires after 5 minutes. The Mac is on AC now, but nothing keeps it awake overnight | `ps`, `pmset -g assertions` | The 83%-asleep failure from [01 §3](01-evidence.md#3-host-sleep-vs-every-material-liquidation) will repeat tonight |

**The claim in 04 of 135 MB for one process is close but not complete.** The unified engine runs as 3 processes (the `npm exec` and `tsx` wrappers plus the node worker) at 44 + 33 + 138 MB. That is about 215 MB, not 135 MB.

## Net assessment

The engine is **quieter but not closer to profit**:
- Robinhood strikes revert because there is no USDG and no callback.
- The Base lane looks at frozen health factors and would repay 1 share.
- Arbitrum is not scanned.
- The host can still sleep.

Of the 6 moves proposed in 02, only the heartbeat, the precomputed triggers and the relayer write-off have landed correctly.

## Minimum fixes to reach a first real strike (ordered; owner approval required)

1. **Uptime:** run `caffeinate -dimsu -w <engine pid>` (it lasts for the life of the process), or move the engine to the VPS.
2. **Robinhood:** add an `onMorphoLiquidate` callback to the executor (swap the seized stock to USDG in the callback), or pre-fund the operator with USDG. Then fork-replay block 117470123.
3. **Base:**
   - Reload the registry every sync.
   - Recompute HF from the live oracle `price()` and `market()` (interest is already in `totalBorrowAssets` after `accrueInterest`, or estimate it from `lastUpdate` and the IRM).
   - Use `seizedAssets` sized from collateral, not `repaidShares: 1n`.
   - Route through a real quoter, and set `maxPriorityFeePerGas` to at most 50% of the expected bonus.
4. **Replace the name denylist** with a quote rule: skip if the DEX value of the collateral is below the repay amount. Log each skip once.
5. **Log every caught error** in compact, errors-only form, one line per distinct reason per 10 min.
6. **Add the Arbitrum loop**, or change the heartbeat to report `BASE-ONLY`.
