# 02 — Why the engine doesn't hit trades, and the integration upgrade

## 2.1 The send path as it exists

`src/evm/acceptance.ts` → `runAcceptance(config, envFile)`:

```
loop rounds (pollIntervalMs):
  readEvmAnalyticsSnapshot(config.pools)        ← fixed 2–6 pools from a config file
  pin price feeds and code; price via Chainlink; stablecoin depeg guard
  enumerateSimpleProfitCycles(pools, profitAsset) (≤6 pools, chains 8453/4663 only)
  prepareArbitrumTrade → LiquidityRuntime.run(mode:'auto', stepTimeoutMs:15000)
     sign → state.pending persisted → beforeBroadcast → send → reconcile receipt (reorg check)
  threshold = acceptanceThreshold(minProfitUsd ?? 10, gasSigmaK, bidShareBps)
```

Safety is strong: pinned code, persisted pending state, reorg halt, budget caps. **Reach and speed are weak.** The good finder (`cycle-watch`: 89 pools, v4 quotes, splits, NativeV4) never hands a candidate to this sender.

## 2.2 The race the sender would have to win (measured)

Robinhood, blocks 112,670,900–965 (SPY/USDG v4 cluster):

| Block | Tx | What happened |
|---|---|---|
| 910 | `0xbfe7…` → router `0xbb61…` | Retail sells $163 SPY into the 1 bps pool, which opens the window |
| **911** (idx 33) | **`0x788b…` → contract `0x8b73…4c87`** | Sells $179 SPY into the dynamic-fee pool and buys $179 on the 1 bps pool: the backrun. Priority fee 1 wei, gas 137,023, fee ≈ 0.0000029 ETH (~$0.008) |
| 912 | another retail sell | Re-opens the window |

The competitor made 10 txs across 11 pools in the last hour, so it is active but not saturating. RPC round trip from this machine to `rpc.mainnet.chain.robinhood.com`: **260–272 ms** (5 samples), about 2.6 blocks before a new block is even seen. Robinhood is an Arbitrum Orbit chain, where ordering is effectively first-come at the sequencer, so arrival latency beats priority fee. (Whether Robinhood runs Timeboost-style express lanes was not verified.)

Scripts: [`winners.mts`](./evidence/scripts/winners.mts), [`comp.mts`](./evidence/scripts/comp.mts).

## 2.3 Upgrade: one event-driven pipeline

```
[ingest]  Swap logs (PoolManager topic1 ∈ cluster ids; v3/solidly pool addresses), via ws or per-block poll
   │       host colocated near the sequencer region; target < 20 ms RTT
[state]   incremental per-pool state (slot0/liquidity/ticks) updated from the Swap log itself
   │       (sqrtPriceX96, liquidity and tick are in the event) → no re-read for the trigger pool
[find]    cycle-watch evaluateCycle restricted to the touched cluster (≈10–20 exact quotes)
   │       fold seed → refine → split; v4 hooks via V4StateQuoter
[admit]   lane policy: floor (owner-set, e.g. $0.05 net of measured gas), hook allowlist,
   │       stock token controls (paused / isBlocked(executor|pool)), token-behavior OK
[encode]  allocation-plan/1 → codec chosen by deployed capability
   │       (evm-native-v4/1 for v4-only, erc20-portable-split/1 when v3/Ramses legs are present)
[prove]   executor eth_call at head with the exact calldata (measuredGas) — same call, no re-quote
[send]    pre-signed nonce lane; one in-flight tx; minOut = quoted out, so a lost race reverts cheaply
[record]  acceptance journal + realized P&L + "who won the block" for every attempt (shadow and live)
```

Reuse, don't add (WR-04): `cycle-watch.ts` (find), `acceptance.ts` journal/budget/reconcile (record), `deployment.ts` manifests (encode), and `pool-universe.ts` `measureCycleGas` (prove). The new code is the event ingester and a `candidate → acceptance` adapter that skips `readEvmAnalyticsSnapshot` for already-proven state.

## 2.4 Order of work

| Step | Output | Gate |
|---|---|---|
| 0 | Fix the install (`npm ci` in the skill, restoring `@mysten/sui`) | Owner ok (the repo has local `package.json` edits) |
| 1 | Event ingester + cluster evaluator, **shadow mode**: log would-send, then record the next block's actual winner | none (read-only) |
| 2 | Stock-aware `token-behavior` branch | tests |
| 3 | Adapter: cycle-watch candidate → acceptance journal (no send) | tests + EDGE fixtures |
| 4 | ≥ 1 trading day of shadow data: measured hit rate vs `0x8b73…`, latency histogram | review |
| 5 | Colocated host; live with floor and budget caps | **explicit owner approval** + positive shadow verdict |

KPI: `would-win rate = shadow attempts whose eth_call at block b+1 still pays ÷ windows`. Stop the lane if it stays below about 6%, the break-even win rate at $0.008 gas against the measured window values ([03](./03-one-dollar-to-five-thousand.md)).
