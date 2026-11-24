# 03 — Strategy: what can actually be claimed or traded

| Lane | Size (measured) | Competition | Action |
|---|---|---|---|
| F1 skim / excess | ≈$60 snapshot across all 30k Aerodrome pools; transient (minutes) | Absorbed by the next retail swap or bots | **Fold into the flashloan engine, don't run it as a standalone bot** (below) |
| F2 router leftovers | $0 | Swept within blocks | Skip |
| F3 caller incentives | Liquidations: see the [census](../2026-11-13-one-dollar-flash-strategy-census-four-chains/00-tldr.md) | Auctions on Base/Arbitrum; first-come on Robinhood | Already ranked #1: Robinhood stock-collateral liquidations |
| F4 your own unclaimed rewards/refunds | Unknown | None (it's yours) | Check the operator wallet on Merkl and protocol reward distributors, **with your OK** (sends the address to those APIs) |
| F5 others' unclaimed money | — | — | Not a target |
| F6 dead float (≈$0.30M in 9 token contracts) | Real but stuck | — | No trade. The only legitimate angle is a recovery or whitehat service for contracts with an admin rescue, paid by the owner |

## F1 implementation: excess-aware quoting (small, cheap upgrade)
Excess is free input to whoever swaps through that pool next. The engine can use it rather than race for it:
1. In `cycle-watch`'s `classifyPools` / `createExactQuoter`, for `V2_APPROX` and `SOLIDLY` pools also read `balanceOf(pair)` for both tokens. Today it reads only `getReserves`/`getAmountOut`.
2. If `balance > reserve`, treat the excess as a **bonus input** on the first hop through that pool (the pool's `swap` uses `balance − reserve` as `amountIn`). A cycle that was −2 bps can turn positive when a pool carries a few dollars of excess.
3. For a standalone skim, trigger on `Transfer(to = pair)` logs that aren't followed by a `Sync` in the same transaction, then `skim` in the next block. Gas is $0.0008–0.002. Expected take is dollars, so it only pays as a side path of an engine that's already running.
4. Exclude tokens that revert on transfer (`Locked`, fee-on-transfer). The skim simulation caught both cases.

What would make F1 worth more: a measured **arrival rate** of excess events (how often per hour, and how big). The snapshot doesn't give a rate. A bounded 1-hour log scan of `Transfer→pair` without a same-tx `Sync` across the Aerodrome set would.

## Bottom line
The float that's easy to claim (pair excess, router leftovers) is already competed to near zero. The big float (dead tokens, others' unclaimed funds) is unclaimable or not yours. The real money labeled "float" is the caller-incentive class, which is the liquidation work already ranked. The only new engineering here is excess-aware quoting, a small add-on to the existing finder.
