# 03 — How much can zero-capital DEX arb earn? A live on-chain estimate

**Question (owner):** if lane 4 is upgraded to use the MCP universe, how much profit is possible with zero capital? Verify with real-time data.

**Method.** I measured what other bots actually earned. I did not model what the engine might earn.
- **Data:** every Uniswap V3, Algebra/Camelot, Pancake V3 and V2-style Swap log on Arbitrum over the last 14,400 blocks. That is about 1 hour, ending around 03:12Z on Sunday Nov 22, which is a quiet hour.
- **Grouping:** swaps were grouped by transaction. A transaction counts as an arbitrage only if it is a **closed loop**: it touches 2 or more pools, no token has a negative net, and the net in priced tokens is positive.
  - This is the zero-capital profile, because a flashloan borrows the principal and repays it in the same transaction.
- **Pricing and gas:** prices come from Chainlink (ETH $1,657.51, BTC $59,246). Gas for the top 120 transactions comes from their receipts.
- **Scripts:** [`evidence/gt-whole-market-arbs.py`](evidence/gt-whole-market-arbs.py) and [`evidence/gt-mcp-universe-arbs.py`](evidence/gt-mcp-universe-arbs.py). Outputs are saved as JSON alongside them.
- **Runtime:** under a minute, with no backfill. This follows [[feedback-bounded-live-onchain-runs]].

## Results (1 h, Arbitrum)

| Scope | Swaps | Closed-loop arbs | Gross | After gas |
|---|---|---|---|---|
| **Whole market** (461 pools) | 10,490 | 243 | **$16.30** | **≈ $12** |
| Whole market without the single $10.74 backrun | — | 242 | $5.56 | ≈ $2.3 |
| **MCP universe** (161 pools from `discover_arbitrage_pools`) | 1,640 | 17 | **$0.39** | ≈ $0.15, even if we won every one |

**Who wins:**
- 15 bot contracts shared the 120 largest arbs. The busiest made 40 arbs for **$0.20 net in total**.
- Median arb: $0.012 gross against $0.0185 of gas.
- 57% landed at transaction index 3 or lower, meaning the arb was placed right behind the swap that created it.
- The one large win (tx `0xa6c6e2bd…`, $10.74 = 0.00648 WETH) was a 4-hop cycle through the main WETH/USDC fee-500 pool (`0xC6962004`), at index 3 in a 6-transaction block. That is a backrun.

## What this means for "zero capital"

1. **The flashloan removes the need for principal, not for gas.** On Arbitrum every reverted transaction is paid for, because there is no private mempool. A losing bot burns gas, as lane 4 did (−$0.22, see [01](01-engine-log-and-onchain-autopsy.md)).
2. **The upgrade grows the target from $0.39/h to $16/h only if the universe covers the main pools,** not just the 161 the MCP returns. The MCP universe alone covers about 2% of the arb value.
3. **The money is in the same-block backrun.** A 2-second poller (the current lane 4) cannot land at index 1–3. Winning needs the Arbitrum sequencer feed (`wss://arb1.arbitrum.io/feed`), with the cycle computed in under 50 ms and sent right away.

## Profit estimate for the upgraded lane

| Build | Reachable pool/h (quiet) | Realistic share | Engine net/h | Net/day |
|---|---|---|---|---|
| MCP universe + 2 s polling (proposal 02 as written) | $0.39 | ~0–20% | ≤ $0 after gas | ≈ $0 |
| MCP universe + main pools + Swap-log trigger | ≈ $12 | 5–10%; we would be a 16th bot, slower than the incumbents | $0.6–1.2 | $15–30 |
| Sequencer-feed backrunner with an exact local sizer | ≈ $12 | 15–30% | $2–4 | $50–100 |

- **Volatile days:** liquidation cascades and BTC wicks multiply arb value. Earlier sessions saw 5–20× (see the Nov 20/21 cascade sessions), which would give roughly $100–500/day at the top of the range.
- **This has not been measured for arbitrage:** this session sampled one quiet hour only. A measurement during a volatile hour is the next step.
- **Not included:** Uniswap V4 swaps (PoolManager events need the poolId mapped to its tokens) and Base. Both would add to the total, and the method is the same.

## Verdict

- A zero-capital DEX arb lane can make money, but it is a **latency business**, not a token-coverage business.
- The MCP is useful for **choosing which pools to watch**: about 15-minute universe refresh, with canonicality checked locally.
- The profit comes from the **sequencer-feed backrun path**. On today's quiet-hour data that path is about **$2–4/h net**. The polling lane 4 as built cannot take any of it.
