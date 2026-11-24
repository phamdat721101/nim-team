# Session — $1 flash-strategy census across Base, Arbitrum, Robinhood and Sui

**Date:** 2026-11-13 (Friday) · **Topic:** [All DeFi protocol](../README.md) · **Mode:** read-only. Three research agents (Sui; Base+Arbitrum lenders and intents; NAV arbitrage) plus the main session (Robinhood, verification). No signer, no transactions.

**Question:** Which trading strategies can start from $1 of gas and use flash-loan leverage on Base, Arbitrum, Robinhood and Sui, and which of them are actually alive?

## Headline takeaways

1. A $1 wallet wins only arrival races, never payment races. Base (15 gwei tips, $45–90/tx), Arbitrum (Chainlink SVR auctions) and Suilend (gas bids) have turned their big liquidation lanes into payment races.
2. **Robinhood stock-collateral liquidations are the best $1 fit:** first-come ordering, 12.7% incentive at 62.5% LLTV, 166 events in 30 days, and a verified **$20,742 profit at $0.29 gas** (NVDA, 11-12).
3. Measured dead or about $0: NAV/PSM/LST redemption arbitrage, Compound buyCollateral, UniswapX (RFQ exclusivity), spot DEX cycles on all 4 chains, and NAVI/Scallop/AlphaLend dust liquidations.
4. Several claims in the sibling file 04 are corrected, and the public Sui JSON-RPC used by workspace code is deprecated.

## Files

| # | File | What it covers |
|---|---|---|
| 0 | [00-tldr.md](./00-tldr.md) | Summary, census grid, best lane |
| 1 | [01-strategy-taxonomy.md](./01-strategy-taxonomy.md) | Every strategy class: atomic? flash-able? |
| 2 | [02-measured-census.md](./02-measured-census.md) | Per-chain measurements with receipts |
| 3 | [03-plan-and-corrections.md](./03-plan-and-corrections.md) | Ranked lanes, Robinhood rank-1 build notes, corrections |
| — | [evidence/](./evidence/README.md) | Agent and main-session scripts and JSON |

## 4-state coverage

Context: the Nov-12 and Nov-13 sessions linked in [00](./00-tldr.md). Signals: [02](./02-measured-census.md). Impact: [00 § rule](./00-tldr.md) and the [03 ranking](./03-plan-and-corrections.md). Build-with-products: [03 rank 1](./03-plan-and-corrections.md); a read-only "liquidation + spread feed" could be served as a HyperMove x402 endpoint or an OpenX seller agent.

## Limits

- Each RPC scan is a single 1-hour snapshot; liquidation flow is bursty. Sui figures use the latest 100 events per protocol (0.5–14 days).
- Morpho API USD values use current prices. Realized profit is verified only for the receipts named.
- Not measured: Euler v2, Fluid and Dolomite on Base; Pyth-pull timing on Sui; Base and Arbitrum swap backruns.
- The ≈0.894 ETH SVR outflow recipient couldn't be traced (public RPCs have no tracing).

## Locked sentence

*"With one dollar of gas, flash loans make capital free but not ordering. On Base, Arbitrum and Sui the valuable liquidations are now won by fee and oracle auctions, so the live opening is Robinhood's first-come, 12.7%-incentive stock-collateral market, where a single NVDA liquidation netted $20,742 for $0.29 of gas."*
