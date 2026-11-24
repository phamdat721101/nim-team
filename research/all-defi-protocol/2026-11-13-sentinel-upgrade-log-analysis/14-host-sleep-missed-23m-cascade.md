# 14 — Why still no potential: the host was asleep during a $23.5M cascade

**As of:** 2026-11-15 07:10 UTC. **Engines:** `scripts/fast-multicall-evm-sentinel.ts` (816 lines, PID 82973, started 06:57 UTC) and `scripts/fast-sui-sentinel.ts` (PID 82737, started 06:49 UTC). Both were started by hand with `npm exec tsx … --daemon` on the operator's Mac.
**Method:** read-only. I parsed the logs (`scripts/logs/fast-multi-sentinel.log`, 101,486 lines, Nov 13 14:09 → Nov 15 06:57 UTC, and `fast-sui-sentinel.log`), read the source, pulled Morpho API `marketTransactions` liquidations, and read the macOS `pmset` sleep log. I touched no process, sent no transaction and read no `.env`.
**Evidence:** [`evidence/engine-sleep-nov15/`](./evidence/engine-sleep-nov15/): liquidations from 21:20 to 02:38 UTC, `pmset` sleep/wake records, and the sentinel log tail.
**Builds on:** [13 — issue report](./13-liquidation-engine-issue-report.md). Issues it already lists are cited by ID (C-xx / O-xx) and not repeated here.

## 0. Answer

The engine produced no potential points because **it was not running when the opportunity happened.** The Mac slept from about 17:16 UTC Nov 14 to 02:32 UTC Nov 15. During that sleep, Morpho on Base had its two largest cascades of the week:

| Window (UTC) | Chain | Liquidations | Repaid | Gross bonus (seized − repaid) |
|---|---|---|---|---|
| Nov 14 21:23 – 23:59 | Base 452, Arbitrum 1, others 5 | — | ~$10.1M | — |
| Nov 15 01:00 – 02:02 | Base 537, Arbitrum 1, Robinhood 1 | — | ~$12.0M | — |
| **Total, 21:20 – 02:38** | 3 chains | **1,126** | **$23.5M** | **$1.70M** |

The engine woke **once**, during a 10-second macOS DarkWake (04:23:47 local = 21:23:47 UTC). In that window its off-chain gate flagged candidates and attempted the exact on-chain reads. All four failed with `TRANSIENT_RPC` because the network is off in DarkWake (log lines 21:23:48 – 21:23:51). **The first cascade liquidation landed at 21:23:57, nine seconds later.** The detector worked, and then the host went back to sleep.

Since the 06:57 restart, the log shows only startup and sync lines. That silence is correct: the Morpho API shows **0 liquidations on Base, Robinhood or Arbitrum since 02:38 UTC**. The log can't show this itself, because the heartbeat goes to stdout only (O-04).

## 1. What was winnable in the sleep window

| Lane | Events | Gross bonus | Note |
|---|---|---|---|
| Dominant liquidator `0x9cBb…0005` | 467 | $1.26M | Large cbBTC/WETH fills. This is probably the SVR/private lane described in files [07](./07-base-cascade-missed-svr-oracle.md) and [12](./12-cooldown-loss-and-retail-zero-capital-lanes.md). It is not verified for this window. |
| 65 other liquidators | 659 | $435k | The open, contested lane |
| ↳ of which repaid < $5k | 596 | $21.2k | The retail tail that file 12 sized as the zero-capital lane |

By pair, cbBTC/USDC had 534 events and $1.28M of bonus. cbXRP/USDC had 188 events and $190k. WETH/USDC had 125 and $153k. JitoSOL, SOL, cbETH, cbDOGE and cbADA had smaller tails.

**Coverage, even if the engine had been awake:** of the 1,126 liquidated positions, only **32 match a registry row exactly**, another 64 match on borrower only, and **1,030 ($21.4M repaid, $1.56M bonus) are absent from today's 4,142-row `borrower-registry.json`**. Two causes stack:
- The Base sync only pulls `healthFactor_lte: 1.25` with a 1,200 skip cap (`sync-all-borrower-registries.ts:144,201`). A BTC move big enough to liquidate $20M starts above HF 1.25. This extends C-13.
- Rows added by sync are never scanned until restart (C-01, still unfixed: `const allBorrowers = borrowerRegistry.getAll()` at `fast-multicall-evm-sentinel.ts:155`).

## 2. Log forensics: where 101k lines went

| Count | Line type | Meaning |
|---|---|---|
| 31,371 | `Function "executeLiquidation" not found on ABI` | Nov 13 15:00–16:59 only. An ABI and function-name mismatch made every attempt fail. Fixed later; the code now calls `executeMorphoMarketLiquidation`. |
| 34,193 | `ACTIONABLE BASE LIQUIDATION … HF: 0.99x` | Old pre-exact-gate format. The same addresses fired up to 3,052 times each (e.g. three cbXRP borrowers), and 66% of HFs were 0.997–0.999. These are false positives from the double-counted HF estimate (C-02). |
| 2,881 | `POSITION_HEALTHY` (Base/Arb/RH) | On-chain revert confirms those estimates were wrong |
| 118 | `RATE_LIMIT … executeMorphoMarketLiquidation reverted` | Real reverts mislabeled, with the reason truncated to 80 characters (C-09, still in `classifyError` at `:79-86`) |
| 790 | `ACTIONABLE VN ARBITRAGE NVDA … Net Profit` | Log only. `triggerRhV4Evaluation` (`:213-235`) has no simulate or send path, so these can never become trades. |
| 65 + 21 + 11 | `BORROWER SYNC … [object Object]` → now `Expanded to 0` | C-12 regressed rather than fixed. `syncBorrowerRegistry()` returns `{totalIndexed, byChain}`, but the caller reads `.total`/`.base`/`.robinhood`/`.arbitrum` (`:285-288`). The log now reports a false **0** while the registry file grew 2,717 → 4,142 rows. |

Sui: the lane logged the same unreachable `0x3c0…` alert (HF 1.0000, $198 debt) every 1.5 s on Nov 13. From Nov 14 19:13 to 02:03 UTC it logged only `[DISCOVERY ERROR] fetch failed`, which matches the same sleep/DarkWake pattern. Today it discovers 22 candidates.

## 3. Root causes, ranked by $ lost in this window

1. **NEW (P0) — Host availability.** A laptop that sleeps can't hold a liquidation lane. The whole $1.70M bonus pool, including the $21k retail tail, fell inside a sleep window. A supervisor (O-02) doesn't help on a sleeping host. This needs an always-on host; a VPS env profile already exists at `.nim/openx-vps-agent.env`. Until then, `caffeinate -dimsu` around the daemon is a stopgap, but the lid and power state still win.
2. **Coverage (C-01 + C-13).** Even awake, the engine held 2.8% of the cascade's positions by exact market match. Positions entered liquidation from above the HF ≤ 1.25 sync window, and synced rows aren't hot-loaded.
3. **Lane reality (C-06/C-07, files 07/12).** About 74% of the bonus went to one dominant liquidator. Polling can't win SVR or same-block push fills. The realistic prize is the open tail ($435k shared by 65 bots, $21k of it in small fills).
4. **Observability (O-03/O-04, C-12).** With no heartbeat on disk, a false "Expanded to 0", and no ground-truth diff, "no potential" can't be told apart from "engine off". This report had to rebuild the answer from `pmset` and the Morpho API.

## 4. Build-with-products (proposed; owner approval needed, because the daemon file is shared with Codex per O-01)

| # | Change | Where | Effect |
|---|---|---|---|
| 1 | Run both sentinels on an always-on host, with a process supervisor and a liveness ping every 60 s. Alert when there's no heartbeat for more than 2 minutes. | Ops | Closes the 9 h 16 m blind window that cost this cascade |
| 2 | Write the heartbeat line (lowest HF per chain, registry size, cycle ms) to the log file every N cycles | `:750-772` → `logLine` | "Quiet market" becomes provable from disk |
| 3 | Fix the sync total: read `res.totalIndexed` | `:285-288` | Removes the false 0 |
| 4 | Hot-reload the registry after sync (C-01) and widen the Base sync to HF ≤ 1.6, or paginate past 1,200 | `:155`, `sync-all-borrower-registries.ts:144,201` | Coverage of cascade-entering positions |
| 5 | Run a daily ground-truth diff: Morpho `marketTransactions` vs. registry vs. log (O-03) | New cron | Every "why no points" question is answered automatically |

## 5. Limits
- Window totals come from the Morpho API with USD prices at query time, not at the time of each event. The bonus figures are approximate.
- The dominant liquidator's SVR/private status is inferred from earlier files and was not re-verified for this window.
- `pmset` shows local time (+07:00). The mapping to UTC is exact. The 21:23:47 UTC DarkWake matches the 21:23:48 log lines.
