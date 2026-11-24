# Cross-chain intents on Sui and Solana — deep dive

November16, 2026 · Primary-source and focused code research · Local research publication; implementation and reusable procedures remain proposed.

## Takeaways

Intents coordinate native authorization and asynchronous settlement across VMs. Fast delivery is distinct from source reimbursement. The most consequential current implementation finding is Mayan's general Sui activation alongside an unconditional SWIFT rejection in the inspected Sui SDK dispatcher. NEAR, DLN, Relay and CCTP use different trust and recovery models.

## Files

| File | Purpose |
|---|---|
| [00-tldr.md](00-tldr.md) | Main findings and product decision |
| [01-source-code-context.md](01-source-code-context.md) | Current local implementations and contradictory prior memory |
| [02-ecosystem-map.md](02-ecosystem-map.md) | Protocol support, trust and namespaced identifiers |
| [03-market-intelligence.md](03-market-intelligence.md) | Four end-to-end execution/settlement models |
| [04-gstack-15-frame.md](04-gstack-15-frame.md) | Honest candidate scoring and risk review |
| [05-integration-thesis.md](05-integration-thesis.md) | All-product map and proposed build order |
| [06-daily-research-prompt.md](06-daily-research-prompt.md) | Inactive monitoring prompt for owner review |
| [07-sui-solana-native-execution.md](07-sui-solana-native-execution.md) | Wallet, object/account, program and composition details |
| [08-failures-recovery-and-solver-economics.md](08-failures-recovery-and-solver-economics.md) | Failure matrix, refunds, inventory and flash-loan boundary |
| [09-evidence-verification-and-handoff.md](09-evidence-verification-and-handoff.md) | Scope, verification, interventions and changed state |
| [10-source-ledger.md](10-source-ledger.md) | Dated primary-source acquisition ledger |
| [11-proposed-adapter-spec.md](11-proposed-adapter-spec.md) | Dependency-compiled migration proposal; not implementation |
| [route-capabilities.json](route-capabilities.json) | Captured support and route qualifications |
| [source-manifest.json](source-manifest.json) | Source capture hashes and HTTP outcomes |
| [local-code-evidence.json](local-code-evidence.json) | Focused local source paths and hashes |
| [verification.json](verification.json) | Artifact/static checks and harness result |
| [memory-receipt.json](memory-receipt.json) | Eleven cited observations, two provisional inferences and verified episode |

## Cross-references

- [Cross-product topic](../README.md)
- [Prior intent economics investigation](../../all-defi-protocol/2026-11-12-zero-capital-flashloan-strategy-map/07-profit-resource-inventory-and-intent-hunting.md)
- [Unified finance account investigation](../2026-11-09-unified-finance-account-investigation/README.md)
- [Current private memory workflow](../../../_brain/nim-memory-harness.md)

## Locked sentence

*Cross-chain intents work across non-EVM chains by combining native authorization with asynchronous execution and verifiable settlement; local atomicity, fast delivery and final reimbursement are distinct guarantees.*
