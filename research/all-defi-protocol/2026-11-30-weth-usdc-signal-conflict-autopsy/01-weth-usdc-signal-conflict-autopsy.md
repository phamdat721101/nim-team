# 01 — Why a WETH/USDC "hit" exists while the engine reports 0 signals

Window: `scripts/logs/unified-alpha-engine.log`, Nov 20 → Nov 29 14:51Z (last run). Live probe: Arbitrum blocks 528,717,089 and 528,717,495 (Nov 30 ≈02:10Z). All reads are read-only.

## 1. Context — what ran

- The engine was up **17 %** of Nov 28 and **36 %** of Nov 29 (10-minute buckets with any log line). On Nov 29 it was **restarted 8 times in 2 h** (12:56Z → 14:45Z), and every restart resets the heartbeat counters.
- **The code on disk is not the code in the log.** `dex-arbitrage-scanner.ts`, `unified-alpha-engine.ts` and `dex-arbitrage-profit.ts` were modified at Nov 29 16:54Z, about 2 h after the last run. `dex-arbitrage-profit.ts` is untracked. Every log line below came from the committed path (`8e3f8cb`): simulate at a pinned block, then `writeContract(sim.request)`. The new measured-proof path has **never run**.
- The Arbitrum operator `0xc75aAeBD…270a` holds 0.0000142 ETH (≈$0.023), enough gas for one or two sends.

## 2. Signals — the WETH/USDC funnel from the log

| Stage | Count | Evidence |
|---|---|---|
| `TRADE STRIKE EVAL Arb: WETH/USDC` (Nov 27–29) | 481 | 144 + 69 + 268 |
| Net bps on those evals | +2 (213), +3 (157), +4 (88), +5…+16 (23) | Always integers, because net = `|tickU100 − tickP100| − 2` |
| Preflight reverts (logged, throttled to 1 per 30 s) | 139 × `Error(Too little received)` | Round trip returned less than the flash amount |
| Sim passes, ever, on WETH/USDC | 2 | Arb $25 (Nov 27 05:11:53Z, "EstGross $0.022"); Base $125 (Nov 29 13:22:33Z) |
| Broadcasts after those passes | 2 failed, 0 landed | Arb: revert `0x8c51c63a` = `SafeApproveFailed()`; Base: `Transaction creation failed.` |
| Receipt-ledger WETH/USDC profit | $0 | `defi-workspace/state/ledger.jsonl` |

The single workspace `AUTO_EXECUTE` trace (Nov 29 13:22:33Z, Base WETH/USDC, $125) shows how thin the "hit" was. It recorded `actualProfitRaw: ">=0"` and `simDeltas raw "0"`. Its `expectedNetMicroUsd 23353` (≈$0.023) is netBps × notional, an estimate rather than a measurement.

Across all pairs the log has 721 `DEX ARB SIM PASSED` lines (718 Arbitrum, 3 Base) and 69 `BROADCAST FAILED` lines: ARB/WETH 37, ARB/USDC 28, WETH/USDC 4. None of these became a profitable receipt.

## 3. Impact — the live probe explains the conflict

Pool state at block 528,717,089:

| Pool | Tick | In-range liquidity L | vs U100 |
|---|---|---|---|
| Uni v3 WETH/USDC fee 100 `0x6f38e884` (engine buy/sell leg) | −202,231 | 1.08e15 | 1× |
| Pancake v3 WETH/USDC fee 100 `0x7fCDC354` (engine buy/sell leg) | −202,226 | 2.45e15 | 2.3× |
| Uni v3 WETH/USDC fee 500 `0xC6962004` (not an engine leg) | −202,229 | 9.08e17 | **840×** |

That 5-tick gap is exactly what the engine logs as "Net +3 bps". Exact QuoterV2 round trips (USDC → WETH → USDC) at the same block:

| Size | U100→P100 | Best other route |
|---|---|---|
| $1 | **+3.15 bps (+$0.0003)** | −3.4 bps |
| $10 | +0.20 bps (+$0.00002) | −4.3 bps |
| $125 | −37 bps (−$0.47) | −16 bps (U500→P100) |
| $500 (engine's logged size) | −158 bps (−$7.90) | −45 bps |
| $1,000 | −317 bps (−$31.69) | −69 bps |

At the second block (528,717,495) the best case was +$0.000046 at $1 and turned negative above $2. Gas is 0.02 gwei × 300–480k gas ≈ $0.010–0.016 at ETH ≈ $1,650, before the L1 component. The engine uses $0.033 as its hurdle.

**So the agent's small hit is real, and the engine's zero is also correct. They measure different things:**

1. **Size window is empty.** The fee-100 pools hold only a few dollars of depth near the mid price, so profit exists only at about **$0.5–$2**. The engine's ladder (`getFlashSizeLadder`) sets the minimum size to `gasHurdle / netBps`. At 2–3 bps that is **$110–$165**, with an "optimal" size of $250–$412. At those sizes the pool depth gives −37 to −158 bps. The comment promises `xMax = slippage capacity`, but the code never computes it. If it did, it would find xMax ≈ $2 < xMin ≈ $165, so there is no viable size.
2. **"Hit" means different things.** The agent's probes (and the old engine path) count `minProfit = 0` sim success as a hit. That is gross ≥ 0, before gas. At its best size the gross is $0.00005–$0.0003, which is **30–300× below one transaction's gas**. The new path (`proveDexProfit`) correctly requires measured net after gas to reach the policy floor, so it reports 0.
3. **Stale pin.** The old path simulated at block N and then sent `writeContract` against the latest state. On a pool with dollars of depth, same-block searchers realign the price within about one block. Both WETH/USDC sim passes failed at send.
4. **The real retail hit used a different venue.** The verified retail tx [`0xec2a78ca…de69f`](https://arbiscan.io/tx/0xec2a78ca101825640a4f91b0fa49f948fb4052b86757b732c8c49541bb7de69f) (block 528,062,482, index 6, from `0xd3953496`) worked like this:
   - It took a 1,000 USDC Balancer flash loan.
   - It bought 0.597 WETH on pool `0xf639cf21` through a KyberSwap-routed path. That pool is not a V3 pool: `fee()` and `factory()` revert.
   - It sold into the **Uni v3 fee-500** pool `0xC6962004` for 1,000.188 USDC: +$0.188 gross, about +$0.16 net.

   The engine watches neither leg. Its WETH/USDC pair is fee-100 vs fee-100 only. Its `mempoolWatcher` lists `0xaf88d065… (ARB/USDC)`, but that address is the USDC token, not a pool.

## 4. Telemetry defects that make "0 signal" misleading

These are in the scanner and heartbeat code (code lines are from the current disk version):

- The heartbeat's `simulationsPassed` is `dexArbTradesExecuted` (`unified-alpha-engine.ts:2915`), which counts submissions. Sims that pass and then fail to send are invisible.
- `oppsDetected` counts tick gaps, not edge. 53 "opps" and 0 "passed" is the expected output for a pool this thin.
- `TRANSIENT PAUSE … InsufficientProfit(0) reverts` (`dex-arbitrage-scanner.ts:240`) also fires on `Too little received` and any other error. The trigger is `actualProfitRaw === undefined`, so the label misstates the cause.
- Only the last ladder rung's error is logged (`results[results.length - 1]`). Errors from the other sizes are discarded.
- `Arb ETH < 0.000006` skips the broadcast with `continue` and no log line (`unified-alpha-engine.ts:2482`).
- The DEX lane's outer `catch (e) {}` (`unified-alpha-engine.ts:2499`) swallows scan failures.

## 5. Repeated mistake (WR-02)

BM25 recall over `.nim/lessons.jsonl` returns three earlier lessons that describe this same failure:

- `6c4493a1…` (Oct 1): phantom pool liquidity and fee-tier calibration.
- `dex-arb-tick-diff-phantom-spread-20261119`.
- `L-2026-11-28-insufficient-profit-revert-depth-and-fee-disconnect`.

The scanner still triggers on the slot0 tick difference. The lesson was recorded three times but never changed the code.

## 6. Build-with-products — ranked moves

| # | Move | Effect | Cost |
|---|---|---|---|
| F1 | **Retire the Arb WETH/USDC fee-100 pair**, or gate it on an off-chain QuoterV2 round trip over a size grid and require `max(pnl) − gas ≥ floor` before any `simulateContract` | Ends the 481/3 days of RPC simulate spam with an EV of 0. On today's numbers this pair can never clear gas. | Small: one function in `scanArbitrum` |
| F2 | Fix telemetry: separate `simPassed`, `submitted` and `landed` counters; label pause reasons with the real error; log every ladder rung; log the gas-floor skip | Lets "0 signal" be read correctly | Small |
| F3 | Run the **current** proof-path build for ≥ 1 awake hour before judging it | No log evidence exists for the code on disk | Ops only |
| F4 | If WETH/USDC stays a target, the only shape that won in this census is an **event-driven backrun into the deep fee-500 pool** against aggregator or off-V3 venues. That shape is the verified retail tx. | The Nov 22 whole-market census puts this at ≈$2–4/h net for a sequencer-feed backrunner and ≈$0 for a poller. | Large; owner decision. Don't start without a new trigger. |

Evidence script: [`evidence/weth-usdc-roundtrip-probe.sh`](evidence/weth-usdc-roundtrip-probe.sh) (about 70 `eth_call`s, under 1 minute).
