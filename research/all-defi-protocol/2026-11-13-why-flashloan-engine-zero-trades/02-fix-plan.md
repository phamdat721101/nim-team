# 02 — Fix plan, ordered by impact

| # | Fix | Why it matters | Where | Risk |
|---|---|---|---|---|
| 1 | **Point the liquidation lane at Robinhood Morpho**: add 4663 to the target query and include the stock-collateral markets (LLTV 0.625) | It's the only measured first-come, high-incentive lane (NVDA +$20,742 at $0.29 gas) | `fetchScaledMorphoPositions` | none (read side) |
| 2 | **Stop dropping crossed positions**: index borrowers by market, not by an HF band, and recompute HF **on-chain** at every oracle-feed update (`RH* / USD` feeds) and on every block for near-threshold positions | Today a position vanishes from the list exactly when it becomes actionable | new watcher, reusing the daemon's accrual math | none (read side) |
| 3 | **Persist a shadow ledger**: for every "would liquidate" event, record our detection time vs the actual winner's tx (block, index, gas, liquidator) | Measures win-rate feasibility before any spend | new JSONL output | none |
| 4 | **Remove synthetic lanes** (Robinhood D6, intent suite, hardcoded whales) or label their output `SYNTHETIC` | They make the console look busy and hide that nothing real is happening | sentinel | none |
| 5 | **Split the daemon**: one process per lane, with no `Promise.all` coupling, errors logged rather than swallowed, and logs on disk | Latency and diagnosability | sentinel | low |
| 6 | **Engine hygiene**: `npm ci` in the skill (restores `@mysten/sui`); bidirectional per-pool tax probe; connect `cycle-watch` → `acceptance` with a lane-specific floor | Prevents false positives (NET) and makes the finder usable | flashloan skill | needs owner OK (repo has local edits) |
| 7 | **Latency**: run the Robinhood watcher on a host near the sequencer (target < 20 ms RTT) | First-come races are decided in ~100 ms | infrastructure | cost |
| 8 | **Go live** only after a positive shadow verdict: small liquidator contract (`onMorphoLiquidate` callback, owner-only, holds nothing between trades), capped gas budget | — | new contract | **explicit owner approval** |

**Not recommended:** lowering profit floors or "forcing" trades on the current lanes. The measurements show those lanes are either auction-won or worth ≈ $0, so forcing only converts gas into losses.
