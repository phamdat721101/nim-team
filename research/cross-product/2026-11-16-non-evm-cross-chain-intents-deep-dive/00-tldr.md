# Cross-chain intents on Sui and Solana: the answer

**As of November 16, 2026.** Read-only primary-source and focused source-code research. No funds moved, wallet signature requested, execution API called or profitable route demonstrated.

An intent specifies the result the user authorizes: exact assets, amount bounds, recipient, chain, deadline and permitted actions. A protocol coordinates execution using native programs/Move modules, solvers or market makers, and a mechanism for proving and settling the result. EVM bytecode is not required. Universal cross-chain atomic rollback is not supplied merely by an intent API.

## Five findings that change implementation

1. **Fast user delivery and solver reimbursement are separate events.** [Mayan Swift](https://docs.mayan.finance/architecture/swift) describes a driver paying on the destination from inventory before the source escrow releases. A single-chain flash loan cannot simply wait for that later reimbursement.
2. **Solana and Sui need different native adapters.** Solana has signed transactions/instructions, accounts, PDA authority and CPI. Sui uses typed objects, Move calls, ownership/capabilities and PTBs. Each can atomically compose local steps; neither transaction model reaches into the other's consensus.
3. **Mayan's general Sui support does not imply Swift availability in the inspected SDK.** Live configuration enabled Sui and Solana origins/destinations. The [pinned Sui dispatcher](https://raw.githubusercontent.com/mayan-finance/swap-sdk/db95154f6a5793c0c3aaf59a209e69c901f3a6a2/src/sui/suiSwap.ts) at commit `db95154...` throws on `SWIFT`; it has MCTP, FAST_MCTP and BLINK branches. The repository declares `16.0.0`; this is not a verification of the published npm package or deployed execution. Quote and version checks remain necessary.
4. **NEAR Intents uses an intermediate settlement ledger.** Matching occurs in `intents.near`; external-chain entry/exit uses bridges. Its [bridge documentation](https://docs.near-intents.org/integration/bridging/overview) lists Sui under POA Bridge and Solana under Omni/POA. Atomic matching on NEAR does not make deposits and withdrawals atomic on Sui/Solana.
5. **Chain support is protocol-specific.** [deBridge](https://docs.debridge.com/home/architecture/supported-chains) and [Relay](https://docs.relay.link/references/api/api_resources/supported-chains) list Solana but not Sui in the inspected tables. Absence from those tables is a coverage limit, not proof of permanent impossibility. [Circle CCTP](https://developers.circle.com/cctp/concepts/supported-chains-and-domains) lists both with different feature columns.

## Best product direction — provisional

Build a quote-and-receipt layer before a solver business: protocol/method capability registry, unsigned chain-native preparation, policy checks, separate source/destination/settlement/refund state, and exact recovery terms. HyperMove can expose read-only discovery; n-payment needs actual Sui and Solana implementations; OpenX can sell evidence-backed routing/settlement monitoring. All product adoption remains a hypothesis.

**Locked sentence:** Cross-chain intents work across non-EVM chains by combining native authorization with asynchronous execution and verifiable settlement; local atomicity, fast delivery and final reimbursement are distinct guarantees.
