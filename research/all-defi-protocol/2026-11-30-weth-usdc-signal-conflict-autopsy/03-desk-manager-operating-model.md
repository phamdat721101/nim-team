# 03 — The agent as desk manager: desk book, hunt, ground truth, reflex lane

The owner's framing: the agent does not trade. It runs an AI-native DeFi workspace the way a trading-desk
manager runs a desk. The engine's lanes are the traders, `USER_POLICY` is the risk mandate, the sim guard is
paper trading and the ledger is the back office. What was missing was the **book** (which strategies run, at
what stage, with what evidence) and the **manager** who keeps it honest against what the market actually paid.
The owner approved building all four steps on 2026-11-30.

## Context

| Desk role | Workspace piece | Before | Now |
|---|---|---|---|
| Traders | engine lanes | 16 hardcoded pairs, always on | only what the book lists, at an active stage |
| Book | — | none | `defi-workspace/state/desk-book.json` |
| Manager | — | the owner, by hand in chat | `desk-manager` skill + `scripts/desk-manager.ts` |
| Market check | ad hoc (Nov 22 census, retail tx) | manual | `truth` / `review`: per pool pair, every review |
| Speed | 2 s poll | poll only | WebSocket reflex on armed pools (`reflex: true`) |

## What was built

| Step | File | What it does |
|---|---|---|
| 1. Book + enforcement | `scripts/lib/desk-book.ts` (new) | Validates and hot-reloads the book every cycle. No file means legacy behaviour (byte-identical lane). An invalid or expired book halts the DEX lane. It admits only listed strategies at `paper`/`live-small`/`scaled` and caps flash size at `maxFlashUsd`. The profit floor becomes `max(policy, minNetUsd)`. It sends only at `live-small`/`scaled` **with** `approvedBy` and under `maxTxPerHour`. It appends per-strategy KPI deltas every 5 min (`desk-kpi.jsonl`) and near misses (`desk-near-miss.jsonl`: `depth` when the bound is ≥ 25% of gas, `proven-held` when a profit-proven trade was held). |
| 1. Wiring | `scripts/lib/dex-arbitrage-scanner.ts` | `admit()` on both chains. `scanBookTargets()` prices any agent-armed two-pool route generically from slot0, globalState or reserves (no hardcoded pair needed) and maps venues to each executor's venue ids. The desk counters run alongside the existing funnel, and a new `offBook` counter is added. |
| 1. Engine | `scripts/unified-alpha-engine.ts` | The three duplicated per-chain execute loops become one `executeDexOpp()`. Book routes join the poll lane. The heartbeat gains `dexArb.desk` (mode, stage counts, reflex stats) and flushes the KPIs. |
| 2. Manager | `scripts/desk-manager.ts` (new) | `seed`, `validate`, `stage` (refuses `live-small`/`scaled` without `--approved-by`), `extend`, `drop`, `hunt`, `truth`, `review`, `brief`. Writes are atomic and validated. |
| 2. Manager | `.claude/skills/desk-manager/SKILL.md` (new) | Authority matrix, cadence (hourly review, daily hunt, weekly retire), how to read ground truth, guardrails. |
| 3. Hunt | `desk-manager.ts hunt` | Enumerates every live pool for a token pair across the venues the deployed executors can route (Uni v3 and Pancake v3 factories; Aerodrome `getPool` + `getFee`). Keeps executor-compatible pairs (Arbitrum needs one shared fee tier). Computes the closed-form bound at 5/10/25 bps gaps and the last 60 min of ground truth, skips pairs already booked, and books the top 3 as `research`. |
| 4. Reflex (F4) | engine `syncDeskReflex()` / `runReflex()` | With `ARB_WS_URL` / `BASE_WS_URL` set, subscribes over WebSocket to every pool of `reflex: true` route strategies and re-evaluates that strategy on each event through the same gates. Re-arms when the book changes. One evaluation in flight per strategy. Off when no URL is set. |

**Ground truth method.** For each booked pool pair over a bounded window:
- Collect every Swap log from both pools.
- Group by transaction.
  - A transaction that swaps the same direction in both pools is a **router split** (user flow).
  - An opposite-direction transaction is a cross-pool **arb**.
- An arb's gross is the trader's net token flow across the two pools, valued at pool A's price.
- **The winners' gas** comes from receipts: `gasUsed × effectiveGasPrice + l1Fee`.

Two defects in the tool were caught on real data before anything was booked:
1. The first version counted router splits as arbs, which showed a −$13 "arb".
2. It assumed 2 s Base blocks. Base measured 0.2 s, so the "60 min" window was really 6 min.

## Signals: the first hunt and review (2026-11-30, 13:19–13:30Z, 60 min windows)

| Pool pair | Swaps (A/B) | Competitor arbs | Their gross | Their gas | Their net | Bound at a 10 bps gap |
|---|---|---|---|---|---|---|
| **Base WETH/USDC Uni 500 ↔ Aerodrome vAMM** | 1,046 / 370 | **6** | **$42.70** | **$31.64** (≤ 15.5 gwei) | **≈ $11** | $0.08 |
| Base WETH/USDC Uni 100 ↔ Aerodrome vAMM | 2,855 / 369 | 2 | $16.70 | – | – | $0.08 |
| Base WETH/USDC Uni 500 ↔ Uni 3000 | 1,046 / 287 | 7 | −$0.02 | $0.34 | < 0 | $7.43 |
| Base WETH/USDC Uni 100 ↔ Uni 500 | 2,848 / 1,046 | 2–4 | $0.04–0.76 | $0.03 | ≈ 0 | $1.04 |
| Arb WETH/USDC Uni 500 ↔ Pancake 500 | 823 / 206 | 0 | – | – | – | $0.38 |
| Arb WETH/USDC Uni 100 ↔ Pancake 100 (legacy) | 153 / 258 | 0–2 | ≤ $0.05 | – | – | $0.01 |
| Arb WETH/USDT, WBTC/WETH, ARB/USDC, ARB/WETH (500s) | – | 0 | – | – | – | $0.0007–0.12 |

**Top trades.** The three largest wins on Base WETH/USDC each grossed about $8.8–9.0 and paid $6.1–7.1 of gas, netting $1.7–2.9:
- `0xc1a09069…` (block 64,266,240, idx 12)
- `0x8ab2a9b3…`
- `0x65848bf8…`

Each was a 10-log transaction: Aerodrome `Swap`/`Sync`/`Fees` plus one Uni v3 `Swap`. Two of them came from the same sender and contract.

## Impact

1. **The edge exists, on a pair the engine already watched.** Base WETH/USDC Uni 500 ↔ Aerodrome was legacy strategy `base-weth-usdc`. It paid competitors about $11 net in one hour.
2. **It is a priority-gas auction, not a depth problem.** Winners bid up to 15.5 gwei on a chain whose base fee is about 0.01 gwei: roughly 70% of gross goes to gas. The engine's assumed $0.015 gas and its base-fee transactions cannot win that auction, and neither can a 2 s poll.
3. **Arbitrum WETH/USDC shows no competitor arbs in an hour** on either fee tier, even though the 500/500 pair is deep enough (a 10 bps gap would pay $0.38 against $0.033 gas). Either gaps never open there, or they close inside the same block via aggregator flow. The paper stage will measure which.
4. The manager now has a loop that answers "where is the money and who takes it" every hour, instead of waiting on the engine.

## Desk actions taken (within manager authority)

| Strategy | From → to | Evidence |
|---|---|---|
| `base-weth-usdc` (legacy) | paper → **retired** | Superseded by the route strategy on the same pools (generic pricing + reflex) |
| `base-weth-usdc-uniswap500-aerodrome3000` | research → **paper** | 6 arbs, $42.70 gross, $31.64 winners' gas in 60 min |
| `arb-weth-usdc-uniswap500-pancake500` | research → **paper** | Deepest Arbitrum pair; measure how often a gap opens |
| `… live-small` attempted without sign-off | refused | `live-small needs --approved-by <owner>` |

## Verification: 20-minute SIMULATE run with the book (13:28–13:48Z)

Run with `DW_EXECUTION=simulate`, `ARB_WS_URL`/`BASE_WS_URL` = publicnode WebSockets. The sim guard printed `mode=SIMULATE`.

| Check | Result |
|---|---|
| Uptime / cycles / lane errors | 1,174 s / 184 / 0 |
| Book mode | `book`: 18 paper, 8 research, 1 retired; research and retired never evaluated |
| Reflex lane | armed on both chains (4 pools); **1,165 pool events → 541 strategy re-evaluations**, 0 WebSocket errors |
| Poll lane | 138 raw gaps, 15 depth-gate rejections (Arb WETH/USDC legacy, Arb ARB/USDC, Base AERO/USDC), 0 simulations wasted |
| KPI file | 5-min deltas appended per strategy (`desk-kpi.jsonl`) |
| Near misses | none: the best bound was $0.0015 against $0.033 gas, below the 25% threshold |
| The two route strategies on paper | never crossed their fee hurdle (Base 35 bps, Arb 10 bps) on any of 541 reflex reads |
| Ground truth for the same 20 min | **0 competitor arbs** on both pairs |

The engine and the market agree: nothing was available in that window, and the desk can now show it
instead of guessing. The hour before had 6 Base arbs. Edges on that pair come in bursts, so the hourly
review cadence and the paper stage's 7-day window are the right scale to measure it.

**Known limit.** The reflex reacts to a pool log *after* the block that contains it. A competitor that
backruns inside the same block or flashblock (Base, 0.2 s) has already closed the gap by the time we read
it. Matching the winners needs pre-confirmation flow (flashblocks or a sequencer feed) plus priority-fee
bidding. Those are D1 and D2 below.

## Build-with-products: owner decisions needed

| # | Decision | Why |
|---|---|---|
| D1 | **Priority-fee bidding policy** for Base: bid up to X% of proven gross (for example 60%) as priority fee | The only Base edge found is a gas auction. Without bidding, a profit-proven trade still loses the block. This changes live-money behaviour, so it is the owner's call. |
| D2 | **Paid WebSocket or flashblocks RPC and a 24/7 host** for the reflex lane | Public WebSockets work for testing (see the run below) but rate-limit, and the Mac sleeps. |
| D3 | Schedule the manager: `/loop 60m /desk` while the engine runs, plus a daily hunt | Keeps the book fresh. An expired book halts the lane by design. |
