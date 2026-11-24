# Level-2 liquidity, tick ranges and approval state

Level 2 here means on-chain depth/flow analytics; it is distinct from whether a chain is an Ethereum L2. All captures cited below are historical saved artifacts. No current entry recommendation or live market refresh is supplied.

## Detected liquidity patterns and performance

R22 global preserved twenty pool frames and forty allowance snapshots at block 516238713. All frames were WINDOW_WARMUP, three were ASK_HEAVY, two had incomplete depth, and tracked trade/allowance capacity was zero. This describes a bounded snapshot, not persistent sell flow. The October 20 capture had three Arbitrum pools, 211 recent swaps over 1,200 blocks and 36 directed route/size cases: thirteen nonpositive and 23 coverage-blocked, zero gross-positive. Unknown coverage outcomes must remain unknown. Sources: [prior Level-2 analysis](../2026-10-21/02-level2-pools-ticks-and-approvals.md) and [capture](../2026-10-20/evidence/signal-memory/scan-summary.json).

New Sui R16 [pool records](../../../research/sui/2026-10-23-sui-r16-level2-dynamic-split/evidence/pool-reserves-and-depth.json) enumerate eight object identities/versions/digests. Those records alone do not contain the directional active liquidity and initialized-tick transitions needed to reconstruct a CLMM curve. The [funding summary](../../../research/sui/2026-10-23-sui-r16-level2-dynamic-split/evidence/identity-and-funding.json) says “Unlimited institutional Hot Potato pool depth”; this is an unverified capacity claim, not a numeric funding bound. A checkpoint field alongside object metadata does not prove all reads were checkpoint-consistent.

Base R55 [depth export](../../../research/base/2026-10-23-base-r55-level2-dynamic-split/evidence/pool-reserves-and-depth.json) reports nine Classic pools, one CLMM and 761 initialized ticks. These are saved counts; require raw bitmap words, initialized ticks/liquidityNet and requested coverage for amount-aware replay. The [scan summary](../../../research/base/2026-10-23-base-r55-level2-dynamic-split/evidence/scan-summary.json) values 40 WETH at $96,271.02, below its >$100,000 mandate. Its branches are 49.92%/46.08%, unlike the 52%/44% narrative. It multiplies −50.75 bps by the full principal to obtain about −$488.58, close to the displayed −$488.62 but not a receipt result; rounding/model-input reconciliation is still required. Fixed spread parameters and a `trilemmaProven` flag cannot prove market-wide impossibility.

Arbitrum R15 [implementation](../../../scripts/arbitrum-round15.ts) does call simulateContract and saves a generic revert; it also reads spot ticks/liquidity. A failed call does not reveal realized profit=0, and the separately read head does not pin calls that omit blockNumber. Its [scan result](../../../research/arbitrum/2026-10-23-arbitrum-round15-level2-multihop-dynamic-split/evidence/scan-results.json) preserves the failure but not a full successful executable candidate.

Robinhood R51 [implementation](../../../scripts/robinhood-round51.ts) assigns resting deficits and liquidation profits directly, then creates size-sweep errors using arithmetic. Those are scenarios, not returned RPC simulation errors. PoolManager token balances aggregate custody and cannot identify v4 pool keys, depth, hook behavior or connectivity. Its saved 26.5847 WETH lender inventory is below 40–50 WETH candidate tiers. See [saved results](../../../research/robinhood/2026-10-23-robinhood-round51-level2-multihop-dynamic-split/evidence/scan-results.json).

## Tick map and entry range

The bounded historical reference is Arbitrum block 516619549, hash 0xe516c1a3de12afa527f327c620f6d8dcf973da053cbc1127924d9d8f3f4224e5. Price units below are USDT0 per WETH with token0/token1 decimals 18/6. Source: [pool entries](../2026-10-21/evidence/pool-entry.json).

| Pool | Current tick | Known boundaries | Historical boundary prices |
|---|---:|---|---|
| Pancake 0x389938cf14be379217570d8e4619e51fbdafaa21 | −198325 | −198325 → −198324 | 2439.41290060 → 2439.65684189 |
| Uni 0x641c00a822e8b671738d32a431a4fb6074e5c79d | −198322 | −198330 → −198320 | 2438.19355998 → 2440.63285102 |
| Uni 0x42161084d0672e1d3f26a9b53e653be2084ff19c | −198319 | −198488 → −198296 | 2399.97473638 → 2446.49711095 |

These are historical coverage boundaries, not profitable-entry bands. In a V3 pool, the price ratio of the second asset to the first is (sqrtPriceX96 / 2^96)^2 × 10^(decimals0−decimals1); at tick t use 1.0001^t with the same adjustment. For raw sqrt prices s, token0 capacity toward a lower boundary is L(1/s_end−1/s_start), and token1 capacity toward an upper boundary is L(s_end−s_start), before input fee/rounding. Update L at each initialized crossing with the venue's direction-aware liquidityNet convention. A CLOB requires its own order-depth adapter; a V3 formula does not apply to DeepBook order levels. [Uniswap protocol documentation](https://docs.uniswap.org/concepts/protocol/concentrated-liquidity).

An actionable entry is a conditional set of states where exact output(q,S), repayment and all-in costs clear the operator's hurdle with required coverage and executor capabilities. No such current state is demonstrated here. Record the state hash, token orientation, q, direction, exact coverage end and minimum output before estimating one.

## Approval events and the next state

An Approval event establishes asset, owner, spender and value at its block/transaction/log position. [ERC-20 specification](https://eips.ethereum.org/EIPS/eip-20). It does not establish route, destination pool, direction, timing or input q. Unlimited allowance is permission, not forecast volume. Current min(balance, allowance) is only a capacity bound for applicable transferFrom paths; account for permit/Permit2, revocations and token behavior. Sui uses coin/object ownership, versions and capabilities rather than ERC-20 Approval.

Use a conditional forecast: IF attributed input q reaches pool p in direction d from pinned S, compute S′ with that venue's exact transition. Do not infer q/p/d from an allowance alone. Preserve forecast timestamp/horizon, later canonical swaps, nontrading approvals and revocations. Measure attributed forecast precision/recall, price/input error, calibration and incremental net return against a no-approval baseline on held-out periods. No approval→swap labeled dataset or forecast accuracy is established in the reviewed new sessions. Fast Feed is provisional executed ordering, not an unexecuted public mempool.

## Locked sentence

Object identity, pool custody, spot ticks and allowances each answer narrower questions than executable depth or the next trade.
