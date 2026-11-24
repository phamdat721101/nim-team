# 04 — Flashloan MCP upgrade spec for the backrun plan

**Inputs:**
- the probes in [02](02-mcp-dynamic-universe-design.md);
- the ground truth in [03](03-zero-capital-profit-estimate-live.md): $16.30/h whole market, of which the MCP universe covers $0.39 (2.4%);
- the packaging constraints from [Nov 20 file 02](../2026-11-20-engine-log-forensics-and-flashloan-product-packaging/02-flashloan-product-packaging.md): public, stateless, `execution:false`.

**The server source is not on this machine.** It runs at `mcp.overguild.com`. Everything below is specified from its live behaviour.

## 0. Design principle: the MCP is the control plane, not the hot path

| Layer | Where | Why |
|---|---|---|
| Universe, ranking, calibration, autopsy | **MCP**: every 15 min, plus on demand | Minutes-scale, shared by all users, cacheable and signable |
| Sequencer feed → pool state → cycle solve → send | **Local edge**: engine or private skill, under 50 ms | Winners land at tx index 1–3. An HTTP tool limited to 6 calls/min with 25 s deadlines cannot be in this loop. |

The MCP's job is to tell the edge **which cycles to watch, how to size them, and whether it is winning**.

## 1. Fix first (blocking; today these make the tools return empty)

| ID | Defect (observed Nov 22) | Fix | Accept when |
|---|---|---|---|
| F1 | 100% of pools are `CANONICALITY_UNVERIFIED`, so movers v2 and watchlist_v1 return 0 tokens | Prove canonicality on-chain against a factory registry:<br>• V3/Pcs: `getPool(t0,t1,fee)`<br>• V2/Sushi/Camelot-V2: `getPair`<br>• Algebra: `poolByPair`<br>• Aero: `getPool(t0,t1,stable)`<br>• V4: poolId from `Initialize` | At least 80% of Arbitrum pools with $50k or more of liquidity are verified |
| F2 | Every Base discovery source returns `INVALID_RESPONSE` | Find the upstream fetch or parse bug; add the F3 on-chain fallback | Base movers and watchlist return tokens |
| F3 | `onchain.pool_created` returns `RPC_REJECTED` on Arbitrum | Bounded `PoolCreated` scans per factory using an RPC that permits `getLogs` (arb1 allows up to 100k blocks) | Source status is SUCCESS |
| F4 | Discovery is seeded from movers, so the **main pools are missing** (e.g. WETH/USDC 500 `0xC6962004`, where the $10.74 backrun ran) | Always include the top-N anchor pools by in-range depth (WETH, USDC, USDT, WBTC, wstETH, ARB) | The universe covers at least 90% of the last hour's closed-loop arb gross (today: 2.4%) |
| F5 | ingest, solve and simulate accept only 4 reviewed pools | Accept any pool that has an F1 canonicality proof. Keep the reviewed list only as the "executor-tested" flag. | Quoting the PENDLE/WETH 3000 pool works |

## 2. New tools

### T1 `flashloan_get_arb_universe_v1`, the cycle graph

- **Input:** `network`, `min_inrange_depth_usd`, `max_hops` (2–4), `lenders[]`.
- **Output** (signed, content-hashed, TTL 15 min, cached server-side so it does not count against the 6/min limit):
  - `pools[]` with address, adapter, fee, tickSpacing, hooks, token decimals, the **in-range depth at ±0.5/1/2%** (not reported TVL), the canonicality proof, and `executor_venue_id` for the reference executors.
  - `cycles[]`: 2–4 hop loops that start and end in a flash-lendable token. Each carries:
    - its pool IDs;
    - the fee floor in bps;
    - `realized_arb_usd_24h` and `bots_24h`, both from T2;
    - `rank`.
  - `lenders[]` per token, ordered cheapest first: Morpho at 0 fee, Balancer at 0, Aave at 5 bps, Uni-flash at the pool fee.
  - `coverage`: the share of measured closed-loop arb value that this universe covers.
- **Replaces:** the 14 hardcoded pools in `dex-arbitrage-scanner.ts`. The edge loads this file and subscribes only to these pools.

### T2 `flashloan_arb_ground_truth_v1`, the market measure

This is a productised version of [`evidence/gt-whole-market-arbs.py`](evidence/gt-whole-market-arbs.py).
- **Input:** `network`, `window_blocks` (at most about 1 h, per [[feedback-bounded-live-onchain-runs]]), and optional `pools[]` or `cycles[]`.
- **Output:** closed-loop arbs, each with:
  - tx, block, index, gross, gas, net, bot contract;
  - the **trigger tx**: the preceding tx in the block that touched the same pool.

  Aggregated by cycle, by bot and by size bucket.
- **Feeds:** T1 ranking, the G2 go/no-go gate, and our own win-rate (our fills compared with the market's).
- **Gap to close:** the v1 script skips V4 swaps. Add PoolManager `Swap` events with poolId → token resolution.

### T3 `flashloan_quote_cycle_v1`, exact and gas-aware sizing for any canonical cycle

- **Input:**
  - a cycle (from T1);
  - a pinned block;
  - an optional **state override**: a raw or observed tx to apply first. This is what makes it a backrun simulation.
  - `gas_price`, `eth_usd`, `max_principal`.
- **Output:**
  - the optimal size, found by golden-section search over exact quotes;
  - `gross`, `gas_usd`, `net_usd`;
  - **`min_profit_raw`, equal to the gas cost in the flash token plus a margin**. This replaces `minProfit: 1n`.
  - an unsigned route payload for the edge executor.
- **Accept when:** results match QuoterV2 to the wei, and replaying tx `0xa6c6e2bd…` at block 526394111 index 3 reproduces about 0.00648 WETH.

### T4 `flashloan_backrun_replay_v1`, the shadow test without going live

- **Input:** `network`, `window_blocks`, `min_trigger_usd`, and a universe hash.
- **Process:** for every swap at or above the trigger size on a universe pool, run T3 with that swap as the state override at index +1.
- **Output:**
  - hits and net if we had landed at index +1;
  - how many of those were actually taken, and by whom;
  - the **latency budget**: the median time between trigger and winner.
- **Why it matters:** this is gate G2 from [02](02-mcp-dynamic-universe-design.md), answered in one call instead of 24 h of live shadowing. **Go or no-go for building the edge.**

## 3. Platform changes

| ID | Change | Reason |
|---|---|---|
| P1 | Switch proofs from HS256 to **Ed25519** and publish the public key | The edge must verify a universe offline before trusting it. With HS256 that requires the shared secret. |
| P2 | Cache universe and ground-truth results per (network, window) and serve them to all callers | Universe data is identical for everyone. Only T3 and T4 need the 6/min compute budget. |
| P3 | Paid tier through HyperMove `wrapAgentEndpoint` + x402 (n-payment): about $0.01 per T3 and about $0.10 per T4 replay | Same as the Nov 20 packaging plan. Public discovery stays free. |
| P4 | `execution:false` stays | The sequencer-feed edge and its keys belong only in the private flashloan-agent build. |

## 4. Order of work

1. **F1 + F4, then T2.** Without them nothing downstream is trustworthy, and they are the smallest change. T2 is mostly the existing script.
2. **F5, then T3.** This makes sizing work for any canonical pool.
3. **T4 replay over a quiet hour and a volatile hour.** This is the go/no-go.
   - Go if the replayed net at index +1 is at least $2/h on a quiet hour.
   - Otherwise stop. The edge is not worth building.
4. **T1 + P1, then build the local edge.** Only if T4 passes.
5. **P2 and P3.**

## 5. What the engine changes once the MCP ships

- `lib/dex-arbitrage-scanner.ts`: the hardcoded pools are replaced by loading T1 (and verifying it under P1).
- The `spread − feeFriction` formula is replaced by the T3 sizing logic, run locally.
- `minProfit 1n` is replaced by `min_profit_raw`.
- The 2 s `slot0` poll is replaced by the sequencer feed. That part is a local edge build, not MCP work.
