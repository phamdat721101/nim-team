# Flashloan lesson graph and next-scan decision support

## Purpose and authority

This extends today's [42-receipt audit](./01-history-performance-and-routes.md) with structured nim-memory lessons and a bounded read-only Arbitrum scan. Historical observations can be retrieved as evidence. Suggested selection changes remain provisional, and no new trading procedure or execution rule is activated. The user authorized read-only scanning; this session does not sign or broadcast.

## Lessons extracted from the trade history

| Lesson | Cited observation | Relevance when reviewing a new signal |
|---|---|---|
| Gas-adjusted economics | ARB-R28/R29/R34 all swept WETH but lost after gas | Positive token output alone cannot establish positive operator economics |
| Borrow utilization | Each new Arbitrum trade borrowed 45 WETH and initially deployed only 0.0001 WETH | Financing notional is different from liquidity consumed and expected dollar profit |
| Native operation expansion | SUI-R27/R30/R31 each had twelve router conversions; R27 includes a redemption | Aggregator calls, native swaps and redemptions are different counts |
| State freshness and warm-up | The saved R22 journal has 20 warm-up frames and predates R34 by 362,831 blocks | Historical tick/label evidence cannot supply a current entry state |
| Negative marginal branches | R23's rETH branch lost before gas despite positive aggregate WETH surplus | A positive combined route can contain a harmful branch |
| Quote versus realization | R24's 895,676 MIST saved claimed gain became 225,182 MIST actual surplus | Quote capture and source age need measurement; hypothetical output is not a fill |
| Permission versus flow | R22's forty allowance observations were snapshots, not forty Approval events | An allowance does not identify an imminent pool/direction/input |
| Asset novelty versus edge | Fresh target filters still introduced reused intermediate assets and losing routes | Freshness is a candidate-universe constraint, not proof of a price advantage |

Sources: [new effects and accounting](./evidence/new-rounds.json), [today's history](./01-history-performance-and-routes.md), [today's Level-2 analysis](./02-level2-entry-and-approval-analysis.md), [R22–R26 audit](../2026-10-19/05-round22-26-performance-and-routes.md), [prior tick/approval audit](../2026-10-19/06-level2-tick-map-and-approval-evidence.md). Earlier round results remain in the linked daily audit chain; no lifetime P&L or all-wallet coverage is inferred.

## What constitutes a useful signal candidate

The following is a **proposed experiment**, not an approved production procedure. Current state changes and pool activity can trigger research; a full exact executor simulation and existing admission controls determine whether the resulting candidate is executable.

| Research trigger | Evidence needed before further consideration | Common false positive |
|---|---|---|
| Cross-venue price dislocation after a swap | Same asset identities; canonical state for every pool; executable depth, fees and amount-aware output | Tick gap exceeds fees but the available size earns less than gas |
| Liquidity added/removed or an initialized boundary crossed | Updated bitmap/ticks or full reserve model; adapter and fee semantics | Raw L or TVL treated as comparable executable dollar depth |
| Aave/Morpho account approaching eligibility | Protocol health/eligibility, debt/collateral, block binding and executable collateral exit | A watch-list account treated as a profitable liquidation |
| Short/deep-hub/split routing alternatives | Matched total deployed input and state; complete ordered route simulation | More hops assumed to reduce total cost; shared pools independently quoted |
| Allowance or external-book change | Permission and current balance separate from attributed realized flow; reconciled source timing | Approval treated as guaranteed volume; provisional feed treated as canonical |

An economic comparison needs `final settlement output − initial deployed input − financing/routing costs − external execution costs`, without double-counting fees or gas already present in sender deltas. Size is a search variable. A small size may preserve gross edge but fail after gas; a larger size may cross ticks and erase the edge. Borrow size should not substitute for deployed-size optimization. No fixed profitable size or universal spread threshold is established by the audit.

## Read-only scan scope

The installed flashloan package supplies protocol discovery and the exact within-range CLMM arithmetic. A separate local adapter captures three WETH/USDT0 watchlist pools at a recent block, verifies asset identity and runtime-code presence, records bitmap words and nearest initialized boundaries, and screens directed pairs over six input sizes. A quote that reaches an uncovered initialized boundary is blocked rather than extrapolated. A gross-positive quote still lacks full executor gas, financing, repayment and admission evidence.

The package protocol scanner runs once over approximately 1,200 recent blocks for Aave/Morpho and Uni/Pancake factory events. This is a bounded discovery universe; accounts absent from its event window are not covered. Protocol entity reads may use latest state rather than the envelope's finality-offset block, so its labels cannot substitute for exact execution-state simulation. No ongoing monitor or Sui scan is configured.

Outputs and collection timestamps are in [scan-summary.json](./evidence/signal-memory/scan-summary.json), [installed-scanner.json](./evidence/signal-memory/installed-scanner.json), [pool-snapshots.json](./evidence/signal-memory/pool-snapshots.json), [recent-swaps.json](./evidence/signal-memory/recent-swaps.json), and [bounded-route-quotes.json](./evidence/signal-memory/bounded-route-quotes.json). The observed result is reported separately in [12-current-scan-result.md](./12-current-scan-result.md).

## How the next agent retrieves useful evidence

The companion [recall request](./evidence/signal-memory/recall-request.json) declares intent, action, tool, identifiers, paths and stack. Run from the workspace root:

```sh
nim-skill memory lessons recall --input openx-flashloan/daily-reports/2026-10-20/evidence/signal-memory/recall-request.json
nim-skill memory graph-query --input openx-flashloan/daily-reports/2026-10-20/evidence/signal-memory/graph-request.json
nim-skill memory hydrate-records --input openx-flashloan/daily-reports/2026-10-20/evidence/signal-memory/hydrate-request.json
```

The tested path is **intent/identifier-aware recall → bounded support/related graph → hydrate exact record versions and source citations**. The saved requests pin the validation snapshot; a future round must repeat recall at the current snapshot before creating a new version-bound hydrate request. Retrieval is advisory. Inspect applicability, counterexamples, omitted records, unknown preconditions and provisional status; a retrieved lesson is neither proof of a fresh signal nor permission to send.

The stable prefix contains task rules and approved procedure headers. Retrieved source text is appended as bounded dynamic context; credential-shaped metadata is not flattened into prompts. Local verification-cache keys bind evidence identity; final delivery uses fresh check records. Provider prompt-cache savings and future trading performance are unmeasured.

## Next-round evidence and owner review

Use the existing [agent worksheet](./03-next-round-agent-sheet.md) and [strategy comparison CSV](./09-strategy-comparison.csv). Capture all scanned/rejected signals, stage timestamps, state identities, size ladder, exact native operation expansion, branch marginal economics, quoted and actual outputs, fees/gas, and later outcomes. Those observations can test whether event-triggered scanning and full-cost selection improve results over resting-gap or novelty-only searches.

Owner review is required before promoting the proposed scan/selection experiment into an execution procedure or changing thresholds, limits or signing policy. The evidence pack can be reviewed now; no owner approval is fabricated in memory.

## Locked sentence

Retrieve historical failures to test the current candidate, then require fresh state and complete economics; a remembered lesson or detected event does not establish a profitable trade.
