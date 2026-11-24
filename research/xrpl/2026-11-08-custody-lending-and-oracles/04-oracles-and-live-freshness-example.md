# Native oracles: publication, aggregation and a live failure case

## What XRPL natively provides

An `Oracle` ledger object stores price observations for up to ten asset pairs. The controlling account creates or updates it using `OracleSet`. The ledger validates ownership, transaction format and protocol constraints; it does not independently query exchanges or establish that the asserted value is true. [Oracle concept](https://xrpl.org/docs/concepts/decentralized-storage/price-oracles); [OracleSet](https://xrpl.org/docs/references/protocol/transactions/types/oracleset).

A representative path is:

```mermaid
flowchart LR
  S[External market or administrator] --> P[Publisher backend]
  P --> C[Custody and signing controls]
  C --> T[OracleSet]
  T --> O[Oracle ledger object]
  O --> A[Application selected aggregation]
  A --> R[Freshness and risk policy]
  R --> X[Permitted action]
```

## The fields that matter

- `Owner` and `OracleDocumentID` identify the publisher-controlled object.
- `Provider` is an arbitrary publisher-supplied label. Writing “Chainlink” or another brand there does not authenticate a partnership or brand-operated feed.
- `BaseAsset` and `QuoteAsset` identify the quoted pair. An application's full asset mapping must distinguish issuer-specific assets and execution networks; “USD” is not automatically RLUSD or redeemable USD cash.
- `AssetPrice` is an integer representation and may be returned as hexadecimal. Decode it before applying `Scale`: **price = integer / 10^Scale**.
- `LastUpdateTime` uses **Unix time**, unlike many XRPL fields that use the Ripple epoch.
- `URI` can point to external data or an attestation, but a pointer is not a native verification of the referenced claim.

On `OracleSet`, the supplied update time must be within 300 seconds of ledger close and move forward for updates. That constraint applies when publishing; it does not force the publisher to publish again tomorrow. [Oracle object](https://xrpl.org/docs/references/protocol/ledger-data/ledger-entry-types/oracle); [transaction rules](https://xrpl.org/docs/references/protocol/transactions/types/oracleset).

The timestamp is also a publisher-supplied claim: protocol acceptance cannot establish that the underlying observation was measured at that time. Separately, Vault subscription/redemption dates use the Ripple epoch. A consumer must not apply the Oracle timestamp conversion to those vault fields. [Vault fields](https://xrpl.org/docs/references/protocol/ledger-data/ledger-entry-types/vault).

## Partial updates have non-obvious consequences

If an existing pair is omitted from an update, its pair entry can remain but its price and scale are cleared to mark it outdated. Explicitly including an existing pair without AssetPrice deletes it. Including a price without Scale resets Scale to its default. Consumers must distinguish absent price, zero price and historical price rather than carrying values forward implicitly. [OracleSet update table](https://xrpl.org/docs/references/protocol/transactions/types/oracleset).

## Aggregation is selected by the caller

`get_aggregate_price` accepts a caller-provided list of oracle account/document identifiers and returns mean, median and optionally trimmed statistics. The list can contain one to 200 identifiers. The method does not select an economically independent or trustworthy committee for the application.

`trim` controls outlier trimming. `trim_threshold` controls the relative time window anchored to the latest supplied Oracle timestamp. The response's `time` is the newest timestamp in the selected set. Neither field proves every selected source is independently fresh against the current wall clock. For an absent current pair price, the API can inspect up to three previous Oracle versions. [Aggregation reference](https://xrpl.org/docs/references/http-websocket-apis/public-api-methods/path-and-order-book-methods/get_aggregate_price).

## Actual mainnet observation

The OracleSet reference links a real transaction, hash `11449FDBDF40345F08B2E1537EA9590369B5A662CDEB3DB71F9A2CC04E1012C1`. A read-only lookup found it validated successfully in ledger 99502942 on 13 October 2025. We then queried that publisher's current Oracle object:

| Field | Observation |
|---|---|
| Owner | `roosteri9aGNFRXZrJNYQKVBfxHiE5abg` |
| OracleDocumentID | 3 |
| Provider label | `threexrp`; this is a label, not independent identity verification |
| Validated ledger | 108188618 |
| Stored XRP/USD integer | hexadecimal `1b534`, decimal 111924 |
| Scale | 5 |
| Decoded historical value | **1.11924** |
| LastUpdateTime | **10 June 2026, 04:10:45 UTC** |
| Read observed | **8 November 2026** |

This is an old observation, **not a current XRP market quote**. It was about 151 days old at the aggregation check.

We submitted a read-only request pinned to the same validated ledger, using that single oracle and `trim_threshold:60`. The RPC returned success, `validated:true`, dataset size 1, median 1.11924 and the same June timestamp. The source is its own freshest source, so the relative window does not reject it. [Exact request/response](../../../_ingest/xrpl/2026-11-08-custody-lending-oracles/live-aggregate-stale-example.json); [decoded observation](oracle-freshness-observation.json).

This demonstrates a consumer-integration hazard, not a consensus violation or a claim that every XRPL feed is stale. A validated ledger faithfully storing an old observation can still be unsuitable for a new financial decision.

## What a consumer must add

An application needs independent publisher verification, correct asset/issuer mapping, an absolute maximum age, future-time bounds, minimum usable source count, per-source timestamps where required, outlier/disagreement policy, validated-ledger checks and defined behavior on missing data. These are design requirements for an adapter, not rules installed into existing workspace products by this research.

For the sampled value, a 60-second **absolute** maximum age would reject the report. A single-source aggregate has no cross-source corroboration even when its standard deviation is zero. Do not misread zero dispersion as strong assurance.

## How this differs from Chainlink

XRPL supplies a native data container and query machinery. A provider such as Chainlink, Band or DIA would still need a verified publishing/integration arrangement. Their names appearing as examples in the Provider field documentation does not prove those providers operate the sampled account or a current native feed.

Native Oracle objects primarily represent price-style asset-pair data. Structured reserve statements, liabilities, custody encumbrances, legal eligibility and narrative event outcomes require additional schemas, sources, attestations or systems. Current native lending is not documented as consuming an Oracle object to perform automatic collateral liquidation.
