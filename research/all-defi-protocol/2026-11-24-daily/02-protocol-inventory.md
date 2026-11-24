# Protocol discovery and pinned credit markets

The DefiLlama directory returned 9,100 global records and 1,818 unique IDs across the requested networks plus the separately tagged XRPL EVM sidechain. Robinhood Chain’s NOUNY (ID 9497) was the only added in-scope row. It was listed November 23 at 18:55:57 UTC under AI Agents and returned a blank URL and $19.99748625 of attributed TVL. The provider row lacks an address mapping. Searches surfaced multiple NOUNY addresses, so identity and available venue liquidity remain unresolved for ID 9497. No scoped ID disappeared or changed chain tags. [Directory](https://api.llama.fi/protocols) · [Current CSV](04-directory-snapshot.csv) · [Prior CSV](../2026-11-23-daily/04-directory-snapshot.csv)

| Provider tag | IDs | Selected venues and use cases |
| --- | ---: | --- |
| Base | 933 | Morpho Blue, Midnight, Tenor, Aave V3/V4 and Moonwell for credit. Aero Slipstream, Uniswap and PancakeSwap for swaps. Across for transfer discovery and Avantis for derivatives. [Base directory](https://defillama.com/chain/base) |
| Arbitrum | 1,057 | Aave V3, Morpho and Fluid for credit. Spark, Pendle and Boros for savings and rates. Uniswap, Aero Slipstream and Fluid DEX for trading. GMX for derivatives. [Arbitrum directory](https://defillama.com/chain/arbitrum) |
| Robinhood Chain | 328 | Morpho Blue and curator vaults for credit. Uniswap V3/V4, Aero Slipstream, Metric and Ramses for spot. Lighter Robinhood Perps for eligible wallet users. The NOUNY row is discovery-stage. [Robinhood Chain directory](https://defillama.com/chain/robinhood-chain) · [Issuer launch](https://robinhood.com/newsroom/robinhood-accelerates-global-expansion-robinhood-chain-mainnet-stock-tokens-agentic-trading/) |
| Ripple / XRPL | 54 | Native XRPL DEX accounted for $5.12M of reported volume. The feed also tags Sologenic and Yellow. The directory’s Ripple tag includes bridges, CEXs and connected XRP products. Native credit watch includes VS1 and the reference app. [XRPL DEX feed](https://api.llama.fi/overview/dexs/XRPL) · [Reference app](https://github.com/XRPLF/XRPL-LendingReference) |
| XRPL EVM | 7 | Separate EVM sidechain. Provider rows include XRiSE33 Network, Riddle, SurgeDefi, Moai and Axelar. [Sidechain status](https://docs.xrplevm.org/pages/developers/resources/network-status) |

Provider discovery covers every matching tag in the feed. Counts overlap and chain-attributed TVL can reflect overlapping protocol categories. A specific integration needs its canonical deployment, supported asset and venue evidence.

## Morpho Blue

| Network and collateral → debt | LLTV | Indexed liquidity | Change vs Nov 23 | Reallocatable liquidity | Indexed block |
| --- | ---: | ---: | ---: | ---: | ---: |
| Base cbBTC → USDC | 86% | 296,137,162.519231 USDC | +13,621,519.391375 USDC | 43,524,403.358672 USDC | 61,556,239 |
| Arbitrum syrupUSDG → USDG | 91.5% | 13,621,369.743568 USDG | −199,802.831725 USDG | 0 USDG | 527,038,979 |
| Robinhood Chain BABA → USDG | 62.5% | 19.289944 USDG | 0 USDG | 0 USDG | 122,022,088 |

Separate network RPC reads matched the indexed block numbers and hashes and confirmed six loan-token decimals. These checks verify identity and units. The indexed fields still need an amount-specific, fresh venue check before anyone uses them as borrowing capacity. Robinhood’s Blue catalogue response had another page after the first 100 rows. [Morpho liquidity field definitions](https://docs.morpho.org/api/blue/get-market-liquidity/) · [Robinhood network dashboard](https://data.morpho.org/chain/robinhood-chain) · [Exact-block proof](evidence/market-observations.json)

## Morpho Midnight

| Scope | Active rows | Positive cached lend depth | Positive cached borrow depth |
| --- | ---: | ---: | ---: |
| Base, listed | 495 | 148 | 5 |
| Base, including unlisted | 559 | 149 | 8 |
| Robinhood Chain, listed | 0 | 0 | 0 |
| Robinhood Chain, including unlisted | 25 | 0 | 0 |
| Arbitrum, listed | 0 | 0 | 0 |
| Arbitrum, including unlisted | 0 | 0 | 0 |

All six queried cursors were exhausted. Base added 167 listed IDs and dropped one. The newly added IDs returned zero positive cached borrow depth. The matched December 25 15:00 UTC cbBTC/USDC market returned 21,558,486.849213 USDC lend depth and 168,173.410605 USDC borrow depth, which rose 7,932.005779 USDC. Morpho documents API support for all three EVM chains in scope. Show cached depth, side, maturity and endpoint availability with their own timestamps. [Midnight API](https://docs.morpho.org/api/midnight/markets/list-markets/) · [Supported chains and APR semantics](https://docs.morpho.org/developers/midnight/tutorials/get-data/) · [Evidence projection](evidence/market-observations.json)
