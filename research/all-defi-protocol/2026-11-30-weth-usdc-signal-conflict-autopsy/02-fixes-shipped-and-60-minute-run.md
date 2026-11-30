# 02 — Fixes shipped (F1–F3) and the 60-minute SIMULATE run

The owner asked for every next step from [01](01-weth-usdc-signal-conflict-autopsy.md) § 6, across all pairs and not only WETH/USDC.

## Code changes (local, not deployed anywhere)

| Fix | File | Change |
|---|---|---|
| **F1 depth/gas gate, all pairs** | `scripts/lib/dex-arbitrage-profit.ts` | `boundTwoPoolProfit()` gives a closed-form bound for any two-pool route: optimal size `Δ* = g/20000 · DA·DB/(DA+DB)` and maximum gross `Δ*·g/20000`. D is the flash token's virtual reserve: `L·√P` or `L/√P` for CL and Algebra pools, the reserve itself for constant-product pools. `readEthUsd()` adds a 60 s cached Chainlink read. |
| F1 wiring | `scripts/lib/dex-arbitrage-scanner.ts` | All 16 two-pool opportunities now carry `pools` refs. A new `sizeLadder()` runs before any `simulateContract`. If 2× the bound is below gas it logs `DEX ARB DEPTH GATE` and sends no simulation. Otherwise the ladder is `[Δ*, Δ*/2]`. Curve and multi-hop routes keep the old ladder. |
| **F2 telemetry** | scanner + `scripts/unified-alpha-engine.ts` | Scanner `stats` counts each stage: depthRejected, simReverted, simPassed, proofRejected, submitted, sendFailed. The heartbeat now shows `dexArb.funnel`; the misleading `simulationsPassed` is gone. A shared `handleSimFailures()` replaces two duplicated tails, logs every ladder rung and pauses pairs with the real reason. The gas-floor skip and the lane's outer `catch` are now counted and logged, throttled. |
| Watcher bug | `unified-alpha-engine.ts` | The swap watcher listened to the USDC **token** address, which never emits `Swap`. It now watches the Uni v3 ARB/USDC 500 pool. |
| **Fee bug found by the run** | scanner | Base VIRTUAL/WETH assumed Aerodrome charges 0.30%. Aerodrome's fee lookup returns `getFee(0x21594b99…, false) = 100`, i.e. **1.00%**, so "+19 bps net" was really about −51 bps. Friction is now 105 bps. The other four Aerodrome pools really are 30 bps, and the Graduation scanner already used 105. |

**Bound validation.** On Arb WETH/USDC the bound was $0.0008 at a $5.5 trade. The exact QuoterV2 peak was $0.0003 at $1. The bound errs generous, so it never wrongly rejects. It scales with g², so a 10 bps net gap on the same pools gives an 11× larger bound.

**Typecheck.** `tsc --strict` reports 0 errors in the scanner and the profit module. The engine's 16 errors are all on pre-existing lines outside the edited regions (liquidation and UniswapX paths).

## F3 — 60-minute run

Run: 02:58:25Z → 03:58:25Z on Nov 30, with `DW_EXECUTION=simulate`. The sim guard printed `mode=SIMULATE … no transaction or order will leave this machine`.

| Metric | Value |
|---|---|
| Uptime / cycles / restarts | 3,570 s / 574 / 0 |
| Tick gaps flagged (`oppsDetected`) | 785 |
| Depth-gate rejections (no simulation sent) | 26 (Arb WETH/USDC 9, Arb ARB/USDC 7, Base AERO/USDC 3, Base VIRTUAL/WETH 1, and others in pauses) |
| Simulated, every rung reverted | 7 (all Base VIRTUAL/WETH, `InsufficientProfit(0, 0)`, explained by the fee bug above) |
| Sim passed / proof rejected / submitted | 0 / 0 / 0 |
| Lane errors / gas-floor skips | 0 / 0 |
| Liquidation lane | 32 insolvency flags, 29 `REGISTRY PRUNED` quarantines, 0 Morpho sim reverts (the Nov 29 log had 172 `position is healthy` reverts) |
| UniswapX / relayer | 1 order seen, 0 fills; 241 Across intents audited, 35 netting matches, 0 fills |

Every depth-gate line showed a maximum gross of $0.00006–$0.006 against gas of $0.015–$0.033. The engine's 0 is now explained in the log line itself, with no simulation spent.

## What is still not built

**F4, an event-driven backrun into deep pools, is not built.** The existing swap watcher uses HTTP `watchEvent`, which polls `getLogs` every few seconds. It is not a sequencer feed, so wiring more triggers to it would still be a poller, and the Nov 22 census put pollers at about $0. A real F4 needs a WebSocket or sequencer-feed subscription, deep-pool and aggregator legs, and same-block submission. That is a new lane and needs an owner decision and design.

## Comms audit

None. No external writes; the run was SIMULATE only.
