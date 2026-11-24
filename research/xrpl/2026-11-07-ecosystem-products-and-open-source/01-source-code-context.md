# Existing product code: what can actually be reused

The local product snapshot was refreshed with `scripts/product-status.sh --stdout`. Eight of the thirteen listed repositories were available; OpenX-S, Kinetic, brain-skill, openx-builder-skill and openx-deep-research-analyst were absent locally. Local Git/package evidence does not establish a production deployment.

| Product / inspected source | Observation | Practical reuse boundary |
|---|---|---|
| n-payment `src/xrpl/client.ts` | `XrplClient` composes connection, wallet, vault, oracle and swap clients and RLUSD operations | Existing integration surface; no new rail needs to be invented |
| n-payment `src/xrpl/vault.ts` | `XrplVaultClient` constructs VaultCreate/Deposit/Withdraw, signs and submits; exposes `vault_info` reads | Code availability does not prove Mainnet amendment availability. No explicit amendment preflight was observed in the inspected method bodies; the full call graph was not audited |
| n-payment `src/xrpl/x402-scheme.ts` | Payment header codecs, invoice memo binding and `XrplFacilitatorClient` exist | Compare exact package/scheme/facilitator versions; do not assume every published x402 example uses the same wire format |
| HyperMove `src/lib/mcp/xrpl-readiness.ts` | Public-address funding, reserves and trustline readiness checks | Useful starting point for onboarding/reporting; a readiness report is not an execution authorization |
| HyperMove `src/lib/mcp/flashloan/xrpl.ts` | Discovery pins reads to a validated ledger hash; simulation rejects signed transactions | Preserve ledger identity and unsigned simulation boundary in a productized report |

**Dependency observation:** n-payment's root package declares `xrpl >=4.0.0` as a peer dependency. Its local installed copy is 4.6.0. Current upstream npm latest is 5.3.0, with Node >=20.19.0 declared. A broad peer range does not prove compatibility with every future major. No upgrade was performed.

Read-only source references: [n-payment client](../../../../../payment/n-payment/src/xrpl/client.ts), [vault client](../../../../../payment/n-payment/src/xrpl/vault.ts), [x402 scheme](../../../../../payment/n-payment/src/xrpl/x402-scheme.ts), [HyperMove readiness](../../../../../hypermove/hypermove-app/src/lib/mcp/xrpl-readiness.ts), [HyperMove ledger reader](../../../../../hypermove/hypermove-app/src/lib/mcp/flashloan/xrpl.ts).

These are partial architecture reads, not a new security audit. Prior Xaman audit work and draft PR references remain historical until their upstream status is independently checked. No prior claim of risk-free yield, guaranteed profit or deployed lending is accepted as current evidence.
