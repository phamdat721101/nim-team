# 02: Every income source a DeFi prediction protocol exposes

Grouped by **who pays you**. In a zero-sum binary market, every dollar of profit comes from one of four payers: **other traders**, **the protocol treasury or incentives**, **external yield**, or **users of something you built**.

## A. Paid by other traders (zero-sum; you need an edge or speed)

| # | Source | Mechanism | Edge required | Evidence | Status in 2026 |
|---|---|---|---|---|---|
| A1 | **Information / forecasting edge** | Better probability than the crowd (domain expertise, private polling, fast reading of scheduled news) | Real expertise in a niche | Yale/LBS 3% skilled ([A/B](https://www.theblock.co/amp/post/398902/skilled-polymarket-traders-are-a-3-minority-and-everyone-else-funds-their-gains-study)) | Works for the few. 44% persistence. Insider trading is legally and ethically out of bounds |
| A2 | **Latency / oracle-lag taking** | Take stale quotes after a spot or news move | Sub-second infrastructure | 0x8dxd ([C](https://www.financemagnates.com/trending/prediction-markets-are-turning-into-a-bot-playground/)) | **Largely closed on crypto Up/Down** by taker fees, TWAP settlement and taker delay. Still alive for breaking-news markets |
| A3 | **Within-market parity arbitrage** | YES + NO ask < 1 (buy both) or bid > 1 (split and sell). NegRisk "buy all NO" | Monitoring plus capital | IMDEA $40M ([A](https://arxiv.org/abs/2508.03474)) | Competitive. Our [REA sample](../2026-11-07-limitless-rea-profit-opportunities/04-measured-economics-and-false-edges.md) found all 6 binary pairs negative after fees |
| A4 | **Combinatorial / logical arbitrage** | Logically dependent markets priced inconsistently ("X wins state" vs "X wins election") | LLM or semantic linking | IMDEA ([A](https://arxiv.org/abs/2508.03474)) | Best remaining structural niche. Rules-wording risk |
| A5 | **Cross-venue arbitrage** | Same event on Polymarket vs Kalshi vs Limitless (which mirrors Polymarket: `isPolyArbitrage`) | Pre-funded both sides; identical resolution wording | 2024 election price gaps (academic, [B](https://quantpedia.com/systematic-edges-in-prediction-markets/)) | Real but thin. The 2024 shutdown market resolved opposite ways on two venues |
| A6 | **Fade the longshot / "nothing ever happens"** | Sell overpriced longshots (buy NO) | Discipline and diversification | Longshot YES lost 15–27% ([B](https://www.gambling.com/us/news/longshot-bets-dominate-kalshi-polymarket-despite-losses)) | Works on average, but carries tail risk. Our 5m fade-the-leader is the same idea and is unproven ([04](../2026-11-11-trade-funnel-and-luck-factor/04-binance-simulated-backtest.md)) |
| A7 | **Near-certain "bonds"** (buy 0.95–0.99) | Collect the last few cents before settlement | Capital; patience | Dispute and lock-up can make it negative ([Hubble via cnyes, C](https://news.cnyes.com/news/id/6317639)) | Thin. Bad for small capital |
| A8 | **Sharp sports trading** | Sportsbook-grade models. Exchanges don't limit winners | Sports modelling | Pew: most break even ([A](https://gcn.com/prediction-market-sports-traders-break-even/20792/)) | Biggest volume pool (World Cup: $58B Kalshi, $22B Polymarket). Legal fights in US states |

## B. Paid by the protocol (incentives; no forecast needed)

| # | Source | Mechanism | Evidence | Notes |
|---|---|---|---|---|
| B1 | **Liquidity rewards** | Paid for resting two-sided quotes near mid; scored quadratically on distance; daily payout | [Polymarket docs (A)](https://docs.polymarket.com/market-makers/liquidity-rewards). $5M+ for Apr 2026 sports, $1M for crypto in Aug ([B](https://www.kucoin.com/news/flash/polymarket-to-earn-1m-daily-after-fee-structure-update-on-march-30-2026)) | The main reason MMs quote. Small bots lose on inventory and adverse selection (what we lived through) |
| B2 | **Maker rebates** | A share of taker fees (listed as 25% in most categories) returned to makers | [Polymarket maker rebates (A)](https://docs.polymarket.com/market-makers/maker-rebates) | Limitless has a `makerRebateMult: 0.3` field in market metadata |
| B3 | **Holding rewards** | ~4% APY on eligible positions, Treasury-funded, variable | [Polymarket docs (A)](https://docs.polymarket.com/polymarket-learn/trading/holding-rewards) | A $50k/yr return needs about $1.25M of eligible positions |
| B4 | **Points / airdrops** | Volume, LP and referral points converted to tokens | Limitless LMTS airdrop done (Oct 2025). Polymarket POLY trademark filed, not confirmed. Myriad, Predict.fun, Opinion have points programs ([B/C](https://www.bitrue.com/blog/top-prediction-market-airdrops-july-2026)) | Sybil and wash-trade filters. Speculative |
| B5 | **Builder rewards / grants** | Volume-based rewards and grants for apps routing flow | [Polymarket builders (A for fees; C for weekly rewards)](https://docs.polymarket.com/builders/fees) | Combines with C1 |
| B6 | **Resolution bonds (UMA)** | Proposer earns ~$2–5 per undisputed proposal. The disputer of a wrong proposal wins half the loser's $750 bond | [Polymarket resolution docs (A)](https://docs.polymarket.com/concepts/resolution) | Low-volume "resolution watcher" income. Capital locked. **Polymarket proposing is now whitelisted** ([The Block](https://www.theblock.co/post/366507/polymarket-uma-oracle-update)); disputing stays open |
| B7 | **Referral programs** | Share of referred users' fees or points | Platform-specific ([C](https://onekey.so/blog/ecosystem/the-limitless-airdrop-guide-farming-points-on-the-hottest-new-prediction-platform)) | Fits DevRel reach (Vietnamese rooms) |

## C. Paid by people using what you build (positive-sum for you)

| # | Source | Mechanism | Evidence |
|---|---|---|---|
| C1 | **Builder fees on routed flow** | Your front-end, bot or agent attaches a builder code, and the fee is added on top of platform fees | [Polymarket builder fees (A)](https://docs.polymarket.com/builders/fees) |
| C2 | **Trading bots / copy-trading terminals** | Telegram or web bots taking ~1% per trade | PolyGun ~$333k annualised, Kreo ~$32k / 30 d ([DefiLlama, A](https://defillama.com/protocol/polygun)) |
| C3 | **Data, analytics and signals** | Paid dashboards, wallet scoring, probability feeds, historical book tapes (venues don't store them) | PolyGun bought Polymarket Analytics. Our [REA #33](../2026-11-07-limitless-rea-profit-opportunities/01-profit-patterns-and-niches.md) "data capture/replay product" |
| C4 | **Market-making as a service** | Run MM for new venues or market creators for a fee or token allocation | New venues need liquidity (Kalshi incentives: [C](https://fiftycentdollars.substack.com/p/kalshis-new-liquidity-incentives)) |
| C5 | **Infrastructure** | RPC, settlement indexers, oracle adapters, x402-paid APIs for agents | Our probability-feed x402 PRD |

## D. Paid by external yield

| # | Source | Mechanism | Evidence |
|---|---|---|---|
| D1 | **Yield-bearing collateral** | Open-position collateral is lent out. Predict.fun → Venus vTokens, ~3–5% | [B/C](https://www.lbank.com/explore/predict-fun-bnb-chain-prediction-market-explained) |
| D2 | **Idle-capital rotation** | Park unused bankroll in money markets between trades | Generic DeFi |
