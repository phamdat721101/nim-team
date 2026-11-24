# 03 — Instant-profit tests on top of Delta's liquidity

## Test 1: Is there arbitrage across the pools of Delta's ladder tokens (NET, PONS)?
- Inventory: 47 NET/PONS pools against USDG/WETH/ETH from MCP discovery. 4 of 19 v4 keys resolved locally; 15 unresolved pools were skipped. [`delta-token-inventory-keyed.json`](./evidence/delta-token-inventory-keyed.json)
- `cycle-watch` exact quotes at block 113,144,775: 25 pools, 182 cycles. **4 "positive" cycles, best +231.8 bps, net +$22.77 at $1,920**: buy NET on the Uniswap v2 NET/USDG pair `0x59f9…5b54` ($329k), sell on Up v3 / Uniswap v4 / Alandale. PONS cycles: −32 to −42 bps. [`delta-cycle.jsonl`](./evidence/delta-cycle.jsonl)
- The engine's token-behavior probe said NET was `OK, 0 bps tax`.

## Test 2: Simulate the buy leg for real (`eth_simulateV1`, nothing sent)
[`simbuy.mts`](./evidence/scripts/simbuy.mts), [`simbuy2.mts`](./evidence/scripts/simbuy2.mts), [`simbuy3.mts`](./evidence/scripts/simbuy3.mts)

| Step | Expected | Actual |
|---|---|---|
| 1,900 USDG into the v2 pair, `swap` out NET | 12.420853 NET | **12.013311 NET received (−3.28%)** |
| 5 NET → Up v3 pool | 5 | 5.000 (no tax) |
| 5 NET → plain wallet | 5 | 5.000 (no tax) |
| 5 NET → v2 pair | 5 | **4.750 (−5% tax)** |

NET charges a **pair-specific tax: about 3.3% when buying from the Uniswap v2 pair and 5% when selling into it**, and nothing elsewhere. The v2 pool's "cheap" price (150.77 vs ≈156.3) is the tax showing through. Gap 2.32% < buy tax 3.28% + fees, so **the "+$22.77" is a false positive**. The real result of that route is a loss of about $40.

## Why the engine was fooled (a code-level finding)
`probeTokenBehavior` in `src/evm/pool-universe.ts:278-305` tests a transfer **from a probe contract** to (a) a plain address and (b) **one** pool per token: `tokenBehaviors` in `cycle-watch.ts` picks the first non-v4 pool holding the token. It never tests:
- transfers **out of** a pool (buys);
- the **specific pools in the route**.

So taxes keyed to one pair pass as `OK`. `V2_APPROX` quotes use reserve math, which doesn't see transfer taxes either.

**Fix (proposed, not applied):**
1. Run the token-behavior probe **per (token, pool) in each candidate route, in both directions**: transfer out of the pool (e.g. `eth_simulateV1` with the pool as sender) and into the pool.
2. Before admitting a route, simulate the actual `swap` of each v2/Solidly leg (as done here) instead of using reserve math alone.
3. Treat any received/sent gap as tax in sizing, and mark the route `TAXED_PAIR` if it isn't priced in.

## Test 3: Keeper-style income from Delta's maintenance functions
`settle` and `harvest` are public but pay the caller nothing ([02](./02-delta-reverse-engineered.md)). There's no instant profit there.

## Verdict
- Delta's liquidity is small, high-fee (0.3–0.9%) and concentrated in its own ecosystem tokens (PONS, NET, memecoins).
- The one large "gap" found is a **tax trap**. Such gaps persist precisely because they aren't real.
- The useful output of this session is the **engine fix**: pair-aware, bidirectional tax checks. Without it, any tax-token pool on any chain will produce false positives that would lose money if sent live.
- A real edge would exist only when the NET gap exceeds about 3.3% plus fees (≈ +1 pp from today's level) after a large trade on the untaxed pools. Watching for that is possible, but tiny and speculative.
