# 01 — Source-code context — OpenX Jun 29 (Stellar ZK plug-in points)

> Re-confirmation of OpenX state (same baseline as Jun 29 morning PRD-K session) + identification of exactly where Stellar ZK plugs in.

## 1. OpenX top-line state Jun 29 — what's shipped

| Fact | Value | Source |
|---|---|---|
| **Source path** | `/Users/phamdat/openx/fhe-ai-context/` | filesystem |
| **Packages** | 11 — api/ + ui/ + sdk/ + runtime-utils/ + frontend/ + openx-mcp/ + worker/ + agent/ + shared/ + zama-contracts/ + contracts/ | `packages/` dir |
| **Live API** | `13-229-63-192.sslip.io` | docs/PROJECT_CONTEXT.md |
| **Stack** | Arbitrum Sepolia + Fhenix CoFHE + Phala TEE + x402 USDC on Base + Privy embedded wallet | docs/PROJECT_CONTEXT.md |
| **Latest migration** | 037 (`buyer_credits` + `credit_transactions` + `result_deliveries` + `zalo_subscriptions`) — shipped today per PRD-K | Jun 29 04:30 scripts/smoke-credit-e2e.ts |
| **Sub-PRDs in flight Jun 29** | PRD-K Buyer-Side Concierge v1 (shipped today) + PRD-H v2 buyer-agent communication (shipped Jun 26) + PRD-G-FAST self-service onboard (shipped Jun 26) | docs/prd/ |

## 2. OpenX existing privacy primitives (Stellar ZK plug-in points)

### Primitive A — Fhenix CoFHE on Arbitrum Sepolia

**Contracts**: `BrainKeyVaultV2` (0x9a6BcBea…) + `KnowledgeBaseRegistryV2` (0x97878Cb3…)

**Source**: `packages/sdk/src/client/cofheClient.ts`

**What it does**: agent knowledge base + memory chunks encrypted via Fhenix CoFHE; sealed permits + key encryption ladder for per-user × per-agent access.

**Where Stellar ZK plugs in**: 
- Stellar Poseidon-Merkle commitments on Fhenix-encrypted chunks → on-Stellar verifiable commitment of "agent's encrypted memory at time T"
- RISC Zero zkVM proof attests "agent processed this memory and produced output Y" without revealing memory contents
- **Combination**: FHE keeps memory encrypted during compute; Stellar ZK provides public verifiable attestation that compute happened correctly

### Primitive B — Phala TEE (default inference backend)

**Source**: `services/chat.ts` + `services/loop/inferenceProviders/phala.ts` (per OpenLoop Jul 1-30 sprint plan)

**What it does**: every paid call routes through Phala TEE-attested inference; per-query TEE attestation hash recorded on-chain.

**Where Stellar ZK plugs in**:
- ZK proof attests "the input to the TEE met some property" (e.g., HIPAA-eligible, KYC-verified, non-PII) without revealing the input
- Stellar Soroban verifier contract emits "attested input meets policy P" event
- **Combination**: TEE hardware-enforces confidentiality during execution; Stellar ZK provides cryptographic policy compliance check before execution

### Primitive C — x402 USDC on Base

**Source**: `packages/api/src/middleware/paymentMiddleware.ts` + `packages/api/src/services/paidCallLedger.ts`

**What it does**: per-query micropayment via x402 (HTTP 402 + EIP-3009 transferWithAuthorization). Amounts + counterparties public.

**Where Stellar ZK plugs in**:
- Stellar x402 already exists (`developers.stellar.org/docs/build/agentic-payments/x402` LIVE)
- Stellar Private Payments (Nethermind PoC) provides Privacy Pool: deposit publicly, transfer privately, withdraw publicly
- ZK x402 envelope contains Groth16 proof of "valid payment occurred" without revealing amount/counterparty
- **Combination**: Public x402 for low-value/non-sensitive ($0.01-$0.50); ZK Privacy Pool x402 for high-value/sensitive ($50+ premium tier or hospital/legal use cases)

### Primitive D — ERC-8004 KYA (Know Your Agent)

**Source**: `packages/api/src/services/agentIdentityRegistry.ts` (per PRD-G-FAST Jun 26)

**What it does**: per-agent identity registry tied to NPI/DEA/verifiable credentials. Currently public on Arbitrum.

**Where Stellar ZK plugs in**:
- Stellar Groth16 verifier accepts credential proof without revealing credential
- Agent compiles credential bundle: HIPAA BAA hash + Phala TEE attestation hash + Stellar anchor membership hash + ERC-8004 KYA hash
- Circom circuit takes credential as private witness + outputs "this agent has credential of type T" as public statement
- Stellar Soroban verifier publishes "agent X verified at level Y" event
- **Combination**: ERC-8004 registers agents publicly on Arbitrum; Stellar ZK lets buyers verify credentials without seeing them

### Primitive E — Privy + Coinflow card-to-USDC (PRD-K, shipped today)

**Source**: `packages/api/src/services/coinflowProvider.ts` + `packages/frontend/src/components/TopupForm.tsx`

**What it does**: non-tech buyer entry — $5-100 card topup → USDC on Arbitrum-Sepolia in ≤15s. Same provider Moreta uses in production.

**Where Stellar ZK plugs in**:
- Coinflow already supports XLM/USDC on Stellar (per Coinflow docs Q1 2026)
- Same buyer can choose "private payment" tier → Stellar Privacy Pool deposit on first topup
- Buyer-side multi-rail: cards (public), USDC on Arbitrum (public), USDC on Stellar Privacy Pool (private)
- **Combination**: PRD-K Buyer-Side Concierge gains a "private mode" toggle — buyer chooses public-USDC default or private-Stellar-Pool premium

## 3. The 5-primitive privacy stack (combining FHE + TEE + x402 + ERC-8004 + Stellar ZK)

```
   ┌─────────────────────────────────────────────────────────────────────────┐
   │                       OPENX BUYER (NON-TECH PERSONA)                    │
   └─────────────────────────────────────────────────────────────────────────┘
                                       │
                                       ▼
   ┌─────────────────────────────────────────────────────────────────────────┐
   │  PRIVY EMAIL + COINFLOW CARD-TO-USDC (PRD-K, today)                     │
   │  Buyer chooses tier:                                                    │
   │     • Public  — USDC on Arbitrum-Sepolia (~$0.01-$0.50/query)           │
   │     • Private — USDC on Stellar Privacy Pool (~$0.05+ premium)          │
   └─────────────────────────────────────────────────────────────────────────┘
                                       │
                ┌──────────────────────┼──────────────────────┐
                ▼                      ▼                      ▼
   ┌─────────────────────┐  ┌─────────────────────┐  ┌─────────────────────┐
   │ Public x402 USDC    │  │ ZK x402 USDC        │  │ ZK x402 USDC        │
   │ Base / Arbitrum     │  │ Stellar Private     │  │ Stellar Private     │
   │                     │  │ Payment Pool        │  │ Payment Pool +      │
   │                     │  │                     │  │ Hospital ZK PHI     │
   │                     │  │                     │  │ Compliance          │
   └─────────────────────┘  └─────────────────────┘  └─────────────────────┘
                │                      │                      │
                └──────────────────────┴──────────────────────┘
                                       │
                                       ▼
   ┌─────────────────────────────────────────────────────────────────────────┐
   │  PHALA TEE INFERENCE (default backend)                                  │
   │  + Stellar ZK input-property attestation (e.g., "this is HIPAA-input")  │
   └─────────────────────────────────────────────────────────────────────────┘
                                       │
                                       ▼
   ┌─────────────────────────────────────────────────────────────────────────┐
   │  FHENIX CoFHE MEMORY ACCESS (BrainKeyVaultV2 + KnowledgeBaseRegistryV2) │
   │  + Stellar Poseidon-Merkle memory commitment + RISC Zero zkVM proof     │
   │    of "agent processed memory X (committed root) and produced Y"        │
   └─────────────────────────────────────────────────────────────────────────┘
                                       │
                                       ▼
   ┌─────────────────────────────────────────────────────────────────────────┐
   │  AGENT IDENTITY                                                         │
   │  • ERC-8004 KYA on Arbitrum (public identity)                           │
   │  • Stellar Groth16 credential attestation (private credentials)         │
   │    "Agent has HIPAA BAA + Phala TEE attestation + Stellar anchor        │
   │     membership" — proven without revealing                              │
   └─────────────────────────────────────────────────────────────────────────┘
                                       │
                                       ▼
   ┌─────────────────────────────────────────────────────────────────────────┐
   │  RESULT DELIVERY (PRD-K K3, shipped today)                              │
   │  • Email (Postmark + SES)                                               │
   │  • Zalo (VN cohort) / WhatsApp (EU cohort)                              │
   │  • Browser push (FCM)                                                   │
   │  • Buyer webhook                                                        │
   │  • + Stellar Anchor SEP-24 off-ramp (EU cohort via MoneyGram-style)     │
   └─────────────────────────────────────────────────────────────────────────┘
```

## 4. Critical insight — 3-stack privacy is structurally rare

| Marketplace | FHE | TEE | ZK | 3-stack? |
|---|:-:|:-:|:-:|:-:|
| OpenX (post Stellar ZK ship) | ✅ Fhenix CoFHE | ✅ Phala TEE | ✅ Stellar Privacy Pool + RISC Zero | **✅ YES** |
| OpenX today | ✅ | ✅ | ❌ | 2-stack |
| Toku.agency | ❌ | ❌ | ❌ | 0-stack (just Stripe) |
| AgentCash | ❌ | ❌ | ❌ | 0-stack (Coinbase x402 only) |
| BlockRun | ❌ | ❌ | ❌ | 0-stack (Coinbase x402 only) |
| Venice AI | ❌ (note: NOT FHE) | ✅ Phala TEE | ❌ | 1-stack |
| Stripe Agentic Commerce | ❌ | ❌ | ❌ | 0-stack |
| Anthropic Confidential Inference | ❌ | ✅ Apple PCC-style | ❌ | 1-stack |
| OPAQUE 3.0 Confidential MCP | ❌ | ✅ Apple PCC | ❌ | 1-stack |

**OpenX × Stellar ZK = the only 3-stack privacy agent marketplace on the planet, after Sep 21 ship**. This is the structural moat. Competitors need 12-18 months to match (each privacy primitive requires its own integration + audit cycle).

## 5. What this Stellar ZK proposal preserves from morning sessions

**Mon Jun 29 morning trifecta context preserved**:
1. **PRD-K Buyer-Side Concierge v1** (this morning) — `buyer_credits` table + `result_deliveries` + `zalo_subscriptions` already shipped in mig 037. Stellar ZK plugs in as Tier 3 of the credit topup flow (public default → public USDC → private Stellar Pool).
2. **XRPL Mon Jun 29 morning daily briefing** — XLS-65 SAV leads XLS-66d by 1 validator + Ripple MiCA CASP T-2 to Jul 1 = **same EU regulatory unlock supports both XRPL RLUSD and Stellar ZK for hospital vertical**.
3. **n-payment Mon Jun 29 deep-dive** — paid-mcp.phamnim.dev Multi-Marketplace Federator + `@n-payment/onramp-coinflow` + Hosted AP2 = **paid-mcp.phamnim.dev/private-stellar corridor** as candidate section listing ZK-attested OpenX agents.
4. **GOAT Mon Jun 29 afternoon daily briefing** — Wed Jul 1 QUADRUPLE-trigger day + Coinbase x402 v2 migration + Forbes rail-war framing = **Stellar ZK is the privacy-side flagship for the stablecoin-rail winning camp**.

**Cross-product chain Mon Jun 29 (full day):**
```
n-payment v0.30 sprint (deep-dive AM)
  → Mon Jun 29 morning XRPL daily briefing (XLS-65 SAV + Ripple MiCA EU unlock)
    → Mon Jun 29 morning OpenX PRD-K Buyer-Side Concierge (74% → 11% drop-off)
      → Mon Jun 29 afternoon GOAT daily briefing (Wed Jul 1 QUADRUPLE-trigger)
        → Mon Jun 29 afternoon OpenX × Stellar ZK proposal (this session)
```

5 sessions, ~7 700 lines, single workspace day. **Single most concentrated single-day output of Q3 2026.**

## 6. Forward links

- The Stellar ZK ecosystem deep dive: [`02-stellar-zk-ecosystem-deep-dive.md`](./02-stellar-zk-ecosystem-deep-dive.md)
- The 5 candidate use cases: [`04-openx-stellar-zk-use-cases.md`](./04-openx-stellar-zk-use-cases.md)
- The locked PRD-L sprint plan: [`05-locked-prd-and-90-day-plan.md`](./05-locked-prd-and-90-day-plan.md)
