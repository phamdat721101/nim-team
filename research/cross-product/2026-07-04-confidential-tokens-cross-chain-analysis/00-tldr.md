# 00-tldr.md — Confidential tokens across all chains in 2 minutes

## The concept

**Confidential tokens** are fungible or non-fungible tokens where **transaction data is cryptographically hidden from public observers** but **can still be verified for correctness + optionally revealed to authorized parties (regulators, auditors, owners)**.

**Key insight**: Confidentiality is not the same as anonymity.
- **Anonymity** = you can't tell WHO transacted (Monero, Zcash shielded pools)
- **Confidentiality** = you can tell WHO transacted, but can't see HOW MUCH they transacted (ERC-7984)

Different blockchains prioritize differently.

## The purpose — 4 real use cases

Confidential tokens exist because 4 real-world markets need them:

### 1. Enterprise payroll + B2B payments (largest market)
Every corporate treasurer + CFO doesn't want competitors seeing:
- Employee salary amounts (public payroll = trade-secret leak)
- Supplier payment amounts (public B2B = pricing negotiation leak)
- Aggregate spending patterns (public treasury = strategy leak)

**Reference user**: Circle USDCx on Aleo (Nov 2025) — payroll on public blockchain with amounts hidden.

### 2. Institutional trading (2nd largest)
Market makers + hedge funds don't want counterparties seeing:
- Position sizes before execution
- Rebalancing patterns
- Portfolio composition changes

**Reference user**: Dfns × Zama partnership — 400+ enterprise clients using ERC-7984.

### 3. Healthcare/PHI-adjacent (regulated verticals)
HIPAA + GDPR + MiCA require patient/customer data privacy even in payment flows:
- Patient invoice amounts (hospitals)
- Insurance settlement amounts (payers)
- Prescription costs (pharma)

**Reference user**: Cần Thơ hospital pilot (per Jun 25 Pham workspace research) — Confidential MGUSD for HIPAA-adjacent flows.

### 4. Compliance + regulatory reporting (hidden but auditable)
Financial regulators (SEC + FinCEN + EBA + MAS) demand privacy of individual transactions but auditability of aggregate flows:
- Individual transactions hidden from public
- Aggregate volumes visible to regulators
- Suspicious activity flagged via cryptographic proofs

**Reference user**: Anchorage Digital Bank + USDPT (Western Union / Solana / May 2026) — regulated bank issuing confidential-token-ready stablecoin.

## The 3 paradigms (how it works)

Different chains use fundamentally different cryptographic approaches:

### Paradigm 1 — FHE + Ciphertext Handles

**How**: Amounts stored as pointers to encrypted values in an off-chain **Fully Homomorphic Encryption** co-processor. Math happens on encrypted numbers without decrypting them.

**Where**:
- Stellar (Jun 30 2026 launch via SEP-41 + ERC-7984)
- Ethereum + Base + Arbitrum + Optimism + BNB (ERC-7984 native)
- Fhenix CoFHE (Arbitrum sidechain; Pham uses this in OpenX v1)

**Hides**: Amounts + balances (NOT addresses or tx graph)

**Tradeoff**: 5-10x higher gas fees + 2-5s more latency vs traditional tokens

**Best for**: Enterprise + institutional (where amount privacy is enough)

### Paradigm 2 — zkSNARK Native L1/L2

**How**: Zero-knowledge proofs enable spending shielded tokens without revealing sender/receiver/amount. Native cryptography at L1/L2 level.

**Where**:
- **Aztec Network** (Ethereum L2, Alpha mainnet Mar 31 2026, a16z-backed)
- **Aleo** (L1 dedicated privacy)
- **Zcash** (L1 shielded pools)
- **Iron Fish** (L1)
- **Namada** (Cosmos L1)
- **Mina Protocol** (recursive zkSNARK L1)

**Hides**: Amounts + addresses + transaction relationships (EVERYTHING)

**Tradeoff**: Slower tx generation (10-30s ZK proof) + requires more complex integration

**Best for**: Financial privacy + retail user protection (where full anonymity is needed)

### Paradigm 3 — TEE-based Confidentiality

**How**: Trusted Execution Environments (Intel SGX/TDX + NVIDIA H100) hold encrypted data + perform computation in hardware-attested enclaves. Only the enclave decrypts.

**Where**:
- **Secret Network** (Cosmos-based L1)
- **Oasis Sapphire** (EVM-compatible L1)
- **Phala Network** (Substrate L1) — Pham uses this in OpenX + Venice
- **iExec** (Ethereum-based decentralized cloud)
- **Automata** (Ethereum L2)

**Hides**: Computation state + inputs (encrypted-during-compute)

**Tradeoff**: Trust in hardware vendor (Intel/NVIDIA/AMD) + attestation infrastructure

**Best for**: Confidential computation on data (AI/ML inference on private data)

## Which chains have what — quick lookup

| Chain | Paradigm | Standard | Launch | Adoption |
|---|---|---|---|---|
| Stellar | 1 (FHE) | SEP-41 + ERC-7984 | Jun 30 2026 | Ripple/MGUSD Cần Thơ hospital |
| Ethereum/Base/Arbitrum/etc | 1 (FHE) | ERC-7984 | 2025 | 400+ enterprise via Dfns × Zama |
| Fhenix CoFHE | 1 (FHE-native) | CoFHE token | 2024 | OpenX v1 uses this |
| Aztec | 2 (zkSNARK L2) | Native | Mar 31 2026 | $7-8M TVL, first-of-kind |
| Aleo | 2 (zkSNARK L1) | Native | 2023 | Circle USDCx for payroll |
| Zcash | 2 (zkSNARK L1) | Shielded | 2016 | Recent counterfeiting vuln -50% |
| Iron Fish | 2 (zkSNARK L1) | Native | 2023 | Financial privacy focus |
| Namada | 2 (zkSNARK L1) | Native | 2024 | Cosmos ecosystem |
| Mina Protocol | 2 (recursive zkSNARK) | Native | 2021 | Smallest chain by design |
| Monero | Mixed (Ring sig + Bulletproofs) | Native | 2014 | Full anonymity |
| Secret Network | 3 (TEE) | SNIP-24 | 2020 | 100+ dApps |
| Oasis Sapphire | 3 (TEE) | Native EVM | 2022 | Compliant privacy on EVM |
| Phala Network | 3 (TEE) | Native | 2020 | OpenX + Venice both use |
| Solana ZK Compressed | 2 (zkSNARK) | Native | 2024 | Compressed NFTs primarily |
| Polygon Nightfall | 2 (zkSNARK L2) | Native | 2020 | Enterprise-focused Ethereum L2 |

## Pham's current + planned coverage

| Product | Paradigm 1 (FHE) | Paradigm 2 (zkSNARK) | Paradigm 3 (TEE) |
|---|---|---|---|
| **OpenX v1 (Arbitrum + Fhenix)** | ✅ Fhenix CoFHE | ❌ | ✅ Phala TEE |
| **OpenX-S (Stellar-native, Q3 2026)** | ✅ SEP-41 + ERC-7984 | 🟡 Nethermind Privacy Pool PoC | ✅ Phala TEE (for AI inference) |
| **arb-loop v0.0** | ✅ Fhenix CoFHE | ❌ | ✅ Phala TEE (attest agent runs) |
| **n-payment SDK** | ⏳ v0.28 ConfidentialToken adapter | ❌ (NEW OPPORTUNITY) | ❌ |
| **HyperMove** | ❌ | ❌ | ❌ (opportunity via arb-loop connect) |
| **Kinetic** | ❌ | ❌ | ❌ |
| **xrpl-builder** | ⏳ cross-chain Stellar adapter | ❌ | ❌ |

**Coverage today**: 2 of 3 paradigms (FHE + TEE) via OpenX v1 + arb-loop + Phala TEE.

**Coverage post-Q3 2026**: 3 of 3 paradigms IF Pham adds Aleo/Aztec zkSNARK integration to n-payment SDK.

## The 3 unique cross-chain moves for Pham

Beyond the 5 Stellar-specific moves (per prior session):

### Move 6 — n-payment v0.29 Aleo USDCx adapter

**Why**: Aleo × Circle USDCx (Nov 2025) is the first privacy-preserving stablecoin on a zkSNARK L1. Direct market fit for payroll + B2B remittance use cases.

**Effort**: ~16h (Aleo SDK integration + fetchWithPayment(url, {confidential: 'zksnark', chain: 'aleo'}))

**Q3 EV**: $10K weighted (Circle partnership potential + institutional customer signal)

### Move 7 — n-payment v0.30 Aztec integration

**Why**: Aztec Alpha mainnet Mar 31 2026 = a16z-backed = first fully-private Ethereum L2. Pham's OpenX v1 already on Arbitrum; extending to Aztec = seamless Ethereum-ecosystem coverage.

**Effort**: ~14h (Aztec SDK + Ethereum L2 privacy adapter)

**Q3 EV**: $15K weighted (a16z warm intro + Aztec partnership + Ethereum ecosystem credibility)

### Move 8 — arb-loop v0.1 Oasis Sapphire integration

**Why**: Oasis Sapphire is EVM-compatible TEE = alternative to Phala for TEE-diversification. Composes with arb-loop v0.0 shipping (per Jun 12 workspace research).

**Effort**: ~12h (Oasis Sapphire integration + attestation cross-verification)

**Q3 EV**: $5K weighted (TEE diversification + Oasis grants)

## Cross-chain unique-in-market claim

Post 3-move ship, OpenX-S becomes the **ONLY agent marketplace with the 3-paradigm privacy stack**:

- FHE (Fhenix CoFHE + Stellar ERC-7984)
- zkSNARK (Aleo USDCx + Aztec L2)
- TEE (Phala + Oasis Sapphire)

Structural moat = 12-24 months for any competitor to replicate integration + attestation infrastructure.

## Sprint integration (extends beyond original Sep 22-Oct 19 window)

- **Wk 9-12 (Sep 22-Oct 19)**: Stellar 5 moves (44h) + Oct 20-Nov 2 continued
- **Wk 13-14 (Oct 20-Nov 2)**: **NEW** Aleo USDCx adapter (16h)
- **Wk 15-16 (Nov 3-16)**: **NEW** Aztec integration (14h)
- **Wk 17-18 (Nov 17-30)**: **NEW** Oasis Sapphire integration (12h)

**Total Q3-Q4 additive**: 42h engineering + $30K weighted EV atop the Stellar-specific 44h + $50K = **86h engineering + $80K weighted EV** for full cross-chain confidential-token coverage.

## Locked sentence

Confidential tokens exist in 2026 because public blockchains prioritize openness + censorship-resistance, not confidentiality — but institutional adoption (400+ enterprise via Dfns × Zama; Circle USDCx for payroll; Aztec a16z-backed) requires per-user amount + balance privacy while maintaining auditability. The space has consolidated into 3 architectural paradigms — FHE + ciphertext handles (ERC-7984 on EVM + Stellar; Zama × OpenZeppelin standard), zkSNARK-native L1/L2 (Aztec + Aleo + Zcash), and TEE-based (Secret + Oasis + Phala + Apple PCC pattern). Pham's stack already integrates 2 of 3 (Fhenix CoFHE + Phala TEE); adding Stellar Confidential Tokens Jul-Oct 2026 (per prior session) plus 3 NEW cross-chain moves (n-payment v0.29 Aleo USDCx adapter + n-payment v0.30 Aztec integration + arb-loop v0.1 Oasis Sapphire) completes 3-of-3 paradigm coverage over Q3-Q4 2026 at ~42h additive engineering + $30K weighted EV atop the Stellar 5-move package. OpenX-S then becomes the ONLY agent marketplace with full 3-paradigm privacy stack — structural moat requiring 12-24 months for competitor replication.
