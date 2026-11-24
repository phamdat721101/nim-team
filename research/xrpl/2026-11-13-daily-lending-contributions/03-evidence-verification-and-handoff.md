# Evidence, verification and changed-state handoff

2026-11-13. Research publication only. Capture observations remain historical and proposals remain provisional.

## Evidence

- [Source inventory](04-source-inventory.json): primary URLs, response status, timestamp and raw-body hashes. Raw public-source captures remain under gitignored `.nim/xrpl-20261113`; they are not required for reading this package. They were acquired with the gstack browser and explicit read-only WebSocket host adapter.
- [Node snapshot](05-node-snapshot.json): three network identities, node-reported versions and feature flags; separate server_info/feature requests. No binary attestation or shared atomic ledger pin is claimed.
- [MCP discovery](06-mcp-discovery.json) and [estimate](07-mcp-estimate.json): unchanged proof-bearing snapshot passed to estimate; hypothetical funding, bounded search, negative samples, no native transaction supplied. Its 10-minute proof has expired; it cannot be used as a fresh quote.
- [Vault reproduction](09-vault-mapping-reproduction.json): official vault_info example plus a synthetic nonzero-share extension, run against actual n-payment source via the existing tsx loader. Source hash retained. No live vault was queried. Reproduction establishes a mapping defect; an exact economic conversion still needs scale, units and rounding rules.
- Core source tree: 8ab065668a02f9525f200c72d58aefb3bd5351e1. SDK tree: 0ce90e29186139036018bac23b7b3ef2596dd990. Released 3.4.1 ledger format was also read independently. Current branch implementation, released software, specifications and actual network activation are distinct evidence layers.

## Verification performed

[20 research checks](10-research-verification.json) passed: thirteen raw-packet hashes, three network/feature identities, unchanged MCP ledger/funding/status, major-branch PR status, queue coverage, actual product-source hash/reproduction, transport dependency hash/export, and explicit report limitations. [Strict harness results](11-harness-result.json) show successful verification and rejection of a deliberately false-success output. Repeated verification hit the local cache.

[Compiled specification](08-vault-statement-spec.md): one real connectReadOnlyRpc dependency resolved, with an independent source hash check. Its current allowlist does not include vault_info; that adapter extension remains proposed. Compilation is not an adapter implementation test.

Stable prefix equality and memory-prior round trip were measured locally. No provider/model cache usage or financial saving was measured. Errors-only log compaction retained the short verification result unchanged (0% reduction). This avoids an invented savings claim.

## Actual interventions and remaining limits

Recall exposed unsupported historical native flash-borrow/risk-free APY claims; those were excluded. Markdown graph traversal yielded no dependencies and file-node hydration failed, so bounded direct reads supplied context without invented edges. Missing gstack Chromium was installed with approval. Cross-origin fetch failures were retained and corrected by navigating to the source origin. Guessed repository/code paths were corrected through repository trees.

The local Flashloan skill sources CLI failed because @mysten/sui was missing. Its source registry lacks an XRPL lane; that does not establish that no XRPL code exists anywhere. No dependency repair or runtime readiness claim follows.

Strict research verification initially rejected a missing exact approval-disclosure phrase; the disclosure was made explicit and verification then passed. Nim-memory rejected a stale proposal after episode capture advanced the store and separately rejected a missing source coverage declaration. Fresh ingestion and explicit full reviewed-source coverage resolved both without bypassing validation.

Native loan lifecycle tests, C++ build, SDK upstream suites, live vault accounting and product deployments were not run. Author-reported tests in discussions/PRs remain attributed, not reproduced. Private channels, reserve attestations and commercial adoption were not verified.

## Changed state and next work

Published this session and updated its indexes/dashboard bundle. Product implementations, canonical prompt and upstream threads remain unchanged. Product-sync refreshed the 13-product inventory; five optional checkouts are missing. `scripts/clone-products.sh` can inspect the product map, but no clones were attempted.

Local memory source and grounded consumer observation are committed. Contribution priority and reusable learning are provisional. Harness/host episodes were recorded; consolidation returned NO_ELIGIBLE_TRAJECTORY and activated no procedure. Owner-approved publication does not approve procedural memory or future external messages.

Next proposed engineering task: correct n-payment field mapping, establish complete-response/asset/scale/version behavior, and offer a small fixture on an existing upstream thread after rechecking its latest status and ownership. No comment, PR, wallet signature or transaction was sent during this research.

**Locked sentence:** Publish reproducible observations and their limits; keep proposed implementation and procedure approval separate.
