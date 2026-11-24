# Protocol census and exact markets

At **03:13:18 UTC** DefiLlama returned **9,079** protocols globally. The complete five-tag slice has **1,814** unique tracker IDs. Per-tag counts overlap. Base **933**, Arbitrum **1,056**, Robinhood Chain **325**, Ripple **54**, XRPL EVM **7**. The single tag gain was Base. The protocol directory uses `Ripple` for native XRP Ledger, while chain TVL and stablecoin APIs use `XRPL`. Keep both provider identifiers in the record. [Directory API](https://api.llama.fi/protocols) · [CSV](./04-directory-snapshot.csv)

Comparing exact tracker IDs to November 19 found one new row, **9478 BIMA Lending**, with no removals, slug changes or tag transitions on shared IDs. The global listing timestamp was November 19 at 17:59:18 UTC. Base tracked TVL and borrowed amounts were zero. The linked adapter identifies the Base factory and comments that the two tracked Base vault scopes are test vaults. The listing is evidence of indexing and a contract research lead. Production capacity and user eligibility remain unknown. [BIMA tracker](https://defillama.com/protocol/bima-lending) · [Data adapter](https://github.com/DefiLlama/DefiLlama-Adapters/blob/main/projects/bima-labs/index.js) · [BIMA docs](https://docs.bima.money/)

## Supported and emerging surfaces

| Network | Main surfaces to monitor | Use case and next evidence |
| --- | --- | --- |
| Native XRPL | Protocol-native CLOB, AMM, trustlines, permissioned DEX and issued-token payments. Squid is a separate cross-chain intent provider. | Track issuer-qualified XRP/RLUSD liquidity and read-only payment evidence. Native lending and vault capability remains gated by the exact amendments. |
| Base | Aero and Aerodrome, Uniswap v3/v4, Morpho Blue and Midnight, Aave v3/v4, Moonwell, Euler V2, Extra Finance, Pendle and Upshift. | Compare variable versus maturity-based credit. Base Earn access stages, v4 hooks, and exact paid API support are scoped per integration. Wintermute publication is a market-making signal. |
| Robinhood Chain | Morpho Blue and USDG vaults, Uniswap v4 registry, token metadata/Chainlink and Robinhood Earn. Directory flow includes Uniswap v3, Aero Slipstream, Metric and 0x. Prior emerging watchlist includes Fables, Nami, Hookr and Buttonwood. | Test raw/adjusted stock statements and market eligibility at the exact contract. Treat Morpho Midnight unlisted results as monitored candidates. |
| Arbitrum One | Aave v3, Morpho Blue, Fluid, GMX, Uniswap v3/v4, Spark, Pendle/Boros, and USDG vaults. | Compare variable credit and stablecoin collateral. Separate protocol liquidity from order-channel timing and provider finality behavior. |
| XRPL EVM | Axelar and Wormhole EVM routes, XRP gas and separately tagged protocol registry. | Watch source chain, issuer or contract and route support, including native XRPL versus sidechain. |

[Uniswap deployments](https://developers.uniswap.org/docs/protocols/v4/deployments) · [Morpho networks](https://docs.morpho.org/api/) · [Base markets](https://www.base.org/markets) · [Prior emerging DeFi watchlist](../../cross-product/2026-11-13-emerging-defi-three-chains/README.md)

## Live Morpho Blue samples

Direct public REST read of market and liquidity endpoints around 03:17:33 UTC. Checked the returned chain and market ID against the request. ERC-20 `decimals()` and block timestamps were read from each named chain RPC at the corresponding indexed block. All three loan assets had six decimals. These are marketplace-reported amounts at indexed blocks. They do not include a position-specific eligibility or wallet execution check.

| Network and market | LLTV | Reported market liquidity | Reported reallocatable liquidity | Indexed block |
| --- | ---: | ---: | ---: | ---: |
| Base cbBTC/USDC `0x9103…1836` | 86% | 143,136,507.370759 USDC | 34,356,656.121676 USDC | 59,771,387 |
| Arbitrum syrupUSDG/USDG `0xfc2a…a7c` | 91.5% | 13,673,352.514166 USDG | 0 | 525,806,700 |
| Robinhood BABA/USDG `0xdd57…bc38` | 62.5% | 19.289944 USDG | 0 | 118,737,699 |

[Base endpoint](https://api.morpho.org/v0/blue/markets/8453:0x9103c3b4e834476c9a62ea009ba2c884ee42e94e6e314a26f04d312434191836/liquidity) · [Arbitrum endpoint](https://api.morpho.org/v0/blue/markets/42161:0xfc2a80cb390c45e7e79ad24792123fbf5a96d4653db44e29646fa7af159dda7c/liquidity) · [Robinhood endpoint](https://api.morpho.org/v0/blue/markets/4663:0xdd578ca54b4ef6a7827c6e9fc06905699a577f6e2f00712853d8aab13383bc38/liquidity) · [API liquidity contract](https://docs.morpho.org/api/blue/get-market-liquidity/)

## Morpho Midnight fixed-rate discovery

- **Base 8453** — The public API query with `active_only=true` and `listed=true` exhausted its cursor at **332 rows**. **148** had positive cached lend-side depth and **7** had positive cached borrow-side depth. No aggregation of these raw asset amounts was performed. One USDC market, `0x9593c3a6dba45b6106af8dc8b45ba8c505d90d3d68a3d33f7c278dd921b637da`, showed December 25, 15:00 UTC maturity and positive depth on both sides. This supports a read-only comparison. A fresh book read and account eligibility remain necessary to quote a position.
- **Robinhood 4663** — The same listed filter returned **0**. Removing the listing filter returned **25** active unlisted entries, with no positive depth field on either side. This distinction is material for product routing and UI.
- **Arbitrum** — Blue is covered by the sampled REST path. The current official Midnight chain list excludes Arbitrum One. This read made no claim about outside deployments or funds.

[Base market results](https://api.morpho.org/v0/midnight/markets?chain_ids=8453&active_only=true&listed=true&limit=1000) · [Robinhood market results](https://api.morpho.org/v0/midnight/markets?chain_ids=4663&active_only=true&limit=1000) · [Midnight docs](https://docs.morpho.org/api/midnight/markets/list-markets/) · [SDK versions and bundles](https://docs.morpho.org/developers/sdks/morpho-sdk/midnight/)

**Directory hashes.** Raw source SHA-256 `316044b48b2855dd00d11eeb589ede4bc346901b431e92e2e89294d0c4535e9a`. CSV SHA-256 `813570d53ab7ecb75a6b5bad84899a10035d4aae43d32777a729feaa016cf96b`.
