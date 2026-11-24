# 01: Every non-trading way to make money around prediction protocols

This complements the [$50k income map](../2026-11-11-50k-profit-paths-and-income-sources/02-income-source-map.md), which is trader- and incentive-centred. Grades: **A** primary/official/on-chain; **B** press summarising a primary source; **C** promotional or unverified. "First $" is calendar time to first revenue for a small team that already has working code. It is an estimate, not a commitment.

## 1. Build products that others pay to use

| # | Method | Who pays | Evidence ($) | Capital | First $ | Grade |
|---|---|---|---|---|---|---|
| 1.1 | **Builder-coded trading front-end / bot** (Telegram, web, agent) | Users, via a builder fee on top of platform fees | PolyGun ~$333k annualised fees; Kreo ~$32k/30 d ([DefiLlama](https://defillama.com/protocol/polygun)); [Polymarket builder fees](https://docs.polymarket.com/builders/fees) | Low | Weeks once users arrive | A |
| 1.2 | **Copy-trading / smart-money scoring** | Users (1%/trade at Polycool) | Polycool, PolyGun, Kreo. **Polymarket audited these apps over insider-copying (Apr 2026)** ([Unchained](https://unchainedcrypto.com/polymarket-audits-builders-program-startups-over-insider-trading-concerns/)) | Low | Weeks | A/B |
| 1.3 | **Paid agents** (research, forecasting or hedging agent hired per query) | Agents and humans via x402 | Fits OpenX directly. No external revenue benchmark found | Low | Weeks | — |
| 1.4 | **White-label prediction venue** | Your users' trading fees | Gate Event Contracts Builder toolkit + $3M grants ([Dealroom](https://dealroom.co/news/146369-gate-io-opens-prediction-market-toolkit-with-3m-developer-grant)) | Low–medium | Months | B |
| 1.5 | **Structured products on outcome tokens** (baskets, principal-protected, leverage) | Users | Senthos won at Solana Frontier ([Colosseum](https://blog.colosseum.com/announcing-the-winners-of-the-solana-frontier-hackathon/)) | Medium | Months | B |

## 2. Sell data and infrastructure

| # | Method | Who pays | Evidence | First $ | Grade |
|---|---|---|---|---|---|
| 2.1 | **Historical book/trade tapes** | Quants, researchers, bots | Vendors exist: Oddpool (YC), EntityML, Tatum, PolyOrderbooks, PMXT ([Oddpool](https://oddpool.com/institutional), [EntityML](https://docs.entityml.com/), [Tatum](https://tatum.io/blog/prediction-market-api)). **Gaps:** EntityML coverage only starts in 2026, and Limitless/Base venues have no history API ([our audit](../2026-11-11-trade-funnel-and-luck-factor/03-history-data-availability.md)) | Weeks after recording starts | B |
| 2.2 | **Fair-value / probability feed** | Traders, agents, other dApps | Our stats book and late-window odds table (proxy matches venue 99/99: [05](../2026-11-11-trade-funnel-and-luck-factor/05-late-window-market-order-test.md)). The planned HyperMove x402 PRD | Weeks | own data |
| 2.3 | **Cross-venue aggregation API** (one API over Polymarket, Kalshi, Limitless, Myriad, HIP-4…) | Developers | PMXT and Tatum show demand. A per-call x402 version fits HyperMove | Weeks | B |
| 2.4 | **MCP servers / SDKs** for agents to trade or read markets | Devs; builder fees on routed flow | DepthFeed MCP exists ([mcpservers](https://mcpservers.org/vi/servers/depthfeed-com-mcp)). n-payment already settles x402 | Weeks | B |

## 3. Security work (paid for finding bugs, not exploiting them)

| # | Method | Payout | Evidence | Grade |
|---|---|---|---|---|
| 3.1 | **Polymarket bounty (Cantina)** | Critical **$5M**, High $250k, Medium $10k, Low $1k. Scope: 18 Polygon contracts + web + infra + UMA adapters. 1,048 findings submitted already | [Cantina](https://cantina.xyz/bounties/ff945ca2-2a6e-4b83-b1b6-7a0cd3b94bea), [KuCoin](https://www.kucoin.com/news/flash/polymarket-launches-5m-bug-bounty-program-on-cantina) | A |
| 3.2 | **Other venue / oracle bounties** (Immunefi, HackenProof, Cantina) | Varies. A UMA adapter exploit and 1,150+ Polymarket disputes in H1 2026 show the area is live ([MEXC](https://www.mexc.com/news/1192167)) | B |
| 3.3 | **Audits / security reviews for new venues** | Fee per engagement | We already have REA tooling and a Limitless contract inventory ([REA](../2026-11-07-limitless-rea-profit-opportunities/09-contract-inventory.json)) | own capability |

In-scope, disclosed testing only. Never test on mainnet funds, per each program's rules.

## 4. Non-dilutive funding

| # | Method | Size | Evidence | Grade |
|---|---|---|---|---|
| 4.1 | Polymarket Builders grants + weekly volume rewards | $2.5M+ distributed (to Feb 2026) | [pm.wiki](https://pm.wiki/uk/projects/polymarket-builders-program) | C |
| 4.2 | Kalshi Builders / Ecosystem hub (Solana, Base) | $2M grants | [The Block](https://www.theblock.co/news/ecosystems/2025-09-17-kalshi-partners-with-solana-and-base-to-boost-onchain-innovation-as-platform-closes-gap-with-polymarket-371114), [Blockworks](https://blockworks.co/news/kalshi-ecosystem-hub-solana-base) | B |
| 4.3 | Gate Event Contracts grants | $3M | [Dealroom](https://dealroom.co/news/146369-gate-io-opens-prediction-market-toolkit-with-3m-developer-grant) | B |
| 4.4 | Hackathons with prediction categories | Solana Prediction Markets Hack (Mar 2026); BNB Hack winner was a prediction market (+ up to $50k support); Solana Mobile $125k pool | [Solana](https://solana.com/prediction-markets-hack), [MEXC](https://www.mexc.com/news/842685), [SolanaFloor](https://solanafloor.com/news/solana-mobile-names-winners-monolith-hackathon-distributes-125k) | B |
| 4.5 | Venture (5c(c) Capital, a $35M prediction-infra fund) | Equity, not income | [crypto.news](https://crypto.news/ex-kalshi-staff-launch-35m-fund-for-prediction-market-infrastructure/) | B |

## 5. Distribution: referrals, affiliates, content

| # | Method | Payout | Evidence | Grade |
|---|---|---|---|---|
| 5.1 | **Polymarket referral** | % of referred users' fees (10–30% reported across periods), uncapped. Requires $10k+ own volume. Perps: 20% | [Polymarket docs](https://docs.polymarket.com/resources/referral-program), [KuCoin](https://www.kucoin.com/news/flash/polymarket-launches-referral-program-with-up-to-30-rewards-and-expands-fee-structure) | A/B |
| 5.2 | Kalshi refer-a-friend | ~$25 per referral, capped at $500–1,000, non-withdrawable credit, **US only** | [Action Network](https://www.actionnetwork.com/online-sports-betting/reviews/kalshi/refer-a-friend) | B |
| 5.3 | Limitless points referral | 4% of referred users' points + campaign pools (World Cup up to $1M) | [AirdropAlert](https://airdropalert.com/airdrops/limitless-exchange/) | C |
| 5.4 | Paid content / education / courses | Subscribers. Our Substack and the Vietnamese rooms are existing channels | — | own channel |

## 6. Protocol roles

| # | Method | Payout | Barrier | Evidence | Grade |
|---|---|---|---|---|---|
| 6.1 | **Market creator / deployer fees** | Hyperliquid HIP-4: up to 50% of fees | **500,000 HYPE stake (~$30M)**, slashable | [The Block](https://www.theblock.co/post/408875/hyperliquid-hip-4-permissionless-deployment), [The Defiant](https://thedefiant.io/news/defi/hyperliquid-to-open-hip-4-prediction-markets-behind-500-000-hype-stake) | B |
| 6.2 | Creator fees on small venues | FunMarket 2%; Xmarket up to 50% (commissioned PR); Foresure (creator seeds liquidity) | Seed liquidity; misresolution incentive | [FunMarket](https://funmarket.gitbook.io/funmarket/fee-mechanics-and-revenue-distribution) | C |
| 6.3 | **Services to deployers** (market templates, resolution ops, MM) | Fees or rev-share from HIP-4 deployers and new venues | Relationships | Inferred from 6.1 | — |
| 6.4 | UMA resolution proposer | ~$2–5 per proposal. **Polymarket proposals are now limited to whitelisted parties** | Whitelist | [The Block](https://www.theblock.co/post/366507/polymarket-uma-oracle-update) | B |
| 6.5 | UMA disputer | Half of a wrong proposer's $750 bond | Bond + expertise | [Polymarket docs](https://docs.polymarket.com/concepts/resolution) | A |
| 6.6 | UMA staking / voting | ~14–17% APR in UMA emissions; slashed if wrong or absent | UMA capital, voting each 48 h round | [UMA docs](https://docs.uma.xyz/faqs), [uma.xyz](https://uma.xyz) | A |
| 6.7 | Market-making as a service for new venues | Fee or token allocation | Inventory risk (our own adverse-selection evidence applies) | [Kalshi incentives](https://fiftycentdollars.substack.com/p/kalshis-new-liquidity-incentives) | C |

## 7. Passive capital (needs size)

Holding rewards (~4% on Polymarket), yield-bearing collateral (Predict.fun via Venus, ~3–5%), UMA staking (6.6), and idle-bankroll money markets. All scale with capital; see the [$50k math](../2026-11-11-50k-profit-paths-and-income-sources/03-50k-math-and-fit.md).

## Legal / compliance flags

- Prediction markets are contested in US states and illegal or unclear in many jurisdictions, **including Vietnam**. Referral, white-label and front-end products for Vietnamese users need a legal check before launch.
- Copy-trading suspected insiders is under platform audit.
- Bug-bounty work must stay inside the program scope.
