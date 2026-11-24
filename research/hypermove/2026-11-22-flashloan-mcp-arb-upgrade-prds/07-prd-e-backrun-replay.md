# PRD-E — `flashloan_backrun_replay_v1`: the go/no-go answer in one call

> **⚠ Amended by [11-review-resolution-and-amendments.md](11-review-resolution-and-amendments.md) §E** after an independent Codex engineering review (24 findings, 22 High). Where they conflict, file 11 wins.

**Depends on:** PRD-B (universe), PRD-C (who actually took each arb) and PRD-D (`quoteCycle` with `pre_swaps`). **Surface:** authenticated job, returning an artifact `backrun_replay`.

## Problem

Building a sequencer-feed backrunner is the only path with positive expected value ([all-defi file 03](../../all-defi-protocol/2026-11-22-lane4-dex-arb-autopsy-and-mcp-dynamic-universe/03-zero-capital-profit-estimate-live.md): estimated $2–4/h net on a quiet hour). That estimate assumes a 15–30% capture share. **Before any edge code is written**, we need to know what an index+1 backrunner over our universe would have netted, and how fast the winners were.

## Algorithm

1. **Triggers.** Over the window, take every universe-pool swap with `|value| ≥ min_trigger_usd`, from the same log pass as PRD-C. Reuse the PRD-C artifact when the window matches.
2. **State at the trigger** (event-sourced, exact for price and liquidity):
   - Pool state at `block−1` comes from one batched pinned read per touched pool, cached per block.
   - Then apply, in tx-index order, every Swap/Sync event on universe pools in the block **up to and including the trigger**, using `applyEventState` (PRD-D).
   - Fidelity drops to `TICK_APPROX` if a Mint or Burn on a hop pool appears earlier in the block. Those events are read in the same log pass.
3. **Best cycle.**
   - For each cycle containing the trigger pool (from the universe index `pool → cycles`), run `quoteCycle` on the in-memory state.
   - There are no RPC calls in this step except a tick-word fetch when the trigger moved price outside the loaded word.
   - Keep the best cycle with `net ≥ min_profit_raw`.
4. **Taken by.**
   - Look up the PRD-C arb records in the same block with tx_index > trigger index that share a hop pool.
   - Record the winner, its index and its net.
   - If the source has sequencer-feed timestamps, `latency_ms_to_winner` = winner arrival − trigger arrival; otherwise null (v1 is RPC-only).
5. **Summary**, from the perspective of "us landing at trigger_index + 1, first":
   - `would_have_net_usd`
   - `hits`
   - `hits_also_taken_by_others`
   - the median winner index
   - per-cycle breakdown

## Input

```ts
z.object({ network: z.enum(['arbitrum','base']),
  from_block: raw.optional(), window_blocks: z.number().int().min(100).max(20_000).default(14_400),
  universe_content_hash: h32,                     // pins the cycle set being evaluated
  min_trigger_usd: z.number().min(0).default(1_000),
  policy: /* same as PRD-D policy */ }).strict()
```

## Output (artifact)

```ts
{ schema_version: 'flashloan.backrun_replay.v1', network, window, universe_content_hash,
  events: S6[],                                  // replayEventSchema
  summary: { triggers: number, hits: number, would_have_net_usd, also_taken: number,
             winner_index_p50: number | null, fidelity: Record<'EXACT_EVENT_STATE'|'TICK_APPROX'|'UNSUPPORTED_VENUE', number> },
  decision: { gate: 'GO'|'NO_GO'|'INCONCLUSIVE', rule: string } }   // rule text recorded with the verdict
```

**Gate rule (v1, owner-editable via input):**

| Verdict | Condition |
|---|---|
| `GO` | `would_have_net_usd / window_hours ≥ 2.0` on a quiet window, **and** `hits ≥ 20` |
| `NO_GO` | `would_have_net_usd / window_hours < 0.5` |
| `INCONCLUSIVE` | Anything else, or `TICK_APPROX` > 30% of hits |

The $2/h threshold comes from the file-03 estimate. It is provisional and needs owner approval.

## Files

| Change | File |
|---|---|
| `replayBackruns()` | Add to `arb-ground-truth.ts` (PRD-C). It shares the log pass, trigger detection and USD pricing, so a second file would duplicate them (WR-01). |
| Universe index `pool → cycles` | `arb-universe.ts` export |
| Job op | `contracts.ts`, `tools.ts`, `worker.ts`, `storage.ts` |

## Acceptance

| Test | Pass condition |
|---|---|
| E-T1 | In-block ordering: two triggers in one block are applied in tx-index order, and the second sees the state left by the first. |
| E-T2 | A Mint on a hop pool before the trigger marks the result `TICK_APPROX`. |
| **E-E2E (live, pinned)** | Window 526391976–526406321 with the PRD-B universe:<br>• the event for trigger `0x355d57fb…` exists and `taken_by.tx = 0xa6c6e2bd…` at index 3;<br>• `our_net_usd` > 0;<br>• `summary.would_have_net_usd` is within [0.3×, 1.5×] of the PRD-C net for arbs whose trigger is in the universe. |
| E-Perf | A 1 h window replays in < 120 s, with no per-cycle RPC calls (counted). |
