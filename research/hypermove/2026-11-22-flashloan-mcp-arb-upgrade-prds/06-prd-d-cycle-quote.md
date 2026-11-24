# PRD-D — `flashloan_quote_cycle_v1`: exact, gas-aware sizing, optionally right after a trigger swap

> **⚠ Amended by [11-review-resolution-and-amendments.md](11-review-resolution-and-amendments.md) §D** after an independent Codex engineering review (24 findings, 22 High). Where they conflict, file 11 wins.

**Depends on:** PRD-A (A5 factory-proven pools) and PRD-B (cycle IDs). **Surface:** public, synchronous, using 1 computation slot. Envelope `evm_cycle_quote`, TTL 30 s.

## Problem

- Lane 4 sized from mid-tick gaps and passed `minProfit: 1n`. Result: 18 trades, −$0.22.
- The MCP `solve` already does exact quoting, but:
  - it only works on 4 reviewed pools (D6);
  - it takes `network_cost` as an opaque input;
  - it cannot answer the one question that matters for a backrun: "is this cycle profitable **after** swap X?"

## Solution

This is a thin wrapper over the existing `solve()` (`math.ts:139`). The math is not reimplemented.

1. **Load the cycle.**
   - Its pools come from the cycle ID: the universe artifact, or inline `hops` plus an S1 proof.
   - State is read at `block`, or `latest` when no block is given, through `EvmReader.pool()` with A5 factory attestation.
   - Ticks are loaded over `word_range` 1 per pool, as today.
2. **Apply `pre_swaps` in order** (state override, no fork):

   | Form | Behaviour | Fidelity |
   |---|---|---|
   | `{ tx_hash }` | Read the receipt. For each Swap or Sync on a cycle pool, **set the pool state from the event** (V3/Algebra/V4: `sqrtPriceX96`, `liquidity`, `tick`; V2: `Sync` reserves). This is exact, even for swaps routed through pools outside the cycle. | `EXACT_EVENT_STATE` |
   | `{ pool_ref, token_in, amount_in_raw }` | Hypothetical: run `quotePool()` and keep the returned post-state. | `TICK_APPROX` if the swap crosses a tick word that wasn't loaded |

3. **Gas model.** The response says which method was used:
   - `gas_units`: when an executor is configured in the registry for this venue set, use `eth_estimateGas` of the compiled plan. Otherwise use `registry.executors[].gas_model = {base, per_hop}` (new optional field) and fall back to the measured default `{base: 180000, per_hop: 70000}`.
   - **The fallback values are provisional.** They must be calibrated by PRD-C receipts (median gasUsed of 2-hop and 3-hop arbs) before the B gate.
   - `gas_price_wei`: `eth_gasPrice` at the pinned block's head.
   - `cost_in_borrow_raw` = `gas_units × gas_price_wei`, converted with Chainlink ETH/USD and the borrow-asset price at the block.
4. **Solve.** `solve(pools, borrow_asset, cheapestLenderWithCapacity, { network_cost: cost_in_borrow_raw, max_principal, max_price_impact_bps, max_evaluations })`.
5. **Decide.**
   - `min_profit_raw` = `cost_in_borrow_raw + max(margin_bps × principal, margin_raw)`.
   - `outcome` = `PROFITABLE` iff `net_raw ≥ min_profit_raw`.
   - When the configured executor is present, `route_payload` contains unsigned calldata from `compilePlan()` (`simulation.ts:13`), with `minProfit = min_profit_raw`.

## Input

```ts
z.object({ network: z.enum(['arbitrum','base','ethereum']),
  cycle: z.union([ z.object({ cycle_id: h32, universe_content_hash: h32 }),
                   z.object({ hops: cycleSchema.shape.hops, borrow_asset: assetIdSchema }) ]),
  block: raw.optional(),
  pre_swaps: z.array(z.union([ z.object({ tx_hash: h32 }),
                               z.object({ pool_ref: z.union([addr,h32]), token_in: assetIdSchema, amount_in_raw: raw }) ])).max(4).default([]),
  policy: z.object({ max_principal: raw, max_price_impact_bps: z.number().int().min(1).max(5000).default(100),
                     margin_bps: z.number().min(0).max(1000).default(10), margin_raw: raw.default('0'),
                     max_evaluations: z.number().int().min(1).max(500).default(300) }).strict(),
  executor: addr.optional() }).strict()
```

## Output

Envelope `evm_cycle_quote` with payload **S5** (`cycleQuoteSchema`, [02](02-shared-data-schemas.md)).

## Files

| Change | File |
|---|---|
| `quoteCycle()` | Add to `simulation.ts`, which already owns plan compilation (WR-04), about 80 lines. |
| `applyEventState(pool, log)` | `math.ts`, next to `quotePool`, about 25 lines |
| Gas model field | `discovery-registry.ts` `executorSchema` gets optional `gas_model` |
| Registration | `public-mcp.ts`, `public-contracts.ts` |

## Acceptance

| Test | Pass condition |
|---|---|
| D-T1 | With no `pre_swaps` at a fixture block, the quote equals the on-chain QuoterV2 round trip to the wei (Uni V3 fixture). |
| D-T2 | `applyEventState` from a recorded V3 Swap log sets `sqrtPriceX96`, `tick` and `liquidity` exactly; the next `quotePool` matches QuoterV2 at block+1 when the block had no other swaps. |
| D-T3 | `min_profit_raw` > 0 always. `outcome` is `UNPROFITABLE` when gross < gas, which reproduces lane-4 tx `0x89cbe5de…`: gross 0.0058 USDC, gas ≈ $0.0136. |
| **D-E2E (live, archive RPC)** | Cycle over pools of winner `0xa6c6e2bd…` at block 526394111 with `pre_swaps:[{tx_hash:'0x355d57fb…'}]` (state = block 526394110 + the trigger) gives `PROFITABLE` and gross within **±20% of 0.00648 WETH**. The tolerance covers the WETH/USDC 500 pool's ticks; if it misses, the fidelity field must explain why. |
