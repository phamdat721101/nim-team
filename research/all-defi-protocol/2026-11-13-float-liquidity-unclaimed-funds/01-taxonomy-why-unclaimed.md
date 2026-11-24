# 01 — What "float liquidity" is, and why it stays unclaimed

"Float" means value sitting in a contract that nobody is currently using or claiming. The first question is always **who is entitled to it**, because that decides whether claiming it is a strategy, a chore, or theft.

| # | Float type | Who may claim | Why it stays unclaimed | Measured here |
|---|---|---|---|---|
| F1 | **Pair excess** (balance > reserves in Uniswap-v2 / Solidly / Aerodrome pairs) | Anyone, by `skim(to)`, **or implicitly the next swapper**, because `swap()` counts excess as input | It isn't idle for long: the next trade absorbs it, usually within minutes | Yes ([02 §F1](./02-measurements.md#f1-pair-excess-skim)) |
| F2 | **Router leftovers** (tokens/ETH left in routers with public `sweep`/`sweepToken`/`refundETH`/`execute`) | Anyone | It doesn't stay: bots sweep it within blocks | Yes, $0 found ([02 §F2](./02-measurements.md#f2-router-leftovers)) |
| F3 | **Protocol-paid caller incentives** (liquidation bonus, keeper/harvest caller fees, `accrueInterest` triggers that push positions past a threshold) | Any caller, by design | Competition: auctions and first-come races | Earlier sessions ([census](../2026-11-13-one-dollar-flash-strategy-census-four-chains/00-tldr.md)) |
| F4 | **Your own unclaimed money** (incentive rewards via Merkl or protocol distributors, bridge refunds, LP fees on your positions) | You only | Forgotten, too small vs gas, or unknown | Not checked: it would send your wallet address to outside APIs (needs your OK) |
| F5 | **Others' unclaimed money** (eligible users' unclaimed airdrops, LP fees on others' positions, expired-order refunds that go back to depositors) | The owner only | Lost keys, apathy, gas | Not a claim target |
| F6 | **Dead float** (tokens sent to a token contract or other contract with no withdrawal path) | Nobody (sometimes an admin, if the contract has an owner rescue) | No code path exists to move it | Yes, ≈$0.30M in 9 token contracts ([02 §F6](./02-measurements.md#f6-dead-float)) |
| F7 | **Uniswap v4 PoolManager direct transfers** (tokens sent without `sync`/`settle`) | Effectively nobody once someone `sync`s; credited only to a settler that synced before the transfer | Design: v4 accounting is delta-based | Known mechanism, not measured |

**Excluded on purpose:** taking F5 or F6 funds through bugs or permission mistakes. That's taking someone else's money. The legitimate path is responsible disclosure / bug bounty, or helping the owner or issuer recover through an admin function.
