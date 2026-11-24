# 00 — Two-minute summary

**Question:** How does a degen trader turn less than $10 into $1,000 on Fomo?

**Mechanism:** They buy an extremely early, volatile token, the token's *executable* sell price rises by more than 100×, and they sell enough into real liquidity before the price reverses. Fomo supplies token discovery, social signals, and a trading interface; it does not supply the 100× return. [Fomo social feed](https://help.fomo.family/en/articles/14436836-the-social-feed), [trading fees](https://help.fomo.family/en/articles/14436214-trading-fees-on-fomo).

**Modeled hurdle:** Starting with $9.99 and no token tax, slippage, or other costs, a Solana token must rise about 102.66× on Fomo's lowest-fee route, or 111.18× on another ordinary route, for the final sale to return $1,000 after Fomo fees. A 100× move yields about $974.12 or $899.48, respectively. The route is determined at trade time. See [the model](02-fee-adjusted-math.md).

**Evidence:** Official Fomo help documents the fees, changing quotes, price impact, and minimum sell. The sources reviewed do not document an audited sub-$10-to-$1,000 Fomo trade. No win probability can be estimated from them. A screenshot of a chart or PnL panel would not establish the original cost, all fees, or the cash actually withdrawn. See [evidence ledger](04-evidence-ledger.md).

**Main failure modes:** Most speculative tokens may never reach the required multiple; exit liquidity can vanish; creator token taxes and adverse fills can reduce proceeds; a position can become too small to sell through the app. The minimum sell is 2 USDC on most networks and 5 USDC on Ethereum. [Minimum sell](https://help.fomo.family/en/articles/15171789-what-happens-to-small-remaining-balances), [quote versus fill](https://help.fomo.family/en/articles/17832634-why-did-my-trade-fill-at-a-different-price-than-the-quote).
