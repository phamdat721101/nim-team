# Can flash-loan-funded stock arbitrage make money? Exact replay of today's open

**Window:** 2026-11-16, 13:00–16:15 UTC (Robinhood blocks 115,779,456–115,889,631), 4,237 swaps on the four SPY/USDG Uniswap v4 pools (1 bps, 5 bps, 30 bps, dynamic-fee hook). Read-only.
**Method:** [`evidence/exact-pair.mts`](./evidence/exact-pair.mts) replays every `Swap` log. After each swap it takes each pool's real `sqrtPriceX96`, active `liquidity` and `fee` and solves the **optimal-size** two-pool round trip with concentrated-liquidity math (in-range, golden-section search up to $50k). A window counts only when profit exceeds gas (~$0.013). Output: [`evidence/spy-cluster-exact-arb-today.txt`](./evidence/spy-cluster-exact-arb-today.txt).

## Result

| Half-hour (UTC) | Swaps | Windows with profit > gas | Net profit | Best window |
|---|---:|---:|---:|---:|
| 13:00–14:29 (pre-market) | 566 | 0 | $0.00 | — |
| **14:30 (bell)** | **2,230** | 14 | $0.14 | $0.04 |
| 15:00 | 731 | 4 | $0.13 | **$0.10** (buy dyn → sell 1 bps, $545 size) |
| 15:30 | 561 | 8 | $0.06 | $0.03 |
| 16:00 | 149 | 0 | $0.00 | — |
| **Total** | 4,237 | **26** | **$0.33** | $0.10 |

- **Optimal trade sizes are $285–$545.** Above that, price impact on the 1 bps pool eats the gap.
- **Correction to my earlier estimate.** [02](./02-us-open-mechanics.md) put the bell at "≈ $10–15" by summing excess basis points linearly. With exact curve math, the whole session is worth **$0.33**.

## Why flash funding doesn't change this
- **Capital is not the constraint, pool curvature is.** The best window needs $545. A flash loan of $3k or $100k only pushes the trade further into price impact.
- **On v4 the loan is free and implicit anyway.** Inside one `unlock`, you swap on pool A, swap on pool B and settle only the net delta, so no separate Morpho/Aave flash loan is needed. Morpho `flashLoan` is also 0-fee (47.8M USDG available, per [Nov 12](../2026-11-12-tokenized-stock-flashloan-ground-truth/00-tldr.md)).
- **Wider routes are worse.** On Nov 12, all 1,574 cycles over 89 stock pools (triangles via SPY, QQQ, NVDA hubs, plus Ramses, Aero and Giga) topped out at −0.77 bps, with the best routes inside this same SPY cluster ([03 measured](../2026-11-12-tokenized-stock-flashloan-ground-truth/03-measured-opportunity.md)).
- **The big structural edges can't be closed atomically.** Weekend gaps, split/dividend `uiMultiplier` changes, and "pool vs oracle" price gaps have no second on-chain venue that has repriced and no permissionless redeem. Capturing them needs inventory and directional risk, not a flash loan.

## Where flash funding *does* pay on stocks: liquidations
The only stock flow in 30 days where flash size mattered was the **Nov 12 NVDA Morpho liquidation: $249k repaid, ≈$20.7k profit**, executed in the same second as the oracle tick ([02 §1](./02-us-open-mechanics.md)). That trade needs a flash loan, since repaying $249k of debt requires $249k, and its edge is the liquidation bonus (12.7–15% at 62.5% LLTV), not a price gap. Today no stock loan is within −13% ([02 §2](./02-us-open-mechanics.md)).

**Flash-funded stock profit = liquidation backruns on oracle ticks.** Pool-to-pool arbitrage among stock tokens is real but worth cents per day.

## The engine's patched v4 lane (edited 14:52 UTC, outside this session)
Since my report, the stub `dislocationBps = 0` was replaced by a real Swap-log price cache over the SPY cluster (`scripts/lib/robinhood-v4-arb-engine.ts`). It now logs `🎯 ACTIONABLE V4 ARBITRAGE` alerts (9 between 14:54 and 16:05 UTC, claiming $0.05–0.23 each). It is still **log-only**: nothing is simulated or sent. Three problems remain:

1. **Linear profit model.** `netProfitUsd = $3,000 × (gap − fees)` ignores price impact. In the replay, the same rule fires **238 times, and 211 of those (89%) are worth ≤ gas** at their exact optimal size. The other 27 are worth a few cents.
2. **Stale-cache repeats.** Prices update only on new swaps, so one gap is re-logged every ~3 s (for example `+0.17 bps` three times at 16:05:22–28).
3. **Wrong pool key for execution.** `buildRobinhoodV4PoolKey(usdg)` still returns fee 3000 / tick spacing 60 / no hook, which doesn't match any SPY cluster pool. Before this lane could ever send, it needs the real keys (1 bps pool: fee 100; dyn pool: hooked key).

The 790 `NVDA +45bps / $150` alerts on Nov 13 come from the earlier synthetic lane, not from market data.

**Fix if kept:** replace the linear model with the in-range CL solver from `exact-pair.mts` (sizing included), dedupe by `(pool pair, last swap block)`, and set the floor to exact profit > gas + margin. Expect a few cents a day; it is mainly useful as a correctness check for the solver used by the liquidation lane.
