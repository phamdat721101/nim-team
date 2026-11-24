# 2026-11-11: $50k profit paths and every income source in DeFi prediction protocols

A deep investigation into how degens and builders reach about $50k in prediction markets, plus a complete map of the income sources a prediction protocol exposes. It extends the whale-scale [Nov 6 session](../2026-11-06-top-winner-strategies-and-profit-mechanics/README.md) and the [Limitless REA](../2026-11-07-limitless-rea-profit-opportunities/README.md). Every claim is graded A (primary), B (press) or C (promotional/unverified).

## Headline takeaways

1. **Profit is concentrated.** About 3% of accounts take about 27–30% of profits, and the rest fund them.
2. **Builders are the clearest $50k earners.** PolyGun and Kreo copy-trade bots have A-grade on-chain fee data that clears $50k annualised.
3. **Degen bot wins were windows, not durable strategies.** 0x8dxd's latency edge (C-grade) was closed by fees, TWAP settlement and taker delays.
4. **Four payers, 22 channels.** Traders, protocol incentives, product users and external yield.
5. **Our fit is to build, not to take.** Builder-coded agent routing (OpenX/HyperMove), probability and book-tape data, and a combinatorial-arbitrage screener.

## Four-state coverage

| State | Where |
|---|---|
| Context | Our 21-round funnel, Binance backtest, late-window capture ([trade-funnel session](../2026-11-11-trade-funnel-and-luck-factor/README.md)) |
| Signals | Yale/LBS paper, IMDEA $40M arbitrage, Pew sports, DefiLlama builder fees, Polymarket fee/rebate/reward docs ([01](01-who-makes-50k-evidence-ledger.md)) |
| Impact | 22-channel income map with 2026 status ([02](02-income-source-map.md)); $50k arithmetic ([03](03-50k-math-and-fit.md)) |
| Build-with-products | OpenX builder-coded agent, HyperMove probability feed, n-payment idle yield, DevRel referrals ([03](03-50k-math-and-fit.md)) |

## Files

| File | Content |
|---|---|
| [`00-tldr.md`](00-tldr.md) | 2-minute summary |
| [`01-who-makes-50k-evidence-ledger.md`](01-who-makes-50k-evidence-ledger.md) | Population facts and named cases, graded A/B/C |
| [`02-income-source-map.md`](02-income-source-map.md) | Every income source by payer, with mechanism, evidence and 2026 status |
| [`03-50k-math-and-fit.md`](03-50k-math-and-fit.md) | What $50k needs per path; fit with our evidence; build-with-products; proposal |

## Limits

- Wallet-level profits (0x8dxd, "top 3 arbitrage wallets") were not checked on chain. The Polymarket API returned no response from this host earlier today.
- Fee, rebate and builder-fee rates conflict across sources. Check the official docs before building.
- DefiLlama fee numbers are on-chain estimates, not company financials.

## Locked sentence

*"The people reliably making fifty thousand dollars from prediction markets are mostly not out-predicting the crowd; they are collecting fees, rebates and spreads from it, so the winning move for a builder is to own the flow, not to bet against it."*
