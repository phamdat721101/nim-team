# Protocol census and current market samples

DefiLlama returned 9,092 global records and 1,817 unique IDs in the scope. OwlSwap, ID 9492, was the only new in-scope row since November 22. It was listed by the provider at 21:11:09 UTC on November 22 with the Robinhood Chain tag, zero TVL attributed to that chain, and a blank protocol URL. The reviewed sources did not confirm a Robinhood Chain deployment or include an eligible pool. There were no in-scope removals or changes to retained names, slugs, categories or network tags. [Catalogue](https://api.llama.fi/protocols) · [Full CSV](04-directory-snapshot.csv) · [Prior CSV](../2026-11-22-daily/04-directory-snapshot.csv)

| Provider tag | IDs | Protocols and use cases to watch |
| --- | ---: | --- |
| Base | 933 | Morpho Blue and Midnight, Aave V3 and V4, Moonwell, Euler and Tenor for credit. Aero Slipstream and Aerodrome Slipstream, Uniswap V3/V4, PancakeSwap and Hanji for market activity. Avantis for derivatives and Across for transfers. [Base directory](https://defillama.com/chain/base) |
| Arbitrum | 1,057 | Aave V3, Fluid, Morpho and Spark for lending, borrowing and savings. Pendle and Boros for yield and rates, GMX for derivatives, Uniswap, Aero Slipstream and Fluid DEX for observed spot volume. [Arbitrum directory](https://defillama.com/chain/arbitrum) |
| Robinhood Chain | 327 | Morpho variables and curator vaults, Uniswap V3/V4, Aero Slipstream, Metric, Fables and Ramses. Lighter in the issuer’s eligible-wallet derivatives offering. OwlSwap under discovery. [Robinhood Chain directory](https://defillama.com/chain/robinhood-chain) · [Issuer release](https://robinhood.com/newsroom/robinhood-accelerates-global-expansion-robinhood-chain-mainnet-stock-tokens-agentic-trading/) |
| Ripple / native XRPL | 54 | Native order book/AMM had the dominant reported DEX activity. Sologenic and Yellow appeared in the provider’s DEX feed. Clearpool and VS1 are separate native-credit watch items with different evidence. [XRPL DEX data](https://api.llama.fi/overview/dexs/XRPL) · [VS1 reference](https://github.com/XRPLF/XRPL-LendingReference) |
| XRPL EVM | 7 | Separately tagged sidechain projects include XRiSE33 Network, Riddle, SurgeDefi, Moai, Hyperithm and Axelar. [Network status](https://docs.xrplevm.org/pages/developers/resources/network-status) |

Counts include all matching provider records and categories. Cross-listed protocols can appear in multiple tag columns. The catalogue represents provider discovery. Trading eligibility requires separate verification at the venue, pool, asset and chain level. Provider DEX protocol labels may overlap with rollups or predecessor labels. Compare the aggregate with its own series.

## Morpho Blue

| Network and collateral → debt | LLTV | Indexed market liquidity | Reallocatable liquidity | Change in market liquidity | Indexed block |
| --- | ---: | ---: | ---: | ---: | ---: |
| Base cbBTC → USDC | 86% | 282,515,643.127856 USDC | 44,036,220.889230 USDC | −18,192,227.548810 USDC | 61,125,197 |
| Arbitrum syrupUSDG → USDG | 91.5% | 13,821,172.575293 USDG | 0 USDG | +1,766,703.505291 USDG | 526,728,901 |
| Robinhood BABA → USDG | 62.5% | 19.289944 USDG | 0 USDG | 0 USDG | 121,210,192 |

An independent chain lookup confirmed each exact indexed block and the selected debt token's six decimals. The Morpho values are indexer fields. This check confirms the anchor and units. An executable amount requires an amount-specific assessment, collateral and risk parameters, applicable fees and fresh venue evidence. Morpho’s network dashboard has a broader asset set than the BABA sample, and the first Blue discovery page had a next cursor. [Liquidity API semantics](https://docs.morpho.org/api/blue/get-market-liquidity/) · [Morpho Robinhood dashboard](https://data.morpho.org/chain/robinhood-chain) · [Exact-block evidence](evidence/market-observations.json)

## Morpho Midnight

| Scope | Active rows | Cached lend depth above zero | Cached borrow depth above zero |
| --- | ---: | ---: | ---: |
| Base, listed | 329 | 148 | 6 |
| Robinhood Chain, listed | 0 | 0 | 0 |
| Robinhood Chain, including unlisted | 25 | 0 | 0 |
| Arbitrum One, listed | 0 | 0 | 0 |

All four cursors were exhausted. The matched Base cbBTC/USDC December 25 15:00 UTC market had 21,650,007.844372 USDC cached lend depth and 160,241.404826 USDC cached borrow depth. Borrow depth rose 7,382.743842 USDC since the prior read. Compare the same market, side, amount and maturity on future runs. [Midnight list API](https://docs.morpho.org/api/midnight/markets/list-markets/) · [Market projection](evidence/market-observations.json)
