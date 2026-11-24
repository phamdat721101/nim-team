# Existing product and code context

Fresh local product snapshot: [13-product evidence](../../../.nim/unified-finance-2026-11-09/product-snapshot.md). It is a read-only stdout capture; the already-modified shared product-state file was preserved. Five registered product repositories are absent locally. Repository/package evidence is not evidence of live service deployment.

| Component | Observed code | Reuse and gap |
|---|---|---|
| n-payment research | `LendingResearchClient.auditLendingPosition`, `ProtocolAdapter` and `PositionHealthSnapshot` | Useful EVM read boundary; schema needs a new native-chain model or distinct adapter contract. |
| n-payment chain schema | `RESEARCH_SUPPORTED_CHAINS`: Ethereum, Base, Arbitrum, Optimism; identifier regex is 0x-shaped | Native XRPL accounts and loan objects need a separate schema; Robinhood is absent from this lending-chain subset. Extending payment coverage does not add lending support. |
| Morpho adapter | `supportedChains` is Ethereum/Base in the inspected implementation | Reuse Base reads only after market and address validation; no claimed full multi-chain parity. |
| n-payment MCP | `McpServer`, `MCP_PROTOCOL_VERSION='2025-11-25'` | Paid tool transport exists. The fetched MCP site presents 2026-07-28 as latest; negotiate and test actual client compatibility before reuse. |
| HyperMove research service | `services/flashloan/server.ts` configures Ethereum, Arbitrum, Base, Robinhood and XRPL RPC endpoints | Useful target-network research configuration, not proof that every listed operation supports submission or native credit. |
| OpenX and openx-rollover | Existing marketplace and position intelligence products | Proposed consumer account can live as one OpenX Finance surface, with HyperMove/n-payment behind it. No new brand or backend is technically required. |

Verified dependency manifest: [file hashes and AST symbol locations](../../../.nim/unified-finance-2026-11-09/source-manifest.json). Compiler: [result](../../../.nim/unified-finance-2026-11-09/compile-result.json). The initial compiled spec checked five real symbols in their actual source files through a read-only host adapter, and rejects a nonexistent dependency. It does not certify runtime compatibility or production readiness.

AS-SCP overview → graph → hydrate completed against the workspace scripts. An attempted sibling-repository index hit EPERM because search writes its own index under that root. The investigation then used read-only AST extraction and stored artifacts here; it did not require modifying sibling repositories. This is an observed host-adapter boundary, not a reason to assume symbols exist.

## Preserve rather than restart

One product should compose: OpenX user interface and account history; HyperMove typed tool gateway; n-payment payment/identity rails; openx-rollover research and alerts; reviewed chain-native transaction builders. Kinetic supplies a future prediction-card design reference, but its registered repository is absent locally. Missing SDK repositories are not dependencies for the first release.

The existing July “two primitives” vision is historical context, not a newly approved strategy constraint. This proposal strengthens an OpenX user-facing finance surface and uses HyperMove infrastructure; it does not silently activate a new workspace rule.

## Four-network upgrade code findings

The current target scope is XRPL, Arbitrum One, Base and Robinhood Chain. Initial Solana/Sui symbols are historical comparison evidence, not dependencies for this upgrade.

- `AaveV3Adapter.supportedChains` includes Arbitrum One and Base; this is source-level read support, not a checked live market.
- `MorphoBlueAdapter.supportedChains` contains Ethereum and Base in the inspected source. Arbitrum/Robinhood require explicit per-chain resolution and adapter admission; never reuse a Base singleton address by default.
- Native `XrplWallet.sign()` has a fallback that invokes `signAndSend(..., 'xrpl:testnet', ...)` and returns an empty `tx_blob`. It does not preserve a pure prepare/sign/submit separation. Do not wire it into the proposed review flow unchanged. No seeds or credentials were inspected and no method was invoked.
- `src/ows/cli-driver.ts` also contains signing/submission paths with chain arguments; the pattern was checked across related modules. A signer facade must bind the requested native network and return a signed artifact separately from broadcast.

The upgrade dependency manifest uses six actual symbols: LendingResearchClient, ProtocolAdapter, McpServer, AaveV3Adapter, MorphoBlueAdapter and XrplWallet. Symbol existence and source hashes are evidence of code location, not an approved reuse or runtime claim. [Upgrade dependency evidence](../../../.nim/unified-finance-four-networks-2026-11-09/source-manifest.json).
