# Protocol census and exact-market checks

The DefiLlama catalogue returned **9,088** global IDs and **1,816** unique IDs in the requested five-tag slice. The comparison against November 21 found zero additions, removals, slug changes or relevant tag changes in that slice. The complete CSV contains all matching source rows, including non-DeFi categories the directory associates with these chains. Tags overlap. Native XRPL is called Ripple in this endpoint. [Catalogue API](https://api.llama.fi/protocols) · [CSV](04-directory-snapshot.csv) · [Prior census](../2026-11-21-daily/04-directory-snapshot.csv)

| Provider tag | IDs | Active or relevant examples and coverage |
| --- | ---: | --- |
| Base | 933 | Morpho Blue/Midnight, Aave v3/v4, Moonwell, Euler and Tenor for credit. Aero and Aerodrome Slipstream, Uniswap, PancakeSwap and Hanji for trading. Inspect successor/predecessor labels individually before aggregating activity. [DEX API](https://api.llama.fi/overview/dexs/Base) · [Base portfolio](https://defillama.com/chain/base) |
| Arbitrum | 1,057 | Aave v3, Morpho Blue and Fluid for credit, Spark for savings, GMX for derivatives, and Uniswap v3/v4, Aero Slipstream and Metric for trading. Pendle/Boros remains a separate maturity/rates watch. [DEX API](https://api.llama.fi/overview/dexs/Arbitrum) · [Arbitrum portfolio](https://defillama.com/chain/arbitrum) |
| Robinhood Chain | 326 | Morpho Blue, curator vaults, Uniswap v3/v4, Aero and Metric. Lighter and Arcus appear under derivatives in the provider directory. Blue, Midnight and stock-token liquidity need individual checks. [DEX API](https://api.llama.fi/overview/dexs/Robinhood%20Chain) · [Robinhood portfolio](https://defillama.com/chain/robinhood-chain) |
| Ripple / native XRPL | 54 | Native order book and AMM represented nearly all tracked DEX volume. Sologenic and Yellow appear in the same volume feed. Track issuer obligations, funded book depth and AMM reserves independently. [DEX API](https://api.llama.fi/overview/dexs/XRPL) · [XRPL portfolio](https://defillama.com/chain/xrpl) |
| XRPL EVM | 7 | Separate EVM-sidechain records include XRiSE33 Network, Riddle, SurgeDefi, Moai, Hyperithm and Axelar. [Network status](https://docs.xrplevm.org/pages/developers/resources/network-status) |

## Morpho Blue market depth

The Morpho liquidity response provided the indexed block. A subsequent chain RPC lookup independently confirmed that exact block and the loan token's six decimals. Arbitrum's indexed block was two blocks ahead of the separately sampled head and resolved in the subsequent check.

| Network and pair | LLTV | Indexed market liquidity | Reallocatable liquidity | Indexed block |
| --- | ---: | ---: | ---: | ---: |
| Base cbBTC → USDC | 86% | 300,707,870.676666 USDC | 41,498,673.637945 USDC | 60,797,504 |
| Arbitrum syrupUSDG → USDG | 91.5% | 12,054,469.070002 USDG | 0 USDG | 526,512,679 |
| Robinhood BABA → USDG | 62.5% | 19.289944 USDG | 0 USDG | 120,621,895 |

The same Base pair gained 63.63M USDC in the market-liquidity field from the prior sample. Arbitrum fell 348,180.114537 USDG and Robinhood was unchanged. Token decimals, collateral eligibility, slippage, fees and action authorization each apply independently. [Liquidity semantics](https://docs.morpho.org/api/blue/get-market-liquidity/) · [Pinned evidence](evidence/market-observations.json)

## Morpho Midnight

| Query | Nov 21 active listed / positive lend / positive borrow | Nov 22 |
| --- | --- | --- |
| Base | 331 / 49 / 6 | 330 / 148 / 6 |
| Robinhood | 0 / 0 / 0 | 0 / 0 / 0 |

The Base USDC market with maturity December 25 at 15:00 UTC returned 21,694,391.774132 USDC cached lend depth and 152,858.660984 USDC cached borrow depth. Robinhood's broader active query returned 25 unlisted rows with zero positive depth. All three queries exhausted the response cursor. The current published Midnight network documentation was checked for the Arbitrum boundary. [Base markets](https://api.morpho.org/v0/midnight/markets?chain_ids=8453&active_only=true&listed=true&limit=1000) · [Robinhood markets](https://api.morpho.org/v0/midnight/markets?chain_ids=4663&active_only=true&limit=1000) · [Morpho interfaces](https://docs.morpho.org/api/)

The same-session [Flashloan MCP probe](../2026-11-22-lane4-dex-arb-autopsy-and-mcp-dynamic-universe/05-live-flashloan-mcp-token-list.md) is discovery evidence with its own block and coverage. Token watchlists, directory rows and displayed market liquidity each answer a different eligibility question.

**Integrity.** Raw catalogue SHA-256 `7a4c79c6c25663a30cf228f63a2d9a23654e5235eab4b7060ade5c30eefafb69`. CSV SHA-256 `3dbae2b28584b2523ebdab257e3f122e8a417251cdab7448444e67d434ff5096`.
