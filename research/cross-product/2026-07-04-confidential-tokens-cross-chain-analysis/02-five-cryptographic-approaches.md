# 02-five-cryptographic-approaches.md — FHE · zkSNARK · Ring signatures · TEE · Mixnet

## Overview

Confidential-token designs use 5 distinct cryptographic primitives (or hybrid combinations). Each has different tradeoffs on privacy strength + compute cost + regulatory compatibility + implementation difficulty.

## Approach 1 — Fully Homomorphic Encryption (FHE)

### How it works

Data is stored **encrypted** on-chain. Computation happens on encrypted data via an FHE co-processor **without decrypting**. Result stays encrypted; only owner can decrypt.

**The magic property**: `Encrypt(a) + Encrypt(b) = Encrypt(a+b)`. Math on encrypted numbers gives encrypted results.

### Architecture

```
Client-side:
  1. Encrypt amount with public key → ciphertext handle
  2. Submit tx with ciphertext handle to chain

Chain-side (ERC-7984):
  1. Store ciphertext handle in contract state
  2. Emit event with encrypted amount

Off-chain (Zama fhEVM co-processor):
  1. Perform arithmetic on ciphertext handles
  2. Return new ciphertext handles (still encrypted)

Owner-side:
  1. Decrypt own balance using private key
  2. See plaintext amount only in own wallet
```

### Cryptographic basis

Ring Learning with Errors (RLWE) + Torus FHE (TFHE) — post-quantum-secure lattice-based cryptography.

### Chains using this

- **Ethereum + Base + Arbitrum + Optimism + BNB** — ERC-7984 (Zama × OpenZeppelin)
- **Stellar** — SEP-41 Confidential (Jun 30 2026 launch via ERC-7984 port)
- **Fhenix CoFHE** — Arbitrum sidechain, FHE-native L2

### Tradeoffs

| Property | FHE Rating |
|---|---|
| Amount privacy | ✅ Excellent (encrypted always) |
| Address privacy | ❌ None (addresses public) |
| Tx graph privacy | ❌ None (relationships public) |
| Compute overhead | 🟡 5-10x gas fees + 2-5s latency |
| Regulatory compatibility | ✅ Excellent (selective disclosure easy) |
| Quantum-resistance | ✅ Post-quantum secure (RLWE-based) |
| Audit maturity | 🟡 New but Zama has multiple audits (2025-2026) |

### Real-world users

- **Dfns × Zama** — 400+ enterprise clients across banking + fintech + custody + RWA + payments
- **Stellar Confidential Tokens** — post Jun 30 2026 launch
- **Fhenix CoFHE** — Pham's OpenX v1 uses this on Arbitrum

### Best for

Enterprise + institutional adoption where **amount privacy is sufficient** and **regulatory auditability is required**.

---

## Approach 2 — zkSNARK (Zero-Knowledge Succinct Non-Interactive Arguments of Knowledge)

### How it works

Client proves that a transaction is valid (respects the token's rules) WITHOUT revealing any of the inputs (amounts, sender, receiver). The proof is cryptographically bulletproof.

**The magic property**: Client generates a proof "I know a valid transaction that respects the rules" and the chain verifies the proof without seeing the underlying data.

### Architecture

```
Client-side:
  1. Compute new balances locally (all in plaintext for owner)
  2. Generate zkSNARK proof of correctness (10-30 seconds)
  3. Submit proof + commitments to chain

Chain-side (Aztec / Aleo):
  1. Verify zkSNARK proof (milliseconds)
  2. Update on-chain state commitments
  3. Emit encrypted events

Observer-side:
  1. See only commitments (no plaintext data)
  2. Verify proofs are valid
  3. Cannot extract amounts, addresses, tx graph

Owner-side:
  1. Use spending key to compute future proofs
  2. Use viewing key to see own transaction history
```

### Cryptographic basis

Elliptic curve cryptography (BN254 / BLS12-381) + polynomial commitments (Kate / PLONK / STARK).

### Chains using this

- **Aztec Network** (Ethereum L2, Alpha mainnet Mar 31 2026, a16z-backed)
- **Aleo** (L1 dedicated privacy, Circle USDCx partnership Nov 2025)
- **Zcash** (L1, shielded pools since 2016; -50% in June 2026 due to counterfeiting vuln)
- **Iron Fish** (L1)
- **Namada** (Cosmos L1)
- **Mina Protocol** (recursive zkSNARK L1)
- **Polygon Nightfall** (Ethereum L2 enterprise-focused)
- **Solana ZK Compressed** (compressed NFTs primarily)

### Tradeoffs

| Property | zkSNARK Rating |
|---|---|
| Amount privacy | ✅ Excellent |
| Address privacy | ✅ Excellent |
| Tx graph privacy | ✅ Excellent (shielded pools) |
| Compute overhead | 🟡 Slow proof generation (10-30s client-side) |
| Regulatory compatibility | 🟡 View keys optional; not enterprise-native |
| Quantum-resistance | ❌ Not post-quantum (SNARKs vulnerable to Shor) |
| Audit maturity | ✅ Very mature (Zcash since 2016, Aztec formal audits) |

### Real-world users

- **Circle × Aleo USDCx** (Nov 2025) — first regulated privacy stablecoin
- **Aztec Alpha mainnet** — $7-8M TVL early, growing
- **Iron Fish** — financial privacy focus
- **Zcash** — largest privacy coin (despite June 2026 vulnerability)

### Best for

**Complete privacy** including addresses. Financial privacy. Retail user protection.

⚠️ **Caution**: Zcash's June 2026 counterfeiting vulnerability shows even mature zkSNARK systems can have flaws. Audit + battle-testing matters.

---

## Approach 3 — Ring Signatures + Stealth Addresses

### How it works

Sender + N possible other senders (a "ring") sign a transaction together. Verifier can prove ONE of the ring signed, but not WHICH one. Combined with stealth addresses (one-time-use derived addresses), the sender is one of N possible senders.

### Architecture

```
Sender-side:
  1. Pick N-1 other transaction outputs as "decoys"
  2. Sign transaction as if any of the N could be the sender
  3. Compute one-time stealth address for receiver
  4. Submit to chain

Chain-side (Monero):
  1. Verify ring signature (any of N valid signers)
  2. Update state (unspent → spent, decoys unaffected)

Observer-side:
  1. See ring of N possible senders
  2. Cannot distinguish real from decoys (unless collusion attack)
  3. See stealth address (unique per tx)

Receiver-side:
  1. Use scanning key to detect payments to their stealth addresses
  2. Aggregate incoming amounts (via viewing keys)
```

### Cryptographic basis

Elliptic curve cryptography (Ed25519) + linkable ring signatures (LRS) + Diffie-Hellman key exchange for stealth addresses.

### Chains using this

- **Monero** (L1, since 2014) — largest privacy coin by design
- **Beam** (L1, less known)
- **Grin** (L1, MimbleWimble variant)
- **Verge** (L1, various Ring CT implementations)

### Tradeoffs

| Property | Ring Sig Rating |
|---|---|
| Amount privacy | ✅ Excellent (bulletproofs) |
| Address privacy | ✅ Excellent (stealth addresses) |
| Tx graph privacy | 🟡 Statistical protection via decoys |
| Compute overhead | 🟢 Low (fast proofs, small blobs) |
| Regulatory compatibility | ❌ Difficult (no built-in auditability) |
| Quantum-resistance | ❌ Not post-quantum |
| Audit maturity | 🟢 Very mature (Monero since 2014) |

### Real-world users

- **Monero** — full anonymity for illegal + legitimate use
- **Regulatory pressure** — Monero delisted from Coinbase (2021), Binance (2024)
- **Not enterprise-adopted** — regulatory concerns block institutional use

### Best for

**Complete anonymity**. Historical use case: politically-sensitive transactions, activists, journalists. **NOT for enterprise** due to regulatory concerns.

### Why Pham should NOT integrate this

- Enterprise regulator ban → doesn't fit institutional customer base
- Not composable with smart-contract DeFi (Monero has no smart contracts)
- Political liability if OpenX-S is ever accused of enabling illegal activity

---

## Approach 4 — Trusted Execution Environment (TEE)

### How it works

Data is stored **encrypted at rest** and decrypted only inside a **hardware-attested enclave** (Intel SGX/TDX + NVIDIA H100 GPU TEE + AMD SEV). The enclave performs computation on plaintext data + returns encrypted results.

### Architecture

```
Client-side:
  1. Encrypt data with enclave's public key
  2. Submit encrypted data to chain

Chain-side (Secret / Oasis / Phala):
  1. Store encrypted data on-chain
  2. Route to enclave for computation
  3. Enclave decrypts + computes + re-encrypts
  4. Publish encrypted result

Enclave (Intel SGX / NVIDIA H100 TEE):
  1. Attestation proves enclave is running correct code
  2. Decrypt data (only inside enclave memory)
  3. Compute result
  4. Encrypt result before returning

Auditor-side:
  1. Verify attestation report (proves enclave is trustworthy)
  2. Cannot see plaintext data (enclave memory sealed)
```

### Cryptographic basis

Intel SGX/TDX + NVIDIA H100 GPU-TEE + AMD SEV — hardware root-of-trust + attestation reports + memory encryption.

### Chains using this

- **Secret Network** (Cosmos-based L1, since 2020, 100+ dApps)
- **Oasis Sapphire** (EVM-compatible L1, Q1 2022 launch)
- **Phala Network** (Substrate L1, TEE cloud focus)
- **iExec** (Ethereum-based decentralized cloud)
- **Automata** (Ethereum L2 with TEE)

### Tradeoffs

| Property | TEE Rating |
|---|---|
| Amount privacy | ✅ Excellent (inside enclave) |
| Address privacy | 🟡 Depends on chain design |
| Tx graph privacy | 🟡 Depends on chain design |
| Compute overhead | 🟢 Low (enclave is fast; comparable to plaintext) |
| Regulatory compatibility | ✅ Excellent (attestation reports) |
| Quantum-resistance | ❌ Depends on internal crypto |
| Audit maturity | 🟢 Very mature (Intel SGX since 2015) |
| Trust model | ⚠️ Requires trust in Intel/NVIDIA hardware |

### Real-world users

- **Apple Private Cloud Compute** (Q2 2026) — same TEE primitive
- **Anthropic Confidential Inference** — TEE-based
- **Phala Network** — Pham's OpenX + Venice both use for AI inference
- **Google Confidential Computing** — TEE-based

### Best for

**Confidential computation on private data**. Perfect for AI/ML inference on private inputs. Pham's OpenX v1 already uses this.

### The Trust Tradeoff

TEE requires trust in the hardware vendor (Intel/NVIDIA/AMD). Recent history shows:
- **Foreshadow attack (2018)** — Intel SGX memory leak
- **SGAxe (2020)** — Intel SGX side-channel
- **Æpic Leak (2022)** — Intel SGX register leak

**However**: All these attacks were patched + subsequent Intel SGX + Intel TDX + NVIDIA H100 have hardware fixes. Most enterprise TEE users (Apple, Anthropic, Google) accept this tradeoff.

---

## Approach 5 — Mixnets + Coin Mixing (Legacy / Add-on)

### How it works

Multiple senders + receivers combine transactions into a single pool. Observers see the pool inputs + outputs but can't correlate who sent to whom.

### Architecture

```
Sender-side (multiple users):
  1. Deposit into shared mixing pool
  2. Wait for pool to accumulate participants
  3. Withdraw from pool at a later time (breaking on-chain link)

Chain-side:
  1. Verify deposits + withdrawals are valid
  2. Cannot correlate specific deposits with specific withdrawals

Observer-side:
  1. See many participants deposit + many withdraw
  2. Cannot link specific pairs
```

### Cryptographic basis

Often augmented with zkSNARKs for stronger guarantees (Tornado Cash pre-sanction was mixnet + zkSNARK).

### Chains using this

- **Tornado Cash** (pre-sanction, Ethereum) — most famous mixer
- **Wasabi Wallet** (Bitcoin CoinJoin)
- **Samourai Wallet** (Bitcoin STONEWALL / RicoChet)
- **Nym** (dedicated mixnet L1)

### Tradeoffs

| Property | Mixnet Rating |
|---|---|
| Amount privacy | 🟡 Fixed denomination pools |
| Address privacy | ✅ Excellent |
| Tx graph privacy | ✅ Statistical breaking of links |
| Compute overhead | 🟢 Low |
| Regulatory compatibility | ❌ Very difficult (OFAC sanctioned Tornado Cash 2022) |
| Quantum-resistance | ❌ Depends on impl |
| Audit maturity | 🟡 Mature but under legal pressure |

### Best for

**Add-on privacy** to existing tokens. NOT the primary approach for enterprise. **Legal risk** due to OFAC precedent.

---

## Hybrid Approaches (2025-2026 trend)

Real-world confidential tokens increasingly combine multiple approaches for defense-in-depth:

### Hybrid 1 — FHE + ZK Attestation (Zama pattern)

**Combines**: FHE for balance storage + zkSNARK for verifiable computation
**Chains**: ERC-7984 with ZK proofs of correctness
**Result**: Full amount privacy + verifiable correctness + regulatory auditability

### Hybrid 2 — TEE + FHE (Phala + Zama)

**Combines**: TEE for confidential inference + FHE for confidential state
**Result**: Confidential AI computation on confidential data
**Use case**: Pham's OpenX v1 uses this exactly (Phala TEE + Fhenix CoFHE)

### Hybrid 3 — zkSNARK + Stealth Addresses (Aztec pattern)

**Combines**: zkSNARK proofs + stealth address derivation
**Chains**: Aztec + Aleo latest architectures
**Result**: Complete privacy + shielded pool composability

### Hybrid 4 — FHE + TEE + Chain Attestation (max privacy stack)

**Combines**: All 3 primitives layered
**Chains**: Not yet in production but proposed by Pham's OpenX-S 4-primitive privacy stack
**Result**: Structural moat requiring competitor 12-24 months to replicate

---

## Comparison table — the 5 approaches

| Approach | Amount privacy | Address privacy | Compute cost | Regulator-friendly | Audit maturity | Post-quantum |
|---|---|---|---|---|---|---|
| **FHE** (Zama/ERC-7984) | ✅ Yes | ❌ No | 🟡 5-10x gas | ✅ Yes (selective disclosure) | 🟡 New (2025-2026) | ✅ Yes (RLWE) |
| **zkSNARK** (Aztec/Aleo/Zcash) | ✅ Yes | ✅ Yes | 🟡 10-30s proof gen | 🟡 Optional viewing keys | ✅ Mature (Zcash since 2016) | ❌ No |
| **Ring Signatures** (Monero) | ✅ Yes | ✅ Yes | 🟢 Low | ❌ Very difficult | ✅ Very mature | ❌ No |
| **TEE** (Secret/Oasis/Phala) | ✅ Yes | 🟡 Depends | 🟢 Low | ✅ Yes (attestation) | ✅ Very mature | ⚠️ Depends on internal crypto |
| **Mixnets** (Tornado + zkSNARK) | 🟡 Fixed denoms | ✅ Yes | 🟢 Low | ❌ OFAC-sanctioned | 🟡 Mature but legal risk | ❌ Depends |

---

## Which approach for which use case?

| Use case | Recommended approach | Why |
|---|---|---|
| Enterprise payroll | FHE (ERC-7984) | Regulator-friendly + amount privacy sufficient |
| B2B corporate payments | FHE (ERC-7984) | Enterprise adoption + auditability |
| Healthcare/HIPAA | FHE (Confidential MGUSD) + TEE for compute | Regulatory compatibility + on-chain settlement |
| Institutional trading | FHE + zkSNARK hybrid (Aztec) | Full position privacy + composability |
| Financial privacy (individual) | zkSNARK (Aleo, Iron Fish) | Complete privacy including addresses |
| Political anonymity | Ring signatures (Monero) | Maximum anonymity (but regulatory risk) |
| Confidential AI compute | TEE (Phala/Oasis Sapphire) | Confidential computation on data |
| DeFi with hidden positions | zkSNARK (Aztec) | Complete privacy + smart contracts |
| Cross-chain confidential payments | FHE (ERC-7984 + SEP-41 bridge) | Standard-compatible + auditable |

---

## Locked observation

*"Five cryptographic approaches to confidential tokens have emerged by mid-2026: (1) FHE + ciphertext handles (ERC-7984, Zama, Stellar, Fhenix) — best for enterprise-institutional adoption; (2) zkSNARK-native L1/L2 (Aztec, Aleo, Zcash, Iron Fish) — best for complete privacy including addresses; (3) Ring signatures + stealth addresses (Monero) — best for anonymity but not enterprise-viable due to regulatory pressure; (4) TEE-based confidentiality (Secret, Oasis, Phala) — best for confidential computation on private data; (5) Mixnets + coin mixing (Tornado Cash pattern) — legally-risky add-on approach. Real-world adoption is consolidating around hybrid combinations: FHE + zkSNARK (Zama pattern), TEE + FHE (Pham's OpenX v1), zkSNARK + stealth addresses (Aztec pattern). Pham's product stack already uses 2 of 5 core primitives (FHE via Fhenix CoFHE + TEE via Phala) — adding zkSNARK (Aleo/Aztec) completes 3-of-5 coverage. Ring signatures (Monero) explicitly avoided due to enterprise regulatory concerns. Zcash's June 2026 counterfeiting vulnerability confirms that audit + battle-testing matters — Pham should stick with battle-tested primitives (Zama's ERC-7984, Aztec's formal audits, Phala TEE via same Apple PCC pattern)."*
