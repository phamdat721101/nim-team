# Protocol census and exact-market checks

The [DefiLlama protocol endpoint](https://api.llama.fi/protocols) returned **9,086** global IDs and **1,816** unique IDs in the five-tag slice. The [complete CSV](./04-directory-snapshot.csv) contains all tracked rows that match at least one selected tag. Counts overlap across tags. The source calls native XRPL `Ripple` in the protocol directory and `XRPL` in the chain metrics. `XRPL EVM` is a separate tag throughout.

| Provider tag | Nov 20 | Nov 21 | ID-level change |
| --- | ---: | ---: | --- |
| Base | 933 | 933 | No additions |
| Arbitrum | 1,056 | 1,057 | 9482 Biribi, Luck Games, Nov 20 18:00:01 UTC, tracked chain TVL $1,995.72 |
| Robinhood Chain | 325 | 326 | 9485 Gmoon, Launchpad, Nov 20 20:11:00 UTC, tracked chain TVL $2.60 |
| Ripple | 54 | 54 | No additions |
| XRPL EVM | 7 | 7 | No additions |

There were no removed IDs, shared-ID slug changes or shared-ID tag changes. Both timestamps are global directory listing events. Biribi had no upstream URL in the source. The Gmoon site could not be independently loaded in the source check. The two entries remain discovery records. [Nov 20 census](../2026-11-20-daily/04-directory-snapshot.csv) · [Biribi listing](https://defillama.com/protocol/biribi) · [Gmoon listing](https://defillama.com/protocol/gmoon)

| Scope | Major ecosystem protocols and features | What today's evidence supports |
| --- | --- | --- |
| Base | Aero and Aerodrome, Uniswap v3/v4, Morpho Blue/Midnight, Tenor, Aave v3/v4, Moonwell, Euler, Pendle and Upshift | Tokenized equity trading and stock credit, fixed-term migration and developer preview earn. The DEX API showed activity for Aero Slipstream and Uniswap v3/v4. [Base recap](https://www.base.org/blog/weekly-update-2026-11-20) · [DEX read](https://api.llama.fi/overview/dexs/Base) |
| Arbitrum One | Aave v3, Morpho Blue, Fluid, GMX, Uniswap v3/v4, Pendle/Boros and Spark | Use exact USDG credit depth, transaction state and DEX activity. Uniswap v3 and Fluid DEX showed reported flow. [Aave changelog](https://aave.com/docs/resources/changelog) · [DEX read](https://api.llama.fi/overview/dexs/Arbitrum) |
| Robinhood Chain | Morpho Blue, Uniswap v3/v4, Aero Slipstream, Metric, 0x, Robinhood Earn and Chainlink Data Streams | Index DEX activity and stock-token statements. Monitor Fables, Nami, Hookr and Buttonwood as research leads with individually scoped availability. [DEX read](https://api.llama.fi/overview/dexs/Robinhood%20Chain) · [Prior emerging scan](../../cross-product/2026-11-13-emerging-defi-three-chains/README.md) |
| XRPL | Native DEX/AMM, Sologenic, RLUSD and Squid route discovery. Clearpool native loans are a future capability. | Issuer-qualified settlement and native liquidity discovery. [DEX read](https://api.llama.fi/overview/dexs/XRPL) · [Clearpool](https://clearpool.finance/) |
| XRPL EVM | Separate EVM network, XRP gas and bridge integrations | Track token identity, endpoint and route before making a cross-ledger claim. [Network status](https://docs.xrplevm.org/pages/developers/resources/network-status) |

## Morpho Blue

All market metadata was checked against the requested chain and market. Exact indexed block lookups returned a block hash and ERC-20 `decimals()=6` from the appropriate chain RPC for all three loan tokens. The Robinhood index reported a block seven blocks beyond the earlier sampled RPC head, which the later exact lookup resolved. These indexed liquidity values are observations of the market endpoint. Position eligibility, spendable amount and trade outcome depend on additional checks.

| Network / collateral → loan | LLTV | Market liquidity | Reallocatable | Indexed block |
| --- | ---: | ---: | ---: | ---: |
| Base cbBTC → USDC | 86% | 237,076,056.592082 USDC | 44,081,467.783085 USDC | 60,262,651 |
| Arbitrum syrupUSDG → USDG | 91.5% | 12,402,649.184539 USDG | 0 | 526,163,163 |
| Robinhood BABA → USDG | 62.5% | 19.289944 USDG | 0 | 119,680,069 |

[Base market](https://api.morpho.org/v0/blue/markets/8453:0x9103c3b4e834476c9a62ea009ba2c884ee42e94e6e314a26f04d312434191836/liquidity) · [Arbitrum market](https://api.morpho.org/v0/blue/markets/42161:0xfc2a80cb390c45e7e79ad24792123fbf5a96d4653db44e29646fa7af159dda7c/liquidity) · [Robinhood market](https://api.morpho.org/v0/blue/markets/4663:0xdd578ca54b4ef6a7827c6e9fc06905699a577f6e2f00712853d8aab13383bc38/liquidity) · [Liquidity API semantics](https://docs.morpho.org/api/blue/get-market-liquidity/)

## Morpho Midnight

- **Base 8453.** The active/listed query returned 331 records and a null cursor. Of those, 49 showed positive cached lend depth and six positive cached borrow depth. November 20 had 332/148/7 with the same filters. Today's exact Base USDC market `0x9593c3a6dba45b6106af8dc8b45ba8c505d90d3d68a3d33f7c278dd921b637da` matures December 25 at 15:00 UTC. Its cached fields were **21,778,733.530161 USDC lend** and **155,537.040517 USDC borrow**. Those API fields can change before a quote.
- **Robinhood 4663.** A null cursor exhausted both queries. The active/listed query returned zero. The active query without the listed filter returned 25 unlisted rows and zero positive depth on either side.
- **Arbitrum One.** The sampled variable-rate Blue market is supported in REST. Current Midnight network documentation does not list chain 42161.

[Base query](https://api.morpho.org/v0/midnight/markets?chain_ids=8453&active_only=true&listed=true&limit=1000) · [Robinhood listed](https://api.morpho.org/v0/midnight/markets?chain_ids=4663&active_only=true&listed=true&limit=1000) · [Robinhood all active](https://api.morpho.org/v0/midnight/markets?chain_ids=4663&active_only=true&limit=1000) · [Market API docs](https://docs.morpho.org/api/midnight/markets/list-markets/) · [Networks](https://docs.morpho.org/api/)

**Integrity.** Raw directory SHA-256 `2e71f0226cbbe7ce4dd5ab8a65308bb89d1f9ca2f5876d2cc4ef0c931bf4e651`. CSV SHA-256 `7a19bdd56654bed08ac7aefd8231907be38acc02f67fe59105a1de012fc47f77`.
