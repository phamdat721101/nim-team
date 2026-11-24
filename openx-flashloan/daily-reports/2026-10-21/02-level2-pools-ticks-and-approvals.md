# Level-2 evidence, liquidity patterns and conditional entry

## Captured pattern evidence

The [R22 raw journal](../../round22-arbitrum-level2-scan/l2/raw-0001.jsonl) and [derived frames](../../round22-arbitrum-level2-scan/l2/frames-0001.jsonl) preserve twenty pool observations and forty allowance snapshots at block 516238713. Twenty frames are `WINDOW_WARMUP`, three label `ASK_HEAVY`, and two flag incomplete depth. All tracked trade counts and tracked allowance capacity were zero in that capture. This supports a bounded depth description, not persistent sell flow or validated next-price prediction.

The newer [October 20 bounded scan](../2026-10-20/evidence/signal-memory/scan-summary.json) captured Arbitrum block **516619549**, hash `0xe516c1a3de12afa527f327c620f6d8dcf973da053cbc1127924d9d8f3f4224e5`, timestamp **2026-10-20T14:09:04Z**. It read three watchlist pools and 211 recent swaps across 1,200 blocks. Of 36 directed pool-pair/size cases, thirteen were gross nonpositive and 23 reached unavailable coverage; zero were gross positive. The installed scanner separately returned five protocol candidates, which did not establish exact executable trades. These capture times are historical; no live refresh occurs in this report.

Coverage-blocked is an unknown economic outcome, not a zero return. Historical raw swaps support activity counts; this session has not independently reacquired them. The denominators cover three watchlist pools, not the whole market. Source links and raw boundaries are retained in [pool-entry.json](./evidence/pool-entry.json).

## Tick maps and price ranges

The latest preserved full pool records used here are [pool-snapshots.json](../2026-10-20/evidence/signal-memory/pool-snapshots.json). The generated [entry table](./evidence/pool-entry.json) records full pool/token identities, fee, tickSpacing, current tick, raw L, sqrtPriceX96, bitmap word count and nearest known initialized boundaries. Prices are historical **USDT0 per WETH** for those specific token0/token1 identities and 18/6 decimals.

| Pool at block 516619549 | Tick | Known boundaries | Historical boundary prices, USDT0/WETH |
|---|---:|---|---|
| Pancake `0x389938cf14be379217570d8e4619e51fbdafaa21` | −198325 | −198325 → −198324 | 2439.41290060 → 2439.65684189 |
| Uni 0.05% `0x641c00a822e8b671738d32a431a4fb6074e5c79d` | −198322 | −198330 → −198320 | 2438.19355998 → 2440.63285102 |
| Uni 0.01% `0x42161084d0672e1d3f26a9b53e653be2084ff19c` | −198319 | −198488 → −198296 | 2399.97473638 → 2446.49711095 |

Use exact sqrt state and venue rounding near a boundary; rounded displayed prices do not determine whether a boundary was crossed. These are coverage intervals, not profitable-entry recommendations.

Within a V3 range, `P_raw=(sqrtPriceX96/2^96)^2`; token1 per token0 is `P_raw × 10^(decimals0−decimals1)`. At a boundary use `1.0001^tick` with the same decimal adjustment. For raw s=√P, the token0 input capacity toward a lower boundary is `L(1/s_end−1/s_start)`; token1 input capacity toward a higher boundary is `L(s_end−s_start)`, before fees and venue rounding. At a crossing update L using the venue's signed liquidityNet convention. A nearest boundary interval is not automatically the user's profitable entry interval.

Use only pool-matched state. Before an actionable entry can be estimated, obtain chain/block/hash, token order/decimals, code/adapter identity, fee/tick spacing, complete relevant bitmap/tick coverage, exact q/direction, route state transitions and minOut. Stop when coverage ends. Raw L, TVL, token balance at a V4 PoolManager and executable directional depth are different quantities. PoolManager balances aggregate custody and do not identify individual v4 pool depth or connectivity.

R41–R45 expose spot ticks and some liquidity/reserves, but the inspected route code does not collect a complete bitmap. R45 reads tBTC/WETH ticks 32489 and 35209 for different fee tiers, and DOLA/WETH tick 83153 with recorded L=0. Those spot values cannot establish an executable price band. Individual `readContract`/quoter calls omit a shared explicit block number; the separately read head does not pin them all to that state. The USD conversion uses a fixed ETH estimate. Decimal orientation and pool identity need independent validation before interpreting tick gaps.

R46–R48 do not derive economic results from tick maps. [R48 source lines 225–260](../../round48-robinhood-level2-scan/round48-robinhood-autonomous-loop.ts) directly assigns the deficits and liquidation profits. Reported new pool entry state is therefore `UNVERIFIED`, with v4 pool IDs, bitmap coverage and exact route simulation absent.

## Approval events and the next state

An ERC-20 Approval log gives owner/token/spender/value plus canonical block, transaction and log position. It does not specify a destination pool, trade direction, amount, execution time or ordering. Forty R22 allowance reads are not forty Approval logs. No new attributed approval→swap outcome dataset was found in R36–R48's inspected artifacts. An unlimited allowance is permission, not expected volume; a failed RPC is unknown, not zero allowance.

For a conventional transferFrom path, current spendable balance and allowance can bound possible input by `min(balance, allowance)`. Handle permit/Permit2, revocations, allowance consumption, token behavior and actual spender paths explicitly. Sui uses coin/object identity, versions, ownership and capabilities; ERC-20 Approval does not apply.

A defensible next-state estimate is conditional: **if** input q reaches pool p in direction d from pinned state S, apply that venue's exact transition to compute S′. Approval alone cannot supply q, p or d. For V2 use fee-adjusted reserve transitions; for V3/CLMM use exact tick crossings; for v4 include the verified pool key, fee/hook behavior and settlement capabilities. Reconcile ordered provisional feed data with canonical state. Fast Feed records executed provisional ordering, not an unexecuted public mempool.

To test predictive value, save the approval observation time, forecast horizon and conditional scenario, then attribute subsequent swaps, non-trading approvals, failures and revocations. Measure precision/recall, price/input error and incremental net return versus a no-approval baseline on held-out time periods. No such performance is measured here.

## Pool and funding status at handoff

| Evidence group | Status | Missing for next use |
|---|---|---|
| October 20 three Arbitrum pools | HISTORICAL_BOUNDED_CAPTURE | Fresh state, coverage beyond boundaries and full executor simulation |
| R22 pattern/allowance frames | HISTORICAL_WARMUP | Mature time window, attributed activity and outcome validation |
| Base R41–R45 spot/quote rows | MIXED_OBSERVATION_AND_FALLBACK | Pinned raw responses, failure markers, complete ticks and amount-aware economics |
| Robinhood R46–R48 scenarios | ASSUMPTION_ONLY_ECONOMICS | v4 pool keys, route connectivity, tick state, exact quote/simulation and eligible funding |
| Sui R37–R40 | SAVED_QUOTE_AND_SIMULATION_SUMMARY | Full native expansion, checkpoint-consistent objects, raw effects and all-in net costs |
| New liquidation scenarios | NO_ELIGIBLE_POSITION_PROVED | Borrower, health/eligibility, close factor, oracle state, executable exit and profit reconciliation |

The asset rotation and threshold changes do not refresh old evidence. The finite negative samples cannot prove a universal impossibility theorem. Existing signing and risk policy is unchanged; no new procedure is activated.

## Locked sentence

Liquidity and approval evidence support conditional state transitions; missing coverage and assumed volume must remain explicit.
