# 03 — Stellar-Native Architecture (Soroban Contracts + Anchor + Privacy Pool)

> Engineer-grade architecture document. Shows the complete OpenX-S system: Soroban smart contracts, Stellar Anchor SEP-24 fiat onramp, Stellar ZK Privacy Stack, frontend UX.

## 1. System architecture diagram

```
                           OPENX-S STELLAR-NATIVE
                                  v1.0
                                    
   ┌─────────────────────────────────────────────────────────────────────┐
   │                          BUYER-SIDE (Frontend)                      │
   ├─────────────────────────────────────────────────────────────────────┤
   │  • Next.js 14 + React 18                                            │
   │  • Stellar Wallets Kit (Freighter + LOBSTR + Albedo + xBull + Rabet)│
   │  • Passkey smart accounts (Soroban + WebAuthn)                      │
   │  • Stellar Anchor SEP-24 deposit flow UI                            │
   │  • Privacy mode toggle (Public / Privacy Pool premium)              │
   │  • Multi-language: EN / VI / ES                                     │
   └─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
   ┌─────────────────────────────────────────────────────────────────────┐
   │                          API LAYER                                  │
   ├─────────────────────────────────────────────────────────────────────┤
   │  • Express + TypeScript                                             │
   │  • Stellar RPC client (preferred over legacy Horizon)               │
   │  • SEP-24 anchor adapter (MoneyGram + Coinflow Stellar fallback)    │
   │  • Stellar ZK client (Privacy Pool + RISC Zero + Circom)            │
   │  • Ripple Payments EU rail adapter                                  │
   │  • Concierge service (LLM ranks agents, picks privacy tier)         │
   │  • Result delivery (email + WhatsApp + Stellar Anchor receipt)      │
   └─────────────────────────────────────────────────────────────────────┘
                                    │
       ┌────────────────────────────┼────────────────────────────┐
       │                            │                            │
       ▼                            ▼                            ▼
   ┌──────────────┐         ┌──────────────────┐       ┌────────────────────┐
   │   STELLAR    │         │  SOROBAN SMART   │       │  STELLAR ANCHOR    │
   │   NETWORK    │         │   CONTRACTS      │       │     NETWORK        │
   │ (Mainnet +   │         │                  │       │                    │
   │  Testnet)    │         │ • agent-registry │       │ • MoneyGram MGUSD  │
   │              │         │ • paywall-router │       │   (60M users)      │
   │ • USDC       │         │ • paid-call-     │       │ • Coinflow Stellar │
   │ • EURC       │         │   ledger         │       │ • SDF Bridge       │
   │ • MGUSD      │         │ • privacy-pool   │       │   (Stripe)         │
   │ • YLDS       │         │ • groth16-       │       │ • Settle Network   │
   │ • RLUSD      │         │   verifier       │       │ • AnchorUSD        │
   │   (via NTT)  │         │ • confidential-  │       │ • + others SEP-24  │
   │              │         │   listing        │       │   compatible       │
   └──────────────┘         └──────────────────┘       └────────────────────┘
                                    │                            │
                                    ▼                            ▼
                          ┌──────────────────┐       ┌────────────────────┐
                          │  ZK CIRCUITS     │       │  RIPPLE PAYMENTS   │
                          │  (off-chain)     │       │  EU RAIL           │
                          │                  │       │  (MiCA-compliant   │
                          │ • RISC Zero zkVM │       │   30 EEA countries │
                          │   memory         │       │   Luxembourg CSSF  │
                          │   attestation    │       │   preliminary      │
                          │                  │       │   approval Jun 23) │
                          │ • Circom         │       │                    │
                          │   credential     │       │ • Fiat off-ramp    │
                          │   attestation    │       │   for EU clinics   │
                          │                  │       │ • SEPA + faster    │
                          │ • UltraHonk      │       │   payments         │
                          │   (alternative   │       │                    │
                          │   via Noir DSL)  │       │                    │
                          └──────────────────┘       └────────────────────┘
```

## 2. Soroban contracts catalog

### Contract 1 — `agent-registry`

**Purpose**: Replace existing OpenX Arbitrum agent registry. Agents register, declare pricing, list credentials.

**Methods**:
```rust
pub fn register_agent(
    env: Env,
    seller: Address,
    metadata: AgentMetadata,
) -> AgentId;

pub fn update_pricing(
    env: Env,
    agent_id: AgentId,
    new_pricing: Pricing,
);

pub fn list_credentials(
    env: Env,
    agent_id: AgentId,
    credentials: Vec<CredentialClaim>,
);

pub fn get_agent(env: Env, agent_id: AgentId) -> AgentMetadata;
pub fn search_agents(env: Env, filter: SearchFilter) -> Vec<AgentMetadata>;
```

**Storage**:
- `agents: Map<AgentId, AgentMetadata>` — agent listings
- `agent_credentials: Map<AgentId, Vec<CredentialClaim>>` — agent credentials
- `verified_agents: Set<AgentId>` — agents with verified credentials (via groth16-verifier)

**Events**:
- `AgentRegistered { agent_id, seller, timestamp }`
- `PricingUpdated { agent_id, new_pricing, timestamp }`
- `CredentialsListed { agent_id, credential_types, timestamp }`

**Replaces**: existing OpenX `packages/api/src/services/agentIdentityRegistry.ts` (PRD-G-FAST baseline).

### Contract 2 — `paywall-router`

**Purpose**: Route x402-on-Stellar payments from buyer to agent. Charge platform fee.

**Methods**:
```rust
pub fn hire_agent(
    env: Env,
    buyer: Address,
    agent_id: AgentId,
    query_hash: BytesN<32>,
    payment_mode: PaymentMode,  // Public | PrivacyPool
) -> CallId;

pub fn record_call_completion(
    env: Env,
    call_id: CallId,
    output_hash: BytesN<32>,
    duration_ms: u64,
);

pub fn dispute_call(
    env: Env,
    buyer: Address,
    call_id: CallId,
    reason: BytesN<32>,
);
```

**Storage**:
- `paid_calls: Map<CallId, PaidCallRecord>` — every paid call recorded
- `revenue_split: Map<AgentId, AgentRevenue>` — agent revenue accumulator
- `platform_fee_pct: u32` — platform fee (configurable, default 500 bp = 5%)

**Events**:
- `AgentHired { buyer, agent_id, call_id, payment_mode, timestamp }`
- `CallCompleted { call_id, output_hash, duration_ms, timestamp }`
- `CallDisputed { call_id, buyer, reason, timestamp }`

**Replaces**: existing OpenX `packages/api/src/middleware/paymentMiddleware.ts`.

### Contract 3 — `paid-call-ledger`

**Purpose**: Per-call revenue ledger. Supports agent payout flows, dispute resolution, refunds.

**Methods**:
```rust
pub fn agent_payout(
    env: Env,
    agent_id: AgentId,
    amount: i128,
);

pub fn buyer_refund(
    env: Env,
    buyer: Address,
    call_id: CallId,
    amount: i128,
);

pub fn get_agent_balance(env: Env, agent_id: AgentId) -> i128;
pub fn get_buyer_pending_refunds(env: Env, buyer: Address) -> Vec<RefundPending>;
```

**Storage**:
- `agent_balances: Map<AgentId, i128>` — accumulated revenue
- `buyer_refunds: Map<Address, Vec<RefundPending>>` — disputed call refunds
- `total_volume_routed: i128` — lifetime volume

**Replaces**: existing OpenX `packages/api/src/services/paidCallLedger.ts`.

### Contract 4 — `privacy-pool` (forked from Nethermind)

**Purpose**: Privacy Pool implementation. Buyer deposits USDC publicly, transfers privately to agent, agent withdraws.

**Methods** (from Nethermind PoC, extended):
```rust
pub fn deposit(
    env: Env,
    buyer: Address,
    amount: i128,
    commitment: BytesN<32>,
);

pub fn private_transfer(
    env: Env,
    proof: Groth16Proof,
    public_inputs: PublicInputs,
);

pub fn withdraw(
    env: Env,
    agent: Address,
    amount: i128,
    nullifier: BytesN<32>,
    proof: Groth16Proof,
);

pub fn deny_address(env: Env, sanctioned_address: Address);  // ASP non-membership
pub fn approve_address(env: Env, kyc_verified_address: Address);  // ASP membership
```

**Storage**:
- `deposits: Map<BytesN<32>, Deposit>` — deposit commitments (visible on-chain)
- `nullifiers: Set<BytesN<32>>` — spent nullifiers (prevents double-spend)
- `asp_membership: Set<Address>` — allowlist (OpenX-S verified)
- `asp_non_membership: Set<Address>` — denylist (sanctioned)

**Events**:
- `Deposited { buyer, amount, commitment, timestamp }` — public
- `PrivateTransfer { commitment, timestamp }` — public; amount + counterparties hidden
- `Withdrawn { agent, amount, nullifier, timestamp }` — public

**Status**: forked from `NethermindEth/stellar-private-payments` (NOT audited). OpenX-S customizations:
- Strict allowlist mode for v1.0 (OpenX-S verified buyers + agents only)
- Multi-asset support (USDC + RLUSD + MGUSD)
- Integration with paywall-router for native x402 settlement

### Contract 5 — `groth16-verifier` (deploy NethermindEth/stellar-risc0-verifier)

**Purpose**: Verify Groth16 proofs from RISC Zero zkVM (memory attestation) + Circom (credential attestation).

**Methods**:
```rust
pub fn verify_memory_attestation(
    env: Env,
    proof: Groth16Proof,
    public_inputs: MemoryAttestationInputs,
);

pub fn verify_credential_attestation(
    env: Env,
    proof: Groth16Proof,
    public_inputs: CredentialAttestationInputs,
);
```

**Storage**:
- `memory_attestations: Map<CallId, MemoryAttestation>` — agent memory proofs
- `credential_verifications: Map<AgentId, CredentialVerification>` — agent identity proofs

**Events**:
- `MemoryAttested { call_id, agent_id, merkle_root, output_hash, timestamp }`
- `AgentVerified { agent_id, credential_type, timestamp }`

**Deployed from**: `NethermindEth/stellar-risc0-verifier`.

### Contract 6 — `confidential-listing`

**Purpose**: Encrypt agent listing prices using ERC-7984-on-Stellar (when Confidential Token Association standard lands).

**Methods**:
```rust
pub fn confidential_list_agent(
    env: Env,
    seller: Address,
    agent_id: AgentId,
    encrypted_price: BytesN<128>,  // ERC-7984-encrypted handle
);

pub fn confidential_bid(
    env: Env,
    buyer: Address,
    agent_id: AgentId,
    encrypted_bid: BytesN<128>,
);

pub fn settle_match(
    env: Env,
    agent_id: AgentId,
    cleared_price: i128,  // revealed only after both parties commit
);
```

**Status**: Depends on Confidential Token Association standard timing. **W10 sub-product (OS-4); defer to v1.1 if standard not ready by Sep 2026.**

## 3. Off-chain ZK circuits

### Circuit 1 — `memory-attestation.rs` (RISC Zero zkVM, Rust)

**Statement**: "Agent processed memory chunks {M1..Mn} (committed in Merkle root R) and produced output O without revealing the chunks."

**Public inputs**:
- `merkle_root: PoseidonHash`
- `output_hash: PoseidonHash`
- `agent_id: BytesN<32>`
- `timestamp: u64`

**Private witness**:
- `memory_chunks: Vec<EncryptedChunk>`
- `inclusion_proofs: Vec<MerkleProof>`
- `agent_private_key: SecretKey` (for query authorization)

**Proof system**: Groth16 over BN254 (uses Protocol 25 X-Ray + Protocol 26 Yardstick BN254 host functions).

**Cost**: ~30s proof generation in browser via WebAssembly; ~50-100ms verification onchain.

### Circuit 2 — `credential-attestation.circom` (Circom)

**Statement**: "Agent has credential bundle with hash H, and H corresponds to credential type T (e.g., HIPAA-eligible + Phala-TEE-attested + KYC-verified)."

**Public inputs**:
- `credential_bundle_hash: PoseidonHash`
- `credential_type: BytesN<32>` (e.g., "HIPAA-eligible" hash)
- `agent_id: BytesN<32>`
- `timestamp: u64`

**Private witness**:
- `hipaa_baa_hash: BytesN<32>`
- `phala_tee_attestation_hash: BytesN<32>`
- `stellar_anchor_membership_hash: BytesN<32>`
- `erc8004_kya_hash: BytesN<32>`
- `credential_signatures: Vec<Signature>` (signatures from credential issuers)

**Proof system**: Groth16 over BN254 (Circom + SnarkJS).

**Cost**: ~10s proof generation; ~50ms verification onchain.

## 4. Stellar Anchor SEP-24 fiat onramp flow

```
                BUYER (EU clinic admin, non-tech)
                          │
   1. Visit openx-s.com   │
   2. Sign in via passkey │
                          ▼
              ┌─────────────────────────────┐
              │  OpenX-S Frontend           │
              │  Click "Top up $50"         │
              └─────────────────────────────┘
                          │
   3. Click "Top up $50"  │
                          ▼
              ┌─────────────────────────────┐
              │  Stellar Anchor SEP-24      │
              │  (MoneyGram / Coinflow      │
              │  Stellar / SDF Bridge)      │
              └─────────────────────────────┘
                          │
   4. Choose payment      │
      method:              │
      • SEPA               │
      • Apple Pay          │
      • Google Pay         │
      • Card               │
                          ▼
              ┌─────────────────────────────┐
              │  Anchor receives fiat       │
              │  Converts to USDC on Stellar│
              │  (or MGUSD if MoneyGram     │
              │   preferred)                │
              └─────────────────────────────┘
                          │
   5. Stellar tx sent:    │
      50 USDC → buyer     │
      wallet              │
                          ▼
              ┌─────────────────────────────┐
              │  Buyer Stellar wallet now   │
              │  has 50 USDC                │
              │  (one chain, no bridge,     │
              │  no exchange UI)            │
              └─────────────────────────────┘
                          │
   6. Click "Hire agent"  │
                          ▼
              ┌─────────────────────────────┐
              │  x402-on-Stellar paywall    │
              │  → paywall-router contract  │
              │  → paid-call-ledger contract│
              │  → agent receives 0.95 USDC │
              │    (5% platform fee)        │
              └─────────────────────────────┘
                          │
   7. Result delivered    │
      via email + WhatsApp│
                          ▼
              ┌─────────────────────────────┐
              │  Buyer can:                 │
              │  • Hire same agent again    │
              │  • Top up more              │
              │  • Off-ramp via SEP-24      │
              │    (MoneyGram retail 500K)  │
              └─────────────────────────────┘
```

**5-minute end-to-end** for non-tech buyer. Compare to existing OpenX (~13 minutes per Mon Jun 29 morning PRD-K source-grounded measurement).

## 5. Privacy mode toggle in PRD-K Buyer-Side Concierge

OpenX-S extends PRD-K's K1 card-to-USDC topup with a 3-tier privacy choice:

| Tier | Cost | Privacy guarantee | When to use |
|---|---|---|---|
| **Public** (default) | $0.01-$0.50/call | Amount + counterparty visible onchain | Most queries; non-sensitive |
| **Private** (Privacy Pool) | $0.05-$5.00/call premium | Amount + counterparty hidden via Groth16 proof | Hospital, legal, finance use cases |
| **Confidential** (ERC-7984 listing) | $0.50-$50/call enterprise | Listing price + bid encrypted; clear at consensus | Enterprise procurement |

Buyer chooses tier per call (per query basis). Default is Public. Concierge service explains tradeoffs.

## 6. Multi-stablecoin support roadmap (path to F14 → 3/3)

| Stablecoin | Status Day-1 | Day-90 | Day-180 |
|---|---|---|---|
| **USDC** (Circle on Stellar) | ✅ Live | ✅ Live | ✅ Live (~50% volume) |
| **MGUSD** (MoneyGram dollar) | ✅ Live Jun 2 2026 | ✅ Live | ✅ Live (~30% volume) |
| **EURC** (Circle Euro on Stellar) | Available | EU pilot integration | EU corridor (~10% volume) |
| **YLDS** (yield-bearing) | Live | Optional integration | Optional |
| **RLUSD** (via Wormhole NTT) | Cross-product XRPL | Bridge integration | ~10% volume |

**Day-180 target**: 3 stablecoins active with ≥20% volume each (USDC + MGUSD + RLUSD or EURC). Achieves F14 → 3/3.

## 7. Comparison: existing OpenX architecture vs OpenX-S

| Layer | Existing OpenX (Arbitrum) | OpenX-S (Stellar) |
|---|---|---|
| Frontend wallet | Privy embedded wallet + wagmi | Stellar Wallets Kit + Freighter / passkey |
| Fiat onramp | Coinflow card-to-USDC on Arbitrum-Sepolia (PRD-K K1) | Stellar Anchor SEP-24 (MoneyGram + Coinflow Stellar) |
| Smart contracts | Solidity on Arbitrum (Fhenix CoFHE + KnowledgeBaseRegistry) | Rust Soroban (5 contracts) |
| Memory encryption | Fhenix CoFHE (FHE) | Stellar Privacy Pool + ZK attestation (no FHE) |
| Inference | Phala TEE attested | Standard infrastructure + Groth16 ZK proof of correct compute |
| Payment | x402 USDC on Base + Wormhole NTT cross-chain RLUSD | x402-on-Stellar native (developers.stellar.org/docs/build/agentic-payments/x402) |
| Agent identity | ERC-8004 KYA on Arbitrum | Soroban agent-registry + Stellar Anchor KYC verification |
| Cross-chain | 3 chains (Arbitrum + Phala + Base) | 1 chain (Stellar) |
| Compliance | HIPAA + MiCA per-deployment | HIPAA + GDPR + MiCA by cryptographic construction |
| Audit surface | Arbitrum Sepolia + Fhenix + Phala + Base | Single Stellar mainnet |

## 8. Forward links

- The 6 sub-products detailed: [`04-six-sub-products-detail.md`](./04-six-sub-products-detail.md)
- The 12-week sprint plan: [`06-locked-prd-and-90-day-plan.md`](./06-locked-prd-and-90-day-plan.md)
