# 03 — Stellar ZK Primitives — Technical Deep Dive

> Engineer-grade reference for the cryptographic primitives + verification stacks available on Stellar Jun 2026. Use this when implementing P1, P2, P3, P4 in the sprint plan.

## 1. The 3-layer ZK stack on Stellar

```
   ┌─────────────────────────────────────────────────────────────────────────┐
   │  LAYER 1 — CRYPTOGRAPHIC PRIMITIVES (Native Soroban Host Functions)     │
   │                                                                         │
   │  • BLS12-381 (CAP-0059, since Protocol 22)                              │
   │  • BN254     (CAP-0074, Protocol 25 X-Ray Jan 22 2026)                  │
   │     + 9 more BN254 functions (CAP-0080, Protocol 26 Yardstick May 6)    │
   │  • Poseidon  / Poseidon2 (CAP-0075, Protocol 25)                        │
   └─────────────────────────────────────────────────────────────────────────┘
                                       │
                                       ▼
   ┌─────────────────────────────────────────────────────────────────────────┐
   │  LAYER 2 — PROOF SYSTEMS + CIRCUIT DSLs (Off-chain)                     │
   │                                                                         │
   │  • Circom + SnarkJS (most mature; Ethereum-inherited tooling)           │
   │  • Aztec Noir + Barretenberg (cleaner DSL; native UltraHonk support)    │
   │  • RISC Zero zkVM (write circuits in Rust; verify proofs as Groth16)    │
   └─────────────────────────────────────────────────────────────────────────┘
                                       │
                                       ▼
   ┌─────────────────────────────────────────────────────────────────────────┐
   │  LAYER 3 — VERIFIER CONTRACTS + APPLICATION PRIMITIVES                  │
   │                                                                         │
   │  • Groth16 Verifier (NethermindEth/stellar-risc0-verifier)              │
   │  • UltraHonk Verifier (indextree/ultrahonk_soroban_contract)            │
   │  • Privacy Pool contracts (NethermindEth/stellar-private-payments PoC)  │
   │  • Confidential Token contracts (Confidential Token Association WIP)    │
   └─────────────────────────────────────────────────────────────────────────┘
```

## 2. Layer 1 — Cryptographic Primitives

### BLS12-381 (CAP-0059)

**Status**: LIVE since Protocol 22 (Q1 2025).

**Why use it**: Pairing-friendly curve with 128-bit security. Newer than BN254. Used by:
- Stellar's own consensus protocol
- Ethereum's Beacon Chain (after EIP-2537)
- Filecoin proof system

**Why NOT use it for OpenX × Stellar ZK MVP**:
- Less ZK tooling than BN254 (most ZK ecosystem standardized on BN254 first)
- Performance penalty for circuit verification vs BN254 on existing tools

**Verdict**: Skip for v0.1. Re-evaluate for v0.2 if cross-chain Beacon Chain bridges become relevant.

### BN254 (CAP-0074 + CAP-0080)

**Status**: 
- CAP-0074 (3 functions): LIVE Protocol 25 X-Ray Jan 22 2026
- CAP-0080 (9 more functions): LIVE Protocol 26 Yardstick May 6 2026

**Available host functions Jun 2026**:

| Function | Operation | Used in |
|---|---|---|
| `bn254_g1_add` | G1 point addition | Groth16 verification |
| `bn254_g1_mul` | G1 point × scalar multiplication | Groth16 verification |
| `bn254_multi_pairing_check` | Verify pairing equation over G1/G2 list | Groth16 final pairing check |
| `bn254_g1_multi_scalar_mul` (P26) | Multi-scalar mul (faster batch) | Plonk + UltraHonk |
| `bn254_scalar_add` (P26) | Scalar field addition | Inside circuits |
| `bn254_scalar_sub` (P26) | Scalar subtraction | Inside circuits |
| `bn254_scalar_mul` (P26) | Scalar multiplication | Inside circuits |
| `bn254_scalar_pow` (P26) | Scalar exponentiation | Inside circuits |
| `bn254_scalar_inverse` (P26) | Scalar field inverse | Inside circuits |
| `bn254_g1_check_membership` (P26) | Curve membership check | Defense vs malformed points |
| `bls12_381_g1_check_membership` (P26) | BLS12-381 membership check | Cross-curve defense |
| `bn254_g2_add` (P26) | G2 point addition | Plonk Q polynomials |
| `bn254_g2_mul` (P26) | G2 point × scalar | Plonk |

**Why use it**: 
- Feature parity with Ethereum EIP-196/197 = port existing Groth16 verifiers from Solidity
- Mature tooling (Circom + SnarkJS + Halo2 + Plonk + Groth16 all default to BN254)
- Standard curve for Privacy Pools + Tornado Cash-style mixers

**Critical for OpenX**: this is our primary curve for v0.1 (P1, P2, P3, P4).

### Poseidon / Poseidon2 (CAP-0075)

**Status**: LIVE Protocol 25 X-Ray Jan 22 2026.

**Available host functions**:
- `poseidon` — Poseidon hash of input field elements
- `poseidon2` — Poseidon2 variant (faster permutation)

**Why use it**: 
- ZK-friendly hash (designed for arithmetic circuits over finite fields)
- ~10-100× cheaper than SHA-256 inside SNARKs
- Used for: Merkle tree commitments, nullifiers, deposit/withdrawal commitments, agent identity hashes

**Critical for OpenX**: 
- **P1 (ZK-Attested Privacy Memory)** uses Poseidon for Merkle tree commitments on memory chunks
- **P2 (Private Payment Channel)** uses Poseidon for nullifiers + deposit hashes
- **P3 (ZK-Attested Agent Identity)** uses Poseidon for credential bundle hash
- **P4 (Confidential Hospital Agent)** uses Poseidon for PHI commitments

**Status note**: Poseidon is currently being branched out as a separate Rust SDK for use in smart contracts (per Stellar docs Jun 2026).

## 3. Layer 2 — Proof Systems

### Option A — Circom + SnarkJS (most mature)

**What it is**: Domain-specific language for writing arithmetic circuits. Compiles to R1CS constraint system, then proves via SnarkJS (Groth16 or Plonk).

**Tooling maturity**: 7+ years. Standard for Ethereum ZK applications. Used by Tornado Cash, Aztec V1, ZKsync, etc.

**Use for OpenX**: 
- **P2 (Private Payment Channel)** — extends Nethermind stellar-private-payments which already uses Circom
- **P3 (Agent Identity)** — Circom is the most-portable choice for credential bundle attestation circuits

**Reference**: [Circom Groth16 on Stellar](https://jamesbachini.com/circom-on-stellar/) — JamesBachini Jun 2026 tutorial

### Option B — Aztec Noir + Barretenberg (cleaner DSL)

**What it is**: Rust-like DSL for ZK circuits. Auto-detects optimizations. Backend = Barretenberg (UltraHonk variant).

**Tooling maturity**: 2+ years. Cleaner syntax than Circom. Native UltraHonk support post-Protocol 26 makes this significantly cheaper than Wasm-side implementations.

**Use for OpenX**: 
- **Optional alternative** to Circom for any of P1/P2/P3/P4. Pham picks based on team familiarity (Pham has more Rust experience than Circom).

**Reference**: [Noir Documentation](https://noir-lang.org/docs/) + [UltraHonk Verifier](https://github.com/indextree/ultrahonk_soroban_contract)

### Option C — RISC Zero zkVM (write circuits in Rust)

**What it is**: Zero-knowledge virtual machine. Programs in Rust → compiled to RISC-V → executed in zkVM → produces Groth16 proof of correct execution.

**Tooling maturity**: 1+ years on Ethereum. Stellar adapter (Nethermind) live testnet Jun 2026.

**Use for OpenX**: 
- **P1 (ZK-Attested Privacy Memory)** — natural fit because we want to prove "Rust program processed encrypted memory and produced output Y." Rust over RISC Zero zkVM is more ergonomic than Circom for non-circuit-native computation.

**Reference**: [RISC Zero Documentation](https://dev.risczero.com/) + [Stellar RISC Zero Verifier](https://github.com/NethermindEth/stellar-risc0-verifier) + [Verifying RISC Zero Execution in a Stellar Smart Contract](https://stellar.org/blog/developers/risc-zero-verifier)

## 4. Layer 3 — Verifier Contracts + Application Primitives

### Verifier Contract 1 — Groth16 Verifier (via RISC Zero adapter)

**Repo**: [NethermindEth/stellar-risc0-verifier](https://github.com/NethermindEth/stellar-risc0-verifier)

**Deploy cost**: ~200K SCBV instructions (small contract). Verification cost: ~50-100ms per proof onchain.

**Use for OpenX**: P1 (memory attestation), P3 (identity attestation) — both deploy this verifier once and reuse.

### Verifier Contract 2 — UltraHonk Verifier (via Noir)

**Repos**: 
- [yugocabrio/rs-soroban-ultrahonk](https://github.com/yugocabrio/rs-soroban-ultrahonk) — Rust verifier library
- [indextree/ultrahonk_soroban_contract](https://github.com/indextree/ultrahonk_soroban_contract) — deployable Soroban contract

**Use for OpenX**: optional alternative to Groth16 for any of P1/P3 if Pham prefers Noir DSL.

### Application Primitive 1 — Privacy Pool (Nethermind stellar-private-payments)

**Repo**: [NethermindEth/stellar-private-payments](https://github.com/NethermindEth/stellar-private-payments)

**Architecture** (4-component):

| Component | Stellar contract | What it does |
|---|---|---|
| **Pool contract** | Manages deposit/transfer/withdraw operations | Holds USDC; emits commitment events on deposit; verifies Groth16 proof on transfer/withdraw |
| **Groth16 verifier** | Inherited from `stellar-risc0-verifier` | Validates proof-of-valid-transfer (deposit set inclusion + nullifier non-replay + correct balance change) |
| **ASP membership** | Merkle tree of approved deposit addresses | Allowlist mode for KYC compliance |
| **ASP non-membership** | Sparse Merkle tree for exclusion proofs | Denylist mode for sanctioned addresses |

**Status**: PoC, NOT audited. **Do not use in production with real assets.**

**Use for OpenX**: reference architecture for P2. We fork + extend with:
- Add ZK x402 envelope adapter (n-payment Stellar surface integration)
- Add custom ASP membership Merkle root for OpenX-verified agents only
- Add multi-asset support (RLUSD on Stellar in addition to USDC)
- Audit P2-specific changes before mainnet deploy

### Application Primitive 2 — Confidential Tokens (ERC-7984 on Stellar)

**Status**: Confidential Token Association (SDF + Nethermind + OpenZeppelin + Zama) developing open standard. Stellar implementation IN PROGRESS Jun 2026.

**Reference**: [confidentialtoken.org](https://www.confidentialtoken.org/) + [ERC-7984 standard explained](https://www.zama.org/post/erc-7984-the-confidential-token-standard-explained)

**What it provides**:
- Encrypted balance ledger on Stellar Soroban
- Encrypted transfer amounts
- Public sender/receiver addresses
- Compatible with classic Stellar asset interfaces (SAC bridge)

**Use for OpenX**: 
- **Optional** for v0.1. Confidential Tokens are most useful when senders/receivers must be public but amounts must be private (e.g., institutional payroll, B2B settlement). Privacy Pools (P2) hide both. 
- **Reserve for v0.2** — if P2 buyer adoption indicates demand for amount-only confidentiality (not full Privacy Pool), add Confidential Token tier.

## 5. The 5 critical engineering decisions for v0.1

### Decision 1 — BN254 vs BLS12-381 → **BN254** (most ZK tooling)

### Decision 2 — Circom vs Noir vs RISC Zero zkVM
- **P1 (Memory Attestation)** → **RISC Zero zkVM** (Rust ergonomics for non-circuit-native computation)
- **P2 (Privacy Pool)** → **Circom** (extends Nethermind stellar-private-payments PoC; Circom is its existing DSL)
- **P3 (Identity Attestation)** → **Circom** (portable; simpler credential hash circuit)
- **P4 (Hospital Agent EU)** → **RISC Zero zkVM** + **Circom** (Rust for PHI processing + Circom for credential)

### Decision 3 — Stellar testnet vs mainnet for v0.1 ship
- **Testnet** for W1-W6 (P1 + P2 development)
- **Mainnet** for W7-W12 (P3 + P4 + production tests)

### Decision 4 — Asset choice
- **Primary** = USDC on Stellar (Circle-issued, anchor-supported, MoneyGram off-ramp)
- **Secondary** = MGUSD on Stellar (MoneyGram dollar — for EU/LatAm cohort)
- **Tertiary** = RLUSD on Stellar (Ripple stablecoin — cross-product with XRPL Jun 29 morning XLS-66d/MiCA session)

### Decision 5 — ASP membership policy for P2 (Privacy Pool)
- **Mainnet v0.1** = allowlist mode only (OpenX-verified buyers + agents)
- **v0.2** = open denylist mode (any wallet not on sanctions list)
- **v0.3** = community-curated ASP marketplace (per Privacy Pools whitepaper)

## 6. Cost envelope estimates (per Stellar SKILL.md guidance)

| Operation | Estimated cost | When charged |
|---|---|---|
| Deploy Groth16 verifier (one-time) | ~100K SCBV instructions = ~0.1 XLM | Once per chain |
| Generate Groth16 proof (off-chain) | ~10-30s in browser via WebAssembly | Per buyer transaction |
| Verify Groth16 proof on-chain | ~50-100ms + ~50K SCBV instructions = ~0.001 XLM | Per Privacy Pool transfer |
| Poseidon hash (per call) | ~1K SCBV instructions = sub-cent | Per memory commitment |
| Privacy Pool deposit (USDC) | ~150K SCBV instructions + ~0.001 USDC fee | Per deposit |
| Privacy Pool withdraw (USDC) | ~250K SCBV instructions + ~0.001 USDC fee | Per withdraw |

**Critical for OpenX**: 
- Buyer's per-query cost on **public** Arbitrum-Sepolia x402 ≈ $0.001 (mostly USDC settlement)
- Buyer's per-query cost on **private** Stellar Privacy Pool ≈ $0.05-$0.10 (proof generation amortized + Stellar verification fee)
- **50× premium** for privacy. Justifies positioning as premium tier for hospital/legal/finance/HNW personas.

## 7. Sample architecture — P1 (ZK-Attested Privacy Memory)

```rust
// PSEUDO-CODE — RISC Zero zkVM circuit (Rust)

#[rkyv::derive(Archive)]
struct MemoryAttestationInput {
    memory_chunks: Vec<EncryptedChunk>,     // Fhenix CoFHE-encrypted
    merkle_root: Poseidon<F>,                // Stellar-side commitment
    agent_id: Hash,
    query_hash: Hash,
}

#[rkyv::derive(Archive)]  
struct MemoryAttestationOutput {
    output_hash: Hash,
    agent_id: Hash,
    timestamp: u64,
    merkle_root: Poseidon<F>,
}

fn main() {
    let input: MemoryAttestationInput = read_input();
    
    // Verify Merkle inclusion of each chunk in committed root
    for (idx, chunk) in input.memory_chunks.iter().enumerate() {
        let chunk_hash = poseidon_hash(chunk);
        let inclusion_proof = read_inclusion_proof(idx);
        verify_merkle_inclusion(chunk_hash, input.merkle_root, inclusion_proof);
    }
    
    // Process chunks (this is what agent's logic does — RISC Zero proves correctness)
    let output_blob = process_query(&input.memory_chunks, &input.query_hash);
    let output_hash = poseidon_hash(&output_blob);
    
    // Publish output hash (NOT output blob) as public statement
    commit(MemoryAttestationOutput {
        output_hash,
        agent_id: input.agent_id,
        timestamp: now(),
        merkle_root: input.merkle_root,
    });
}
```

```typescript
// PSEUDO-CODE — TS service that submits proof to Stellar

import { Risc0Verifier, ZK_ATTESTATION_PROGRAM_ID } from './zk/stellar-memory';
import { sorobanClient } from './stellar-soroban';

async function attestMemoryQuery(
  query: string,
  memoryChunks: EncryptedChunk[],
  agentId: string
): Promise<MemoryAttestation> {
  // Step 1: build Merkle commitment of memory chunks via Stellar Poseidon
  const merkleRoot = await computeMerkleRoot(memoryChunks);
  
  // Step 2: agent processes query inside RISC Zero zkVM → produces output + proof
  const { output, proof } = await runInRiscZeroZkvm({
    program: ZK_ATTESTATION_PROGRAM_ID,
    input: { memoryChunks, merkleRoot, agentId, queryHash: hash(query) }
  });
  
  // Step 3: submit proof to Stellar Soroban verifier contract
  const attestationEvent = await sorobanClient.invokeContract({
    contractAddress: STELLAR_RISC0_VERIFIER_ADDRESS,
    method: 'verify_and_record',
    params: [proof, output],
  });
  
  return {
    txHash: attestationEvent.txHash,
    merkleRoot,
    outputHash: output.outputHash,
    timestamp: attestationEvent.timestamp,
    agentId,
  };
}

// Integration with OpenX paid-call flow:
//   1. Buyer pays via x402 (existing)
//   2. Agent processes query (existing via Phala TEE)
//   3. Agent additionally produces ZK attestation (NEW)
//   4. Attestation event emitted on Stellar — public verifiable record
//   5. Receipt to buyer includes Stellar attestation tx hash
```

## 8. Where to start (Day-1 reading order)

For Pham's W1 Day-1 implementation:

1. **Read [ZK Proofs on Stellar](https://developers.stellar.org/docs/build/apps/zk)** (10 min) — official primitives reference
2. **Read [Privacy on Stellar](https://developers.stellar.org/docs/build/apps/privacy)** (10 min) — Privacy Pools + Confidential Tokens
3. **Install Stellar Dev Skill** (`npx skills add https://github.com/stellar/stellar-dev-skill`) → install the ZK Proofs SKILL.md (5 min)
4. **Install kaankacar/stellar-build** (`curl ... | bash`) → 46-skill end-to-end kit (5 min)
5. **Clone Nethermind stellar-private-payments PoC** (10 min) — run locally, observe Privacy Pool flow
6. **Read [Verifying RISC Zero Execution in a Stellar Smart Contract](https://stellar.org/blog/developers/risc-zero-verifier)** (15 min) — RISC Zero verifier deep dive
7. **Read [SKILL.md zk-proofs](https://skills.stellar.org/skills/zk-proofs/SKILL.md)** (15 min) — official methodology
8. **Read [JamesBachini Circom on Stellar tutorial](https://jamesbachini.com/circom-on-stellar/)** (15 min) — practical Circom-on-Stellar walkthrough

Total Day-1 reading: ~85 min. Then write the PRD-L scaffold (60 min) → 145 min Day-1 effort.

## 9. Forward links

- The 5 candidate use cases combining these primitives with OpenX: [`04-openx-stellar-zk-use-cases.md`](./04-openx-stellar-zk-use-cases.md)
- The 12-week sprint plan with explicit primitives picks per sub-product: [`05-locked-prd-and-90-day-plan.md`](./05-locked-prd-and-90-day-plan.md)
