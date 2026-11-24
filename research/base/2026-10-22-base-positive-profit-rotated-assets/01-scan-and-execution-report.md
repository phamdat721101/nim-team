# Base round 53: strictly positive profit screen

**Outcome:** the requested profitable flashloan trade was not achieved. No swap, flash loan or liquidation was signed or submitted. This round used the new **strictly greater than zero after-cost profit** requirement for research, replacing the previous $10 target. Optimistic quote results exclude network costs and are never presented as realized profits.

## New state and rotated assets

The latest head at the start of capture was Base block [52941411](https://basescan.org/block/52941411), hash `0x2d2e67b0e5cb3104139034384f304460dcfc39ba4482954ac542fbdd51c8e290`. The initial capture began at 2026-10-22T12:29:29.791Z; expanded coverage finished at 2026-10-22T12:37:39.713Z. Both windows use that same block. These saved observations are historical once a new block arrives and cannot authorize a later send.

Candidates were **wstETH, cbETH, tBTC and EURC**, replacing cbBTC, AERO, VIRTUAL and DEGEN from the immediately preceding round. WETH and USDC were settlement hubs. This is last-round rotation, not a claim that these assets have never been examined historically.

The public-RPC scan queried **44 pair/fee combinations** across each candidate against WETH and USDC, plus wstETH/cbETH, tBTC/EURC and WETH/USDC. It found **23 pools with active liquidity**. To bound work, it captured the two largest raw-liquidity pools within each identical token pair, yielding **15 pools**. Raw liquidity values were not compared across different token pairs. Coverage is limited to the selected Uniswap V3 factory and fee tiers; it does not represent the whole Base market or other venues.

The installed Level-2 registry still lacks a Base ordered-flow adapter. This round uses canonical RPC reserves and tick maps with the installed exact CLMM math. It does not claim to observe a Base mempool or predict unrelated future order flow.

## Tick expansion experiment

| Measure | Initial window | Expanded window |
|---|---|---|
| Bitmap words per pool | 3 | 7 |
| Captured initialized ticks | 1,603 | 2,431 |
| Route-grid attempts | 132 | 132 |
| Completed route quotes | 12 | 12 |
| Coverage-exhausted route quotes | 120 | 120 |
| Split trials / completed | 84 / 0 | 84 / 0 |

Adding **828 initialized ticks** did not improve completed quote coverage at the tested position sizes. The original capture and analysis are retained in [initial-window](./evidence/initial-window/); the matched-block comparison is [coverage-comparison.json](./evidence/coverage-comparison.json). A coverage failure remains unknown output, not a measured economic loss.

## Captured custody and depth

| Token pair | Token0 custody | Token1 custody | Initialized ticks in expanded window |
|---|---|---|---|
| WETH/wstETH | 25.427807 | 12.510907 | 118 |
| WETH/wstETH | 0.828984 | 0.306698 | 11 |
| USDC/wstETH | 797.945674 | 0.093333 | 35 |
| cbETH/WETH | 3.900842 | 11.666902 | 37 |
| cbETH/WETH | 3.994181 | 16.476027 | 96 |
| cbETH/USDC | 0.825829 | 1,713.153997 | 24 |
| tBTC/WETH | 0.002140 | 2.364435 | 38 |
| tBTC/WETH | 0.000023 | 0.000005 | 10 |
| WETH/EURC | 0.040221 | 80.604566 | 6 |
| WETH/EURC | 0.000006 | 0.009698 | 0 |
| EURC/USDC | 50,958.733496 | 33,900.723354 | 83 |
| EURC/USDC | 0.914012 | 0.064167 | 2 |
| cbETH/wstETH | 0.186063 | 3.639018 | 9 |
| WETH/USDC | 43,208.170562 | 51,749,344.798993 | 528 |
| WETH/USDC | 2,576.236476 | 2,425,133.404344 | 1434 |

These are actual ERC20 balances read at the pinned block, not synthetic reserves. Concentrated-liquidity values and virtual reserves are distinct from token custody. Each snapshot retains square-root price, current tick, active liquidity, fee, bitmap words, initialized ticks and signed liquidity changes. [Reserve/depth evidence](./evidence/pool-reserves-and-depth.json).

## Liquid math, dynamic sizing and allocation

The installed exact integer math projects each specified swap through captured ticks. Within an interval, fee-adjusted token0 input changes normalized square-root price by `s_next = L*s/(L + dx*s)`; token1 input follows `s_next = s + dy/L`. The implementation performs Q96 arithmetic, rounding and liquidity changes at crossed ticks. Token1-per-token0 price uses `s_next² × 10^(decimals0-decimals1)`. Quote artifacts retain the conditional before/after rational price and crossed ticks.

This is conditional price impact if the assumed swap executes against the pinned state, not a forecast of the next market move.

The sizer sampled eight integer inputs per analyzed route over a principal-equivalent **$100,001–$250,003** domain. Research profit selection required at least one positive settlement-asset atom under an optimistic zero-network-cost screen. Three explicit principal tiers provide comparable exact-size evidence:

| Principal USD | WETH borrow equivalent | USDC borrow equivalent | 96% deployed | 49% / 47% branch funding |
|---|---|---|---|---|
| $100,001 | 41.605442 | 100,016.138443 | $96,000.96 | $49,000.49 / $47,000.47 |
| $137,003 | 57.000133 | 137,023.739914 | $131,522.88 | $67,131.47 / $64,391.41 |
| $211,009 | 87.790349 | 211,040.943158 | $202,568.64 | $103,394.41 / $99,174.23 |

All trials deploy more than 95% of principal. Splits use disjoint two-hop routes and 49%/47% initial branches, totaling four swaps. Route-grid paths include two-hop and three-hop cycles. Every successfully evaluated leg records its input notional, the at-least-18%-of-principal test and the strictly-over-$100 test. All **12 completed route-grid quotes passed those research notional checks**. Intermediate valuations use canonical spot prices propagated from the settlement oracle; production requires reviewed valuation evidence.

## Route and split outcomes

The captured graph contains **88 possible directions**. Bounded replay analyzed **44 directions**, including **30 three-hop directions**: all two-hop paths plus up to two triangles per distinct token path, ranked by first-hop virtual depth. Searches are sampled, not global optima.

| Completed route | Principal at best completed grid quote | Surplus before network costs |
|---|---|---|
| USDC → WETH → USDC | $100,001 | $-506.71 |
| WETH → USDC → WETH | $100,001 | $-506.18 |

Best completed grid result: **$-506.18** at $100,001 principal. All twelve completed quotes were WETH/USDC settlement-hub cycles; no rotated-asset path completed at the tested sizes. No sampled size was selected at the new positive-profit threshold. The other **120 route-grid quotes and all 84 split trials** exhausted coverage; their exact P&L is null. No completed split return is available.

A separate conservative capacity bound was added: with distinct pools and no external donations or extra funding, settlement output cannot exceed the exit pool's captured custody of that settlement asset. For an unsplit cycle, surplus is bounded above by `exit_pool_settlement_balance - deployed_principal`. For disjoint split exits, it is bounded by `sum(exit_pool_settlement_balances) - sum(branch_inputs)`. These bounds exclude costs and therefore remain optimistic.

That bound is nonpositive for **84 route-grid configurations and 47 split trials**. Those configurations cannot meet the positive-profit target under the stated route assumptions, even though some exact quotes failed. A nonpositive bound is not a measured loss. Other failed configurations remain unresolved. Completed quote outputs were independently checked against the custody bound.

[Exact routes and conditional prices](./evidence/independent-route-quotes.json) · [Split trials](./evidence/independent-split-quotes.json) · [Verification](./evidence/delivery-verification.json).

## Execution contract and remaining blockers

The operator wallet was `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`. All four saved Base deployment runtime hashes and relevant owner checks matched at the pinned block. The portable split executor remains `0x0cd3a077aec94f51d32e8d55120cf90d5db7841c`. This readback does not establish exact-route production admission.

The installed acceptance code still caps principal at **$100,000**, which is incompatible with the required **strictly more than $100,000**. It also retains a **$10 minimum net profit**: that is stricter than your new target and would exclude profits between $0 and $10, though a larger profit would satisfy both thresholds. The controls were not changed. Exact-route production admission is unestablished. See [current source excerpts](./evidence/acceptance-source-excerpts.md) and [source hash](./evidence/acceptance-source-provenance.json).

ETH/USD at the pinned block was **$2,403.56**, with an 86-second oracle age. USDC/USD was **0.99984864**, with an 85,048-second age under the research-only 86,400-second bound; production heartbeat/depeg validation and send-time refresh remain required.

No exact executor payload was admitted or simulated, and no transaction network fees were fabricated. A final profit decision must deduct actual flash financing charges and both Base execution and publication costs without double-counting DEX fees embedded in output. No eligible liquidation borrower was identified, so the older assumed-bonus formula was not counted as revenue. **No >$100 live swap was executed.**

Wallet before and after capture: **0.002380254017374707 ETH**, unchanged. Transactions submitted: **0**. Realized trade profit: **$0 because no trade occurred**.

## Learning and verification

The round recalled cited Base lessons through BM25, query/hydration and graph memory. The source-classification corrections remained in force: quote errors are unknown, no-selection sentinels are not P&L, and hypothetical liquidation bonuses are not executed returns. The final source-backed observations and provisional efficiency hypothesis are documented in [lessons and handoff](./02-lessons-and-handoff.md).

The configured nim harness used strict output verification, error recovery, verification memory and priors, knowledge, stable prefixes and errors-only log compaction. Fresh RPC capture was performed; cached historical state was not substituted for it. Provider prompt-cache savings were not measured. The spec compiled against one verified dependency. No installed runtime, contract, signing budget or shared procedure was modified.

## Locked sentence

Lowering the target to strictly positive profit did not produce an executable trade in this bounded rotated-asset scan; exact quote losses, unknown coverage failures, custody exclusion bounds and execution policy remain distinct evidence.
