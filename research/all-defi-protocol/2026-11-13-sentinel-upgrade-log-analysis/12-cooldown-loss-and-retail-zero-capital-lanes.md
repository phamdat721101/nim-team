# 12 — Why still no points (13:27 UTC), and where zero-capital retail actually wins

**Window:** EVM sentinel since its 11:52 UTC restart (82 log lines). Ground truth is the Morpho API: Base, Robinhood and Arbitrum liquidations since 00:00 UTC (658 events). All reads are read-only. No process was touched, no transaction was sent and no `.env` was read.
**Evidence:** [`evidence/retail-zero-capital-nov14/`](./evidence/retail-zero-capital-nov14/)

## 1. Since the restart: every "actionable" line was the same ghost
| Signal | Count | What it really is |
|---|---|---|
| `ACTIONABLE ARBITRUM LIQUIDATION` 0x649B…C01a (WBTC/USDT0) | 35 (one per minute) | On-chain `position()` has **`borrowShares = 0`** (repaid). The registry still says $6,311 of debt at HF 1.0023 |
| `POSITION_HEALTHY` abort | 35 | Same target, re-simulated every time the 60 s cooldown expires |
| Base / Robinhood actionable | 0 | No live position crossed HF 1 in the window |
| `[BORROWER SYNC] Expanded to [object Object]` | 9 | Logging bug: `syncBorrowerRegistry()` returns an object |

**Root cause (ghost rows).** `sync-all-borrower-registries.ts` only upserts positions the Morpho API returns (`borrowShares_gte: "1000000"`, `healthFactor_lte: 1.15`). A borrower who repays drops out of that query, so the row is never updated or removed.
- The Arbitrum lane (`fast-multicall-evm-sentinel.ts` ~L609–640) also skips the exact on-chain health check that the Base lane uses (`computeExactMorphoHealth`), so it never corrects the stale row.

Ghost rows on-chain (positions with registry debt over $10):

| Chain | Checked | Ghosts (`borrowShares = 0`) | Ghost debt |
|---|---|---|---|
| Base | 376 | 17 | $14.2k (all at HF < 1.01) |
| Robinhood | 386 | 8 | $1.63M |
| Arbitrum | 83 | 1 | $6.3k (the 35 alerts) |

- **Correction (15:10 UTC, see [13](./13-liquidation-engine-issue-report.md) C-05):** the huge registry HF values (2.4M, 15.7M) are **not** a key collision. A later sync wrote the position's *post-liquidation* state from the API. The key `chain:collateral:user` can still collide in theory (same user and collateral in two markets), but that was not observed.

**Ground truth in the same window:** 12 Base liquidations ($3.9k repaid: cbLTC, cbADA, cbZEC).
- All 12 borrowers were in the registry, so coverage was 100%.
- All 3 oracles are `DualAggregator` (SVR).
- Ten were at tx index 2 (the SVR bundle, 15 gwei priority via `0x583dcFef…`). Two were public backruns in the same block, at idx 4 and 8 ($1 and $8, 0.04–0.9 gwei priority).
- The six winners are fresh solver contracts (nonce 1, 9–20 KB code). They swap seized collateral through Aerodrome inside Morpho's callback, so no capital is needed.

## 2. The concrete push-lane loss: cbETH at 02:28 UTC (the cooldown bug)
cbETH/USDC uses a push feed (`AccessControlledOCR2Aggregator`), not SVR. This lane is open to anyone.

| Time (UTC) | Engine | Chain |
|---|---|---|
| 02:27:48–56 | Flags 6 cbETH borrowers (estimated HF 0.9969–0.9986). Simulates them, gets **`POSITION_HEALTHY`** (the feed has not updated yet), and puts each on a **60 s cooldown** | — |
| 02:28:40 (block 57164724) | Still in cooldown | The cbETH feed updates. **All 6 flagged borrowers are liquidated at idx 13–21** by `0x550Dac30`, `0x4FE15238` and `0xBa277aA7` |
| 02:28:52–57 | Cooldown ends, re-flags, simulation finds them already liquidated | — |
| 04:00:43 | Flags 2 borrowers **1 s after** they were liquidated (block 57192340, idx 4–5) | — |

- The engine had the right targets about 50 s early. The 60 s cooldown, started by a pre-update simulation, blinded it at the update block.
- [`lib/feed-update-trigger.ts`](../../../scripts/lib/feed-update-trigger.ts) from [11](./11-implemented-engine-lanes.md) removes exactly this. It re-checks on `AnswerUpdated` and ignores the cooldown.
- **Coverage gap:** 14 of 26 cbETH liquidations today (about $60k, including one of $46,397) were never in the registry. Those borrowers went from HF above 1.15 to liquidated between 10-minute syncs. The fix is to index push-feed markets at HF ≤ 1.30, not 1.15 *(provisional threshold)*.

## 3. How retail earns "instant profit with 0 capital": today's measured split
Base Morpho, since 00:00 UTC: 655 liquidations, $14.48M repaid.

| Lane | Liquidations | Repaid | Who wins | Capital needed | Retail-winnable? |
|---|---|---|---|---|---|
| SVR slot (tx idx ≤ 2) | 441 | **$14.28M (98.6%)** | Atlas searchers (bid most of the bonus back) | ~0.1 ETH atlETH bond plus a solver contract | Only via Atlas onboarding (owner approval) |
| Same block, after the SVR tx (idx > 2) | 138 | $128.4k | 0x4131C1b5 ($113k), others | 0 (Morpho callback) | Needs Flashblocks-speed reaction (≤ 200 ms) |
| Standalone (push feeds, mainly cbETH) | 44 | $69.9k | 0xBE3DaA1F ($46k), 0x4FE15238, 0x550Dac30 | 0 | **Yes.** React on `AnswerUpdated`; our engine had the targets (§2) |
| 1–2 blocks after SVR (dust cleanup) | 32 | $399 | Small bots | 0 | Yes, but worth only cents |

- **36 distinct liquidators** shared the $198.7k public lane. The median size was **$17**; p90 was $1,360.
- At Morpho's liquidation incentive (about 4.4% at 86% LLTV), the whole public lane paid roughly **$8–9k gross today, during a cascade day**. In a calm hour (13:00–13:27) it paid about $0.40.
- Robinhood had 1 liquidation ($0). Arbitrum had 2 ($6.3k, one in the SVR slot).
- **Base Compound v3 (USDC, WETH comets) and Aave v3: zero liquidations in the last hour** (blocks 57,345,340–57,363,340).

### What zero-capital retail actually looks like (ranked by evidence)
1. **Flash-callback liquidations on push-feed markets.** Morpho `liquidate(..., data)` pays the seized collateral first and pulls the repayment after the callback, so no loan is needed. This is real ($69.9k today) and our engine already finds the targets. It loses only on timing (§2).
2. **SVR backrun cleanup.** Positions the SVR winner leaves behind ($128k today) go to whoever reacts in the same block. This is retail-possible only with a Base Flashblocks stream and pre-built calldata. It's a latency race, not a capital race.
3. **SVR via Atlas.** 98.6% of value, near-zero capital (bond), but it's an auction where winners bid most of the bonus back. Edge comes from cheaper swap routing of seized collateral, not speed. Needs owner approval.
4. **Event-time lanes.** The USDe wrapper oracles ($559M, a public 16 h countdown; [11](./11-implemented-engine-lanes.md) §2): zero capital via callback, but exit depth limits size (~$1.17M on Robinhood).
5. **Not zero-capital, often mislabeled as such:** relayer or intent fills (inventory needed; Across about $100/h total, [09](./09-relayer-fill-engine.md)), atomic DEX arb (best net gap +1.8 bps, whale-dominated; v4 session [04](../2026-11-14-v4-hooks-liquidity-migration-and-intent-fills/04-realtime-liquidity-and-lp-management.md)), and "high-APY" junk markets with $0 withdrawable.

**Conclusion *(provisional)*.** For retail, zero-capital instant profit in DeFi today means winning **open liquidation leftovers** with a flash callback.
- That is a latency game on push feeds and post-SVR cleanup, worth about $200k repaid (about $9k gross) on a cascade day and nearly zero on calm days.
- Retail doesn't beat whales on size; it wins by:
  - reacting in the update block,
  - taking dust the big bots skip (median $17),
  - being ready for scheduled events (wrapper switches).

## 4. Fixes, in order of money recovered (for Codex or the owner; engine edits need approval)
| # | Fix | Lost today without it |
|---|---|---|
| 1 | Do not start the cooldown on `POSITION_HEALTHY` for push-feed markets. Re-check on `AnswerUpdated` (`FeedUpdateTrigger`) | 6 cbETH at 02:28 and 2 at 04:00 (~$6.0k repaid, ~$260 bonus) |
| 2 | Index push-feed markets at HF ≤ 1.30 and sync them every 1–2 min | 14 cbETH (~$60k repaid, ~$2.6k bonus) |
| 3 | Drop ghost rows: on each sync, multicall `position()` and delete `borrowShares == 0`. Key rows by `marketId`. Add the exact HF check to the Arbitrum lane | 35 false alerts per 35 min; $1.65M phantom debt |
| 4 | Skip SVR markets in the public loop. Add a separate same-block backrun mode that watches SVR `AnswerUpdated` via Flashblocks | $128k same-block lane |
| 5 | Fix `[object Object]` in the sync log | — |
| 6 | Restart the Sui sentinel. Its log has been **silent since 11:04 UTC (2 h 23 m)** while the process (PID 65632) runs | Unknown |

Any send from a new lane, Atlas bonding, and any `challenge()` need explicit owner approval.
