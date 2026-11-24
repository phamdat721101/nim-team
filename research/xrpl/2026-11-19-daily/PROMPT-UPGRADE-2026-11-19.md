# Proposed XRPL prompt upgrade

Canonical v4.74 → proposed v4.75. Owner approval required for adoption.

| Change | Proposed wording |
|---|---|
| Refine rules 91–93 | Fetch dated amendment status for SingleAssetVault, LendingProtocol and LendingProtocolV1_1 independently. Capture network, ledger/index or snapshot time, trusted-set votes and enabled status. Gate any native credit action by the exact required amendments. |
| Correct Batch and signer assertions | Check transaction type against the Batch inner allowlist. Loan, vault and broker operations fail this gate under the current reference. Enforce operation-scoped signing; distinguish outer Batch signing from delegated inner operations. |
| Replace sizing proxy | Record issuer obligations as inventory context. Derive route bounds from issuer-qualified pair depth and current quote, with source and ledger evidence. |
| Add environment watch | Monitor the Nov 25 Testnet/Devnet reset and local fixture IDs. Track the dedicated Lending Devnet separately. |
| Add surfaces | [Reset notice](https://xrpl.org/blog/2026/testnet-devnet-reset), [amendment snapshot](https://xrpldashboard.com/amendments/2026-11-18), [Batch reference](https://xrpl.org/docs/references/protocol/transactions/types/batch) and [sidechain status](https://docs.xrplevm.org/pages/developers/resources/network-status). |

**Proposed daily preflight.** Which network and ledger prove each feature? Which objects and signers are eligible, which reset invalidates a fixture, and who supplies the exact route quote? Replay a negative Batch case and one stale-fixture example before approval.

