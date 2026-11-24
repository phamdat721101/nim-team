# Current product and source-code context

## Context

A fresh read-only git/package snapshot found eight of thirteen expected product checkouts and five missing. Branch/commit presence is not proof of live deployment. No product repository was edited. The raw snapshot is retained privately in `.nim/non-evm-intents-20261116/product-state.txt`.

| Source inspected | Observation | Integration consequence |
|---|---|---|
| `n-payment/src/types.ts`, ChainKey | Solana mainnet/devnet names exist; no Sui key in the inspected union | A chain name is not an execution implementation; a Sui lane needs an explicit contract |
| `n-payment/src/adapters/solana-x402.ts` | `transferSPL()` is a placeholder that throws `SOLANA_NOT_CONFIGURED` | Do not advertise this adapter as a functioning Solana intent executor |
| `n-payment/src/adapters/wormhole-ntt.ts` | RLUSD bridge-then-pay wrapper; recipient is EVM-shaped | This is not a generic Solana/Sui intent adapter |
| `n-payment/src/wormhole/ntt-client.ts` | Default factory loads EVM platform/NTT modules | Wormhole support in one adapter does not establish native VM support |
| `scripts/lib/robinhood-intent-solver-engine.ts` | `CrossChainBridgeIntent` uses EVM-shaped addresses; `syntheticIntents` remains present | Introduce a chain-family boundary; never interpret benchmark orders as live funding |

Absolute source paths and SHA256 hashes are in [local-code-evidence.json](local-code-evidence.json). Focused reads do not constitute a complete security audit.

## Conflicting historical memory

BM25 recall found both a zero-capital cross-chain-fill claim and a later synthetic-order correction. These entries are evidence about past sessions, not authoritative protocol mechanics. Current Swift and DLN sources put destination payout before source unlock. A later source claim cannot repay a same-transaction flash loan without some other same-transaction repayment asset or credit arrangement. The synthetic order correction also means historical scanner output cannot establish real order access or realized revenue.

No old memory record, AGENTS.md rule or product code was silently rewritten. This study records a new source-bounded correction and keeps integration recommendations provisional.

## Remote dependency context

[Mayan repository package metadata](https://raw.githubusercontent.com/mayan-finance/swap-sdk/main/package.json) declares version 16.0.0 and `@mysten/sui` ^2.17.0. [Current integration docs](https://docs.mayan.finance/build/sdk/executing-swaps) require a Sui v2 Core API client and recommend gRPC; they separately describe Solana instruction construction. Exact installed npm version, build output, deployed program/package identity and eligible route must all be resolved before execution. A repository `package.json` version is not a registry publication check.

## Signals → impact → build

The current gap is semantic and native-execution coverage, not a missing universal EVM RPC endpoint. Start by returning accurate capability and recovery metadata. Then implement/test one chain-native unsigned transaction path behind an explicit feature gate. Keep the existing payment interface unchanged until the lifecycle contract is reviewed.
