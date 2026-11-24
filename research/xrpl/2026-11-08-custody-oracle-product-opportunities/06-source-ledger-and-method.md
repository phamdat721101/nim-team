# Source ledger and method

**Date:** 8 November 2026. **Task:** explain custody/oracle mechanics and analyze buildable XRPL product opportunities. **Mode:** research/product analysis only, headless browsing, read-only product source inspection and one controlled run of an existing read-only adapter.

## Current primary sources

- [OracleSet](https://xrpl.org/docs/references/protocol/transactions/types/oracleset): ownership, data types, partial-update and time rules.
- [Aggregation](https://xrpl.org/docs/references/http-websocket-apis/public-api-methods/path-and-order-book-methods/get_aggregate_price): caller-selected publishers, statistics and relative timestamp window.
- [Keys](https://xrpl.org/docs/concepts/accounts/cryptographic-keys) and [multi-signing](https://xrpl.org/docs/concepts/accounts/multi-signing): native authorization mechanisms.
- [Freeze rules](https://xrpl.org/docs/concepts/tokens/fungible-tokens/freezes): separate issued-asset controls.
- [Ripple Custody features](https://ripple.com/products/custody/features/): provider-described policy, governance, orchestration and tokenization. These claims are not an audit of a customer deployment.
- `wss://xrplcluster.com`, read-only feature/server_info/ledger_entry at **2026-11-08T12:46:50.403Z**, alongside validated ledger **108196481**. PriceOracle and the other listed primitives are enabled; native vault/lending remains disabled.

## Local primary evidence

The generated product snapshot was refreshed using scripts/product-status.sh, and original source files were copied into the immutable archive with path/hash metadata. Four inspected repositories' git heads and working-tree-dirty flags are recorded. Source hashes, not commit subjects alone, identify what was read.

The existing DiaOracleClient was imported directly from its local TypeScript source using Node's type stripping. Its RPC dependency returned a captured mainnet response. The missing-pair variant is a controlled fixture. This demonstrates behavior of that class, not a live production trade, customer loss or provider SLA violation. No wallet or private key was used.

Immutable archive: [manifest](../../../_ingest/xrpl/2026-11-08-custody-oracle-products/manifest.json). Evidence summaries: [evidence-summary.json](evidence-summary.json), [opportunity-review.json](opportunity-review.json).

## Recall and context

Knowledge query→hydrate and identifier-aware BM25 over agent-support/lesson logs recovered the previous freshness boundary and source-identity lessons. Prior observations were a baseline; current docs, new RPC state and actual source inspection supplied this recommendation. AS-SCP overview→graph→hydrate was attempted; the Markdown candidate had no edges and did not resolve to a symbol range. Explicit partial reads supplied context instead.

## Boundaries retained

- The configured Oracle exists and labels its Provider as diadata; brand ownership and source independence were not independently established.
- The observed source age is a timestamp fact, not a claim of breach against an unknown service commitment.
- The stablecoin fallback case is controlled input, not evidence of an actual depeg.
- Custody approval, reserve reconciliation and tokenized servicing require customer/vendor information not available here.
- Laguna remains an announced credit-product prospect, not a customer, verified custodian, oracle deployment or commercial benchmark.
- Five expected product repositories are missing; no capabilities are inferred for them.
- No application source, AGENTS.md, canonical prompt or harness config was edited. Only research artifacts, generated product state and dashboard were changed.

## Learning candidate

Preserve **publishedAt, observedAt, ledger context, exact asset identity and quality status** as independent evidence. Reusing existing code is useful only after checking its actual data semantics. This remains a proposed reusable learning; no procedure or rule was activated.
