# Findings — running process, log census, ground-truth diff

## A. What is running (2026-11-16 12:47 UTC)

| Process | Started (UTC) | File log activity |
|---|---|---|
| `fast-multicall-evm-sentinel.ts --daemon` | Nov 16 12:30 (restart after baseline patch) | 4,348 borrowers (2,922 Base / 1,099 RH / 327 Arb) |
| `fast-sui-sentinel.ts --daemon` | Nov 16 01:09 | last file line 01:09 Z; heartbeat goes to stdout only |

**EVM log census, Nov 15 → now (101,632 lines total):** apart from the 10-minute sync line, the only events were 1 Nami arb (+$4.32, Nov 15 09:11, no dispatcher) and 2 `TRANSIENT_RPC` sim aborts (Nov 15 23:59 and Nov 16 01:02, both DarkWakes). The 31k "correct ABI" lines and the 264 Arbitrum `POSITION_HEALTHY` aborts are all from Nov 13–14 and are already fixed or explained.

**Sleep map (`pmset`, converted to UTC):** asleep Nov 15 19:08 → Nov 16 01:08 Z, with DarkWakes at 21:08, 23:01 and 23:59 that line up with the log gaps. There was also a short gap at 11:09 → 12:17 Z on Nov 16.

## B. Engine defects found in code

| # | Where | Defect | Effect |
|---|---|---|---|
| B1 | `scripts/sync-all-borrower-registries.ts:144,208` | Base/Arb sync filters `marketListed: true` (RH does not) | Unlisted markets are invisible. They held **96% of post-cascade liquidated value** (AERO/USDC, PT-sUSDai, wbCOIN, steakUSDG/QQQ). |
| B2 | `scripts/fast-multicall-evm-sentinel.ts:335-349` + `lib/shadow-ledger.ts:129` | The HF estimate is `lastUpdatedHf × live/baseline`. The baseline is **per oracle**, set once at startup, but every 10 min the sync overwrites `lastUpdatedHf` with a fresh API HF without resetting the baseline. | Any price move since the baseline is counted twice. A rally followed by a dip makes underwater positions read as healthy (false negative). A dip makes healthy ones read as underwater (false positive: the Nov 14 flood of 264 Arb `POSITION_HEALTHY` aborts). |
| B3 | same, lines 405 / 620 / 756 (today's "baseline sync" patch) | Calibrating **one** borrower resets the shared oracle baseline for **every** borrower on that oracle. | All other borrowers on that oracle get ratio = 1, so their estimates freeze at a stale HF until the next sync. Today's patch fixed one display artifact but widened the blind spot. |
| B4 | `fast-multicall-evm-sentinel.ts:157-160` | `baseBorrowers` / `rhBorrowers` / `arbBorrowers` are filtered once at startup. | Borrowers added by the 10-minute sync are never scanned until a restart. |
| B5 | `fast-multicall-evm-sentinel.ts:292` | It reads `.total/.base/...`, but the function returns `{totalIndexed, byChain}`. | It logs "0 total borrowers". Cosmetic, but it hides real sync health. |
| B6 | `sync-all-borrower-registries.ts:127,191,255` | `p.healthFactor \|\| 1.0` | A null HF becomes 1.0. That is 5 rows today: only noise for the exact-check gate. |

**Fix that removes B2 and B3 entirely:** stop extrapolating. Cache `(collateral, borrowShares)` per position and `(totalBorrowAssets, totalBorrowShares)` per market from the sync and on-chain reads. Then compute the exact HF from the live oracle price every cycle with the existing `computeExactMorphoHealth`. This is pure arithmetic with no extra RPC calls, and it removes the ratio state.

## C. Ground-truth diff (`evidence/liq-diff.py`, `evidence/morpho-liquidations-since-2026-11-15.json`)

Post-cascade events (after Nov 15 03:00 Z), all chains:

| UTC | Chain | Pair | Repaid $ | Listed | In registry | Engine awake |
|---|---|---|---:|---|---|---|
| 11-15 10:38 / 10:42 | Base | wbCOIN/USDC | 10.8 ×2 | no | no | yes |
| 11-15 12:36 | Base | WETH/USDC | 0.0 | yes | no | yes |
| 11-15 17:11 | Base | cbETH/USDC | 41.86 | yes | no | yes |
| 11-16 00:43 | Base | WETH/USDC | 349.59 | yes | **yes (HF 1.0031)** | **asleep** |
| 11-16 01:00 | RH | steakUSDG/QQQ | 63.2 | no | no | asleep |
| 11-16 01:43 | Base | **AERO/USDC** | **10,479.47** | **no** | no | **yes** |
| 11-16 02:13 | Arb | PT-sUSDai/USDC | 133.71 | no | no | yes |
| 11-16 05:50 | Arb | XAUt0/USDC | 4.04 | yes | no | yes |
| 11-16 11:33 | Base | yoUSD/USDC | 0.2 | yes | no | yes |

Cascade (Nov 15 01–02 Z, host asleep): 540 events, $11.98M. 11 of them were in the registry ($207k repaid). The top liquidator `0x9cBb82b9…` alone took 219 of them.

## D. Upgrade order (proposed; not applied, because the daemon is live)

1. **Keep the host awake** while the sentinels run (`caffeinate -dimsu` wrapping the daemons) or move them to the VPS. This alone covers the $12M class of miss.
2. **B1:** drop `marketListed: true`, and gate unlisted markets on a debt floor (e.g. >$500) plus an oracle sanity check instead.
3. **B2/B3:** use exact HF from cached position state (above). Delete the per-oracle baseline maps.
4. **B4:** rebuild the per-chain arrays from `borrowerRegistry.getAll()` after each sync.
5. **B5:** log `res.totalIndexed` and `byChain`.
6. **Sui:** write a 10-minute heartbeat to the file log so gaps can be told apart from quiet markets.
