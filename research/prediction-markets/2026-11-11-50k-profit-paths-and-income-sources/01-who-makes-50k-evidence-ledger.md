# 01: Who actually makes $50k: evidence ledger

This follows the whale-scale session ([Nov 6 top winners](../2026-11-06-top-winner-strategies-and-profit-mechanics/00-tldr.md)) and the [Limitless REA](../2026-11-07-limitless-rea-profit-opportunities/00-tldr.md). It focuses on the **$50k tier** (degens, bots, small builders) and grades every claim.

**Grades:** **A** = primary source (paper, official docs, on-chain dashboard); **B** = reputable press summarising a primary source; **C** = promotional, self-reported or unverified.

## 1. Population facts: who wins at all

| Finding | Number | Grade | Source |
|---|---|---|---|
| Skilled minority | 3.14% of 1.72M Polymarket accounts (2023–2025, $13.76B volume) are "skilled winners". About 3% capture 27–30% of dollar profits | A/B | [Gómez-Cram, Guo, Kung, Jensen (SSRN, Apr 2026)](https://insights.som.yale.edu/insights/wisdom-of-the-few-prediction-markets-are-driven-by-small-number-of-skilled-traders) via [The Block](https://www.theblock.co/amp/post/398902/skilled-polymarket-traders-are-a-3-minority-and-everyone-else-funds-their-gains-study) |
| Skill persistence | Only 44% of skilled accounts stay skilled out of sample. The authors expect the skilled share to fall below 1% as competition grows | B | [BeInCrypto](https://beincrypto.com/polymarket-skilled-traders-yale-study/) |
| Where skill shows | Skilled traders react first to scheduled news. Suspected insider flow moves prices 7–12× harder; 1,950 accounts were flagged | B | [Bitcoin.com](https://news.bitcoin.com/polymarket-study-finds-3-14-drive-accuracy/) |
| Sports | Most of ~12,000 sports accounts break even or post small losses | A | [Pew via GCN](https://gcn.com/prediction-market-sports-traders-break-even/20792/), [Pew](https://www.pewresearch.org/short-reads/2026/09/23/prediction-markets-trading-volume-doubled-between-may-and-july-largely-driven-by-sports.md) |
| Longshots | "Yes" longshot money lost 15% on average on Kalshi and 27% on Polymarket | B | [Bloomberg via gambling.com](https://www.gambling.com/us/news/longshot-bets-dominate-kalshi-polymarket-despite-losses) |
| Arbitrage pool | About **$40M** realised arbitrage profit on Polymarket, Apr 2024–Apr 2025 (within-market rebalancing plus combinatorial; LLM-detected dependent markets) | A | [Saguillo et al., arXiv 2508.03474](https://arxiv.org/abs/2508.03474), [IMDEA](https://dspace.networks.imdea.org/handle/20.500.12761/1941) |
| Arbitrage concentration | "Top 3 wallets earned $4.2M combined" | C | [unsourced guide](https://newyorkcityservers.com/blog/prediction-market-arbitrage-guide) |

**What this means:** a $50k year puts you in roughly the top few percent. The money comes from the other 97%, and especially from longshot buyers and slow takers.

## 2. Named $50k-plus cases

| Case | What they did | Result | Grade | Still works? |
|---|---|---|---|---|
| **Wallet 0x8dxd** (bot) | Latency taker on 15m BTC/ETH/SOL Up/Down. Bought when the Binance move implied a probability more than 8 pts above the Polymarket price | $313 → ~$438k (Dec 2025 → 6 Jan 2026), 98% win rate over 6,615 trades | C (secondary only; on-chain not checked) | **Mostly closed.** Taker fees on 15m crypto from Jan 2026 (max 1.56% at p = 0.5) ([The Block](https://www.theblock.co/post/384461/polymarket-adds-taker-fees-to-15-minute-crypto-markets-to-fund-liquidity-rebates)). TWAP settlement reported from Aug 2026 ([Substack, C](https://casatrick.substack.com/p/polymarket-twap-latency-trading-bots)). Limitless now has a 60s TWAP plus a 250 ms taker delay ([our 03 audit](../2026-11-11-trade-funnel-and-luck-factor/03-history-data-availability.md)) |
| **PolyGun** (builder: Telegram copy-trade bot) | Fees on users' Polymarket trades. Acquired Polymarket Analytics (Mar 2026) | ~$23.5k fees / 30 d, ~$333k annualised, on ~$1.45M 30-d volume | A (DefiLlama estimate) | Yes, but the Apr 2026 Builders audit targets copy-trading of suspected insiders ([Unchained](https://unchainedcrypto.com/polymarket-audits-builders-program-startups-over-insider-trading-concerns/)) |
| **Kreo** (builder: copy-trade bot) | Fees and protocol revenue | ~$32.2k fees / 30 d (~$20.4k protocol revenue) | A (DefiLlama) | Same audit risk |
| **Polycool** (builder) | 1% fee per trade on copy and smart-money tools | Not disclosed | C | Same |
| Théo / Domer / zxgngl (whales) | Private information and conviction sizing | $3M–$85M | B | Out of scope here; see Nov 6 |
| Open-source MM bots (poly-maker) | Two-sided quoting for liquidity rewards | Forks state "not profitable, will lose money"; one cloner was net negative after rewards | C (self-reported) | Rewards exist, but small bots lose on inventory |
| Retired 5m/15m bot (GitHub) | ~90% win-rate taker | $57 → $443 peak → $323 | C (self-reported, open log) | Small, and big reversals ate it |
| Lookonchain builder article | BTC 15m bot backtest | −50% ROI in 2 days with misaligned params | B | — |

## 3. What the verified $50k cases have in common

1. **They earn fees or structural spread, not forecasts.** The only A-grade $50k-plus individual-scale earners in this sweep are **builders taking a cut of other people's flow**. PolyGun and Kreo each passed $50k annualised within months.
2. **The trader cases were time-limited windows.** 0x8dxd's latency edge lasted about 5 weeks, until fees and TWAP settlement closed it. The IMDEA $40M came from 2024–25 structural mispricing that bots now compete for.
3. **Nobody verified makes $50k as a manual retail directional trader in short crypto markets.** This matches our own [21-round result](../2026-11-11-trade-funnel-and-luck-factor/01-end-to-end-funnel-and-root-causes.md).
