# 01-concept-and-purpose.md — What confidential tokens ARE + WHY they exist

## The core definition

A **confidential token** is a fungible or non-fungible token where:
1. **Transaction data** (amounts, balances, sometimes addresses) is **cryptographically hidden** from public observers
2. **Correctness of the ledger** is still cryptographically **verifiable** by anyone
3. **Selective disclosure** is possible — regulators / auditors / owners can decrypt when authorized
4. **Composability** with the base chain's smart contracts + DeFi primitives is preserved

**Contrast with regular tokens**:

```
Traditional ERC-20 / SEP-41:
  Alice.balance = 100 USDC        // visible on-chain
  Alice → Bob transfer 30 USDC   // visible on-chain
  Bob.balance = 30 USDC + prev    // visible on-chain
  
Confidential ERC-7984 / SEP-41 Confidential:
  Alice.balance = 0xa3f7...       // ciphertext handle (opaque)
  Alice → Bob transfer 0xc8d1... // amount handle (opaque)
  Bob.balance = 0xnew1...         // updated handle (opaque)
```

**What EVERY confidential-token design shares** (regardless of underlying cryptography):
1. Balances stored as encrypted-or-committed values
2. Transactions produce proofs of correctness (not plaintext data)
3. Public verifiers can check "did this transaction respect the rules?" without knowing values
4. Owners possess decryption/spending keys to reveal their own data
5. Optional viewing/audit keys for regulators/compliance

---

## The 3 core requirements — what makes it useful

### Requirement 1 — **Privacy** (the base ask)
Amounts + balances + (sometimes) addresses hidden from public.

**Threat model considered**:
- ✅ Casual observers scraping chain data
- ✅ Competitors doing "chain analytics" to infer market moves
- ✅ Employees seeing colleagues' salaries via public payroll
- ✅ Hackers targeting large-balance addresses (whale hunting)
- ⚠️ Regulator forced disclosure (varies by design)
- ⚠️ Nation-state cryptography-breaking attempts (all designs vulnerable to future quantum computers)

### Requirement 2 — **Verifiability** (the "why not just use encryption?" answer)
Anyone can verify that the total supply is conserved, no double-spending, and transactions follow the rules — WITHOUT knowing individual amounts.

This is the cryptographic magic. Traditional encryption alone doesn't allow verifiability. Confidential tokens use:
- **Zero-knowledge proofs** (Aztec, Aleo, Zcash) — mathematically prove correctness without revealing data
- **Fully Homomorphic Encryption** (Zama, ERC-7984) — perform math on encrypted data + verify results
- **Trusted Execution Environments** (Secret, Oasis, Phala) — hardware-attested compute in enclaves

### Requirement 3 — **Auditability / Selective Disclosure** (the enterprise ask)
Regulators, auditors, and owners can decrypt when authorized. Full anonymity (like Monero) is too extreme for institutional adoption.

**Common patterns**:
- **View keys** (Zcash) — owner shares key with auditor to allow read-only decryption
- **Disclosure keys** (Aztec, Aleo) — per-transaction unblinding
- **Regulator keys** (Zama compliance layer) — jurisdiction-specific decryption authority
- **Threshold decryption** (some FHE schemes) — 3-of-5 authorities needed to decrypt

---

## The 4 real-world use cases (why they matter now)

### Use Case 1 — **Enterprise Payroll**

**The problem**: If Company X puts payroll on Ethereum (public), every employee sees every colleague's salary + every competitor sees the company's entire cost structure.

**The solution**: Confidential USDC (or USDCx on Aleo per Nov 2025 launch) — company can pay 500 employees on-chain without revealing individual amounts.

**Verified adopters** (2025-2026):
- Circle → USDCx on Aleo (Nov 2025)
- Multiple Fortune 500 CFOs via Dfns × Zama enterprise partnership (Q1 2026)

### Use Case 2 — **B2B Payments + Cross-Border Settlement**

**The problem**: A supplier's invoice amount + payment terms are pricing trade secrets. Chain-visible payments leak negotiation position.

**The solution**: Confidential MGUSD (per Cần Thơ hospital pilot) or Confidential USDC — pay suppliers on-chain without revealing amounts.

**Verified adopters** (2025-2026):
- Anchorage Digital Bank → USDPT (Western Union, May 2026)
- Dfns × Zama → 400+ enterprise clients including payment processors
- Cross-border remittance operators (MoneyGram MGUSD, Bridge issuer)

### Use Case 3 — **Healthcare / PHI-Adjacent Data**

**The problem**: Patient payment amounts + insurance settlement values + prescription costs are HIPAA-regulated PHI data. Public blockchain payments leak medical financial information.

**The solution**: Confidential MGUSD on Stellar for Vietnamese hospitals (Pham's Jun 25 v3 plan) — patient payments cryptographically hidden from public + auditable by hospital compliance.

**Verified adopters** (2026):
- Cần Thơ hospital pilot (Pham's plan)
- Growing Southeast Asia healthcare digitization trend

### Use Case 4 — **Institutional Trading + Position Privacy**

**The problem**: Market makers + hedge funds see position sizes leak on public DEXs before execution → adversarial front-running.

**The solution**: Confidential trading via Aztec zkSNARK DEX + Fhenix confidential AMM.

**Verified adopters** (2026):
- Aztec Alpha mainnet Mar 31 2026 with $7-8M TVL (early)
- Various market makers via Zama Developer Program

---

## The 3 threat models — who are you hiding from?

Different confidential-token designs address different threats:

### Threat Model A — "Casual Observer Threat" (Paradigm 1: FHE + Ciphertext)
**Protects against**: Anyone doing basic chain analytics (Nansen, Etherscan, block explorers).
**Does NOT protect against**: Regulator forced disclosure, quantum computers, side-channel attacks on FHE keys.
**Best fit**: Enterprise + institutional (regulators can decrypt when legally required)

### Threat Model B — "Complete Anonymity" (Paradigm 2: zkSNARK + Ring signatures)
**Protects against**: Anyone including regulators (Monero-level anonymity, Zcash shielded pool)
**Does NOT protect against**: Correlation attacks via metadata + timing, side-channel attacks on ZK circuits
**Best fit**: Financial privacy + retail user protection (illegal in some jurisdictions)

### Threat Model C — "Trusted Hardware Attack" (Paradigm 3: TEE)
**Protects against**: Chain observers + node operators + hosting providers
**Does NOT protect against**: Intel/NVIDIA/AMD hardware backdoors (theoretical) + supply chain attacks + firmware exploits
**Best fit**: Confidential computation (AI/ML inference on private data, cloud-hosted enclaves)

**Which is right?**: Depends on **who you are hiding from**. Enterprise needs Threat Model A (auditable). Individuals want Threat Model B (fully anonymous). Cloud-AI needs Threat Model C.

---

## Why now? — The convergence of Q2-Q3 2026

Confidential tokens have existed since Zcash (2016) and Monero (2014), but 2026 is the inflection point because:

### Force 1 — Regulatory Clarity (GENIUS Act + MiCA)
- **US GENIUS Act** (2025) explicit regulatory framework for stablecoins + tokenization
- **MiCA** (EU 2024-2026) → banks CAN issue tokenized products with compliance certainty
- **Legal certainty** enables enterprise adoption of confidential-token-enabled products

### Force 2 — Institutional Custody + Wallet Infrastructure Ready
- **Dfns × Zama** — 400+ enterprise clients using ERC-7984 confidential wallet infrastructure (Q1 2026)
- **Anchorage Digital Bank** — TradFi-regulated custody with confidential-token support
- **Fireblocks** — largest institutional custodian, MGUSD integration
- **Taurus** — Swiss custody researching tokenization privacy patterns

### Force 3 — Standard Consolidation (ERC-7984)
- **ERC-7984** (Zama + OpenZeppelin) — canonical confidential fungible token standard
- **OpenZeppelin Contract Wizard** — 5-minute deployment path
- **Cross-chain**: ERC-7984 works on Ethereum + Base + Arbitrum + Optimism + Stellar (via SEP-41)

### Force 4 — FHE Compute Cost Reduction
- **Zama fhEVM v0.3 → v0.4** (Q3 2026) — 2x compute speedup
- **Fhenix CoFHE** — L2-level FHE with 5-10x cheaper than mainnet
- **Off-chain co-processors** — no on-chain FHE overhead

### Force 5 — Institutional Demand for Compliance
- Circle × Aleo USDCx (Nov 2025) — first regulated privacy stablecoin
- Zama TokenOps acquisition (2025) — confidential vesting/distributions
- Zama Developer Program Season 2 — rewards in confidential cUSDT

**Result**: 2026 is the year confidential tokens transition from **speculative crypto experiments** to **regulated institutional products**.

---

## Why Zcash's June 2026 -50% collapse matters

**Reference**: Ainvest.com June 2026 — *"Zcash's price collapsed nearly 50% in early June after a developer uncovered a counterfeiting vulnerability in the network's main privacy system."*

**Lesson**: Not all confidentiality is safe. Two things went wrong at Zcash:
1. **Weak audit** — vulnerability existed for years undiscovered
2. **Trust in "sound math"** — sophisticated cryptography can have edge-case flaws

**Implication for Pham**: Stick with battle-tested + audited primitives:
- ✅ ERC-7984 (Zama Developer Program dogfooded + OpenZeppelin audited)
- ✅ Aleo (formal cryptographic proofs)
- ✅ Aztec (formal audits from a16z-backed team)
- ✅ Phala TEE (same primitive Apple PCC + Anthropic use)
- ⚠️ Fhenix CoFHE (Zama-derived; battle-tested in Q4 2025 audit; monitor)
- ❌ Avoid untested implementations (Monero-style rolling-your-own crypto)

---

## The 5 layers of confidential-token architecture (any chain)

Every confidential-token design has 5 architectural layers:

```
Layer 5 — Applications (Pham's OpenX + n-payment + hospital pilot)
  ↓ uses confidential tokens as building blocks
Layer 4 — Confidential Token Standard (ERC-7984 / Native SNIP / etc.)
  ↓ defines interface: transfer, approve, balance-query
Layer 3 — Cryptographic Primitive (FHE / zkSNARK / TEE / Ring sig)
  ↓ actual math that hides data
Layer 2 — Chain-native Extension (SEP-41 Confidential / Native Aztec)
  ↓ how the chain supports the primitive natively
Layer 1 — Base Chain (Stellar / Ethereum / Aztec / Aleo / etc.)
  ↓ where the tokens live
```

**Key insight**: Confidential-token adoption depends on ALL 5 layers being production-ready + audited + interoperable. This is why 2026 is the tipping point — for the first time, Layer 2 (chain-native extensions) + Layer 4 (standardized interfaces) + Layer 5 (institutional adoption) all matured simultaneously.

---

## The 4 questions any confidential-token design must answer

When evaluating a chain/standard, ask:

1. **What gets hidden?** — Amounts only? Addresses too? Transaction graph?
2. **Who can reveal?** — Only owner? Regulator with warrant? Threshold decryption?
3. **What is the compute cost?** — Gas fee multiplier? Latency addition? Off-chain compute?
4. **What is the audit status?** — Formal cryptographic proofs? Battle-tested for X years? Recent audits?

Different chains answer these differently → drives architectural paradigm choice.

Full comparison in [02-five-cryptographic-approaches.md](./02-five-cryptographic-approaches.md) + [03-chain-by-chain-comparison.md](./03-chain-by-chain-comparison.md).

---

## Locked observation

*"Confidential tokens exist because public blockchains were designed for openness + censorship resistance, not confidentiality — but real-world adoption (payroll + B2B payments + healthcare + institutional trading) requires per-user privacy of amounts + balances while maintaining regulatory auditability. The 5 architectural layers (base chain → chain-native extension → cryptographic primitive → token standard → application) all matured by mid-2026, enabling 400+ enterprise adopters via Dfns × Zama alone. Three threat models (casual observer, complete anonymity, trusted hardware) map to three architectural paradigms (FHE + ciphertext handles, zkSNARK-native L1/L2, TEE-based). Zcash's June 2026 -50% collapse proves audit + battle-testing matters — Pham should stick with Zama × OpenZeppelin ERC-7984 + Aleo/Aztec (formal audits) + Phala TEE (same primitive Apple/Anthropic use). Zama's TokenOps acquisition + Dfns partnership signal enterprise-institutional consolidation. 2026 is the year confidential tokens graduate from speculative crypto to regulated institutional products."*
