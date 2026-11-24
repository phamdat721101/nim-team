# All-round working history, strategy and routes

## Coverage and accounting

The manifest indexes **1298 files / 20,675,446 bytes**, including research round evidence, earlier daily reports, round scripts and the two nim working logs. The structured register contains **51 saved chain-local sessions**. It is a structural inventory plus targeted claim audit, not a claim to have interpreted every line or replayed every transaction. Older raw global rounds and **42 inherited receipt identities** remain separate; do not add these denominators. Receipt list: [inherited identities](../../2026-10-25/06-inherited-receipts.csv). Current audit replays zero receipts and submits zero transactions. Unknown lifetime USD P&L, Sharpe, inclusion rate, win rate and savings remain unknown.

| Phase | Work performed | Route / outcome evidence |
| --- | --- | --- |
| Sep 30–Oct 11 | Morpho pair cycles, liquidation searches, triangles and splits | Historical working logs; borrow/repay and token surplus do not establish net revenue |
| Oct 13–16 | Small two-venue spatial cycles, later large-principal mandates | Prior audit reports four small S1 token-positive trades; retain its gas/accounting limits, no fresh replay here |
| Oct 17 | Tick telemetry and approval scanning | Prior Round 9 correction: claimed +$1.16 became about -$0.06; telemetry is not profit |
| Oct 18–20 | WETH double branches and Sui aggregator cycles | Selected six native balance changes: three Arb negative, two of three Sui positive; not a full strategy hit rate |
| Oct 21–25 | Large borrow, fixed 52/44 allocation, fresh-token/meme rotation, triangles | Saved preflight outcomes; global round IDs differ from chain-local round IDs |
| Oct 26 | Base R64–65, Arb R19–20, Sui R21–22; prompt upgrade; current MCP refresh | Six new saved scenario documents; no native payloads in their force-trade files; fresh MCP state and bounded solver checks in this report |

## Actual historical route shapes

| Identity | Asset path | Native legs / inherited result |
| --- | --- | --- |
| Global ARB R28 | WETH→USDC.e→WETH plus WETH→ARB→WETH | Two branches, four swaps; -16,154,866,531,350 wei equivalent |
| Global ARB R29 | WETH→LINK→WETH plus WETH→AAVE→WETH | Four swaps; -12,922,085,879,692 wei equivalent |
| Global ARB R34 | WETH→wstETH→WETH plus WETH→UNI→WETH | Four swaps; -13,171,757,858,606 wei equivalent |
| Global SUI R27 | SUI→CERT→USDC→US→USDC→JUG_SUI→SUI; SUI→SWARM_NETWORK_TOKEN→USDC→FL_SUI→USDC→DEEP→SUI | Eleven swaps plus redemption; +955,024 MIST sender delta including gas rebate |
| Global SUI R30 | SUI→ALKIMI→WAL→DEEP→NS→USDC→SUI; SUI→DEEP→BUCK→CERT→USDC→DEEP→SUI | Twelve swaps; -3,133,455 MIST |
| Global SUI R31 | SUI→BLUB→FREEBIES→BUCK→CERT→COIN@5d4b3025→SUI; SUI→MYST→USDC→NAVX→CERT→WAL→SUI | Twelve swaps; +152,736 MIST |

The selected three Arb results sum to -42,248,710,269,648 wei equivalent; the selected three Sui results sum to -2,025,695 MIST. These inherited values come from [Oct 25 route audit](../../2026-10-25/01-history-strategy-and-routes.md), not a new valuation or receipt verification. A sender balance change including rebates is not pure trading alpha.

## Six newly audited saved rounds

| Round | Reported resting gap bps | Evidence classification | Source |
| --- | --- | --- | --- |
| base R64 | 13.53 | Native simulation not supplied; no realized P&L | [research/base/2026-10-26-base-round64-force-execution-dynamic-split/evidence/forced-trade-simulation.json](../../../../research/base/2026-10-26-base-round64-force-execution-dynamic-split/evidence/forced-trade-simulation.json) |
| base R65 | 13.53 | Native simulation not supplied; no realized P&L | [research/base/2026-10-26-base-round65-force-execution-dynamic-split/evidence/forced-trade-simulation.json](../../../../research/base/2026-10-26-base-round65-force-execution-dynamic-split/evidence/forced-trade-simulation.json) |
| arbitrum R19 | 4.7238 | Native simulation not supplied; no realized P&L | [research/arbitrum/2026-10-26-arbitrum-round19-force-execution-dynamic-split/evidence/forced-trade-simulation.json](../../../../research/arbitrum/2026-10-26-arbitrum-round19-force-execution-dynamic-split/evidence/forced-trade-simulation.json) |
| arbitrum R20 | 14.5395 | Native simulation not supplied; no realized P&L | [research/arbitrum/2026-10-26-arbitrum-round20-force-execution-dynamic-split/evidence/forced-trade-simulation.json](../../../../research/arbitrum/2026-10-26-arbitrum-round20-force-execution-dynamic-split/evidence/forced-trade-simulation.json) |
| sui R21 | 3.2581 | Native simulation not supplied; no realized P&L | [research/sui/2026-10-26-sui-round21-force-execution-dynamic-split/evidence/forced-trade-simulation.json](../../../../research/sui/2026-10-26-sui-round21-force-execution-dynamic-split/evidence/forced-trade-simulation.json) |
| sui R22 | 3.2581 | Native simulation not supplied; no realized P&L | [research/sui/2026-10-26-sui-round22-force-execution-dynamic-split/evidence/forced-trade-simulation.json](../../../../research/sui/2026-10-26-sui-round22-force-execution-dynamic-split/evidence/forced-trade-simulation.json) |

The six files contain solvency estimates and claimed preflight labels, but no calldata/REVM/PTB result or receipt payload. Their own delivery checklists do not independently prove simulation fidelity. Base R64/R65 reuse the same block 53,117,080; Sui R21/R22 preserve identical prices/splits at different checkpoint IDs. These are not independent wins or fresh strategy discoveries.

**New accounting intervention:** Base R64 records 45 WETH principal, 43.2 active, 1.8 unused, and 43.118208 returned by swaps. If the last field excludes unused principal as named, terminal funds would be 44.918208 and the zero-fee shortfall 0.081792 WETH, rather than reported 1.881792. If it already includes unused funds, the naming/ledger must demonstrate that. This conditional reconciliation is not a corrected realized P&L. Base R65 lacks a native result resolving it. Arb/Sui terminal claims must likewise reconcile unused principal, swap fees, lender fees and gas exactly once. [Machine audit](./evidence/new-round-audit.json).

## Strategy used to seek a trade, and asset choice

The credible candidate is a **distinct-pool closed pair**: borrow USDC → buy WETH in the cheap pool → sell WETH in the expensive pool → repay USDC plus fee. On this review the supported pools are Uniswap v3 5-bp and 30-bp WETH/USDC on Base and Arbitrum. Their full addresses, current state and fee tiers are in [pool sheet](./06-observed-pools.csv). This is a candidate topology, not an executed trade. No solver plan qualified for native simulation in this refresh.

WETH/USDC was selected for address-verified common orientation, two reviewed fee-tier pools, canonical tick-map support, observable depth and USDC lender compatibility. It was not selected for guaranteed alpha. Other historical assets were selected for different reasons: stable/LST relative pricing (peg/redemption risk); SUI aggregator connectivity (hidden native-leg count); governance/meme/equity names under rotation constraints (potentially thin depth and high fees). Token novelty, an anti-honeypot label, or a large loan is not evidence of dislocation. Asset selection needs an executable closing path, token behavior, lender availability and verified state.

## Hops, impact and slippage

Hop count follows graph connectivity, the location of the mispricing, executable depth, fee tiers, tick boundaries, adapter support, gas and settlement asset. A closed pair uses two swaps; a triangle three; two two-hop branches use four swaps, not four sequential hops. An aggregator may hide many native swaps. Count redemption separately and disclose shared pools.

**More hops can reduce price impact** if a deeper indirect path improves net output at the same input and block. Additional hops compound fees, gas, rounding and failure exposure. They do not automatically reduce execution slippage, which is quote-to-fill deterioration; price impact is movement caused by trade size. Test 2-hop, 3-hop and split alternatives on the same state and principal, and accept the extra hop only if differential net output after all incremental costs is positive. The split comparison here is directional acquisition, not a completed arbitrage cycle.

For independent routes, interior optimum allocations equalize marginal output after costs; fixed 52/44 weights are not a solved optimum. Shared pools need sequential state mutation. The current public solver allows at most three routes and four input pools; its reviewed adapters constrain which graph paths can actually be evaluated. Proposed route/principal changes remain reporting hypotheses until owner-approved operational adoption.

## Locked sentence

Evidence class, accounting basis, and state freshness determine what the next agent may conclude.
