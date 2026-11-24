# Source ledger and limitations

All remote capture used the explicitly loaded gstack browse adapter. Raw records live under the immutable [_ingest source directory](../../../_ingest/xrpl/2026-11-07-lending-contribution/). Capture timestamps and URLs are embedded in browser records; the [manifest](09-source-manifest.json) provides SHA-256 digests. The copied local inventory is a point-in-time observation, not deployment verification.

| Evidence | Primary source / captured record | Supports |
|---|---|---|
| Native feature state | [XRPScan API](https://api.xrpscan.com/api/v1/amendments), `amendments.json` | Tracker says credit/vault amendments disabled; Batch fixes enabled |
| Native credit model | [Official use case](https://xrpl.org/docs/use-cases/defi/institutional-credit-facilities), `credit-docs.json` | Uncollateralized lending, brokers, vaults, credentials and cover |
| Loan reference | [Official Loan page](https://xrpl.org/docs/references/protocol/ledger-data/ledger-entry-types/loan), `loan-docs.json`, `loan-markdown.json` | Required-column mismatch |
| Core ledger format | [Pinned ledger_entries.macro](https://github.com/XRPLF/rippled/blob/651bb207b4fd876e60c361c0b9639bb805a2e948/include/xrpl/protocol/detail/ledger_entries.macro), `core-ledger-entries.json` | Field storage/default declarations |
| Existing SDK work | [#3534](https://github.com/XRPLF/xrpl.js/pull/3534), [#3535](https://github.com/XRPLF/xrpl.js/pull/3535), corresponding JSON captures | Open PR scope, overlap and author-reported tests |
| Docs queue overlap | [Scoped GitHub search](https://github.com/XRPLF/xrpl-dev-portal/issues?q=is%3Aopen+Loan), `docs-open-loan.json` | Two bounded search results; no exhaustive vacancy claim |
| Flashloan MCP | `mcp-capabilities.json`, `mcp-discovery-corrected.json`, `mcp-estimate.json` | Actual public operation results, pinned ledger and estimates |
| Local products/skill | `local-adapters.json`, `skill-sources.json`, [inventory](08-product-snapshot.md) | Inspected functions and installed source capabilities |

## Actual interventions and unresolved gaps

The first MCP request used a malformed 42-character currency and returned `INVALID_INPUT`. Correcting it to 40 hex characters produced a valid snapshot. The failed response remains `mcp-discovery.json`. This was an input-construction mistake, not evidence that XRPL discovery was unavailable.

One unquoted browser URL failed in zsh; the next capture initially contained the preceding amendment page. It was detected by its actual URL/content and replaced before archiving. The validator checks source identity rather than trusting the output filename. Future source collection should capture only after a successful navigation.

Memory retrieval surfaced an earlier local native-flashloan proposal and simulated APY. Neither established an accepted XLS, deployed funding primitive or available native flash-borrow operation. These claims are excluded. BM25 also returned an irrelevant Robinhood lesson: it was not treated as XRPL evidence. A broad memory query did not supply current upstream issue ownership, so fresh primary-source calls were necessary.

Laguna remains unidentified and unverified from the preceding ecosystem research. It is not used as a lending dependency here. Custody is relevant for authorization and operations, but no proprietary custody API was accessed. This is a contribution analysis with bounded source coverage, not a complete XRPL lending protocol census.

The loan fixture examples are synthetic. Only market discovery/estimation was exercised live. There was no full node lending lifecycle reproduction, upstream test run, documentation site build, account simulation, economic profitability proof or maintainer acceptance. Proof expiry means the market capture is historical evidence only.
