# Evidence and market-memory handoff

Capture started 2026-11-22 at 05:48 UTC. The [prior cross-chain intent map](../../cross-product/2026-11-16-non-evm-cross-chain-intents-deep-dive/02-ecosystem-map.md) is the prior context. This is the first dedicated Across daily baseline.

## Cited observations

1. **Across v1 API.** On 2026-11-22 the published integration documented `GET /v1/capabilities`, `POST /v1/quotes`, conditional `POST /v1/quotes/{orderId}/executions` and `GET /v1/transfers/{orderId}`. The migration guide calls the legacy Swap API, suggested fees and deposit status deprecated. The public unauthenticated capability probe returned HTTP 401, so v1 route eligibility was unverified. [Introduction](https://docs.across.to/introduction) · [Migration guide](https://docs.across.to/introduction/migration-guide) · [401 probe](https://api.across.to/v1/capabilities?include=chains)
2. **Release states.** GitHub published stable contracts v5.1.0 at 13:30:01 UTC and SVM V5 beta.5 at 13:18:57 UTC on Nov 16. The npm registry confirms the separate latest and beta channels. SDK 4.5.1 was latest at capture, with 5.0.0-svm-clients.7 on the separate svm-clients channel. The beta release does not perform deployment or route activation. [Stable tag](https://github.com/across-protocol/contracts/releases/tag/v5.1.0) · [Beta tag](https://github.com/across-protocol/contracts/releases/tag/v6.0.0-beta.5) · [Contracts registry](https://registry.npmjs.org/@across-protocol%2fcontracts) · [SDK registry](https://registry.npmjs.org/@across-protocol%2fsdk)
3. **Legacy route registry.** The 2026-11-22 response contained 1,041 raw directional rows, including duplicate tuples, and 21 distinct chain IDs. It returned exact rows for Base ↔ Arbitrum USDC, Base ↔ Arc USDC, Base USDC ↔ Robinhood USDG, and Robinhood USDG ↔ Arc USDC. [Across legacy registry](https://app.across.to/api/available-routes)
4. **Legacy fee estimate.** On 2026-11-22 a Base → Arbitrum native-USDC fee read with input 100,000,000 raw units returned a total of 15,930 raw units, 1s estimated fill time, and a 500,406 raw-unit minimum. This is a point-in-time estimate before wallet gas and includes no destination receipt. Reproduce with `GET /api/suggested-fees` on `app.across.to`, using the Base row for the origin chain and input asset, the Arbitrum USDC row for the destination chain and output asset, and 100,000,000 for the amount. [Legacy migration reference](https://docs.across.to/introduction/migration-guide)
5. **ETHBEAT activity.** On 2026-11-22 the intent-bridges view displayed Across at $24.12M 24-hour tracked volume, 23.69K transfers, 10s average transfer time and 18 active chains. Its selected Arbitrum–Base view displayed 1.43K transfers averaging 1s. This is tracker coverage. [ETHBEAT intent bridges](https://l2beat.com/interop/intent-bridges)
6. **DefiLlama TVL.** The Across protocol feed returned $11,835,504 at 05:23:47 UTC on 2026-11-22, with Ethereum in its chain breakdown. Its UTC midnight points were $11,977,785 on Nov 22, $11,751,496 on Nov 21 and $12,987,439 on Nov 15. [Protocol feed](https://api.llama.fi/protocol/across)
7. **Arc and Transit.** Across’s Oct 23 guide lists 15 Arc sources and reports about $50M moved to or from Arc since launch as of publication. Across’s Aug 10 post reported a $50M per-transfer ceiling on selected Robinhood USDC ↔ USDG routes using Paxos Labs Transit. Circle documents Arc’s shared USDC balance behind its 18-decimal native and 6-decimal ERC-20 interfaces. [Across Arc guide](https://across.to/blog/how-to-bridge-usdc-to-arc) · [Transit announcement](https://across.to/blog/across-integrates-paxos-labs) · [Circle’s Arc model](https://docs.arc.io/arc/concepts/stablecoin-native-model)
8. **AcrossCo transition.** Across’s Sep 17 notice states both ACX exchange options close Jan 8, 2027. Its USDC option lists $0.04375 per ACX. This is a provider-published transition term. [Across buyout notice](https://across.to/blog/completing-the-bridge-across-sunsetting-acx)
9. **ACX token market.** CoinGecko reported $0.04296842 per ACX and $76,761.74 in 24-hour token trading volume, with source timestamp 2026-11-22T06:07:23.000Z. [CoinGecko price feed](https://api.coingecko.com/api/v3/simple/price?ids=across-protocol&vs_currencies=usd&include_24hr_vol=true&include_last_updated_at=true)

## Exact route identifiers

| Network | Chain ID | Asset in the selected rows | Token contract |
|---|---:|---|---|
| Base | 8453 | USDC | `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913` |
| Arbitrum One | 42161 | USDC | `0xaf88d065e77c8cC2239327C5EDb3A432268e5831` |
| Arbitrum One | 42161 | USDC.e, separate observed row | `0xFF970A61A04b1cA14834A43f5dE4533eBDDB5CC8` |
| Arc | 5042 | USDC ERC-20 interface | `0x3600000000000000000000000000000000000000` |
| Robinhood Chain | 4663 | USDG | `0x5fc5360D0400a0Fd4f2af552ADD042D716F1d168` |

[Across registry](https://app.across.to/api/available-routes) · [Arc’s unit and event reference](https://docs.arc.io/arc/concepts/stablecoin-native-model)

## Open verification

| Item | Current result | Evidence that would resolve it |
|---|---|---|
| Authentication and admission | v1 returned 401 without a key. | Owner-approved read-only API access and a fresh four-key capabilities response with a matching quote. |
| End-to-end outcome | This run obtained an unsigned fee estimate. | Historical or explicitly authorized native receipts matched to a v1 order, with finality and settlement tracked separately. |
| Market direction | ETHBEAT supplied a 24h activity view. DefiLlama’s bridge page returned 403 and its bridge API returned 402. Its protocol TVL feed was available. | Same-tracker 7d/30d bridge activity, with a verified window, denominator, route group and methodology. |
| Source acquisition | Official docs and releases were readable. Google returned a traffic challenge. | Keep the provider blog, release feeds and partner surfaces as primary. New public news can be corroborated from original announcements. |
| Non-EVM scopes | The legacy registry excludes the watched Solana, Sui, Stellar and native XRPL corridors in this capture. v1 docs include Solana-specific behavior, with destination actions currently EVM-only. | Per-direction authenticated capability and quote, a route-specific deployed program or contract, native delivery and a documented recovery path. |

## Changed state for market memory

- Added an Across baseline spanning API version and auth, release channel, directional token metadata, fee estimates, 24h tracked bridge volume, liquidity, treasury corridor announcements, secondary token-market data and token transition. Keep those evidence categories keyed separately with provider, scope, observation time, units and refresh window.
- Added a 24h activity observation for the daily sweep. Open additions are a comparable seven-day and 30-day series, authenticated v1 observations, destination receipts and rail-specific recovery.
- **Provisional product inference.** A read-only transfer receipt is the fastest reusable Across contribution for HyperMove, n-payment and test-payment because it can be replayed while authenticated access is pending.
- **Candidate reusable learning.** Preserve API generation and evidence stage in market memory. This run observed successful legacy responses alongside deprecated documentation and a separate authenticated v1 surface. Treat a package prerelease and production route admission as separate observations. Recurring use of this rule and prompt requires owner approval.

The browser served as the explicit public-source adapter. Local memory ingestion uses this bounded evidence file and source links. Stable prompt text and dated run data have separate cache blocks. Provider cache savings are unmeasured.
