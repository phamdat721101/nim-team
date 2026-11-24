# Sources, freshness and verification limits

## Fresh read-only observations

| Source | Captured evidence | What it establishes |
| --- | --- | --- |
| Connected `flashloan_capabilities` | [Public capability response](../../../.nim/xrpl-builder-publishing-2026-11-10/public-capabilities.json) | 15 public operations, XRPL market operations, no execution |
| Connected XRPL discovery and estimate | [Discovery](../../../.nim/xrpl-builder-publishing-2026-11-10/xrpl-discovery.json), [estimate](../../../.nim/xrpl-builder-publishing-2026-11-10/xrpl-estimate.json) | Four market edges at ledger108235570; hypothetical negative samples; not atomic or funded execution |
| Exact standalone SDK client | [Raw successful client output](../../../.nim/xrpl-builder-publishing-2026-11-10/sdk-smoke-approved.log) | SDK1.26.0 initialization/list/capability/discovery/estimate roundtrip passes without a wallet |
| Mainnet/Testnet/Devnet WebSocket reads | [Node and feature responses](../../../.nim/xrpl-builder-publishing-2026-11-10/network-state.json) | November10 08:34UTC mainnet108235646 / Testnet22212133 / Devnet6829814; lending/vault disabled/disabled/enabled |
| Remote Git refs | skill90b5005, HyperMovef2defc6 | Latest published HEADs at lookup; local Finance implementation may be newer |

RPC feature responses are node observations; `server_info` and `feature` were separate requests. They are not a single atomic ledger proof. Discovery and the later network snapshot have different ledger identities. The native transaction semantics and exact target network still require transaction-specific validation.

## Current local source evidence

The exact [14-file manifest](../../../.nim/xrpl-builder-publishing-2026-11-10/source-manifest.json) includes the installed skill instructions/Finance runtime, MCP XRPL/Finance readers and OverGuild loader/page/configuration. Git status snapshots retain pre-existing dirty work in the skill/MCP projects; OverGuild was initially clean. No source project was edited.

The published skill revision is available at [90b5005](https://github.com/phamdat721101/flashloan-skill/tree/90b5005eeba9bf60ff04a49263b7ebc8cb69c93f). Source-node dependencies are verified by actual TypeScript AST extraction plus file hashes before spec compilation; AS-SCP's empty graph is not interpreted as evidence of no dependencies.

## Primary XRPL references

The official pages below were captured in an earlier same-day research run, approximately November9 17:08–17:14UTC / November10 00:08–00:14 Vietnam time. This session extracted their immutable saved bodies and rechecked current live node state. It did not freshly browser-fetch those pages, because the gstack browser could not start. Treat the reference acquisition date separately from the fresh RPC/MCP captures.

- [EscrowCreate](https://xrpl.org/docs/references/protocol/transactions/types/escrowcreate): field types, time ordering, token prerequisites.
- [EscrowFinish](https://xrpl.org/docs/references/protocol/transactions/types/escrowfinish): ownership reference, time/condition fulfillment and fees.
- [EscrowCancel](https://xrpl.org/docs/references/protocol/transactions/types/escrowcancel): cancellation is a native submitted transaction.
- [Escrow overview](https://xrpl.org/docs/concepts/payment-types/escrow): lifecycle.
- [Lending Protocol](https://xrpl.org/docs/concepts/tokens/lending-protocol): credit/vault/broker roles and amendments.
- [Single Asset Vaults](https://xrpl.org/docs/concepts/tokens/single-asset-vaults): native vault model.
- [Batch](https://xrpl.org/docs/references/protocol/transactions/types/batch): current inner-transaction restrictions.

Private extracted snapshots are retained under `.nim/xrpl-builder-publishing-2026-11-10/*-official.json`; their requested URL, retrieval metadata and original text are preserved. `_ingest` was not changed.

## Checks and actual interventions

The exact client example passed against the public service. The unsigned escrow helper passed 17 combined local/SDK-output checks, with an explicitly fixture-only address-validator adapter. It is not a native checksum or escrow lifecycle E2E. The isolated OverGuild production build passed; generated content presence and frontmatter are checked separately. Current live blog/editor rendering and mobile/social-preview checks remain unverified.

Browser startup first failed for missing Playwright revisions in both installed gstack builds. An explicit existing-Chrome adapter then timed out. No browser package was installed and no substitute was reported as visual verification. GitHub/SDK DNS restrictions were recovered through approved network execution. One build command initially targeted the wrong working directory and its out-of-workspace log write was blocked; the corrected build ran in the isolated preview.

Strict artifact verification, bounded query/hydrate memory, immutable evidence verification-cache reuse, stable-prefix metadata and errors-only log compaction are recorded in the private proof. Provider cache savings are not measured. Procedure/rule activation is not authorized by memory ingestion.
