# 2026-11-12 — Zero-capital flash-loan strategy map

**Topic:** [`all-defi-protocol`](../README.md) · **Type:** deep-dive (scope expansion) · **Status:** complete (research only; no code changed)

## Headline takeaways

- **No on-chain instant profit is waiting.** Morpho-wide, every HF < 1 position with real debt is bad debt, except one partly liquidated **ynETHx/msETH ($998k debt, HF 0.9717)**, which, once checked ([04](04-ynethx-mseth-aero-metaswap-analysis.md)), turns out to be insolvent at market prices (msETH depeg after Metronome's shortfall; ynETHx 20% below NAV). Atomic liquidation loses about 6% per unit, and Aero MetaSwaps can't help.
- **Viable zero-capital lanes:** liquidations on Morpho, Morpho pre-liquidation, Euler v2, Aave forks on newer chains, and Move chains (Tier A); redemption, PSM, and LLAMMA events (Tier B).
- **Callbacks beat flash loans:** `onMorphoLiquidate`, Euler EVC, and UniswapX `executeWithCallback` need no flash source.
- **The current sentinel renders constants** for Sui V2, Across, Robinhood HIMS, and the whale list. Prior bounty headlines should not be read as reachable profit.
- **First build is the truth layer**, then a universal Morpho liquidator with an exit-route check.

## Files

| File | State | Contents |
|---|---|---|
| [`00-tldr.md`](00-tldr.md) | — | 2-minute summary |
| [`01-strategy-map.md`](01-strategy-map.md) | Context + Impact | Zero-fee flash and callback sources; Tier A/B/C/X lanes; where a solo operator wins; real costs |
| [`02-live-signals.md`](02-live-signals.md) | Signals | Sentinel audit; Morpho HF ≤ 1 scan across chains; Base near-threshold LSTs; external sources |
| [`03-build-plan.md`](03-build-plan.md) | Impact + Build-with-products | P0–P5 build order, kill list, success funnel, OpenX/HyperMove/n-payment/rollover moves |
| [`04-ynethx-mseth-aero-metaswap-analysis.md`](04-ynethx-mseth-aero-metaswap-analysis.md) | Signals + Impact | Why Aero MetaSwaps can't resolve the ynETHx/msETH lead: oracle-vs-market gap, −6% atomic per unit, closed instant redeem, watch triggers |
| [`05-crosschain-intent-multi-protocol-integration.md`](05-crosschain-intent-multi-protocol-integration.md) | Signals + Impact + Build-with-products | 8 integration patterns tested (atomic flash, refinance, cross-chain intents, CoW/RFQ exits, buffer refill); ynETHx exit ceiling ≈12.7 WETH, no user queue; only path = refill-armed Flashbots bundle |
| [`06-sentinel-pipeline-audit.md`](06-sentinel-pipeline-audit.md) | Context + Impact | Running daemon pipeline map (rev 20:34): 8 dimensions, which can send transactions, which are synthetic, 7 structural bottlenecks, fix order |
| [`07-profit-resource-inventory-and-intent-hunting.md`](07-profit-resource-inventory-and-intent-hunting.md) | All 4 states | Every resource the engine could use (flash sources, event feeds, infra) plus live cross-chain intent measurements: Across 1–5.5 bps with a 3 s exclusive relayer, 3,146 stale deBridge orders. Cross-chain fills can't be flash-financed. |

## Related sessions

- [Sui agentic borrow & liquidation strike analysis](../../sui/2026-11-11-sui-agentic-borrow-funding-and-liquidation-strike-analysis/): Vector 2 origin (superseded in part by [02](02-live-signals.md) § 1)
- [Scaled multi-protocol liquidation engine](../2026-11-11-scaled-multi-protocol-liquidation-engine/): bounty figures corrected here
- [Intent bridge solver & cross-chain profit engine](../2026-11-12-intent-bridge-solver-and-crosschain-profit-engine/): Across lane reclassified as C3

## Locked sentence

*"Zero-capital DeFi profit doesn't come from finding money sitting on-chain. It comes from being first when a position predictably crosses its liquidation line on a less-crowded protocol, and the first step is a dashboard that reports zero when there is zero."*
