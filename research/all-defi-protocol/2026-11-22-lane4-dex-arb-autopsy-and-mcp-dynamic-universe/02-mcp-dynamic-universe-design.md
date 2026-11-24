# 02 — Lane 4 upgrade: flashloan MCP as a dynamic token/pool universe

**Goal (owner):** lane 4 should get its arbitrage token list from the flashloan MCP instead of the fixed list of 14 pools.

## 1. What the MCP can do today (probed live 02:57–03:00Z Nov 22)

| Tool | Result | Usable for lane 4? |
|---|---|---|
| `flashloan_capabilities` | The limits matter most:<br>• **6 computations/min**, public concurrency 1<br>• proof TTL 600 s; watchlist TTL 120 s<br>• 30 tokens and 4 pools per ingest<br>• execution=false | It sets the cadence: refresh the universe at most about every 10–15 minutes, never inside the 2 s hot loop. |
| `flashloan_get_token_movers` v2 (arb+base) | **0 tokens.**<br>• Arbitrum: 12 candidates, every one excluded `SINGLE_POOL`/`NO_ELIGIBLE_POOLS`; all 238 pools `CANONICALITY_UNVERIFIED`.<br>• Base: every source failed (`INVALID_RESPONSE`, `STATE_UNAVAILABLE`). | Only the candidate `token_id`s, as seeds. |
| `flashloan_get_watchlist_v1` arbitrum | **0 tokens**, for the same reason. Base: `CAPACITY_EXCEEDED`. | No, not until canonicality verification works. |
| `flashloan_discover_arbitrage_pools` v3 arbitrum (7 seeds, ≥$50k) | **161 pools / 14 assets**: 73 Uni V3, 17 Camelot, 17 Sushi, 14 Pancake, 8 Ramses and others. Each pool carries address, fee mode and `reported_liquidity_usd`. Saved as [`evidence/mcp-discover-arbitrum-v3.json`](evidence/mcp-discover-arbitrum-v3.json). | **Yes. This is the universe source.** |
| `flashloan_ingest_l2_tickmap_and_reserves` / `solve_dynamic_route_split` / `simulate_atomic_revm` | Only **reviewed deployments** are accepted: 2 Arb V3 pools, 2 Base V3 pools, plus the v4 managers. Anything else returns `UNSUPPORTED_POOL_VERSION`. | Not for a dynamic universe. Sizing has to happen locally. |

## 2. Does a bigger universe contain edge? (exact QuoterV2 round trips)

I took the 5 pairs that have 2 or more venues with at least $50k of reported liquidity (PENDLE/WETH, ARB/WETH, LINK/WETH, GMX/USDC, ARB/USDC) and quoted Uni V3 fee-tier round trips at $1k and $5k. Script: [`evidence/mcp-pairs-roundtrip.py`](evidence/mcp-pairs-roundtrip.py).

| Pair | Best at $1k | Best at $5k |
|---|---|---|
| LINK/WETH | −26.6 bps | −65 bps |
| PENDLE/WETH | −99 bps | −348 bps |
| ARB/WETH | −98 bps | −334 bps |
| ARB/USDC | −298 bps | −409 bps |
| GMX/USDC | −188 bps | −467 bps |

**0 of 10 were positive.**
- At rest, a wider universe has no free money. Pools are aligned to within their fee band, and reported liquidity overstates in-range depth by 10–100×.
- This is one quiet-hour sample (base rate, Sunday 03:00Z). It is not proof that no window ever opens.
- Arb edge on these tokens appears only **transiently, right after a large swap** moves one venue. That is the backrun pattern.
- Same-block searchers took that pattern on Base WETH/USDC ([Nov 19 file 09](../2026-11-19-engine-run-log-forensics-and-profit-path/README.md)), but the long tail (PENDLE, GMX, ZRO, LINK on Camelot/Ramses/Sushi) has not been measured.

## 3. Design: three layers

```
[A] Universe builder (every 15 min, MCP)     [B] Trigger (event-driven)          [C] Sizer + gate (local, exact)
 movers v2 token_ids (seeds even if excluded)  eth_subscribe logs: Swap topics    QuoterV2 / Algebra quoter / Aero getAmountOut
 + borrower-registry collateral/loan tokens    on universe pools only             binary search size 0.1k→50k
 + anchors (WETH/USDC/USDT)                    trigger if |Δprice| of one venue   net$ = out − in − gasUnits×gasPrice×ETHusd − flashFee
 → discover_arbitrage_pools v3                  > its fee band + 5 bps             broadcast only if net$ ≥ max($0.50, 3×gas$)
 → keep pairs with ≥2 venues, supported family                                     eth_call executor → then send
 → write scripts/logs/dex-universe.json (TTL 15m)
```

**A. `lib/dex-universe.ts` (new; it is the only new file).**
- It calls the MCP over its HTTP transport, runs `discover_arbitrage_pools` once per chain per refresh, and stays inside the limit of 6 calls per minute.
- Keep a pool only if all of these hold:
  - its family is in {V3, Algebra/Camelot, Aero, Pancake V3}, because those are the executor-supported venues;
  - its reported liquidity is at least $50k;
  - its pair has 2 or more venues.
- Drop `UNSUPPORTED_POOL_VERSION`, but keep `CANONICALITY_UNVERIFIED`. Canonicality is re-proven locally: check `factory()` and `getPool(t0,t1,fee) == address` against the registry factories from `flashloan_get_registry_v1`.
- If the MCP fails, keep the last good universe and log the outcome. No silent catch.

**B. Trigger.**
- Replace the 2 s `slot0` polling of 14 pools with a single `getLogs`/WebSocket filter on the universe pool addresses and the Swap topics.
- Evaluate only the pairs whose venue moved.
- This removes the RPC load that grows with universe size.

**C. Sizer and gate.**
- Replace `spread − feeFriction` with exact quotes. This is the change that would have prevented all 18 losing trades.
- `minProfit` passed to the executor = gas cost in the flash token plus a margin, not `1n`.

**Executor:** `ArbitrumMultiSplitFlashExecutor` already routes by `(venueId, fee)` through the routers, so it is token-generic. New venues (Camelot, Ramses, Sushi V3) need venue IDs. Check that the executor supports them before adding them, or the universe builder should filter to Uni/Pancake/Camelot only.

## 4. Rollout gates

| Gate | Pass condition |
|---|---|
| G0 (now) | Stop lane-4 live broadcast (`detectOnly = true`). It is −$0.012/tx with no positive expectation. **Needs owner approval: the engine is live.** |
| G1 | `dex-universe.json` builds on Arbitrum with ≥5 multi-venue pairs and locally verified canonicality. |
| G2 | 24 h detect-only shadow, logging the exact-quoted net$ per trigger. **Positive-net count > 0 at ≥ $1k size, or lane 4 is retired.** |
| G3 | Live with gas-aware `minProfit` and a $ cap. |

**Honest prior:** sections 1 and 2 of [01](01-engine-log-and-onchain-autopsy.md) and the Nov 19 Base backrun probe both point to G2 likely failing on blue chips. The universe upgrade is worth building only because G2 is cheap (detect-only) and is the first measurement of the long tail. If G2 fails, retire lane 4 and give its RPC budget to the liquidation lanes.

## 5. MCP feedback (for the flashloan MCP maintainers, i.e. us)

1. `get_watchlist_v1` and `movers v2` mark 100% of pools `CANONICALITY_UNVERIFIED`. That makes both tools return empty results. The verification step looks broken, not strict.
2. On Base, every discovery source returned `INVALID_RESPONSE`, which suggests an upstream fetch failure.
3. `onchain.pool_created` returned `RPC_REJECTED` on Arbitrum.
4. Ingest, solve and simulate are limited to 4 reviewed Arb/Base V3 pools, so the "proven sizing" path cannot cover any token the discovery returns.
