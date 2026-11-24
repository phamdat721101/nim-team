# History, strategy, routes and hop decisions

## Saved progression and audit scope

The [October 25 working-history index](../2026-10-25/evidence/working-log-index.json) and [source manifest](../2026-10-25/evidence/source-manifest.json) inventory saved reports, not necessarily all private work. The historical progression in the [audited synthesis](../2026-10-25/01-history-strategy-and-routes.md) covers external forensics, Morpho two-pool cycles, multi-asset splits, liquidation and triangular searches, Sui flash/AMM/CLOB routes, Level-2 snapshots and repeated larger-size tests. Recent saved work adds evidence-first pool inventory, bounded tick-map models and a Base R77 solver run. Round numbers overlap across chains and cannot be summed without identity and deduplication.

## What actually traded

| Evidence | Route / rationale | Economic result and limitation |
| --- | --- | --- |
| Arbitrum A-02 | USDC → ARB via Pancake V3 → USDC via Camelot V3; Morpho funding; two swaps, two pools. | [Audited row](../2026-10-16/rounds.csv): 5 USDC borrowed, 0.000339 USDC trading surplus, estimated net −$0.023672 after gas. Receipt identity in row. |
| Arbitrum A-06 | Two branches: WETH → ARB → WETH and WETH → USDT0 → WETH; four swaps. | Same table: 40 WETH borrowed, only about $0.50 deployed; tiny token surplus, estimated −$0.033046 after gas. Loan size is not traded notional. |
| Arbitrum E-R1 / E-R9 | Reverse swaps through the same pool, funded with operator assets. | [E-R1](../2026-10-16/rounds.csv), [E-R9](../2026-10-17/rounds.csv): prefund subtraction exposes negative trade P&L despite a positive sweep. E-R9's on-chain reads do not validate its profit claim. |
| Global SUI-R27 | SUI → CERT → USDC → US → USDC → JUG_SUI → SUI and SUI → SWARM_NETWORK_TOKEN → USDC → FL_SUI → USDC → DEEP → SUI. | [Prior audit](../2026-10-25/01-history-strategy-and-routes.md): eleven swaps plus redemption, +955,024 MIST sender change including gas rebate. This is not a complete multi-asset USD profit attribution. |
| Global ARB-R28 | WETH → USDC.e → WETH and WETH → ARB → WETH. | Same audit reports four swaps and −16,154,866,531,350 wei ETH/WETH equivalent. |

Other reported strategies include two-pool spatial arbitrage, parallel splits, triangular routes, correlated/staking-asset corridors, liquidations and Sui DeepBook/AMM combinations. Distinguish *searched*, *modeled*, *simulated*, *submitted* and *receipt-reconciled*. No matched dataset here establishes a global strategy winner or prospective win rate.

## Candidate design and asset selection

For the saved Base WETH/USDC experiment, a lender provides the input asset; an atomic route swaps through one fee-tier pool then returns through another and repays principal plus lender fee. Buy/sell direction follows the actual price orientation **after** the triggering event, not a fixed venue label. WETH and native USDC were useful anchor candidates because pools, lenders, price references and executor support were available for the captured state. They are not proven uniquely best; newly discovered assets need exact address/issuer, decimals, transfer behavior, reliable liquidity, route connectivity, lender support and trustworthy quotes. A token mover or a pool listing alone establishes none of these. Distinguish native USDC from bridged assets.

Selection should compare executable net output at common input, state and cost assumptions: direct two-pool, indirect triangle/hub and independent-venue split. Rank after pool fees embedded in quotes, then lender premium, gas/L1 data, relay and token costs once. Preserve the no-op option. A funding source must be available and its callback and same-pool lock restrictions must be compatible with the route.

## Can an extra hop reduce slippage?

Yes: a deeper indirect path can yield a better final output for the same input. It also adds fees, gas, token risk, tick crossings and failure points. Its value is `net output(indirect) − net output(reference)`, measured on the same block and amount. Price impact is movement caused by the trade; execution slippage is quote-to-fill deterioration. They are different.

Hop count depends on asset connectivity, each pool's fee and depth over the *actual* amount, direction, initialized tick coverage, gas and chain costs, route adapter support, lender locks, shared-pool state and execution deadline. Record per-branch hops, total swaps and hidden aggregator operations separately. A serial split through the same pools does not create independent liquidity; simulate sequential shared-state changes and rounding. Compare split allocations across genuinely independent depth, with bounded search and its termination. The Oct 28 report's assertion that extra hops can never help the dislocated leg is an unproven generalization, not a rule.

**Locked sentence:** Add a hop only when the fully simulated alternative improves net outcome under the same state and risk policy.
