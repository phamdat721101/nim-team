# 02 — Shared data schemas (single source for PRD-A…F)

> **⚠ Amended by [11-review-resolution-and-amendments.md](11-review-resolution-and-amendments.md) §F #19–20** after an independent Codex engineering review (24 findings, 22 High). Where they conflict, file 11 wins.

Conventions (unchanged from the existing code):
- Asset IDs are CAIP-19 (`eip155:42161/erc20:0x…`, lowercase).
- Integer amounts are **raw decimal strings** (`^(0|[1-9][0-9]{0,77})$`).
- USD is a decimal string.
- Every chain read is **block-pinned** as `{number, hash}`.
- `coverage` reuses `coverageV8Schema` (`v8-contracts.ts`).
- Envelopes reuse `proofEnvelopeSchema` v2. New `kind` values are added rather than new envelope types.

New schemas go in **`src/lib/mcp/flashloan/arb-contracts.ts`**. This is the only new contracts file. It sits beside `v8-contracts.ts`, which is already at its responsibility limit (WR-04).

```ts
// ---- primitives (re-exported from existing modules) ----
import { assetIdSchema, familySchema, coverageV8Schema } from './v8-contracts';
const raw = z.string().regex(/^(0|[1-9][0-9]{0,77})$/);
const usd = z.string().regex(/^-?\d{1,18}(\.\d{1,8})?$/);
const addr = z.string().regex(/^0x[0-9a-f]{40}$/);
const h32  = z.string().regex(/^0x[0-9a-f]{64}$/);
const blockPin = z.object({ number: raw, hash: h32, timestamp: raw }).strict();

// ---- S1 Canonicality proof (PRD-A A5, consumed by B/D/E) ----
export const canonicalityProofSchema = z.object({
  venue_id: z.string().max(128),
  family: familySchema,                    // V2 | SOLIDLY_* | V3 | ALGEBRA | V4
  factory: addr, factory_code_hash: h32,   // attested at `block`
  lookup: z.enum(['getPair','getPoolFee','getPoolSpacing','poolByPair','getPoolStable','v4_initialize']),
  lookup_args: z.array(z.string()).max(4), // e.g. [token0, token1, "500"]
  registered: z.union([addr, h32]),        // factory answer == pool address / V4 poolId
  block: blockPin,
}).strict();

// ---- S2 Universe pool (PRD-B) ----
export const universePoolSchema = z.object({
  pool_ref: z.union([addr, h32]),          // address, or V4 poolId
  chain_id: z.number().int(),
  venue_id: z.string(), family: familySchema, status: z.enum(['reviewed','research']),
  tokens: z.tuple([assetIdSchema, assetIdSchema]), decimals: z.tuple([z.number().int(), z.number().int()]),
  fee_pips: z.number().int().min(0).max(1_000_000), fee_mode: z.enum(['static','dynamic','hooked']),
  tick_spacing: z.number().int().nullable(),
  pool_key: z.object({ currency0: addr, currency1: addr, fee: z.number().int(), tickSpacing: z.number().int(), hooks: addr }).nullable(),
  state: z.object({                         // block-pinned; CLMM or CPMM fields
    sqrt_price_x96: raw.optional(), tick: z.number().int().optional(), active_liquidity: raw.optional(),
    reserve0: raw.optional(), reserve1: raw.optional(),
  }).strict(),
  depth_usd: z.object({ pm50bps: usd, pm100bps: usd, pm200bps: usd }), // in-range, from tick math, NOT reported TVL
  canonicality: canonicalityProofSchema,
  executor_venue_ids: z.record(addr, z.number().int()), // executor address -> venueId (from registry.executors)
}).strict();

// ---- S3 Cycle (PRD-B, D, E) ----
export const cycleSchema = z.object({
  cycle_id: h32,                            // sha256(canonical(hops))
  borrow_asset: assetIdSchema,
  hops: z.array(z.object({ pool_ref: z.union([addr, h32]), token_in: assetIdSchema, token_out: assetIdSchema })).min(2).max(4),
  fee_floor_bps: z.number().nonnegative(),  // sum of hop fees: the minimum dislocation to profit
  lenders: z.array(z.object({ lender_id: z.string(), kind: z.enum(['morpho','balancer_v2','balancer_v3','aave_v3','v3_flash','v4_flash']),
                               address: addr, fee_bps: z.number().nonnegative(), capacity_raw: raw })).max(4), // cheapest first
  realized: z.object({ window_blocks: z.number().int(), arbs: z.number().int(), gross_usd: usd, net_usd: usd, bots: z.number().int() }).nullable(), // from PRD-C
  rank: z.number().int().nonnegative(),
}).strict();

// ---- S4 Closed-loop arb record (PRD-C, E) ----
export const arbRecordSchema = z.object({
  tx: h32, block: raw, tx_index: z.number().int(), to: addr, from: addr,
  hops: z.array(z.object({ pool_ref: z.union([addr, h32]), venue_id: z.string().nullable(), delta: z.tuple([z.string(), z.string()]) })).max(16), // signed raw, swapper view
  net_by_asset: z.record(assetIdSchema, z.string()),   // all ≥ 0 by definition (closed loop)
  gross_usd: usd, gas_usd: usd.nullable(), net_usd: usd.nullable(),
  priority_gwei: z.string().nullable(),                 // effectiveGasPrice − block baseFee (PGA evidence, file 10 T1)
  express_lane: z.boolean().nullable(),                 // reserved; null until Timeboost status is confirmed
  trigger: z.object({ tx: h32, tx_index: z.number().int(), shared_pools: z.array(z.union([addr, h32])) }).nullable(), // last earlier tx in block touching a hop pool
  cycle_id: h32.nullable(),                            // matched against the universe if known
  price_sources: z.array(z.string()).max(8),           // e.g. "chainlink:0x639f…@block"
}).strict();

// ---- S5 Cycle quote (PRD-D) ----
export const cycleQuoteSchema = z.object({
  cycle_id: h32, block: blockPin, pre_swaps_applied: z.number().int(),
  principal_raw: raw, expected_out_raw: raw, lender: z.object({ lender_id: z.string(), fee_raw: raw }),
  gross_raw: z.string(), gas: z.object({ gas_units: raw, base_fee_wei: raw, priority_bid_wei: raw, gas_price_wei: raw, cost_in_borrow_raw: raw, eth_usd: usd,
                                         method: z.enum(['estimate_gas','registry_model','default_model']) }),
  net_raw: z.string(), net_usd: usd,
  min_profit_raw: raw,                       // = cost_in_borrow_raw + margin → passed to the executor; replaces `1n`
  outcome: z.enum(['PROFITABLE','UNPROFITABLE','INCONCLUSIVE']),
  fidelity: z.object({ tick_words_loaded: z.number().int(), crossed_unloaded_tick: z.boolean(), hooks: z.boolean() }),
  route_payload: z.object({ executor: addr, calldata_unsigned: z.string().regex(/^0x[0-9a-f]*$/) }).nullable(), // only when executor configured
}).strict();

// ---- S6 Replay summary (PRD-E) ----
export const replayEventSchema = z.object({
  trigger_tx: h32, block: raw, tx_index: z.number().int(), trigger_pool: z.union([addr, h32]), trigger_usd: usd,
  best_cycle_id: h32.nullable(), our_net_usd: usd,         // if landed at tx_index+1
  taken_by: z.object({ tx: h32, to: addr, tx_index: z.number().int(), net_usd: usd.nullable() }).nullable(),
  latency_ms_to_winner: z.number().int().nullable(),        // from sequencer-feed timestamps when available, else null
  fidelity: z.enum(['EXACT_EVENT_STATE','TICK_APPROX','UNSUPPORTED_VENUE']),
}).strict();
```

## Envelope kinds (extend `proofEnvelopeSchema.kind`)

| kind | Payload | TTL |
|---|---|---|
| `evm_universe` | `{ network, block, registry_version, pools: S2[], cycles: S3[], coverage }` | 900 s |
| `evm_cycle_quote` | S5 | 30 s, because it is block-pinned and stale almost immediately |
| (artifact, not an envelope) | S4[] and S6[] go in `flashloan_artifacts` with kind `arb_ground_truth` / `backrun_replay` | job retention |

## Storage (Postgres: extend the existing tables, add no new tables)

- `flashloan_artifacts.kind` gains `arb_universe`, `arb_ground_truth` and `backrun_replay`.
- Cache key: `(kind, network, registry_version, window_start_block, window_end_block)` → `content_hash`.
- Universe and ground-truth artifacts are **shared** (`owner_id = 'public'`) so any caller can read them without spending compute (PRD-F F2).
- Retention: universe 24 h; ground truth and replay 7 d.
