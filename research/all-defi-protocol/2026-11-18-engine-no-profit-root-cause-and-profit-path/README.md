# 2026-11-18 — Engine no-profit root cause and profit path

**Topic:** [all-defi-protocol](../README.md) · **Builds on:** [Nov 17 log forensics](../2026-11-17-engine-log-forensics-and-stock-flashloan-arb-feasibility/00-tldr.md), [Nov 16 log vs ground truth](../2026-11-16-why-no-potential-log-vs-ground-truth/) · **Corrects:** [Nov 18 missed-trades audit](../2026-11-18-yesterday-missed-trades-audit-and-engine-upgrades/00-tldr.md) (cause and $ of the yoUSD misses)

## Headline takeaways

- Only **$67.43 gross (~$21 net)** of Morpho liquidations happened on Base, Arbitrum and Robinhood in 27 h.
- **83% of it ($56.22) happened while the Mac was asleep.**
- The single awake opportunity, Robinhood COIN at $11.20, was taken **in the oracle-update block**. The backrunner's `liquidate` call also always reverts with `inconsistent input` (proven by `eth_call`).
- Base liquidations are gas auctions in which winners net between −$8 and +$8 per hit.
- Profit path:
  - First, make the engine always on.
  - Then build a zero-capital Robinhood stock backrunner that is fast enough to land in the oracle's block, using an `onMorphoLiquidate` callback.
  - Then add an interest-accruing HF forecast for yoUSD with a capped gas bid.
  - Shut off the zombie, SPY micro-arb and relayer flash-fill lanes.

## Files

| File | Content |
|---|---|
| [00-tldr.md](00-tldr.md) | Ranked causes, correction, profit path |
| [01-evidence.md](01-evidence.md) | Log classification, ground-truth table, host-sleep mapping, COIN same-block proof, code defects with file:line |
| [02-profit-paths.md](02-profit-paths.md) | 4-state matrix (context · signals · impact · build-with-products) and ordered moves |
| [03-operational-upgrade-execution-plan.md](03-operational-upgrade-execution-plan.md) | Operational upgrade execution plan: from zero profit to high-probability execution |
| [04-unified-single-script-engine-architecture.md](04-unified-single-script-engine-architecture.md) | Unified single-script engine architecture: consolidating 4 daemons into 1 high-performance process |
| [05-unified-engine-reaudit.md](05-unified-engine-reaudit.md) | Re-audit of the live unified engine: 5 fixes verified, 9 remaining/new blockers (0 USDG + no callback on RH, static Base HF, repaidShares=1, Arb unscanned, 5-min caffeinate) |
| [06-zero-capital-rh-executor.md](06-zero-capital-rh-executor.md) | MorphoV4LiquidationExecutor (Morpho liquidate callback → v4 swap): fork-proven 0 → 12.44 USDG with zero operator balance; engine wiring + sleep-safe resume |
| [07-yesterday-missed-trades-and-instant-profit-upgrade.md](07-yesterday-missed-trades-and-instant-profit-upgrade.md) | Forensic audit: missed trades yesterday (0 Morpho, 7 Aave v3 on Arbitrum with $98.50 net profit); Aave v3 registry expansion and Arbitrum multicall activation |
| [08-aave-v3-arbitrum-upgrade-implementation.md](08-aave-v3-arbitrum-upgrade-implementation.md) | Complete implementation & deployment guide for Aave v3 Arbitrum zero-capital flash liquidation pipeline in unified-alpha-engine |
| [09-morning-relayer-fill-execution-and-usdc-seeding.md](09-morning-relayer-fill-execution-and-usdc-seeding.md) | Morning relayer fill execution: on-chain $1.06 USDC seeding on Base, dual SpokePool ingestion, and live fillV3Relay wiring |
| [10-crosslayer-stablecoin-fill-proof-and-four-stages.md](10-crosslayer-stablecoin-fill-proof-and-four-stages.md) | Cross-layer stablecoin fill proof: live 4-stage execution (Arbitrum One -> Base Mainnet) with confirmed on-chain receipts (0x9ce6081b... & 0xfcbaf21c...) |
| [evidence/](evidence/) | Morpho query script + raw JSON, pmset sleep/wake events |

## Proposed learnings (provisional, owner approval required)

1. Before attributing a missed liquidation to code, map it against `pmset` Sleep/DarkWake. On Nov 18, the yoUSD misses had been blamed on a code bug.
2. On Base, compute the winner's net from the receipt's `effectiveGasPrice` and the live ETH price. The gross bonus alone is not the opportunity.
3. A Morpho `liquidate` call needs exactly one of `seizedAssets` and `repaidShares` to be non-zero.

## Locked sentence

*"The flashloan engine has made nothing for two reasons. The quiet-day liquidation market across Base, Arbitrum and Robinhood was worth only about $21 net in 27 hours, and the engine was asleep for 83% of it. The one opportunity it was awake for, a Robinhood COIN liquidation, needed a same-block strike that its never-valid calldata could not have made."*
