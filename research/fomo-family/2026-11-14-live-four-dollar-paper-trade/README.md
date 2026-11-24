# Session — $4 Fomo paper trade against a live Solana pool

Observed 2026-11-14, approximately 08:32–08:35 UTC. This is a **point-in-time, unfilled paper trade** using public FOOD/SOL pool data and Fomo's published Solana fee tiers. The Fomo Discover URL redirected the unauthenticated browser to the landing page, so FOOD's availability and an executable Fomo quote were not verified.

**Scope correction:** FOOD was selected from an external pool listing, not Fomo's own token feed. For the user's Fomo-specific request, use the later [Dacity feed paper trade](../2026-11-14-fomo-feed-dacity-paper-trade/README.md). This session remains an external-pool proxy only.

## Takeaways

- The watched FOOD/SOL pool had finalized Solana trades and about 584.33 SOL plus 51.87 million FOOD after the initial transaction. The pool was active; that fact does not imply future profit.
- GeckoTerminal's displayed FOOD price increased from $0.0008664 to $0.0008738 during the short window, about +0.854%. Under the optimistic Fomo fee-only model, $4 would have become **about $3.83** on the lowest-fee route or **$2.13** on another ordinary route if bought at the first displayed price and sold at the second. Both are losses; no orders were placed.
- To receive $500 from $4, the token still needs about **128.85×** or **164.76×** appreciation under those respective fee-only routes. The observed window does not validate such an outcome or a repeatable signal.

## Files

| File | Purpose |
| --- | --- |
| [00-tldr.md](00-tldr.md) | Snapshot result and decision |
| [01-evidence-ledger.md](01-evidence-ledger.md) | Exact pool, transactions, source status and limits |
| [02-paper-trade-model.md](02-paper-trade-model.md) | Reproducible fee-only calculation and hurdle |

## Cross-references

- [Prior $4 fee model](../2026-11-14-sub-10-to-1000-trading/02-fee-adjusted-math.md)
- [Fomo fees](https://help.fomo.family/en/articles/14436214-trading-fees-on-fomo)
- [GeckoTerminal FOOD/SOL pool](https://www.geckoterminal.com/solana/pools/2XhQqp1vDVxtaa21bPsekQF5gjts9euqRPSZ6Urs41qk)

**Locked sentence:** A real Solana pool was liquid and trading during this short observation, but the fee-only $4 paper position lost value on immediate exit and neither Fomo execution nor a path to $500 was verified.
