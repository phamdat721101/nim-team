# Four-network DeFi market and builder brief

Monday primary run, comparing public data captured November 23, 2026, 06:30:15–06:30:19 UTC with the [November 22 brief](../2026-11-22-daily/README.md).

1. **Base is the first fixed-credit reporting pilot.** Morpho Midnight returned 329 active listed markets. Six had positive cached borrowing depth and 148 had positive cached lending depth. In the matched cbBTC/USDC market maturing December 25 at 15:00 UTC, cached borrow depth rose from 152,858.660984 to 160,241.404826 USDC. The Base archive advanced to block 61,008,129. Aave’s proposal for six more equity collateral assets drew fresh discussion. [Midnight API](https://api.morpho.org/v0/midnight/markets?chain_ids=8453&active_only=true&listed=true&limit=1000) · [Base archive](https://chain.base.org/) · [Aave proposal](https://governance.aave.com/t/arfc-expand-coinbase-tokenized-equities-on-base/26441)
2. **Robinhood Chain added one directory entry.** OwlSwap appeared with zero chain-attributed TVL and no project URL in the provider row. The sampled BABA/USDG Morpho Blue market still showed 19.289944 USDG of indexed market liquidity. Morpho’s broader chain dashboard shows lending activity across other assets. A position statement can use the issuer’s stock-token metadata and distinguish the raw underlier price from the adjusted price. [Directory](https://api.llama.fi/protocols) · [Morpho network dashboard](https://data.morpho.org/chain/robinhood-chain) · [Robinhood price APIs](https://docs.robinhood.com/chain/stock-token-apis/)
3. **Arbitrum USDG liquidity deepened in the sampled market.** The syrupUSDG/USDG market gained 1.77M USDG of indexed market liquidity to 13.82M. The published sync-receipt change and conditional submission retirement remain separate milestones. [Market read](https://api.morpho.org/v0/blue/markets/42161:0xfc2a80cb390c45e7e79ad24792123fbf5a96d4653db44e29646fa7af159dda7c/liquidity) · [Receipt notice](https://docs.arbitrum.io/notices/transaction-submission-changes-notice)
4. **Native XRPL settlement stays ready for reporting.** Validated issuer obligations declined 5.12M RLUSD to 763.10M. Lending and Single Asset Vault remained disabled in the Mainnet feature response. The XRPL Foundation and VS1 reference app supplies a Devnet integration target ahead of the November 25 reset. [XRPL amendments](https://xrpl.org/resources/known-amendments) · [Reference app](https://github.com/XRPLF/XRPL-LendingReference) · [Reset notice](https://xrpl.org/blog/2026/testnet-devnet-reset)

| Network | DefiLlama TVL | USD-pegged stablecoins | DEX volume, 24h | Change from prior 24h |
| --- | ---: | ---: | ---: | ---: |
| XRPL native | $30.11M | $838.90M | $7.26M | 0.00% |
| Base | $5.14B | $4.85B | $966.07M | −24.95% |
| Robinhood Chain | $955.22M | $969.79M | $422.82M | −11.54% |
| Arbitrum One | $1.25B | $4.33B | $136.41M | −32.19% |

These are provider aggregates. The stablecoin column sums the USD-peg category in USD. For automation use the individual chain, token, market and timestamp fields. The latest watchlist includes 1,817 unique provider IDs across the requested scope and the separately tagged XRPL EVM sidechain. [Source ledger](evidence/source-manifest.json) · [Full census](04-directory-snapshot.csv)

**Build priority.** Try one Base variable-to-fixed readiness report in openx-rollover and expose the same evidence through HyperMove. Reuse the reporting fields for XRPL settlement receipts, Robinhood equity statements, and Arbitrum credit and receipt tracking. [Product opportunities](03-build-with-products.md)
