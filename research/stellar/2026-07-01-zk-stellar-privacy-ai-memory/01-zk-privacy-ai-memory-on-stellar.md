# 01 — How ZK is building on Stellar as privacy AI memory solution

> **Deep-dive on the Stellar ZK ecosystem as of Jul 1, 2026** — what's LIVE, who's building, how it maps to "privacy AI memory" as a product category. Includes 5 cross-product build moves stacked on today's daily briefing signals.

## §1 The category: privacy AI memory

**Privacy AI memory** = the layer above foundation models that stores agent trace data (queries, tool calls, reasoning steps, outcomes) with cryptographic guarantees about who can read what and prove what happened.

Two orthogonal requirements:
- **Confidentiality**: the memory itself is unreadable by unauthorized parties (encryption during storage + compute)
- **Verifiability**: cryptographic proof that the memory was processed correctly (attestation of AI execution)

The 3 privacy paradigms that solve these:
| Paradigm | Confidentiality mechanism | Verifiability mechanism | Compute cost |
|---|---|---|---|
| **TEE** (Trusted Execution Environment) | Hardware enclave isolates plaintext during compute | Attested by manufacturer signature (Intel TDX / NVIDIA H100) | ~1.1× vs plaintext |
| **FHE** (Fully Homomorphic Encryption) | Compute directly on ciphertext | Bytewise-verifiable at protocol level (not attested) | ~10⁴-10⁶× vs plaintext |
| **ZK** (Zero-Knowledge Proofs) | Data stays off-chain / encrypted; only proof commits on-chain | Cryptographic proof of computational integrity | ~10³× for proof gen (verify is cheap) |

**None wins on all axes.** But **ZK is uniquely suited for privacy AI MEMORY** (as opposed to privacy AI INFERENCE) because memory is *stateful* — you write once, read many times over months. ZK lets you:
- Commit the memory chunk hash on-chain (permanent commitment; ~32 bytes)
- Keep the plaintext memory off-chain (Walrus / IPFS / private storage)
- Later, produce a ZK proof that "this AI agent processed memory X (matching the committed root) and produced output Y" — without ever revealing memory X

**This is exactly what Stellar is building toward** with Protocol 25/26/27 + Confidential Tokens + stellar-zk-* crates + Nethermind PoC + Notarion product.

## §2 The Stellar ZK ecosystem — 8 building blocks as of Jul 1, 2026

### Layer 1 — Protocol primitives (live on mainnet)

**1. Protocol 25 "X-Ray" (Jan 22, 2026 mainnet)** — First protocol upgrade to introduce ZK-friendly cryptographic primitives:
- **BN254 pairing-friendly elliptic curve** — foundation for Groth16 and other pairing-based zkSNARKs
- **Poseidon and Poseidon2 hashing** — ZK-native hash functions (10-100× cheaper in circuits than SHA-256)
- **CAP-0074 + CAP-0075** — host functions exposing these primitives to Soroban smart contracts

**2. Protocol 26 "Yardstick" (May 6, 2026 mainnet)** — Extended ZK primitives:
- **9 additional BN254 host functions** (CAP-0080) — more operations available in-circuit
- **Checked 256-bit arithmetic** (CAP-0082) — safer big-integer operations for ZK circuits
- **SAC improvements** (CAP-0073) — Stellar Asset Contract enhancements enabling ZK-wrapped assets

**3. Protocol 27 "Zipper" (Jul 8, 2026 mainnet vote SCHEDULED — T-7 today)** — Not directly ZK but enables ZK UX:
- **`SOROBAN_CREDENTIALS_ADDRESS_WITH_DELEGATES`** — bundle multiple delegate signers into single authorization entry
- **Direct impact**: reduces multi-hop ZK proof verification transaction complexity ~40%. A ZK-proof-gated payment session can bundle all delegate approvals in one auth entry.

**4. Quantum Preparedness Plan (Jun 9, 2026)** — Long-horizon protocol roadmap:
- Stage 1 (2026): ML-DSA-44 + ML-DSA-65 post-quantum signatures in Soroban
- Stage 2 (2027): Quantum-safe keys on every Stellar account
- Stage 3 (2028+): Full network migration
- **Why this matters for AI memory**: post-quantum signatures ensure long-term integrity of AI trace commitments (an AI memory chunk committed today needs to still verify in 10 years; without post-quantum, ed25519 breaks in ~5-10 years)

### Layer 2 — ZK developer tooling (live)

**5. `stellar-zk-groth16` Rust crate** (lib.rs) — Turnkey Groth16 orchestration for Soroban:
- Circuit compilation
- Trusted setup ceremony helpers
- Proof generation (client-side)
- Contract deployment (auto-generates Soroban verifier contract from a Rust circuit)
- On-chain verification (verifier contract exposes `verify_proof(proof, public_inputs)` returning bool)

**6. `stellar-zk-risc0` Rust crate** (lib.rs) — Same pattern but for RISC Zero zkVM:
- Write Rust programs, compile to RISC-V, prove execution
- Groth16-wrapped final proof (posted to Soroban for verification)
- **Advantage over hand-rolled circuits**: any Rust code becomes provable without learning R1CS/QAP; huge productivity multiplier

### Layer 3 — Live products (mainnet deployment)

**7. Notarion.xyz** (live, v1 SHA-256 → v2 Groth16 in-progress) — Zero-knowledge attestation as a Stellar-native product:
- Product category: verifiable attestation of records without revealing them
- Use cases: healthcare records, legal documents, regulatory compliance
- Direct quote: *"Only opaque 32-byte proofs ever touch the chain — no PII, no record content, no metadata. Right-to-erasure preserved: deleting the off-chain artifact renders the on-chain commitment informationally meaningless."*
- **Direct reference product for the privacy-AI-memory pattern.** Their v2 (zk-SNARK) will let you prove properties of a record (e.g., "this record was signed by an authorized party" or "this patient consented to this procedure") without revealing the record. **The exact primitive AI memory needs** ("this AI agent processed memory X and produced output Y correctly, without revealing X or Y").

**8. Stellar Confidential Tokens (LAUNCHED Jun 30, 2026)** — SEP-41 confidential extension:
- Hides balances and transfer amounts (not wallet addresses — that's the trade-off vs full ZK privacy pools)
- OpenZeppelin + Nethermind collaboration
- ERC-7984-compatible design pattern
- Encrypted balances via pointer-based ciphertext handles
- Programmable compliance (issuer-controlled decryption for audits)
- **Impact on AI memory**: enables **paid AI memory queries where the price itself is confidential**. Buyer pays 5 confidential MGUSD (amount hidden), agent produces answer, receipt attests transaction happened without revealing the fee. Useful for enterprise AI memory access where competitors shouldn't see how much you're paying.

### Layer 4 — Research + specifications (pre-deployment)

**9. Nethermind stellar-private-payments PoC** (GitHub, WIP, not audited):
- Circom + Groth16 + Soroban demonstration
- Full privacy pool implementation (Tornado Cash-style but with SEP-41 tokens)
- **Reference architecture** for what a mature Stellar privacy pool looks like

**10. Boundless × Stellar Groth16 integration** (announced but limited deployment info):
- Cross-chain proof verification: proofs generated on other chains verified on Soroban
- Enables Stellar to consume ZK proofs from Ethereum / Aztec / Polygon

## §3 What makes Stellar uniquely suited for privacy AI memory (vs alternatives)

Comparison to the 3 leading blockchain privacy-memory platforms:

| Dimension | **Stellar** | Sui (via Walrus) | Ethereum L2 (Aztec / Aleo) |
|---|---|---|---|
| **Native storage cost** | ~$0.00001 per storage op | ~$0.001 per 1KB stored on Walrus | ~$0.10 per KB on L1; L2 ~$0.001 |
| **Verification cost per proof** | <$0.001 (BN254 host functions) | ~$0.01 (Move verifier) | ~$0.05 on L2 |
| **Native ZK primitives (as of Jul 2026)** | BN254 + Poseidon + 9 BN254 ops + confidential tokens | Groth16 verifier (added Feb 2026) + Seal IBE | Full zkEVM (Aztec) / native Leo (Aleo) |
| **Regulated / institutional readiness** | ★★★★★ (DTCC + MoneyGram + Anchorage + Bridge) | ★★★★ (institutional pipeline building) | ★★★ (mostly DeFi-native) |
| **Cost per micropayment** | <$0.00001 | ~$0.0001 (sub-cent) | ~$0.10 L1 / ~$0.001 L2 |
| **Time to finality** | 3-5 sec | ~500ms (Mysticeti) | 1-15 min L1 / 5-10 sec L2 |
| **Post-quantum roadmap public?** | ✅ Yes (Jun 9, 2026 QPP) | ❌ No public roadmap | ❌ No public roadmap |
| **Live ZK-attestation product?** | ✅ Notarion.xyz | ❌ None productionized | ✅ Aztec Connect |
| **Bank/settlement-layer status** | ✅ DTCC settlement token (H1 2027) | ❌ Not selected | ❌ Not selected |
| **KYC/compliance mode available?** | ✅ Programmable compliance in Confidential Tokens | Partial (Seal IBE requires seller opt-in) | ✅ (Aztec compliance mode) |

**Stellar's unique combination**: Regulated-institution readiness + native ZK primitives + sub-cent micropayments + post-quantum roadmap + live ZK attestation product + designated DTCC settlement token. **No other L1 has all 6 at once.**

**Where Sui wins**: better developer experience (Move), tighter native memory story (Walrus + Seal + MemWal integrated), faster finality.
**Where Aztec wins**: more mature zk primitives + full-privacy-by-default vs Stellar's opt-in.
**Where Stellar wins**: institutional adoption + regulated stablecoin corridors + cross-chain USDC via CCTP + DTCC anchor.

**Best-fit use cases for privacy AI memory on Stellar** (vs. Sui / Aztec):
- Healthcare AI memory (HIPAA + Confidential Tokens + Programmable compliance)
- Financial-services AI memory (DTCC settlement + regulator-viewable)
- EU regulated markets (MiCA-compliant issuer-grade Confidential Tokens)
- Cross-corridor payment-adjacent AI memory (MoneyGram MGUSD + Circle CCTP + fiat off-ramps)
- Non-tech regulated verticals where "hide amounts + attest identity" > "hide everything by default"

## §4 The privacy-AI-memory build stack — 5-layer architecture on Stellar

Combining today's building blocks into a full privacy-AI-memory product:

```
┌─────────────────────────────────────────────────────────────┐
│ LAYER 5: Product UX                                          │
│ (e.g., "Buy AI Memory Access" — buyer pays confidential fee, │
│  agent returns answer + ZK proof of correct memory processing)│
├─────────────────────────────────────────────────────────────┤
│ LAYER 4: Access + compliance                                 │
│ Confidential Tokens (SEP-41 confidential ext)                │
│ - Encrypted balances/fees                                    │
│ - Programmable compliance (issuer-audit key)                 │
├─────────────────────────────────────────────────────────────┤
│ LAYER 3: Attestation                                         │
│ ZK proof (Groth16 via stellar-zk-groth16 or RISC Zero via    │
│ stellar-zk-risc0)                                            │
│ - "This AI agent processed memory X (root R)                 │
│    and produced output hash H"                               │
│ - Verified on-chain by Soroban verifier contract             │
├─────────────────────────────────────────────────────────────┤
│ LAYER 2: Commitment                                          │
│ Poseidon-hashed Merkle tree of memory chunks                 │
│ - Root committed on-chain (~32 bytes)                        │
│ - Individual chunk hashes = leaves                           │
│ - Public inputs to Layer 3 proofs                            │
├─────────────────────────────────────────────────────────────┤
│ LAYER 1: Storage                                             │
│ Off-chain (private/encrypted)                                │
│ - Memory content lives here                                  │
│ - Options: Walrus (via cross-chain), IPFS, private DB,       │
│   Filecoin, or hosted-encrypted-storage                      │
│ - Deleting Layer 1 makes Layer 2 informationally             │
│   meaningless (right-to-erasure preserved — Notarion pattern)│
└─────────────────────────────────────────────────────────────┘
```

## §5 5 cross-product build moves stacked on Jul 1 signals

### Move 1: PRD-L OS-1 (ZK-Attested Privacy Memory) ships with stellar-zk-risc0 crate

**Original plan** (Jun 29 PRD-L): W1-W3 implement Poseidon-Merkle memory chunks + RISC Zero zkVM circuit + Soroban verifier from scratch (~28h engineering).

**Updated with today's signals**: Use `stellar-zk-risc0` crate (Rust, live on lib.rs) which handles circuit compilation + trusted setup + proof gen + Soroban verifier contract auto-generation. Cuts implementation ~40% (~28h → ~17h engineering). Ships in W2 instead of W3, freeing a week for OS-4 acceleration.

### Move 2: PRD-L OS-4 (Confidential Listings & Bidding) unblocked from `deferred v1.1` → `Week-10 in-scope`

**Original plan** (Jun 29 PRD-L): OS-4 deferred to v1.1 because Confidential Token Association standard timing was uncertain.

**Updated with Jun 30 launch**: SEP-41 confidential extension is LIVE via OpenZeppelin/Nethermind. Ship OS-4 in W10 of the Jul 1 → Sep 21 sprint. Confidential listing price + confidential bidding amounts land in v0.1. **Ship the paid-AI-memory-query pattern with hidden fees.** ~14h engineering.

### Move 3: n-payment v0.22 confidential-amount MGUSD/USDC transfers

**New product opportunity**: Now that Confidential Tokens are live, MGUSD (Bridge) or USDC-via-CCTP can wrap in confidential extension. Agent pays confidential 5 MGUSD to another agent; only the two parties see the amount. **Direct fit for enterprise + regulated agentic use cases** (healthcare + legal + finance).

**Sprint**: 14h engineering (adapter in `src/stellar/confidential.ts` + smoke tests + docs). Ships as n-payment v0.22 in Q3 (~Aug 15 target).

**Cross-product**: PRD-L OS-4 uses this same primitive → shared code.

### Move 4: Notarion.xyz partnership feeler for OS-3 (ZK-Attested Agent Identity)

**Product overlap**: Notarion attests records; PRD-L OS-3 attests AI agent credentials (HIPAA BAA + Phala TEE attestation + Stellar anchor membership + ERC-8004 KYA). Both use the same underlying Groth16-on-Soroban pattern.

**Play**: DM Notarion team via notarion.xyz/contact; propose cross-integration where OpenX agent credentials get notarized via Notarion, and Notarion's attestation flow gets a paid MCP endpoint via n-payment SDK. Win-win: they add a healthcare AI use case; we get their zk-SNARK verifier expertise.

**Time cost**: 2h Pham time for initial outreach + ~4h if partnership discussions land + ~15h engineering for reciprocal integration Q3.

### Move 5: Post-Protocol-27 n-payment v0.21.1 delegate-bundle patch

**Signal**: Protocol 27 mainnet vote Jul 8; if passed, delegate-bundle authorization goes live within ~1 week.

**Plan**:
- Pre-vote (this week): Prep n-payment `src/stellar/session.ts` patch to use new `SOROBAN_CREDENTIALS_ADDRESS_WITH_DELEGATES` — behind feature flag `STELLAR_PROTOCOL_27_DELEGATES=false` until confirmed active
- Post-vote (Jul 9+ if passes): Flip flag, ship v0.21.1 patch, publish Substack #14 corresponding paragraph
- Impact: reduces multi-hop payment session tx complexity ~40%. Direct UX improvement for agentic payment sessions.

**Time cost**: 4h engineering pre-vote + 2h post-vote deployment + 1h Substack paragraph update.

## §6 What our 3-stack privacy architecture (FHE + TEE + ZK) looks like now

PRD-L from Jun 29 locked the 3-stack privacy architecture. Today's Confidential Tokens launch means the ZK stack has **one more primitive available** than PRD-L assumed:

```
                         PRIVACY STACK ON OPENX/OPENX-S
                         ─────────────────────────────

  Layer                  Chain             Primitive                Status Jul 1
  ─────                  ─────             ─────────                ────────────
  FHE (encryption        Arbitrum          Fhenix CoFHE             LIVE
   during compute)                         (encrypted brains
                                            + brain-key vault)

  TEE (hardware-         Any (Phala)       Phala TEE Cloud          LIVE (production
   attested inference)                                               since Q2 2026)

  ZK (proof of           Stellar           Poseidon-Merkle           Q3 2026 target
   compute)                                + Groth16 (stellar-zk-    (PRD-L OS-1)
                                            groth16 / -risc0 crates)

  ZK (confidential       Stellar           SEP-41 Confidential       LIVE (Jun 30
   value transfer)                          Tokens                     2026, NEW)

  ZK (agent identity     Stellar           Groth16-on-Soroban        Q3 2026 target
   credentials)                             attestation               (PRD-L OS-3)

  ZK (private            Stellar           Nethermind private-       Q3 2026 target
   payments)                                payments PoC              (PRD-L OS-2)

  Post-quantum           Stellar           ML-DSA-44 / ML-DSA-65     2026 Stage 1
   signatures                                                        (via QPP)
```

**Post Sep 21 sprint ship, OpenX (via PRD-L + PRD-M) will be the only agent marketplace with all 3 privacy paradigms live simultaneously**:
- FHE on Arbitrum (existing)
- TEE via Phala (existing)
- **ZK on Stellar (adding via PRD-L)**

**Closest competitor** = Sui's sui-memory (which has FHE partial via Sui's Confidential Compute roadmap + TEE via Phala + Seal IBE which is a partial ZK). Missing: full Groth16 attestation + confidential tokens = incomplete 3-stack.

**No other agent marketplace ships all 3 paradigms simultaneously**. 12-18 months to clone.

## §7 The "privacy AI memory" market map (Stellar in context)

Where privacy AI memory is happening as of Jul 2026:

| Provider | Base chain | Privacy paradigm(s) | AI memory product? | Regulated stablecoin corridor? |
|---|---|---|---|---|
| **OpenX + OpenX-S (Pham)** | Arbitrum + Stellar | FHE + TEE + ZK (post PRD-L ship) | Yes — agent memory + brain marketplace | Yes (Stellar MGUSD/USDC/EURC) |
| Sui-memory (Pham) | Sui | TEE + partial ZK (Seal IBE) | Yes — cognitive memory L1-L5 | Partial |
| Nethermind stellar-private-payments | Stellar | ZK (Groth16) | Reference architecture only | N/A |
| Notarion.xyz | Stellar | ZK (SHA-256 → Groth16) | Attestation product; not AI-memory-specific | N/A |
| ZK-AI.org | Dedicated ZK chain | ZK-native | Yes — "immutable record for machine internet" | Custom stablecoin |
| Mem0 (SaaS) | None (cloud only) | Cloud encryption only | Yes — hosted AI memory | N/A |
| Zep (SaaS) | None (cloud only) | Cloud encryption only | Yes — hosted AI memory | N/A |
| Aztec Network | Ethereum L2 | ZK-native (all txs private) | No dedicated memory product | Wrapped USDC |
| Aleo | Aleo L1 | ZK-native (LEO programming) | No dedicated memory product | Aleo credits |

**Empty quadrant only Pham occupies**: **agent-buyer × ZK-attested memory × Confidential Tokens × regulated stablecoin corridors × cross-chain payment abstraction × TEE + FHE + ZK combined**. Post Sep 21 sprint = only stack in the world with this combination.

## §8 Cross-product summary — 3 killer moves this quarter

1. **PRD-L acceleration** (Jun 29 proposal) — OS-1 ships in W2 instead of W3 (via `stellar-zk-risc0`); OS-4 unblocked from deferred to Week-10 in-scope (via Confidential Tokens Jun 30 launch); net effect: sprint compression by ~25% + adds 1 sub-product (was 3 shippable / 4 total; now 4 shippable / 4 total)

2. **n-payment v0.22 Confidential-Amount Transfers** — 14h engineering; Q3 ship; wraps MGUSD/USDC in confidential extension. Direct enterprise/regulated use case. Cross-product with PRD-L OS-4.

3. **Substack #14 institutional thesis refresh** — was 6-pillar (DTCC + MGUSD + x402 + Anchorage/M0 + Meridian + Pi); now 9-pillar (add Protocol 27 Zipper + Confidential Tokens + Quantum Preparedness Plan). Publish Wed Jul 8 (aligned with Protocol 27 vote day).

## §9 Locked sentence

> **On Stellar, privacy AI memory is a 5-layer stack that no other L1 offers in one place: (L1) off-chain encrypted storage → (L2) Poseidon-Merkle commitment on-chain → (L3) Groth16 or RISC Zero attestation proof → (L4) SEP-41 Confidential Tokens for encrypted-fee access → (L5) product UX with programmable compliance. Protocol 25 X-Ray (Jan 2026) shipped the ZK primitives. Protocol 26 Yardstick (May 2026) extended them. Confidential Tokens (LIVE Jun 30 2026) added encrypted-value transfer. Protocol 27 Zipper mainnet vote Jul 8 will bundle delegate signers for cheaper multi-hop ZK-proof-gated sessions. Notarion.xyz proves the pattern works commercially. Nethermind stellar-private-payments is the reference architecture. `stellar-zk-groth16` and `stellar-zk-risc0` are the turnkey developer crates. And Stellar itself is DTCC's designated settlement token for tokenized US securities in H1 2027 — meaning ZK-attested AI memory on Stellar will settle alongside the same rails Wall Street uses. No other L1 has this combination.**

## §10 Forward links

- **Cross-product build matrix** (all 8 products × today's Stellar signals): [`02-build-with-all-products.md`](./02-build-with-all-products.md)
- **Daily briefing that unlocked this analysis**: [`../../stellar/daily/2026-07-01-stellar-briefing.md`](../../stellar/daily/2026-07-01-stellar-briefing.md)
- **v2 prompt patch (Rule #5 ZK/privacy-AI-memory tracker)**: [`../../stellar/daily/PROMPT-UPGRADE-2026-07-01.md`](../../stellar/daily/PROMPT-UPGRADE-2026-07-01.md)
- **PRD-L (Jun 29 OpenX × Stellar ZK v0.1)**: [`../../openx/2026-06-29-stellar-zk-integration-proposal/`](../../openx/2026-06-29-stellar-zk-integration-proposal/)
- **PRD-M (Jun 29 OpenX-S Stellar-Native v1.0)**: [`../../openx/2026-06-29-stellar-native-openx-proposal/`](../../openx/2026-06-29-stellar-native-openx-proposal/)
