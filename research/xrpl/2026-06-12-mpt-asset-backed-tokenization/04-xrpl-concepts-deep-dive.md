# 04 — XRPL concepts deep dive

**Date:** 2026-06-12  ·  **Source:** xrpl.org/docs/concepts (and 9 sub-pages: networks-and-servers / consensus-protocol / ledgers / transactions / payment-types / tokens / accounts / xrpl-sidechains / decentralized-storage)  ·  **Purpose:** locked technical foundation for the comparison in [`05-technical-comparison.md`](./05-technical-comparison.md)

The xrpl.org concepts hub organizes XRPL into 9 conceptual surfaces. We dive into each below with the level of detail needed to argue technical differentiation against Ethereum, Solana, Sui, Bitcoin, Cosmos-SDK, and Stellar.

## 1. Networks and Servers

XRPL is a **peer-to-peer network** of `rippled` servers running the same source code (XRPLF/rippled, MIT-licensed C++). Server roles:

- **Tracking servers** — read-only, serve client requests, do not vote in consensus
- **Validators** — operated by XRPLF members + Ripple + community + universities + Coil + Bitso etc.; vote in consensus
- **Stand-alone mode** — single-server testing only

There is also `clio`, a read-optimized companion to `rippled` (TypeScript-friendly API surface, what most public RPCs run; XRPLF/clio).

### Three live networks

| Network | Genesis | Purpose | Native asset |
|---|---|---|---|
| **Mainnet** | 2012 | Production | XRP |
| **Testnet** | 2018 | Staging — same `rippled` code, faucet-funded | Test XRP |
| **Devnet** | 2020 | Bleeding-edge feature testing — amendments may activate here weeks before mainnet | Dev XRP |

Plus 2 sidechains live (XRPL EVM via Axelar; Xahau Network).

### Public RPC endpoints we use

```
mainnet ws:  wss://xrplcluster.com  (Coil-operated)
testnet ws:  wss://s.altnet.rippletest.net:51233
devnet ws:   wss://s.devnet.rippletest.net:51233
clio mainnet:  https://s2.ripple.com
```

n-payment's `connection.ts` uses these via the `xrpl-builder` chain key registry.

## 2. Consensus Protocol

This is XRPL's most distinctive technical property and the foundation of every comparison in [`05-technical-comparison.md`](./05-technical-comparison.md).

### Properties (from the spec, ordered by priority)

> Correctness > Agreement > Forward Progress

If too many participants are unreachable or misbehaving, the network **stops making progress rather than diverging or confirming invalid transactions**. This is the opposite of Bitcoin/Ethereum (which keep producing blocks and resolve forks via longest-chain). XRPL **halts** rather than risks a chain split.

### Mechanism — Federated Byzantine Agreement (FBA)

Each participant chooses a **Unique Node List (UNL)** — a set of validators they trust to be honest. As long as ≥80% of one's UNL agrees, consensus rounds proceed. Validators iteratively converge their proposals until ≥80% agree on the same transaction set, then ledger version is **validated** and final.

**Tolerances:**
- < 20% faulty validators on the UNL → consensus continues unimpeded
- 20-80% faulty → network halts (Forward Progress sacrificed for Correctness)
- > 80% colluding → fraudulent ledger could be validated (this is the theoretical attack threshold)

### Why it matters for the comparison

XRPL **does not** use Proof of Work or Proof of Stake. Validators are **not paid**. There is no slashing economy, no MEV in the classic sense, no front-runner. This is the architectural choice that delivers **3-5s finality + sub-cent fees + zero protocol-level economic incentive misalignment**.

The trade-off: validator selection is **semi-permissioned via UNL recommendations**. The default UNL ships with rippled and is curated. This is the most-criticized aspect ("XRPL is not really decentralized") and the most-defended ("it's federated, not centralized; you choose your UNL").

For institutional FI buyers, this is exactly the right trade-off: **deterministic finality + no MEV + auditable validator set** > "permissionless" PoW/PoS with reorgs.

### Cycle time

Each consensus round resolves in **3-5 seconds**. That is the ledger close time. There is no concept of "block height N+1 might re-org back to N" — once a ledger version is validated, it is final.

## 3. Ledgers

A ledger version contains:
- **State** — the entire current state of all accounts, trustlines, MPT issuances, NFTs, escrows, AMM pools, vaults, oracles (typed ledger entries; XRPL has 30+ entry types)
- **Transactions** — the set applied to the previous ledger to reach this one
- **Metadata** — index, hash, parent hash

**Critical property:** each ledger version contains the **entire current state**. You don't need full history to know "what's happening now." Compare: Bitcoin's UTXO set must be reconstructed from genesis history; Ethereum's state can be read from any block but full archive is huge. XRPL ledgers are self-contained snapshots.

### Genesis quirk

Ledgers 1-32569 were **lost** in early 2013 due to an operational mishap. Mainnet ledger #32570 is the earliest available. New testnets start fresh at index 1.

## 4. Transactions

XRPL's TX model is **typed-transaction-with-fields**, NOT smart-contract-call. There are ~50 transaction types covering specific operations:

| Category | Types |
|---|---|
| Payments | `Payment`, `EscrowCreate`, `EscrowFinish`, `EscrowCancel`, `PaymentChannelCreate`, `PaymentChannelFund`, `PaymentChannelClaim` |
| Trustlines | `TrustSet` |
| MPT (XLS-33) | `MPTokenIssuanceCreate`, `MPTokenIssuanceDestroy`, `MPTokenIssuanceSet`, `MPTokenAuthorize` |
| NFT (XLS-20) | `NFTokenMint`, `NFTokenBurn`, `NFTokenCreateOffer`, `NFTokenAcceptOffer`, `NFTokenCancelOffer`, `NFTokenMintOffer` (Tequ's PR) |
| AMM (XLS-30d / XLS-547) | `AMMCreate`, `AMMDeposit`, `AMMWithdraw`, `AMMVote`, `AMMBid`, `AMMDelete` |
| DEX | `OfferCreate`, `OfferCancel` |
| Vault (XLS-65) | `VaultCreate`, `VaultDeposit`, `VaultWithdraw`, `VaultDelete`, `VaultSet` |
| Oracle | `OracleSet`, `OracleDelete` |
| Identity | `DIDSet`, `DIDDelete` |
| Account | `AccountSet`, `SetRegularKey`, `SignerListSet` |
| Multi-sig | `SignerListSet` + multi-signed any tx |
| Governance | `EnableAmendment` (validators), `SetFee`, `UNLModify` |

Every TX carries:
- `Account` (sender)
- `Sequence` (replay-protection counter; or `TicketSequence` for parallel-friendly ordering)
- `Fee` (in drops; minimum dynamically rises with network load)
- `Flags` (per-tx-type flag bitmap)
- type-specific fields

### Parallel-friendly ordering via Tickets

`TicketCreate` reserves N "ticket sequences" usable in any order. Lets one account submit multiple parallel transactions without sequence-number contention. Used heavily by HFT-style DEX market makers.

## 5. Ledger Payment Types

This is uniquely XRPL: there are 6 distinct payment primitives, each with different security/cost properties:

| Type | Purpose | Round-trip |
|---|---|---|
| **Direct XRP Payment** | Send XRP from A to B | ~3-5 s |
| **Cross-currency Payment** | Send X currency from A; B receives Y currency (rippled finds path through DEX + AMM atomically in one tx) | ~3-5 s |
| **Escrow** | Time-locked or condition-locked transfers | finish-condition-met |
| **Payment Channels** | Bilateral micropayment streams (settle off-ledger, claim periodically) | sub-second |
| **Checks** | Like personal checks; recipient cashes when ready | recipient-driven |
| **Partial Payments** | Deliver-best-effort with explicit slippage tolerance | ~3-5 s |

Cross-currency payment is the killer XRPL primitive — `ripple_path_find` returns a path through any liquidity (trustline pools, AMMs, MPTs once XLS-547 lands), and a single `Payment` tx executes the full route atomically.

## 6. Tokens

Three categories:
- **XRP** (native) — exists on every account, no trustline needed, used to pay fees and meet reserves
- **Trust Line Tokens** (v1 fungible) — old standard, still production
- **Multi-Purpose Tokens** (v2 fungible) — new standard, see [`02-mpt-deep-dive.md`](./02-mpt-deep-dive.md)
- **NFTs** (XLS-20) — non-fungible

XRP itself has unique properties:
- All XRP was created at genesis (100B initial supply)
- Cannot be re-minted
- Burned by every transaction (gas-equivalent)
- Used to meet **owner reserves** (currently 1 XRP base + 0.2 XRP per object)
- Can be sent without trust-line (unlike all other tokens)

## 7. Accounts

Accounts are identified by **classic addresses** (e.g., `rPjBnXdzDpbT2pgNmTQqfx4eQ4LqgQyhM3`) or **X-addresses** (a single string combining classic address + destination tag for exchange use cases).

### Reserves

- **Base reserve:** 1 XRP — must be held to keep the account alive
- **Owner reserve:** 0.2 XRP per **owned object** in the ledger (trustline / MPT issuance / MPT holding / NFT / AMM share / vault / escrow / offer / etc.)

If you delete owned objects, your reserve drops, and you can spend the freed XRP. This is why our `vault.ts` precondition checks `xrpDrops < this.minXrpReserve` (5 XRP default) before VaultCreate — you need headroom for the owner reserve.

### Multi-signing

Any account can have a `SignerListSet` configured. From then on, any TX must be signed by N-of-M signers meeting a quorum threshold. Ripple uses this for institutional issuers; we'll likely use it for high-value treasury wallets in v0.27.

### Regular Key

An account can authorize a **regular key** that can sign on its behalf. The master key (the seed) can be moved offline and never used. This is a security best practice for long-lived issuer accounts (e.g., MPT issuer for an institutional T-bill program).

## 8. XRPL Sidechains

Two production sidechains:

### XRPL EVM Sidechain (via Axelar)

- Full Ethereum-compatible EVM
- Bridged to XRPL mainnet via Axelar's General Message Passing
- Native gas token: bridged XRP
- Use case: deploy Solidity contracts, get EVM tooling (Remix / Hardhat / Foundry / OpenZeppelin)
- TVL ~$50M (Q2 2026 estimate)

### Xahau Network

- XRPL fork operated by Xahau Foundation (Tequ is a member)
- Adds **Hooks** (XRPL's smart-contract-equivalent — small, sandboxed C++/WASM modules attached to accounts that fire on transactions)
- Native asset: XAH (separate from XRP)
- Use case: programmable account behavior on top of XRPL primitives

## 9. Decentralized Storage

XRPL itself stores ledger state but is **not** a general-purpose blob store. The decentralized-storage section in xrpl.org concepts is mostly about pointing to off-chain data via:
- **Domain field** in account settings (TOML at issuer's domain)
- **MPTokenMetadata** (1024-byte budget — for tiny on-chain blob)
- **NFT URI** field
- **Oracle** entries (for price feeds)

For larger blobs (videos, large documents), the standard pattern is to put a URL in the metadata and host the data elsewhere (IPFS / Arweave / Walrus / S3). We're already using this pattern in OpenLoop's MemWal (Walrus) and arb-loop's EigenDA + Arweave for L4+L5 memory.

## Things XRPL does NOT have (and what fills the gap)

| Thing missing | Why it's missing | What fills the gap |
|---|---|---|
| Turing-complete smart contracts | Design choice — protocol-native primitives only for safety + auditability | XRPL EVM Sidechain (Axelar) for Solidity; Xahau Hooks for sandboxed logic |
| Account abstraction | Multi-sign + Regular Key approximate it | OWS wallet abstraction in n-payment |
| Cross-chain interop natively | XRPL is XRPL-first | Wormhole NTT (n-payment v0.22), Axelar (XRPL EVM), LayerZero |
| Dynamic fees / bidding | Fees rise with network load but no priority bidding | n/a (intentional) |
| Privacy by default | Public ledger | XLS-96 Confidential Transfers (in dev) |
| Generalized state machine | Replaced by typed-transaction model | Hooks (Xahau) or EVM Sidechain |

## Summary — XRPL's architectural identity

XRPL is **the typed-transaction blockchain optimized for finance**:
- Federated consensus (3-5s finality, no PoW, no PoS)
- 30+ specialized transaction types covering payments, tokens, escrow, DEX, AMM, vault, lending, oracle, identity, governance
- Sub-cent fees (~$0.0002 per tx)
- No smart contracts at the base layer (auditability + no contract risk)
- 13-year continuous mainnet uptime with zero protocol-level halts beyond intentional amendment-vote freezes
- Reserve-based anti-spam (your owned objects cost XRP)
- Federated trust via UNL (you choose validators)

This positioning is the basis of [`05-technical-comparison.md`](./05-technical-comparison.md).
