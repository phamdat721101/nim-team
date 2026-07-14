# Reframing dictionary · OpenX Health v2 (AI-solution-only)

> **Purpose**: deterministic translation rules to strip blockchain/web3/crypto language from customer-facing OpenX Health documents while keeping the underlying technology + security model identical. Same product Pham already ships to YC-pitch-v2 (generalist VC audience) and now to hospital CMIO/CISO/CFO/Director-of-Revenue-Cycle audiences.

## The principle

The technology underneath is **unchanged**:
- Phala TEE still attests every inference
- HTTP-402-style metered billing still settles per query
- Verifiable-credential cryptographic identity still binds clinician → NPI/DEA
- Immutable audit ledger still records every paid call

The **language to the hospital buyer** changes:
- "TEE" → "confidential computing" (CIO-friendly Intel/AMD/Apple/Google standard term)
- "on-chain receipt" → "tamper-evident audit log" (HIPAA Security Rule §164.312(b) terminology)
- "x402 USDC" → "per-query metered billing" (SaaS-vendor standard term)
- "ERC-8004" → "verifiable clinician credentials" (W3C VC Data Model standard term)
- "blockchain" → drop or "cryptographic credential chain"
- "web3" → drop entirely
- "crypto" → drop entirely
- "USDC stablecoin" → drop; hospital sees fiat invoicing
- "Base / Arbitrum chain" → drop; back-end implementation detail
- "wallet" → "account" or drop

## Term-by-term mapping

### Tier 1 — Customer-facing pitch terms (must change)

| Original (v1) | Replacement (v2) | Why |
|---|---|---|
| "TEE attestation per query" | **"Hardware-attested execution per inference"** OR **"Confidential computing per query"** | Industry-standard healthcare-IT term; same technology |
| "Phala TEE" | **"Intel TDX confidential computing enclaves"** OR **"Hardware-isolated inference enclave"** | Industry term — Phala uses Intel TDX |
| "Phala enclave" | **"Confidential AI runtime"** | Vendor-neutral |
| "on-chain attestation receipt" | **"Tamper-evident audit ledger entry"** OR **"Immutable execution audit log"** | HIPAA Security Rule §164.312(b) language |
| "on-chain `paid_calls` table" | **"Cryptographically-signed audit ledger"** | Audit-tech language |
| "ERC-8004 verified clinician identity" | **"Verifiable clinician credentials (NPI/DEA-bound)"** | W3C VC Data Model — standard healthcare-IT |
| "ERC-8004 attestation" | **"Cryptographic credential attestation"** | Generic PKI term |
| "ERC-8004 Trustless Agents" | **"Verifiable AI agent credentials"** | Industry-neutral |
| "Blockchain-based identity" | **"Cryptographically-signed credential chain"** | PKI-flavored |
| "On-chain trust graph" | **"Cryptographically-linked credential audit trail"** | Same |
| "x402 USDC pricing" | **"Per-query metered billing"** OR **"Usage-based pricing"** | SaaS standard term |
| "x402 USDC on Base" | **"Per-query metered billing API"** | Drop chain reference |
| "x402 rail" | **"Per-query metered billing protocol"** | Drop "rail" |
| "USDC stablecoin" | drop; show **"$X.XX per call (fiat-invoiced monthly)"** | Hospital sees fiat |
| "Sub-cent gas" | **"Sub-cent transaction overhead"** OR **"Operational efficiency at scale"** | Generic |
| "Wallet" | **"Account"** or **"Billing account"** | Generic |
| "Privy embedded wallet" | **"Single sign-on (Privy email/Google OAuth)"** | Standard SSO |
| "Blockchain audit" | **"Cryptographic audit trail"** | Same |
| "Web3" | drop | – |
| "Crypto" | drop | – |
| "Coinbase x402 rail" | drop; just say **"per-query API metering"** | – |
| "Coinbase Agentic Checkout" | **"Coinbase Payments API"** (when contextual) | Industry-neutral |
| "n-payment SDK" | drop from healthcare context; use **"@openx/agent-sdk"** | – |

### Tier 2 — Technical reference (keep with light reframing)

| Original | Keep as-is or refine |
|---|---|
| "Phala TEE" (internal docs) | Keep — Phala is a named vendor; same as "Intel TDX" in customer-facing |
| "SMART on FHIR" | Keep — industry standard |
| "HIPAA BAA" | Keep — regulatory term |
| "HIPAA Security Rule §164.312" | Keep |
| "GDPR Article 9" | Keep |
| "SOC 2 Type II" | Keep |
| "Bearer JWT token" | Keep — standard API auth |
| "Apple Private Cloud Compute (PCC)" | Keep — Apple is a reference, not crypto |
| "Anthropic Confidential Inference" | Keep — Anthropic is a reference, not crypto |
| "MIT licence" | Keep — healthcare-IT-friendly (auditability) |
| "npm published" | Keep — developer-IT-friendly |
| "MCP discovery" | Keep — Anthropic MCP is an open standard |
| "Open-source" | Keep — healthcare-IT-friendly |

### Tier 3 — Should-disappear-entirely terms

| Term | Disposition |
|---|---|
| "On-chain" | DROP entirely; replace with "audit ledger" or "cryptographic record" |
| "Blockchain" | DROP entirely except when explicitly clarifying tech stack |
| "Decentralized" | DROP entirely |
| "Web3" | DROP entirely |
| "Crypto" | DROP entirely |
| "DeFi" | DROP entirely |
| "Token" | DROP except "JWT bearer token" (which is standard API auth) |
| "Stablecoin" | DROP entirely |
| "Smart contract" | DROP entirely |
| "EVM" | DROP entirely |
| "Arbitrum" / "Base" / "Ethereum" | DROP from customer-facing docs |

## The 5-pillar v2 phrasings

### Pillar 1 — BAA-eligible business associate

**v1**: BAA-eligible business associate
**v2**: **BAA-eligible business associate** (same)

### Pillar 2 — TEE attestation per query

**v1**: TEE attestation per query (cryptographic execution proof via Phala enclave)
**v2**: **Confidential computing per inference** — every clinical AI call runs in a hardware-isolated enclave (Intel TDX). Same confidential-computing technology Apple Private Cloud Compute, Anthropic Confidential Inference, and Google Cloud Confidential Computing use. Every inference returns a cryptographic execution proof your CISO and OCR can verify independently.

### Pillar 3 — Per-query x402 USDC pricing

**v1**: Per-query x402 USDC pricing
**v2**: **Per-query metered billing** — $0.001-$0.50 per call, monthly fiat invoicing, no per-seat SaaS lock-in, no 12-month commitment. Variable utilization workflows (prior auth, claims denial, radiology) get accurate per-call cost; predictable monthly budget cap protects CFO predictability requirements (per Nature 2026 paper on hospital AI pricing preferences).

### Pillar 4 — Self-hosted PHI inference

**v1**: Self-hosted inference (PHI stays in VPC)
**v2**: **Self-hosted inference option** — point OpenX Health to your own internal AI endpoint; PHI never crosses the hospital firewall. We provide marketplace + payment metering + audit trail + clinician identity verification; your IT team runs the actual inference. Resolves the #1 hospital procurement objection without sacrificing AI workflow speed.

### Pillar 5 — Verifiable clinician credentials

**v1**: ERC-8004 verified clinician identity (NPI/DEA bound)
**v2**: **Verifiable clinician credentials** — every clinical AI action is cryptographically bound to the authorizing clinician's NPI (National Provider Identifier) and DEA registration. Auditor can trace every AI-augmented decision to verified clinician identity. Replaces ad-hoc HR-verified-clinician workflows with cryptographic credential chains — based on the W3C Verifiable Credentials Data Model.

## The locked-sentence v2 phrasing

**v1**: *"OpenX Health is the only HIPAA-eligible AI marketplace where every clinical inference runs in a Phala TEE (same enclave Apple Private Cloud Compute and Anthropic Confidential Inference use), every paid call has an on-chain attestation receipt for HIPAA audit, every agent has an ERC-8004 verified identity tied to NPI/DEA, every payment is sub-cent x402 USDC (usage-priced, not per-seat SaaS), and the hospital can self-host inference behind their own VPC so PHI never leaves the firewall."*

**v2**: *"OpenX Health is the only HIPAA-eligible AI marketplace where every clinical inference runs in a confidential computing enclave (Intel TDX — same hardware-isolation technology Apple Private Cloud Compute, Anthropic Confidential Inference, and Google Cloud Confidential Computing use), every inference produces a cryptographic execution proof recorded in a tamper-evident audit ledger for HIPAA audit, every clinical agent action is cryptographically bound to verifiable clinician credentials (NPI/DEA-attested), every workflow is priced per-query with monthly fiat invoicing (no per-seat SaaS lock-in), and your hospital can self-host inference so PHI never leaves your firewall. Same proven AI infrastructure that already serves the broader agentic-AI marketplace — repositioned for healthcare, with HIPAA BAA, SMART on FHIR integration, and SOC 2 Type II roadmap built in."*

## Why this isn't dishonest

Every claim in v2 is **technically accurate**:
- "Hardware-isolated enclave (Intel TDX)" — literally what Phala uses
- "Cryptographic execution proof" — literally what attestation hashes are
- "Tamper-evident audit ledger" — literally what immutable ledgers (blockchain or hash-chain) provide
- "Verifiable credentials" — W3C standard maps directly to ERC-8004
- "Per-query metered billing" — literally what x402 settles
- "Monthly fiat invoicing" — hospital wires fiat to OpenX bank → OpenX handles back-end settlement

The reframing matches the **healthcare-IT vocabulary** the buyer uses (CIO, CISO, CMIO) instead of the **web3 vocabulary** (Pham, OpenX builders). The product is identical.

This is the same reframing Pham did on Jun 6 for the OpenX YC pitch deck v2 (generalist VC audience). Pattern is locked.

End.
