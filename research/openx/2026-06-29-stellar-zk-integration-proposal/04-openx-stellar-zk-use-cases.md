# 04 — OpenX × Stellar ZK Use Cases (5 candidates brainstormed + ranked)

> Every use case scored on: Cash Margin × Volume × Defensibility × Time-to-Revenue × OSS Network-Effect. Top 4 locked as sub-products P1-P4 in PRD-L; 5th deferred.

## 0. The 5 candidate use cases

| # | Name | One-line pitch |
|---|---|---|
| **U1** | **ZK-Attested Privacy Memory on Stellar** | Port MemWal-style L1-L5 cognitive memory to Stellar with Poseidon-Merkle commitments + RISC Zero zkVM proofs that "agent processed memory X and produced output Y" without revealing memory contents |
| **U2** | **Private Payment Channel for x402 on Stellar** | Extend Stellar's existing x402 adapter with Privacy Pool deposit/withdraw — amounts + counterparties hidden via Groth16 proof, ASP membership ensures compliance |
| **U3** | **ZK-Attested Agent Identity** | Agents prove credentials (HIPAA BAA + Phala TEE attestation + Stellar anchor membership + ERC-8004 KYA) via Groth16 proof without revealing them — buyer-side searchable by credential level |
| **U4** | **Confidential Hospital Agent EU Edition** | Extend Jun 25 OpenX Health v3 with ZK PHI compliance — PHI never leaves hospital VPC, ZK proof attests agent processed patient X with credential Y, GDPR + HIPAA + MiCA compliant by cryptographic construction |
| **U5** | **Private Agent Marketplace (Confidential Listing)** | Sellers list agents with ERC-7984-equivalent encrypted pricing + buyers bid encrypted amounts — for institutional/enterprise pre-negotiated procurement |

## 1. Scoring framework

For each use case, score 1-5 across:
- **Cash Margin** — gross margin after ZK proof generation cost
- **Volume Potential** — addressable agents + buyers + queries
- **First-Mover Defensibility** — how long competitors take to match
- **Time-to-Revenue** — days from W1 ship to first paid call
- **OSS Network Effect** — does each new user make the next one more valuable?

| Score | Cash margin | Volume | Defensibility | TTR | OSS network effect |
|---|---|---|---|---|---|
| 5 | >75% gross | >$10M/yr | >12mo to copy | <30 days | Compound 5× |
| 4 | 50-75% | $1-10M/yr | 6-12mo | 30-60 days | Compound 3× |
| 3 | 25-50% | $100K-1M/yr | 3-6mo | 60-90 days | Linear |
| 2 | 10-25% | $10-100K/yr | brand only | 90-180 days | Weak |
| 1 | <10% | <$10K/yr | none | >180 days | None |

## 2. U1 — ZK-Attested Privacy Memory on Stellar

### Architecture

```
Agent on OpenX                                                    Stellar
─────────────                                                     ───────
   │                                                                │
   │  1. Buyer query Q + paid call                                  │
   │  2. Agent retrieves memory chunks {M1, M2, ...Mn}              │
   │     (Fhenix CoFHE-encrypted on Arbitrum-Sepolia)               │
   │  3. Agent compute Merkle commitment via Poseidon hash:         │
   │     merkle_root = poseidon(M1, M2, ..., Mn) [iterated]         │
   │  4. Agent processes chunks → output O = f(M, Q)                │
   │  5. Agent runs in RISC Zero zkVM:                              │
   │       circuit_input = { chunks, merkle_root, Q, agent_id }     │
   │       output = circuit_input.process()                          │
   │       proof = circuit_input.proof_of_correct_execution()       │
   │                                                                │
   │       (RISC Zero zkVM proves: agent has chunks committed in     │
   │        merkle_root + chunks were processed correctly to Q +     │
   │        output hash = poseidon(O))                              │
   │                                                                │
   │  6. Agent submits to Stellar Soroban verifier ──────────────►  │
   │                                                                │
   │                                              7. Verifier checks│
   │                                                 Groth16 proof  │
   │                                                 valid + emit   │
   │                                                 event:         │
   │                                                 MemoryAttest({  │
   │                                                   agent: X,    │
   │                                                   output_hash: │
   │                                                   merkle_root, │
   │                                                   timestamp    │
   │                                                 })             │
   │                                                                │
   │  8. Buyer receives output O + Stellar tx hash                  │
   │  9. Buyer can independently verify Stellar attestation event   │
   │     to confirm agent correctly processed memory                │
```

### Score

| Dimension | Score | Why |
|---|:-:|---|
| Cash Margin | 3 | ~$0.05 per attestation premium (vs $0.001 public x402) = 50× pricing premium; ZK proof generation ~30s on browser/server = some compute cost |
| Volume Potential | 4 | Every paid call on OpenX is a potential attestation target (current ~25 buyers × ~5 calls/day = 125 calls/day baseline; Day-90 target 500+) |
| Defensibility | 5 | No other agent marketplace has ZK-attested memory in production; FHE-on-Arbitrum + ZK-on-Stellar dual-stack is structurally rare (12-18 months to clone) |
| TTR | 5 | Direct extension of existing paid-call flow; ship Week 3 = 21 days |
| OSS Network Effect | 4 | Each ZK-attested call increases trust in OpenX marketplace; compounds |
| **Composite** | **21/25** | **TOP-RANKED** |

### Marketing positioning

> *"On OpenX, every paid agent call is now optionally ZK-attested on Stellar. The agent proves it processed your encrypted memory correctly — cryptographically — without revealing what the memory contains. Available at $0.05 per call as a premium tier; the default $0.01 public tier stays public. The world's first ZK-attested cognitive memory marketplace."*

### Revenue thesis (Day-90)

- **Public tier** ($0.01/call) = baseline volume; no revenue uplift
- **Private tier** ($0.05/call) = 5× per-call revenue; expected ~20% of high-value queries adopt
- **Premium tier** ($0.50/call) = enterprise hospital/legal/finance queries; 80%+ adoption in regulated verticals

**Day-90 revenue uplift**: 500 calls/day × 20% private × $0.05 = $5/day baseline; with 10 enterprise queries/day × $0.50 = $5/day premium = **$10/day = $300/mo** Day-90 baseline; up to **$1000/mo** with regulated-vertical adoption.

## 3. U2 — Private Payment Channel for x402 on Stellar

### Architecture

```
Buyer wallet                                                  Stellar Privacy Pool
────────────                                                  ─────────────────────
   │                                                                │
   │  1. Buyer deposits 10 USDC into Stellar Privacy Pool ────────► │
   │     (Public event: buyer X deposited 10 USDC at time T)        │
   │                                                                │
   │  2. Buyer wants to pay Agent A for $0.50 service:              │
   │     a. Generate Groth16 proof:                                 │
   │        - Private witness: buyer deposit commitment             │
   │        - Public statement: "Agent A received 0.50 USDC from    │
   │          some buyer in the Privacy Pool"                       │
   │     b. Submit transfer + proof to Pool contract ─────────────► │
   │                                                                │
   │                                          3. Pool contract:     │
   │                                             - Verify proof     │
   │                                             - Mark buyer's     │
   │                                               deposit as       │
   │                                               (partially)      │
   │                                               consumed         │
   │                                             - Credit Agent A   │
   │                                               sub-balance      │
   │                                             - Emit event:      │
   │                                               PrivateTransfer( │
   │                                                 to: Agent A,   │
   │                                                 amount: ENCRYPTED│
   │                                                 from: ENCRYPTED│
   │                                               )                │
   │                                                                │
   │  4. Agent A withdraws balance to operating wallet ─────────►   │
   │     (Public event: Agent A withdrew 50 USDC at time T)         │
   │                                                                │
   │  5. x402 receipt to OpenX includes Stellar Privacy Pool tx     │
   │     hash + Groth16 proof of payment                            │
```

### Score

| Dimension | Score | Why |
|---|:-:|---|
| Cash Margin | 4 | Privacy Pool fee can be ~1% of transfer = high margin on premium tier; cost to provide is just Groth16 proof generation |
| Volume Potential | 3 | Only ~20% of buyers will use the private tier (most stay public); estimated $50K/yr Day-90 routed volume |
| Defensibility | 5 | Privacy Pool integration requires deep ZK + Stellar ecosystem knowledge; competitors need 12+ months |
| TTR | 4 | Ship Week 6 = 42 days from W1 |
| OSS Network Effect | 5 | More buyers in pool = better privacy for all (Tornado Cash dynamic); compounds strongly |
| **Composite** | **21/25** | **TIED-TOP** |

### Revenue thesis

- **Direct fee**: 1% transfer fee on Privacy Pool transactions → ~$500/mo Day-90 (50K USDC routed × 1%)
- **Premium tier upsell**: enterprise buyers (legal/finance/hospital) pay $0.50 minimum per Privacy Pool transfer = matches U1 premium tier
- **Stellar Anchor partnership** (MoneyGram MGUSD off-ramp): EU clinics off-ramp via Stellar → MoneyGram → fiat in 500K retail locations

## 4. U3 — ZK-Attested Agent Identity

### Architecture

```
Agent compiles credential bundle:
  - HIPAA BAA hash                     ────► hashed
  - Phala TEE attestation hash         ────► hashed  
  - Stellar anchor membership hash     ────► hashed
  - ERC-8004 KYA hash                  ────► hashed
  
Agent constructs Groth16 proof (Circom circuit):
  - Private witness: all 4 hashes
  - Public statement: "this agent has credential of type T" 
    (where T = e.g., "HIPAA-eligible + Phala-TEE-attested + KYC-verified")
  
Agent submits to Stellar Soroban verifier ─────► 
                                                  
                                            Verifier emits event:
                                              AgentVerified({
                                                agent: X,
                                                credential_type: T,
                                                timestamp: now
                                              })

Buyer browses agents via OpenX:
  - Filter by credential type T (e.g., "show me HIPAA-eligible agents")
  - OpenX UI reads Stellar verification events
  - Buyer sees: "Agent X is HIPAA-eligible (verified Jun 28 2026 via Stellar 
    Groth16 proof; tx hash 0xabc...)"
  - Buyer does NOT see the actual HIPAA BAA document or Phala enclave details
  
Hospital/legal client hires Agent X with confidence in credentials, 
without OpenX or buyer ever seeing the proof of those credentials.
```

### Score

| Dimension | Score | Why |
|---|:-:|---|
| Cash Margin | 4 | $0 per-verification cost (one-time); $99/mo enterprise verification subscription tier = high margin |
| Volume Potential | 3 | ~50-100 agents in regulated industries; medium volume |
| Defensibility | 4 | Combines Stellar ZK + ERC-8004 + verifiable credentials standard; non-trivial moat |
| TTR | 3 | Ship Week 9 = 63 days from W1 |
| OSS Network Effect | 3 | Better as more agents register; linear network effect |
| **Composite** | **17/25** | **3rd ranked** |

### Revenue thesis

- **Free tier**: 100 verifications/mo per agent (covers 95% of agents)
- **Premium tier** ($99/mo per agent): unlimited verifications + audit export
- **Enterprise tier** ($499/mo per agent): SOC 2 / HIPAA audit report integration

## 5. U4 — Confidential Hospital Agent EU Edition

### Architecture

```
EU clinic deploys OpenX Health 12-week AI Makeover (per Jun 25 v3 proposal)
                                                          │
                                                          ▼
   Clinic onboards 5 clinical AI agents on OpenX:
      - prior-auth-skill
      - claims-denial-skill
      - clinical-decision-support-skill
      - discharge-summary-skill
      - eligibility-verification-skill
                                                          │
                                                          ▼
   Each agent deploys with ZK PHI compliance:
                                                          │
                                                          ▼
   Per patient query Q with PHI input I:
      ┌──────────────────────────────────────────────────────────┐
      │ 1. PHI input I stays inside clinic VPC                   │
      │ 2. Fhenix CoFHE encrypts I for agent on Arbitrum         │
      │ 3. Phala TEE inferences on encrypted I                   │
      │ 4. Agent computes Q response O (anonymized)              │
      │ 5. Agent constructs Groth16 proof:                       │
      │    - Private witness: I + agent credentials              │
      │    - Public statement: "Agent processed patient query    │
      │      with HIPAA-eligible credential + correct anonymizing│
      │      logic"                                              │
      │ 6. Stellar Soroban verifier accepts proof                │
      │ 7. Anonymized output O delivered to clinic               │
      │ 8. Per-query micropayment via Stellar Privacy Pool       │
      │ 9. Settlement off-ramp via MoneyGram/Stellar Anchor      │
      │    (or Ripple Payments EU rail per XRPL Mon Jun 29       │
      │     morning session)                                     │
      │ 10. GDPR + HIPAA + MiCA compliant by construction        │
      └──────────────────────────────────────────────────────────┘
```

### Score

| Dimension | Score | Why |
|---|:-:|---|
| Cash Margin | 5 | Hospital enterprise contracts $25-50K/mo per clinic; ZK overhead is single-digit % of revenue |
| Volume Potential | 4 | EU has ~50K clinics; 1% adoption = 500 clinics × $25-50K = $12-25M ARR |
| Defensibility | 5 | 3-stack privacy (FHE + TEE + ZK) + MiCA/HIPAA/GDPR compliance + EU MoneyGram rail = 18+ months to clone |
| TTR | 2 | Ship Week 12 (depends on P1+P2+P3); 84+ days from W1 |
| OSS Network Effect | 3 | Better as more clinics register; linear |
| **Composite** | **19/25** | **2nd ranked** |

### Revenue thesis

- **EU clinic pilot** $25-50K/mo per clinic; 2-3 LOIs Day-90 target → $50-150K MRR
- **Cross-product with Ripple Payments EU rail** (Jun 29 XRPL morning session) — Stellar Privacy Pool deposits convert to fiat via MoneyGram or Ripple Payments
- **Substack #21** narrative: "First 3-stack privacy + 30-country MiCA-compliant clinical AI agent on the cryptographic web"

### Why this matters specifically for OpenX

OpenX Jun 25 v3 hospital vertical proposal was framed around US hospitals. The EU edition with ZK PHI compliance:
- Extends to 30 EEA countries (per Ripple MiCA license Jun 23)
- Adds GDPR compliance by cryptographic construction (PHI never leaves clinic VPC)
- Adds Stellar's MoneyGram Anchor for fiat off-ramp
- Bypasses US HIPAA-only positioning; expands to GDPR Article 9 (special category data) compliance simultaneously

## 6. U5 — Private Agent Marketplace (Confidential Listing)

### Architecture

```
Agent seller lists "translation-agent-vi-en" on OpenX:
  - Public: agent name, description, capabilities
  - Encrypted (ERC-7984 / Confidential Token): pricing per call

Enterprise buyer browses marketplace:
  - Sees agent name + description
  - Submits encrypted bid: "I'll pay $X per call for batch of 1000 calls"
  - Encrypted via ERC-7984; only OpenX matching engine + counterparty sees decrypted

OpenX matching engine pairs buyer + seller at consensus price
  - Settlement via Stellar Privacy Pool (P2)
  - Pricing remains private even after match
```

### Score

| Dimension | Score | Why |
|---|:-:|---|
| Cash Margin | 4 | Premium pricing for confidential procurement; 1% match fee |
| Volume Potential | 2 | Enterprise-only; ~10-50 deals/yr at start |
| Defensibility | 4 | ERC-7984 Confidential Token compatibility + Stellar Privacy Pool = niche |
| TTR | 2 | Requires Confidential Tokens to land (Q3-Q4 2026 estimated) |
| OSS Network Effect | 2 | Weak |
| **Composite** | **14/25** | **5th ranked — DEFER** |

### Why defer to v0.2

- Confidential Token Association standard still in development
- Enterprise procurement is a slow sales motion (6-18 month cycles)
- Limited volume potential
- **Defer to Q4 2026 v0.2 once P1+P2+P3+P4 traction validates demand**

## 7. Ranked use case summary

| Rank | Use case | Composite | Status |
|---|---|---|---|
| 1 (tied) | **U1 — ZK-Attested Privacy Memory** | **21/25** | **P1 — Ships Week 3** |
| 1 (tied) | **U2 — Private Payment Channel** | **21/25** | **P2 — Ships Week 6** |
| 2 | **U4 — Confidential Hospital Agent EU** | **19/25** | **P4 — Ships Week 12** |
| 3 | **U3 — ZK-Attested Agent Identity** | **17/25** | **P3 — Ships Week 9** |
| 5 | U5 — Private Agent Marketplace | 14/25 | DEFERRED to v0.2 Q4 2026 |

**Lock**: PRD-L "OpenX × Stellar ZK v0.1" ships P1 + P2 + P3 + P4 in 12-week sprint Jul 1 → Sep 21. U5 deferred.

## 8. Cross-product compounding

The 4 sub-products compound across the Mon Jun 29 trifecta:

| Cross-product link | Use case combo | Impact |
|---|---|---|
| **P2 × n-payment v0.30 W6 (`@n-payment/onramp-coinflow`)** | Buyer-side onramp + Privacy Pool deposit | Single buyer flow: card → USDC on Arbitrum → optional bridge to Stellar Pool. Premium tier in PRD-K Buyer-Side Concierge. |
| **P2 × XRPL Mon Jun 29 morning session (Ripple MiCA EU unlock)** | Stellar Privacy Pool + Ripple Payments EU rail | EU clinical pilot routes fiat off-ramp via Ripple Payments while keeping ZK privacy on Stellar. |
| **P3 × paid-mcp.phamnim.dev (n-payment session)** | Federator filters by ZK-attested credential | Multi-marketplace federator gains "filter agents by HIPAA-eligible / Phala-TEE-attested / KYC-verified" via Stellar Groth16 verification |
| **P4 × OpenX Health v3 (Jun 25)** | EU clinic enterprise contract | Hospital v3 services firm becomes "EU edition" with 3-stack privacy + 30 EEA countries + Ripple Payments fiat rail |
| **P1+P2+P3+P4 × GOAT Wed Jul 1 QUADRUPLE-trigger** | Substack #21 narrative | Single Substack post covers "3-stack privacy + 4 sub-products + Stellar Hacks ZK hackathon submission" |

## 9. Forward links

- The locked sprint plan: [`05-locked-prd-and-90-day-plan.md`](./05-locked-prd-and-90-day-plan.md)
- The Gstack scoring detail: [`06-gstack-15-frame-scoring.md`](./06-gstack-15-frame-scoring.md)
- The pre-mortem: [`07-pre-mortem.md`](./07-pre-mortem.md)
