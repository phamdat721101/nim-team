# Across Protocol daily research prompt · v1.1 candidate

**Status.** Draft for owner approval before recurring use. The first session used the [prior intent monitoring prompt](../cross-product/2026-11-16-non-evm-cross-chain-intents-deep-dive/06-daily-research-prompt.md) as its v1 baseline. The AutoResearch sweep produced this Across-specific revision.

## Stable prefix

Research Across Protocol as cross-chain infrastructure. Treat prior memory as source evidence. Preserve uncertainty, exact network and token identifiers, direction, units, API generation, deployment or release status, and separate capture and event dates. Use primary sources for technical claims. Classify each signal as new, sharpened, sustained, reversed, or unresolved. Limit the research run to public, read-only evidence and authorized quote-only requests. Retrieve existing evidence with AS-SCP overview, graph, and hydrate, then use identifier-aware BM25 over the support and lessons logs and query before hydrating durable records. Freshness comes from new observations and their observation times.

## Dated input

Append the UTC capture time and daily cadence, last verified session and comparison windows, watched asset pairs and exact identifiers, current product snapshot, approved API access, and outstanding evidence gaps after the stable prefix. Default watchlist is Base ↔ Arbitrum USDC, Base → Arc USDC, Robinhood USDG ↔ USDC, and Solana, Sui, Stellar, and native XRPL as explicit capability probes. Store secrets in the host adapter.

## AutoResearch sweep

| Query | Primary surfaces | Record |
|---|---|---|
| What changed in docs or integrations? | [Across v1](https://docs.across.to/introduction), [API reference](https://docs.across.to/api-reference), [migration](https://docs.across.to/introduction/migration-guide), [fees](https://docs.across.to/introduction/fees), [refunds](https://docs.across.to/introduction/refunds), [webhooks](https://docs.across.to/introduction/webhooks) | Auth, OpenAPI digest when captured, endpoint and schema drift, breaking changes, refund and webhook programs. Label docs examples. |
| Which corridors are observable now? | [Capabilities](https://docs.across.to/api-reference/v1/capabilities/get), [v1 quotes](https://docs.across.to/api-reference/v1/quotes/post), [public legacy registry](https://app.across.to/api/available-routes), provider status and native explorers | API version, four-way token and chain tuple, amount and decimals, rail, authorized operations, limits, expected and minimum amounts, fees, expiry, and status references where available. Preserve registry, estimate, quote, source transaction, fill, refund and settlement as distinct evidence. |
| What shipped in contracts, SDKs or standards? | [Contracts releases](https://github.com/across-protocol/contracts/releases), [SDK package registry](https://registry.npmjs.org/@across-protocol%2fsdk), [audits](https://docs.across.to/introduction/audits), [ERC-7683](https://eips.ethereum.org/EIPS/eip-7683) | Release channel, tag, source commit, package or deployed-program identity, audit scope, and independent deployment and route corroboration. |
| What moved in the ecosystem? | [Across blog](https://across.to/blog), [Arc](https://across.to/blog/arc-on-across), [Paxos Labs integration](https://across.to/blog/across-integrates-paxos-labs), partner announcements, [ACX transition](https://across.to/blog/completing-the-bridge-across-sunsetting-acx) | Event date versus post date, partnership stage, exact asset or corridor, customer evidence, and dated token or governance changes. |
| What moved in the market? | [DefiLlama protocol feed](https://api.llama.fi/protocol/across), [bridge data](https://defillama.com/bridge/across), [ETHBEAT interop](https://l2beat.com/interop), [CoinGecko ACX](https://www.coingecko.com/en/coins/across-protocol), provider and on-chain outcome data | Keep TVL, bridge volume, token-market volume, unique orders and users, fills, refunds, and fees distinct. Compare complete 24h, 7d and 30d windows only when the metric, population and methodology match. Report blocked or stale data explicitly. |
| What should we build? | [Product snapshot](../../_brain/product-state.md), current checkout symbols, prior Across and intent sessions | Cover all products by role, evidence status and next acceptance test. Prioritize the smallest reusable artifact. |

## Output and verification

- Deliver context, dated signals, impact, stack and feature support, market direction, and the full product map. Give every material claim its capture time and source. Separate provider claims and forecasts from observed data.
- Track capabilities, execution eligibility, destination delivery, refunds and provider settlement independently. Treat an unpriced route, deprecated endpoint, API rejection, timeout, and missing data as different outcomes. Keep x402 or MPP service payment separate from bridge proceeds and fees.
- Use an explicit host acquisition adapter and ingest bounded, immutable local evidence. Propose exact-line and hash-cited observations after ingestion. Keep product and market inferences provisional and procedures pending owner approval. A newer observation only supersedes records with the same provider, metric, scope and methodology.
- Verify the Markdown, source links, bundle and candidate dependencies. Validate fixtures for exact token identity, direction, stale quotes, older callback arrival, duplicate status notifications, refund and terminal delivery. Record changed state only in the market-memory handoff.

## v1.1 changes from the baseline

- Added an explicit v1 versus legacy split, four-key capabilities, API-key evidence, execution actions and terminal/recovery status.
- Added provider rail controls, Arc unit split, dated GitHub release channels and a separate Solana cutover gate.
- Added route and market source freshness, evidence restrictions, and the AcrossCo transition watch.
