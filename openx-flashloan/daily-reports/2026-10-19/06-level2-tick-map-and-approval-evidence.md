# Level-2 performance, entry ranges and permission signals

## What the saved engine evidence contains

The installed flashloan skill documents exact CLMM tick crossing and bounded bitmap coverage, source journals, block-pinned state, and Level-2 ingestion/replay. This audit reads its output; it does not run its signer or execution flow. See the [capture configuration source](../../round22-arbitrum-level2-scan/03-l2-config.cjs), [raw journal](../../round22-arbitrum-level2-scan/l2/raw-0001.jsonl), [derived frames](../../round22-arbitrum-level2-scan/l2/frames-0001.jsonl) and [bounded extraction](./evidence/r22-level2-extracted.json).

The journal has **20 pool observations and 40 allowance observations**, all at block **516238713**, hash `0xa96e440ea581dda067b7950fb6246740acad0436394a065bb4a0f2c1a0df41b4`. Its 20 frames all have `WINDOW_WARMUP`; two also have `DEPTH_COVERAGE_INCOMPLETE`. There are 17 empty label sets and three `ASK_HEAVY` labels. Every frame has tradeCount=0 and tracked allowanceCapacityQuoteAtoms=0. These values describe this bounded capture, not all market trading or allowance activity.

The capture is 53117 blocks before R22 inclusion and 58144 before R23. It is historical context, not contemporaneous entry evidence for those executions. No observed fill validates a next-state prediction from these frames. The labels indicate snapshot asymmetry; they do not establish persistent buy/sell flow, turnover, pattern frequency or predictive accuracy.

## Tick map and price range example

Unlike slot0 alone, this capture includes bitmap words and initialized ticks. The [20-pool CSV](./09-pool-entry-sheet.csv) gives exact pool identity, block/hash, sqrt price, active liquidity, bitmap and tick counts, neighboring initialized ticks and decimal-adjusted boundary prices. It is an export of historical state, not a current trading signal.

| Historical pool | Tick / map | Neighboring initialized ticks | Token1 per token0 boundary prices |
|---|---|---|---|
| Pancake WETH/USDT0 `0x389938cf…` | −198340; 6 bitmap words; 882 tick records | −198340 → −198339 | 2435.75670688 → 2436.00028255 USDT0/WETH |
| Uni WETH/USDT0 `0x641c00a8…` | −198338; 1 bitmap word; 247 tick records | −198340 → −198330 | 2435.75670688 → 2438.19355997 USDT0/WETH |
| Pancake WETH/USDT0 `0x0bacc7a9…` | −198338; 1 bitmap word; 84 tick records | −198360 → −198300 | 2430.89030481 → 2445.51875670 USDT0/WETH |

Prices use `1.0001^tick × 10^(decimals0−decimals1)` from the raw asset ordering. The exact observed price uses `(sqrtPriceX96/2^96)^2` instead. Neighboring initialized prices are local liquidity boundaries, not an optimal entry band or a guarantee of profitable output. At boundaries, signed stored tick and exact sqrt ratio require venue-specific interpretation. The CSV retains full addresses and asset identifiers.

A prospective entry sheet needs fresh pinned state, direction, size, fees, complete reachable tick coverage, remaining input at each boundary, and a complete ordered route simulation. When moving sqrt price down with token0 input, within-range fee-excluded capacity is `L(1/s_end−1/s_start)`; moving up with token1 input uses `L(s_end−s_start)`. Apply fee and protocol rounding, then signed liquidity changes at each crossing. Coverage exhaustion leaves output unknown. A raw L or an approximate depth formula alone is not a USD capacity measurement.

The [saved depth table](../../round22-arbitrum-level2-scan/out-03-l2-depth.txt) contains finite depth values, `n/a` and `nan`. Do not convert missing depth to zero or rank NaN values as opportunities. The historical Pancake 100-tier ±1% depth is roughly $1301/$1298 in that table, whereas the findings cite a much larger heuristic D. Those are different metrics and capture states; neither validates the findings' oversized-trade loss calculation without a matched replay.

## Sui pool evidence and model coverage

[Protocol event observations](./evidence/sui-round24-26-pool-events.json) retain ending ticks/sqrt values where events expose them. Other legs expose AMM reserve fields or amounts only. They cannot be combined under a single CLMM formula, and event endpoints cannot reconstruct a pre-entry initialized tick map. R24/R26 required additional native event types to reconcile the decoder: five `event::SwapEvent` records in R24 and a generic `spot_dex::SwapEvent<SUI>` in R26. Total native swaps then matched the router legs at **16/15/14**.

Router IDs and physical pool IDs remain separate. Symbols such as COIN, wrapped BTC or TETH require full type verification. Shared USDC/DEEP segments must be simulated in actual transaction order; independent quotes are not additive when they change shared liquidity. Current pool status and executable entry intervals remain **UNVERIFIED** for a new round.

## Approval events and next-state estimation

The 40 R22 allowance observations are current-state permission snapshots for the configured executor and two routers. They are not 40 Approval events and do not cover arbitrary external traders. Their zero tracked capacity does not mean no approvals or trades exist market-wide. There is no prospective allowance-to-swap outcome sample here.

An ERC-20 Approval changes permission, not pool reserves. For an identified owner/token/spender, `min(current balance,current allowance)` bounds possible spend when both are known, but gives neither intended input, destination pool, direction nor inclusion order. Unlimited allowance is not volume. Record the canonical event block/hash/log index separately from current allowance and later realized swaps; handle revocation, consumption, permits and smart-wallet paths. For Sui PTBs, use object versions, ownership/capabilities, gas payer and delegation; ERC-20 Approval is not applicable.

A next-state estimate must be conditional: if q enters a verified pool in direction d at pinned state S, apply the correct venue model and each ordered swap to obtain S′. To claim a predictive edge, measure out-of-sample precision/recall, horizon, false positives, baseline comparison and incremental gas-adjusted P&L. None is established in the saved evidence.

## Next experiment, provisional

At the same fresh state and total input, compare direct, deeper-hub and split candidates using complete ordered transaction simulation. Record per-branch incremental surplus and gas, shared-state effects, rejected coverage and subsequent realized effects. This could test whether removing a losing fresh-asset leg or avoiding unnecessary hops improves net selection. It is a proposed experiment, not an approved new execution rule or proven profitable strategy.

## Locked sentence

Historical bounded tick maps and permission snapshots support conditional calculations; their warm-up flags, age and missing flow outcomes prevent treating them as a validated entry or predictive trading signal.
