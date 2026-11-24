# PRD-B — `flashloan_get_arb_universe_v1`: the cycle graph an edge engine subscribes to

> **⚠ Amended by [11-review-resolution-and-amendments.md](11-review-resolution-and-amendments.md) §B** after an independent Codex engineering review (24 findings, 22 High). Where they conflict, file 11 wins.

**Depends on:** PRD-A. Ranking also uses PRD-C. **Surface:** public, cached and signed (kind `evm_universe`, TTL 900 s).

## Problem

The lane-4 engine watches 14 hardcoded pools. The current MCP universe covers **2.4%** of realized arb value ($0.39 of $16.30 per hour), because it omits main pools and returns no cycles. The engine has to derive cycles itself, and it has no ranking signal.

## Solution: what the tool does

1. **Select pools.**
   - Run `InventoryReaderV3` (after PRD-A) over the anchors, the registry seed pools, and `seed_tokens`.
   - Keep pools where all of these hold:
     - `liquidity_eligible`;
     - `depth_usd.pm100bps ≥ min_depth_usd`;
     - `status = reviewed`, or `research` when `include_research = true`.
2. **Compute depth.**
   - The **±50/100/200 bps in-range depth** comes from the loaded tick words: CLMM liquidity is integrated across ticks with the existing `math.ts` primitives, and CPMM uses its reserves.
   - It replaces `virtualDepth()` for ranking. `virtualDepth()` stays as a field for compatibility.
3. **Enumerate cycles.**
   - Call `closedRoutes(pools, asset)` (`math.ts:112`) for every lendable asset, meaning every asset where some lender has `assets:'any'` or lists it.
   - Raise the cap from 64 to `max_cycles` (default 256), with the cap applied after ranking, and dedupe by the set of pools.
4. **Attach lenders.** Read live capacity per lender and asset at the pinned block:
   - Morpho: `balanceOf(token, morpho)`
   - Balancer: `balanceOf(token, vault)`
   - Aave: `aToken` liquidity
   Sort by fee, then capacity.
5. **Rank.**
   - `rank` = order of `realized.net_usd` from the cached PRD-C artifact over the last 24 h, then `fee_floor_bps` ascending, then minimum hop depth descending.
   - If no PRD-C artifact exists, `realized` is null and ranking is structural only. This is stated in `coverage`.
6. **Coverage self-check.** `coverage.realized_value_share` = the share of the last PRD-C window's gross whose `hops` are all inside this universe. This number is what moves 2.4% toward the 90% target.

## Input

```ts
z.object({
  network: z.enum(['arbitrum','base','ethereum']),
  seed_tokens: z.array(addr).max(30).default([]),
  min_depth_usd: z.number().min(0).default(25_000),
  max_hops: z.number().int().min(2).max(4).default(3),
  max_cycles: z.number().int().min(1).max(512).default(256),
  include_research: z.boolean().default(false),
  include_v4: z.boolean().default(true),
}).strict()
```

## Output

Envelope `kind: 'evm_universe'`, with this payload:

```ts
{ schema_version: 'flashloan.arb_universe.v1', network, block: blockPin, registry_version,
  pools: S2[],            // universePoolSchema
  cycles: S3[],           // cycleSchema, sorted by rank
  lenders_live: Array<{lender_id, asset, capacity_raw}>,
  coverage: coverageV8Schema & { realized_value_share: number | null, ground_truth_window: {start,end} | null } }
```

## Caching and cost

- One computation per `(network, registry_version, input-hash)` every 15 min, built by the **job worker** (VPS), not inline.
- Public calls read the latest artifact (`owner_id='public'`, kind `arb_universe`) and **do not use a computation slot**. Freshness is in `block`.
- Cold start: if no artifact exists, return `UNIVERSE_WARMING` (retryable) and enqueue the job.

## Files

| Change | File |
|---|---|
| Builder `buildArbUniverse()` | **`src/lib/mcp/flashloan/arb-universe.ts` (new).** No existing module owns cycle building. It reuses `InventoryReaderV3`, `closedRoutes` and `quotePool`. |
| Depth bands | `math.ts`: add `depthBands(pool, ticks)`, about 30 lines, next to `quotePool` |
| Tool registration | `public-mcp.ts` (operation list, line 33) + `public-contracts.ts` (input schema) |
| Job and cache | `worker.ts` operation switch + `storage.ts` artifact kind |

## Acceptance

| Test | Pass condition |
|---|---|
| B-T1 (unit) | A fixture with 3 pools forming a triangle WETH→USDC→ARB→WETH gives exactly 1 cycle per lendable start asset. `fee_floor_bps` = sum of hop fees. |
| B-T2 (unit) | Depth bands on a known V3 tick fixture match a brute-force quote to ±0.5%. |
| B-T3 (unit) | The second call within the TTL returns the cached `content_hash` and does not touch `admission.publicLease`. |
| B-E2E (live) | Arbitrum universe includes `0xc6962004` (WETH/USDC 500) and `0x412cf90d`, and has ≥ 30 cycles. **`realized_value_share` ≥ 0.9** against the PRD-C artifact for fixture window 526391976–526406321. |
