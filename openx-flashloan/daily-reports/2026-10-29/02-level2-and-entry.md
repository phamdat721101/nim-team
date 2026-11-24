# Level 2, entry ranges and approval signals

## What the evidence measures

An on-chain CLMM tick map is initialized liquidity by price range, not a traditional limit order book or a guaranteed next price. The saved MCP snapshots carry block identity, price, active liquidity, tick spacing and initialized tick liquidity changes. The local analyzer traverses ticks subject to recorded bitmap coverage; native quoter or exact transaction parity must be checked separately. Reorg/finality and proof expiry matter. A valid old snapshot is historical, not current state.

| Snapshot | Pool pair / sample | Observed +10 bp buy depth | Interpretation |
| --- | --- | --- | --- |
| Base block 53,199,854 | Uni V3 WETH/USDC 5 bp vs 30 bp | $22,392 vs $991,140; 44.26× | High-fee tier deeper at that block and direction. |
| Arbitrum block 518,778,937 | Uni V3 WETH/USDC 5 bp vs 30 bp | $93,224 vs $16,237; 5.74× | Low-fee tier deeper at that block and direction. |

These values and artifacts are in the [October 28 Level-2 analysis](../2026-10-28/02-level2-liquidity-ticks-and-approvals.md), with raw [Base](../2026-10-28/evidence/l2-snapshot-base-r71.json) and [Arbitrum](../2026-10-28/evidence/l2-snapshot-arbitrum-r22.json) snapshots. They are model-derived depths at one state and one direction; the labels are descriptive, not stable chain properties. The prior report's claim that no finite trade can clear a resting AMM is too broad: the observed fee deficit is local to its stated pool pair and assumptions.

## Entry modeling

For Base block 53,199,854 the earlier grid reports a 22.95 bp resting gap against a 40.1253 bp infinitesimal fee hurdle for its assumed 5 bp lender and 5/30 bp swaps. A hypothetical $50k trigger in the thin pool was modeled to yield 45.06 bp gap and $9.80 surplus before gas, with $22,204 modeled sizing. The $25k grid point produced no positive size. Thus the sampled model suggests a transition between those two scenarios under those assumptions; it **does not establish** a $50k minimum, a profitable actual trigger, or a guaranteed execution. Gas, ordering, time-to-inclusion, competition and state changes can eliminate it. Recompute direction, exact tick traversal, boundaries and lender/cost inputs from a fresh canonical state.

Price range and entry report must include pool/token orientation, decimal scaling, block/hash/time, current sqrtPriceX96 and tick, lower/upper covered tick and bitmap words, initialized crossings and liquidityNet, trigger direction/size, modeled post-trigger price, path, threshold definition and costs. An interval is valid only within the measured horizon; report `HORIZON_EXHAUSTED` rather than extrapolate. Compare actual event and subsequent block against the predicted distribution; do not treat model quality as measured without a sample and errors.

## Approval events and next state

The prior [approval analysis](../2026-10-28/02-level2-liquidity-ticks-and-approvals.md) reports 3,225 approvals, 1,431 large/unlimited approvals, 1,085 scored predictions and zero qualifying swaps in its window. Under that labeling it reports 0/1,085 precision and undefined recall. The raw extraction and attribution need a reproducible audit: include approval owner/spender/token, start/end blocks, horizon, qualifying swap sender/pool, size and prices, duplicates, censored observations and missed permit/private/aggregator flows. Zero positives cannot prove a universal 0% signal or determine recall, and allowances are permissions rather than orders. Record approval activity as descriptive until a separately approved, out-of-sample evaluation demonstrates useful predictive value against a baseline.

## Performance evidence needed

Record ingest coverage, missing blocks, block delay, ingest-to-decision and decision-to-inclusion latency, matched predictions vs realized tick/price/depth, MAE or directional accuracy and denominators, false positives, and sample/censoring policy. Separate finalized chain events from provisional feeds. This session has no new latency, predictive accuracy or hit-rate measurement.

**Locked sentence:** A historical tick map constrains a state-dependent scenario; neither it nor an approval event forecasts an executable trade by itself.
