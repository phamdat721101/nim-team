# Flashloan daily evidence through R48

The latest reviewed artifact is R48 on Robinhood. Thirteen new round folders, R36–R48, report blocked execution. There are 45 saved loop records across R40–R48; these are observations in files, not 45 verified attempts or eligible opportunities. No new receipt/effects identity was independently checked in this session. The inherited checked-identity ledger remains 42, with its original limitations.

The previous six-receipt audit found Arbitrum R28/R29/R34 economic changes totaling **−42,248,710,269,648 wei ETH/WETH equivalent** and Sui R27/R30/R31 native sender changes totaling **−2,025,695 MIST**. Two of those six had positive native economic change. Those are historical selected-sample results, not today's returns or a lifetime opportunity win rate. [Accounting and raw references](../2026-10-20/01-history-performance-and-routes.md).

R46–R48 economic “simulations” are fixed source constants; R48's −$19.90 three-hop, −$14.50 split and −$45,400.77 large-allocation values are assumptions. Its +$48.49/+ $3,950.09 liquidation scenarios are also assumptions. No eligible borrower or liquidation calldata appears in that calculation. The success branch assigns `BROADCAST_SUCCESS` without broadcasting. [Source, lines 225–337](../../round48-robinhood-level2-scan/round48-robinhood-autonomous-loop.ts).

R41–R45 read some pool state and quote some corridors, but catch failures into numeric deficits and mix measured estimates with fixed scenarios. R45 has DOLA liquidity recorded as zero and a −$19.80 fallback; this is not a measured loss. Calls lack an explicit common block parameter in the inspected sections. Spot ticks and raw liquidity do not establish a full tick map or an actionable entry range.

The best preserved bitmap evidence used here remains the October 20 Arbitrum capture: three pools, 211 recent swaps, 36 directed route-size cases, zero gross-positive cases, thirteen nonpositive cases and 23 blocked by coverage. It is historical and bounded. R22's earlier twenty `WINDOW_WARMUP` frames include three `ASK_HEAVY` labels; those do not validate predictive flow. Forty allowance snapshots are not forty Approval events. [Level-2 analysis](./02-level2-pools-ticks-and-approvals.md).

More hops can lower price impact when a deeper indirect path saves more than its added fees, gas and other costs. They do not inherently improve net output. Compare routes at equal deployed size and common state, expand every native operation, and carry shared-pool state forward. The [agent sheet](./03-next-round-agent-sheet.md) makes this comparison explicit.

Missing: a new canonical state capture, complete new-round simulation responses, confirmed new receipts, approval→swap outcome labels, full candidate denominators, matched strategy controls and historical USD valuations. No current profitable entry, causal strategy winner, forecast accuracy or market-wide impossibility result is established.

## Locked sentence

Retain observed outputs, expose assumptions and missing evidence, and compare complete gas-adjusted routes before proposing the next trade.
