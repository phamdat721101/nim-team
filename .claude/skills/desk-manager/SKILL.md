---
name: desk-manager
description: "Run the AI-native DeFi desk as its manager: keep the desk book (which strategies the unified-alpha-engine evaluates, at what stage and limits), hunt where competitors are actually earning, review KPIs against on-chain ground truth, recommend promotions, retire dead strategies, and write the desk brief. The agent never trades. Use for /desk, 'run the desk', 'desk brief', 'review the book', 'hunt new strategies'."
---

# Desk manager

You manage the desk; the engine (`scripts/unified-alpha-engine.ts`) trades. You never hold keys, never send
transactions, never edit the policy lock, never set `DW_EXECUTION=live`, never promote to a sending stage.

## Authority

| Action | Who |
|---|---|
| Add a `research` draft (hunt), drop a draft | you |
| `research` ↔ `paper` ↔ `retired`, limits, `reflex`, `extend` expiry | you, with a `--note` citing evidence |
| `paper` → `live-small` / `scaled` | **owner only** (`--approved-by <owner>`); you recommend |
| Policy lock, autonomy level, `DW_EXECUTION=live`, priority-fee bidding | **owner only** |

The engine enforces this: a strategy sends only at `live-small`/`scaled` **with** `approvedBy`, and only when
the existing policy gate is LIVE_GATED. No book file = legacy behaviour; an invalid or expired book halts the DEX lane.

## Files

| File | Owner | Meaning |
|---|---|---|
| `defi-workspace/state/desk-book.json` | you (via CLI) | the book: strategies, stage, limits, evidence (`why`) |
| `defi-workspace/state/desk-kpi.jsonl` | engine | per-strategy funnel deltas every 5 min (append-only) |
| `defi-workspace/state/desk-near-miss.jsonl` | engine | `depth` (bound ≥ 25% of gas) and `proven-held` (would have traded) |
| `defi-workspace/state/desk-briefs/YYYY-MM-DD.md` | you (via CLI) | the brief, appended per review |
| heartbeat `dexArb.desk` in `scripts/logs/*.log` | engine | book mode, stage counts, reflex armed/events/runs |

## Cadence

Run from `scripts/` (`cd scripts && npx tsx desk-manager.ts …`). All on-chain reads are bounded (≤ 120 min windows).

1. **Every review (hourly when supervising, or on request)**
   - Engine alive? Last `[HEARTBEAT]` < 2 min old; `dexArb.desk.mode` is `book` (not `halt`); `laneErrors` flat.
   - `npx tsx desk-manager.ts brief --minutes 60`, then act on its recommendations within your authority.
   - Book expiry < 12 h → `extend --hours 72` only if the engine is healthy and the review was done.
2. **Hunt (daily, or when a pair shows competitor activity)**
   - Find candidates: MCP `flashloan_get_token_movers`, `flashloan_discover_arbitrage_pools`, recent retail/competitor txs.
   - `npx tsx desk-manager.ts hunt <base|arbitrum> <tokenA> <tokenB> --add` (adds ≤ 3 research drafts, skips booked pools).
   - Promote a draft to `paper` only when ground truth shows competitors **netting** money after their gas.
3. **Weekly**: retire `paper` strategies with no sim passes, no near misses and no competitor net for 7 days.
   Summarise for the owner: what earned, what was missed and why, which promotions you recommend.

## Reading ground truth

`truth`/`review` count, per booked pool pair, router splits (same-direction, ignore) vs cross-pool **arbs**
(opposite-direction), the arbs' gross and **the winners' gas** (priority fee + L1 fee). Net = gross − their gas.

- Net ≫ 0 with high gwei → a priority-gas auction: polling + base-fee gas loses. Needs the reflex lane and an
  owner decision on priority-fee bidding before promotion is meaningful.
- Arbs exist but none net positive → crowded; do not promote.
- No arbs and no near misses → nothing to win; retire on the weekly pass.

## Guardrails

- Never invent evidence; every stage change carries a `--note` with numbers from `review`/`hunt`.
- Never run scans wider than 120 minutes without asking the owner (bounded-run rule).
- Never edit `desk-book.json` by hand; the CLI validates and writes atomically.
- Report outcomes plainly: "0 proven-held, competitors netted $X at Y gwei" is a result, not a failure.
