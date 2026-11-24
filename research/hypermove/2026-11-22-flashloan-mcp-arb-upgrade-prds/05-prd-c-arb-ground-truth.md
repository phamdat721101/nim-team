# PRD-C — `flashloan_arb_ground_truth_v1`: what bots actually earned

> **⚠ Amended by [11-review-resolution-and-amendments.md](11-review-resolution-and-amendments.md) §C** after an independent Codex engineering review (24 findings, 22 High). Where they conflict, file 11 wins.

**Depends on:** nothing. It can ship in parallel with PRD-A. **Surface:** authenticated job, returning an artifact `arb_ground_truth`. The latest window per network is also published as `owner_id='public'`.

## Problem

Every "opportunity" count we had was a model, and in every session the model overstated reality. This repeated across Nov 17–22: phantom lane-4 opportunities, $3k "net" stock arbs. There must be a single measured truth: closed-loop arbs, with the winner's gas subtracted. PRD-B uses it for ranking and coverage, PRD-E for go/no-go, and the operator for "are we winning".

## Algorithm

This is the production version of [`gt-whole-market-arbs.py`](../../all-defi-protocol/2026-11-22-lane4-dex-arb-autopsy-and-mcp-dynamic-universe/evidence/gt-whole-market-arbs.py), plus V4 and triggers.

1. **Logs.** `boundedEvmLogs`, chain-wide (no address filter), over `[from, to]` in pages of ≤ 2,000 blocks:

   | Event | Topic | Fields used |
   |---|---|---|
   | V3 / Algebra / Slipstream Swap | `0xc42079f9…` | int256 amount0/1, pool view |
   | Pancake V3 Swap | `0x19b47279…` | same, plus protocol fees |
   | V2 Swap | `0xd78ad95f…` | in/out |
   | **V4 Swap** | `keccak("Swap(bytes32,address,int128,int128,uint160,uint128,int24,uint24)")` | `id` = poolId. Amounts are **swapper deltas**, so their sign is the opposite of V3. Confirm with test C-T2. |

2. **Group by tx.** Keep transactions with ≥ 2 swap events.
3. **Pool tokens.**
   - V2/V3: `token0`/`token1` in Multicall3 batches, memoized across windows in the artifact cache.
   - V4: poolId → tokens from `Initialize` logs. Reuse the `inventory-v3.ts` `logs()` helper, moved to a shared function so it isn't duplicated.
4. **Net per asset** (swapper view). A tx is a **closed-loop arb** when every non-zero net is ≥ 0 and at least one is > 0. This means no external principal: it is the zero-capital profile.
5. **USD values.** Chainlink feeds pinned at `to` block for ETH and BTC, stables = 1, others from the PRD-A asset price. Unpriced positive nets are listed in `net_by_asset` but excluded from `gross_usd`, and `coverage` counts them.
6. **Gas.** Receipts are fetched for all arbs in batches of 10 with 429 backoff (both failure modes were seen in the Nov 22 run).
   - `gas_usd = gasUsed × effectiveGasPrice × ETHusd`.
   - Arbitrum L1 data fee: the receipt's `gasUsed` already includes the L1 component. Confirm with C-T3.
7. **Trigger.** The last earlier tx in the same block with a Swap on any hop pool. Record it as `trigger`.
8. **Cycle match.** `cycle_id` is set when the set of hop pools equals a cycle in the latest PRD-B universe.

## Input

```ts
z.object({ network: z.enum(['arbitrum','base','ethereum']),
  from_block: raw.optional(), to_block: raw.optional(),
  window_blocks: z.number().int().min(100).max(20_000).default(14_400),   // ≈1 h on Arbitrum; bounded per owner rule
  include_v4: z.boolean().default(true), min_gross_usd: z.number().min(0).default(0) }).strict()
```

## Output (artifact)

```ts
{ schema_version: 'flashloan.arb_ground_truth.v1', network, window: {from: blockPin, to: blockPin},
  arbs: S4[],                                   // arbRecordSchema, sorted by gross desc
  totals: { swaps: number, multi_pool_txs: number, arbs: number, gross_usd, gas_usd, net_usd },
  by_bot: Array<{ to: addr, arbs: number, net_usd }>,      // top 50
  by_bucket: Record<'<0.05'|'0.05-0.5'|'0.5-5'|'>5', number>,
  by_cycle: Array<{ cycle_id, arbs, gross_usd, net_usd }>,
  tx_index: { p50: number, share_le_3: number },
  coverage: coverageV8Schema & { unpriced_arbs: number, receipts_missing: number } }
```

## Files

| Change | File |
|---|---|
| `measureArbGroundTruth()` | **`src/lib/mcp/flashloan/arb-ground-truth.ts` (new).** It is a separate responsibility from inventory. |
| V4 Initialize resolver shared | Extract from `inventory-v3.ts:64-87` into `evm.ts` as `resolveV4PoolKeys()`; both callers use it (WR-01). |
| Job op + schemas | `contracts.ts` `operationSchemas`, `tools.ts` descriptions, `worker.ts`, `storage.ts` |
| Scheduled public refresh | `services/flashloan/server.ts`: an hourly timer enqueues the job for each configured network, config-gated by `FLASHLOAN_GT_SCHEDULE=1` so nothing runs when it is off (WR-05) |

## Acceptance

| Test | Pass condition |
|---|---|
| C-T1 (unit) | Fixture tx with a 2-pool closed loop gives one arb. An aggregator A→B→C user swap (negative A) gives none. |
| C-T2 (unit) | V4 sign convention: a recorded V4 Swap fixture from tx `0x355d57fb…` (`0x360e68fa`) nets to the token flows seen in its ERC-20 Transfer logs. |
| C-T3 (unit) | Gas uses `effectiveGasPrice × gasUsed` from receipts; a 429 response retries with backoff. |
| **C-E2E (live, pinned)** | Window **526391976–526406321** on Arbitrum, V2+V3+Pcs only (`include_v4:false`): `arbs` = 243 ± 2%, `gross_usd` = 16.30 ± 3%, and the top arb is `0xa6c6e2bd…` ($10.74) with trigger `0x355d57fb…` at index 2. With `include_v4:true`, both values must be ≥ the v1 figures. |
| C-Perf | 1 h window in < 60 s wall time on the arb1 public RPC. This follows the bounded-run rule. |
