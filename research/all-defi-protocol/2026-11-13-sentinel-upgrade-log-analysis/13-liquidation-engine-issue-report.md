# 13 — Liquidation engine issue report: system code and operations

**As of:** 2026-11-14 15:12 UTC. **Engine:** `scripts/fast-multicall-evm-sentinel.ts` (709 lines, unchanged since 11:52 UTC), PID 69684, plus `sync-all-borrower-registries.ts` and `lib/shadow-ledger.ts`.
**Ground truth:** Morpho API liquidations on Base, Robinhood and Arbitrum, 13:27–15:08 UTC (419 events, $4.05M repaid; a second Base cascade). Evidence is in [`evidence/issue-report-nov14/`](./evidence/issue-report-nov14/).
**Method:** read-only. Each code finding was checked against source lines and on-chain state. No process was touched, no transaction was sent and no `.env` was read. Engine edits need owner approval, because Codex (PID 37713) edits the same file.

## 0. Summary: why there are still zero points
| In the window | Engine | Chain |
|---|---|---|
| Alerts | 139, **all Arbitrum, all false** (2 targets) | — |
| Base and Robinhood alerts | **0** | 419 liquidations, $4.05M |
| Open (non-SVR) lane | 0 attempts | 164 liquidations, **$33.2k** |

Attribution of every liquidation in the window. The registry row is matched by market and user, and the insert time is compared with the event time:

| Cause | Open lane (idx > 2) | SVR slot (idx ≤ 2) |
|---|---|---|
| A. Not in registry for that market | 96 / $3.0k | 93 / $650k |
| **B. In registry before the event, but added after the daemon started, so never scanned** | **26 / $15.8k** | 76 / $747k |
| C. In the daemon's snapshot, scanned, still missed | 42 / $14.3k | 86 / $2.62M |

**Bucket C explained:** every open-lane cbETH liquidation landed in the **same block as the cbETH `AnswerUpdated`**:

| Feed update (block, idx) | Liquidations |
|---|---|
| 57372890, idx 3 | idx 4–19 |
| 57379493, idx 61 | idx 62–65 |
| 57379643, idx 23 | idx 24–38 |
| 57383847, idx 71 | idx 72 |
| 57386847, idx 34 | idx 35 |

- With 0.2 s blocks, the push lane is a sub-block backrun race, not a polling race.
- Winners: `0x4FE15238`, `0xBE3DaA1F`, `0xdbC48Be5`, `0x20f63594`, `0x65021156`.
- How they see the update before the block closes is **unverified**. Hypotheses: a Flashblocks preconfirmation stream, or speculative pre-sent transactions where reverts are cheap.

**Conclusion.** A loop-plus-cooldown design can't win today's open lane. Even with perfect registry data, the engine must react inside the oracle-update block. Before that matters, the registry and state bugs below hide 48% of open-lane value (bucket B) from the engine.

---

## 1. System code issues
Severity: **P0** = blocks all profit, **P1** = loses winnable value, **P2** = correctness or noise, **P3** = hygiene.

### C-01 · P0 · New borrowers are never scanned until restart
- **Where:** `fast-multicall-evm-sentinel.ts:155-160`. `allBorrowers = borrowerRegistry.getAll()`, then `baseBorrowers`, `rhBorrowers` and `arbBorrowers` are filtered **once at startup**. The active-oracle sets (`:166/173/180`) are also frozen.
- **Evidence:** the registry grew from 1,959 rows at the 11:52 start to 2,168. Bucket B is 26 open-lane liquidations ($15.8k) and 76 SVR-slot liquidations ($747k), all borrowers inserted at 14:02, 14:12 or 14:32 and liquidated later. Example: $7,859 cbETH liquidated at 14:24:34, `firstSeen` 14:02.
- **Fix:** read `borrowerRegistry.getByChain()` each cycle, or rebuild the per-chain arrays and oracle sets when sync completes (sync already runs in-process at `:283-288`).
- **Acceptance:** a row inserted by sync appears in the next cycle's evaluated set. Log `evaluated=<n>` per chain each minute.

### C-02 · P0 · The estimated HF counts the price move twice after any refresh
- **Where:**
  - `:337-340` and the Robinhood and Arbitrum copies (`:506-509`, `:614-617`): `currentHf = b.lastUpdatedHf × livePrice / baselinePrice`.
  - The baseline is set **once** per oracle (`:326-327`, `:492-493`, `:603-604`).
  - `lastUpdatedHf` is refreshed in place by sync (`lib/shadow-ledger.ts:129`) and by the exact check (`:395`), but the baseline is never reset.
- **Evidence:** Arbitrum `0x5e69…C657` WETH/USDC. Exact on-chain HF is **1.0151** (debt $159.30, collateral $188.04, LLTV 0.86). Registry HF is 1.0169. The engine estimate is **0.9875**, which implies a ×0.971 ETH move since 11:52 applied to an HF already priced at the new level. This produced 39 false alerts.
- **Fix:** store `hfPriceRef` per borrower, meaning the oracle price at which `lastUpdatedHf` was computed. Estimate as `lastUpdatedHf × live / hfPriceRef`, and set `hfPriceRef = live` whenever the HF is refreshed. Better still, compute exact HF from cached `position()` and `market()` with `computeExactMorphoHealth` (`:103`).
- **Acceptance:** for 50 random borrowers, the estimated HF is within 0.1% of exact HF after a price move.

### C-03 · P0 · Repaid ("ghost") rows are never removed
- **Where:**
  - `sync-all-borrower-registries.ts:142,196` only queries `borrowShares_gte:"1000000", healthFactor_lte:1.15`, so it upserts only returned rows.
  - `lib/shadow-ledger.ts:121-135` has no delete path.
  - The Arbitrum lane (`:609-660`) has no `borrowShares == 0` guard. The Base lane does (`:376-380`).
- **Evidence:** `0x649B…C01a` has `borrowShares = 0` on-chain and produced 100 alerts since 13:27 (135 since restart). Ghost census ([12](./12-cooldown-loss-and-retail-zero-capital-lanes.md) §1): 26 rows, $1.65M phantom debt.
- **Fix:** after each sync, multicall `position()` for every row and delete (or mark `closed`) rows with `borrowShares == 0`. Share one exact-check helper across all three lanes.
- **Acceptance:** zero repeated alerts on a `borrowShares == 0` target. The ghost count after sync is 0.

### C-04 · P1 · Cooldown is triggered by a pre-update simulation
- **Where:** `:349-350` (60 s check), set on any simulation error including `POSITION_HEALTHY` at `:458` (Base), `:564` (Robinhood) and `:657` (Arbitrum).
- **Side effect:** the exact-check false-alarm path stores `Date.now() + 15000` (`:396`), which against the 60 s check becomes a 75 s blackout.
- **Evidence:** at 02:27:48–56 the engine flagged 6 cbETH borrowers, got `POSITION_HEALTHY` because the feed hadn't updated, and they were liquidated at 02:28:40 while it was still in cooldown ([12](./12-cooldown-loss-and-retail-zero-capital-lanes.md) §2).
- **Fix:** start the cooldown only for terminal errors (repaid, dust, revert with a known reason). For `POSITION_HEALTHY` on push-feed markets, re-arm on the next `AnswerUpdated` (`lib/feed-update-trigger.ts`).
- **Acceptance:** replaying the 02:27–02:29 log, all 6 borrowers are re-simulated within one block of the 02:28:40 feed update.

### C-05 · P1 · Registry state is overwritten with post-event and stale values
- **Where:** `sync-all-borrower-registries.ts:127-128,185-186,239-240` write `lastUpdatedHf: p.healthFactor || 1.0` and `lastDebtUsd` straight from the API.
- **Evidence:**
  - Rows carry post-liquidation HFs (30.47, 5.9M, 15.7M) or `debt = 0` and keep being filtered out (`lastDebtUsd > 10`, `:343`).
  - A `null` API HF becomes **1.0**, which looks liquidatable.
  - Example: `0x3403…36C8`, cbETH market `0x0ca10126…`, registry HF 30.47 and debt $1,623. The API shows HF 30.1 and debt $9.34, the leftover after the 14:02:33 liquidation. **Not** a key collision; this corrects the claim in 12.
- **Fix:** treat `null` HF as "no debt" (skip), never as 1.0. Recompute HF on-chain at insert and refresh. Keep debt as on-chain `borrowShares`, not USD from the API.
- **Acceptance:** no row with debt over $10 has HF above 5 or `null`-derived 1.0.

### C-06 · P1 · No same-block execution path (architecture)
- **Where:** the whole loop. It polls oracles every 250 ms (`:143`), estimates, then for each borrower does a sequential `readContract`, then `simulateContract`, then `writeContract` (`:358-454`). That's 3 or more RPC round trips per target, serially, inside one `for` loop.
- **Evidence:** every open-lane cbETH winner landed in the feed-update block (§0). The engine's best observed reaction was "flagged 1 s after liquidation" (04:00:43, [12](./12-cooldown-loss-and-retail-zero-capital-lanes.md)).
- **Fix (design; needs owner approval):**
  1. Subscribe to Base Flashblocks or the pending stream for `transmit` to the watched push aggregators, and decode the new answer from calldata.
  2. Precompute per-borrower liquidation calldata, refreshed every few seconds for borrowers at HF < 1.02.
  3. On a decoded answer that makes HF < 1, send the pre-built transaction immediately with no simulation (the contract enforces `minProfit`). Use a local nonce manager.
  4. Measure inclusion: target the same block, fall back to the next.
- **Acceptance:** in shadow mode, log "would-have-landed" block versus the winner's block for each push-feed liquidation over 24 h.

### C-07 · P1 · SVR markets are evaluated in the public loop
- **Evidence:** of $4.05M repaid in the window, $4.02M was in the SVR slot. The engine can't win these, but they consume RPC and cooldown slots. `logs/oracle-lanes.json` already classifies them.
- **Fix:** route by `OracleClassifier` at startup. Skip `svr` in the public loop, and optionally add a "post-SVR leftovers" mode keyed on the SVR `AnswerUpdated`.

### C-08 · P1 · `minProfit: 0n` and default fees
- **Where:** `:442` and the Arbitrum `liquidate(..., 0n, 1000000n, '0x')` call at `:635-645`, which also seizes a hard-coded 1,000,000 repaid shares with no profit check.
- **Fix:** `computePriorityBid` and `minProfitFloor` (`lib/bid-policy.ts`). Never send without positive simulated net.

### C-09 · P2 · The error classifier mislabels reverts as `RATE_LIMIT` and drops the reason
- **Where:** `:81-88` checks `msg.includes('429')` before revert detection, and calldata or revert data containing "429" matches. Messages are cut to 80–100 characters.
- **Evidence:** 118 `[RATE_LIMIT]` lines, all on `executeMorphoMarketLiquidation reverted …`, so the real revert reason is lost.
- **Fix:** check viem error types first (`ContractFunctionRevertedError`, so decode `errorName` and `args`; `HttpRequestError` with status 429). Log the decoded reason in full.

### C-10 · P2 · Silent skip paths
- **Where:** the exact-check "false alarm" path (`:392-397`), the repaid path (`:377-380`) and the dust path (`:403-407`) `continue` without logging. Per-chain lowest-HF summaries go to `console.log` only (`:672-676`).
- **Effect:** during a $4.05M cascade the log shows nothing for Base, so "engine dead" and "engine saw nothing" look identical.
- **Fix:** add a once-a-minute heartbeat line per chain: `evaluated`, `estimated<1`, `exact<1`, `skipped{repaid,dust,cooldown}`, the lowest exact HF, and oracle-read age.

### C-11 · P2 · Arbitrum lane diverged from Base
No exact check, no ghost guard, no executor (it calls Morpho `liquidate` directly from the EOA, which needs inventory, not flash), and no slicing. Extract one `evaluateMorphoChain(ctx, borrowers, config)` shared by all three chains (WR-01, no duplicated logic).

### C-12 · P3 · The sync log prints `[object Object]`
`:287`. `syncBorrowerRegistry()` returns `{robinhood, base, arbitrum}`. Print the counts.

### C-13 · P2 · Registry coverage threshold is too tight for push feeds
- **Where:** `sync-all-borrower-registries.ts:142,196` (`healthFactor_lte: 1.15`, 10-minute cadence).
- **Evidence:** bucket A, 96 open-lane misses (small) and $650k in the SVR slot. In the morning cascade, 14 of 26 cbETH borrowers were missing ([12](./12-cooldown-loss-and-retail-zero-capital-lanes.md)).
- **Fix:** use HF ≤ 1.30 for push-feed markets and sync them every 1–2 min. Add event-driven inserts (Morpho `Borrow` logs) between syncs.

---

## 2. Operations issues
| ID | Sev | Issue | Evidence | Fix |
|---|---|---|---|---|
| O-01 | P0 | **Live daemon file is edited by another agent while running**, with no release step | Codex PID 37713 edited `fast-multicall-evm-sentinel.ts` 479 → 709 lines on 2026-11-14. The daemon was restarted at 11:52 with no changelog. The banner claims an "Arbitrum Aave" lane that doesn't exist | One owner per file. Use a branch or worktree for edits. Restart only from a tagged commit, and log `git rev-parse HEAD` at startup |
| O-02 | P0 | **No supervisor.** Daemons are started by hand with `npm exec tsx … --daemon` | Sui sentinel PID 65632 has been alive but **silent since 11:04 UTC (4 h 08 m)**. The morning 05:00–07:00 EVM outage went unnoticed | Run under `launchd` or `pm2` with restart-on-silence. Run `sentinel-watchdog.ts --interval 60 --max-silence 300` as its own process |
| O-03 | P1 | **No KPI or ground-truth loop.** The engine never compares itself with actual liquidations | This report had to rebuild "who won what" from the Morpho API by hand | Hourly job: pull `marketTransactions(Liquidation)` and label each event A/B/C (§0) plus lane (SVR or open). Append to `logs/missed-liquidations.jsonl`. Track **capture rate in the open lane** as the main KPI |
| O-04 | P1 | **Logs are a single growing file (11.4 MB, 101k lines), with no levels or rotation**, and key status goes only to stdout | `fast-multi-sentinel.log` | Write JSON lines with level, chain and event. Rotate daily. Persist the C-10 heartbeat |
| O-05 | P1 | **Registry sync runs inside the trading process** on the same event loop and RPC budget | `:283-288` | Move sync to its own process or cron. The daemon reloads the registry on file change (also fixes C-01) |
| O-06 | P1 | **No shadow or canary mode for new logic.** Changes go straight to a send-capable daemon | Arbitrum lane shipped with C-03 and C-11 bugs and fires live `writeContract` paths | Add a `--shadow` flag: identical pipeline, but log "would-send" with calldata and expected profit. Promote after 24 h of shadow results compared against ground truth |
| O-07 | P1 | **Executor and key readiness are unverified and unlogged** | The Base path throws `executorAddress not configured` if missing; startup doesn't print readiness per chain (secrets were not inspected) | At startup, log per chain: executor set (yes/no), signer balance, nonce, RPC latency. Don't print secrets |
| O-08 | P2 | **RPC: one public endpoint per chain**, no latency tracking | publicnode, arb1 official, Robinhood official | Use a primary plus fallback per chain (see memory: drpc, publicnode) and record p50 and p99 latency in the heartbeat. A same-block lane needs a low-latency private endpoint |
| O-09 | P2 | **No incident or runbook process** | Repeated "why no points" investigations (files 04, 07, 08, 10, 12, 13) | Keep a runbook: daily ground-truth diff (O-03), a weekly review of the top three miss causes, and a "change → shadow → promote" checklist |
| O-10 | P2 | **Approval gates aren't encoded in code** | New lanes, `challenge()` and Atlas bonding need owner approval by policy only | Put a `ENABLE_SEND_<LANE>` flag on each lane, default off. Log the flag state at startup |

---

## 3. Upgrade plan (order matters; each step independently shippable)
| Step | Issues | Expected effect | Owner action |
|---|---|---|---|
| 1 | O-01, O-06, O-10 | Safe change path. Every later step lands in shadow first | Approve the branch, shadow and flag policy |
| 2 | C-01, C-02, C-03, C-05, C-12 | Correct radar: no ghosts, no double counting, new borrowers scanned. Recovers visibility of bucket B ($15.8k open lane in 1.7 h of cascade) | Approve the engine edit (Codex or me) |
| 3 | C-09, C-10, O-03, O-04 | Visibility: heartbeat, real revert reasons, hourly capture-rate KPI | Approve the engine edit |
| 4 | C-04, C-07, C-08, C-13 | Push lane armed correctly; SVR routed out; profit floor | Approve the engine edit |
| 5 | O-02, O-05, O-07, O-08 | Uptime: supervisor, watchdog, separate sync, readiness, RPC fallback | Owner runs the supervisor |
| 6 | C-06, C-11 | Same-block push-feed backrun (Flashblocks, pre-built calldata), shared chain evaluator. **The only path to winning the open lane** | Design review, then 24 h in shadow, then owner approval to send |
| 7 | (separate) | SVR/Atlas lane; USDe wrapper switch lane ([11](./11-implemented-engine-lanes.md)) | Owner approval: bonding and `challenge()` |

**Ceiling, for scale *(provisional)*.** Base open lane today: about $232k repaid across both cascades ($198.7k by 13:27 plus $33.2k afterwards). At about a 4.4% incentive that's roughly $10k gross, shared by more than 36 bots. Steps 1–5 make the engine *correct*. Only step 6 makes it *competitive* in that lane, and step 7 is where 98% of the value is.

**Still unverified:**
- How the winners land in the feed-update block (Flashblocks versus speculative sends). Next check: sample the winners' senders for reverted liquidation attempts per block.
- The Robinhood lane, which had 1 liquidation ($0) in the window, so there was nothing to test.
