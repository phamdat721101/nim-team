# 03 — OpenX × NEAR upgrade: 3rd tier alongside Fhenix EVM + Sui Trustless

> **Owner:** Pham · **Priority:** P1 (post-MemWal hackathon push) · **Build days:** 7
> **Frames driven:** 2 (convergence), 7 (burden of proof), 8 (tail optionality)
> **Builds on:** 2026-06-04 cognitive-memory-marketplace-on-sui + 2026-06-04 memwal-openx-deep-integration sessions
> **Dependency:** OpenX repo at `/Users/phamdat/privacy/fhe-ai-context/`

## 1. Problem

OpenX today has 2 tiers — Standard (Fhenix EVM on Arbitrum) and Trustless (Sui + Walrus + Seal + MemWal). Both are excellent, but neither hits the **AI-native attestation tier** that NEAR AI Cloud uniquely provides. Privacy-conscious enterprise (legal, healthcare, finance) — already targeted in PRD-07 FHE × MemWal envelope — wants TEE-attested inference *and* private memory *and* hardcoded protocol-level value accrual. NEAR is the only L1 that ships all three.

## 2. Goal

Add NEAR as OpenX's **3rd tier** ("AI-attested tier"). Brains in this tier are:
- Stored on Walrus or NEAR-native storage (operator choice)
- **Inference happens inside NEAR AI Cloud TEE** with cryptographic attestation
- Settlement via NEAR Intents (35+ chain reach for buyer payments)
- Optional IronClaw-hosted runtime for paid MCP brains
- Revenue: 95% seller / 5% OpenX, settled in USDC via Intents → triggers NEAR buyback as side-effect

## 3. What we do NOT build

- A NEAR-native fork of MemWal (Sui Move stays the source-of-truth for Trustless tier)
- A NEAR-native marketplace UI (the existing `/marketplace?tier=memwal` extends to add `?tier=near`)
- Custom TEE primitives (use NEAR AI Cloud's attestation directly; don't reimplement)
- A new payment rail (use NEAR Intents via n-payment adapter — see PRD 04)

## 4. Architecture (incremental from existing 2-tier)

```
┌────────────────────────────────────────────────────────────────┐
│  OpenX value layer                                             │
│  • Marketplace UI (tier=fhenix | tier=memwal | tier=near)      │
│  • PayRouter (x402, mpp, sui-usdc, fhe-pay, NEAR Intents)      │
│  • Cognitive L1→L5 mapping                                     │
└──────────────────────┬─────────────────────────────────────────┘
                       │
       ┌───────────────┼─────────────────────────┐
       ▼               ▼                         ▼
┌─────────────┐ ┌─────────────┐         ┌────────────────────┐
│ Fhenix tier │ │  Sui tier   │         │   NEAR tier (NEW)  │
│ EVM + CoFHE │ │ Move +      │         │  NEAR AI Cloud TEE │
│ + BrainKey  │ │ Walrus +    │         │  + IronClaw runtime│
│ Vault       │ │ Seal + Mem  │         │  + Intents payment │
│             │ │ Wal         │         │                    │
└─────────────┘ └─────────────┘         └────────────────────┘
```

## 5. The 3rd-tier value prop (vs Fhenix vs Sui)

| Property | Fhenix tier | Sui (MemWal) tier | **NEAR tier (NEW)** |
|---|---|---|---|
| Encryption-at-rest | CoFHE on Arbitrum | Seal threshold via MemWal | **NEAR AI Cloud TEE memory** |
| Encryption-during-compute | ✅ FHE-native | ❌ requires PRD-07 envelope | **✅ TEE-attested by default** |
| Inference attestation | (manual via Phala) | (manual via Phala) | **✅ NEAR-native attestation per call** |
| Cross-chain settlement | x402 / EVM only | x402 / Sui USDC | **✅ Intents → 35+ chains in one call** |
| Value-flow to underlying token | (none direct) | (Walrus storage fee only) | **✅ Settlement triggers NEAR buyback** |
| Best for | Encrypted brain access | Portable agent memory | **AI agent inference workloads** |

The NEAR tier wins for use cases where *the inference itself* is the product (agentic decision-making, paid LLM with private context, autonomous trading agents). Fhenix wins for fully-encrypted memory at rest. Sui wins for portable cognitive memory + composability with other Sui apps.

## 6. Lifeline use cases — the top 5

### 6.1 Use case A — TEE-attested paid recall

A buyer queries a NEAR-tier brain. The recall happens inside NEAR AI Cloud TEE. The response carries an attestation hash provable on NEAR. **Three-proof bundle becomes four-proof bundle**: Phala-or-NEAR-AI-Cloud + Sui-billing + Walrus-blob + NEAR-Intents-settlement.

### 6.2 Use case B — IronClaw-hosted MCP server

An MCP-paid-brain operator (e.g. n-payment MCP gateway, see PRD-04) runs the actual MCP server inside IronClaw on NEAR AI Cloud. Credentials never leak even if the model misbehaves. Sandbox guarantees.

**Why this matters**: today, paid MCP servers live in vanilla VMs/containers. A compromised model could exfiltrate API keys. IronClaw makes this category-impossible.

### 6.3 Use case C — Confidential agentic commerce

Buyer runs a sensitive query (e.g. "what's the best treatment for X for patient Y"). The query is settled via Confidential Intents (private TX). The recall happens in NEAR AI Cloud TEE (hidden inference). Settlement to seller is in USDC routed through NEAR Intents to seller's preferred chain. **End-to-end private commerce with cryptographic proof of correctness.**

### 6.4 Use case D — Cross-chain agentic memory licensing

Seller's brain lives in NEAR-native namespace. Buyer pays via Stellar SEP-24 / Solana / Ethereum L2. NEAR Intents handles the cross-chain settlement; NEAR AI Cloud handles the recall. Buyer gets the result without ever interacting with NEAR token directly.

### 6.5 Use case E — Reflective L5 brains as IronClaw agents

A reflective trace (cog-l5 namespace from PRD-10 in MemWal session) becomes an *active* IronClaw agent that re-runs the workflow on user request. Pricing: $25 per execution (5× the L5 license fee). The agent runs inside IronClaw TEE; user sees attested output.

## 7. Smart contract additions

### 7.1 NEAR contract — Rust (`packages/near-contracts/`, NEW)

```rust
// packages/near-contracts/src/lib.rs

use near_sdk::near_bindgen;
use near_sdk::collections::UnorderedMap;
use near_sdk::AccountId;

#[near_bindgen]
pub struct OpenXNearMarketplace {
    pub brains: UnorderedMap<String, NearBrain>,
}

pub struct NearBrain {
    pub seller: AccountId,
    pub namespace: String,
    pub price_per_query_usdc_micro: u64,
    pub ironclaw_runtime_id: Option<String>,
    pub tee_attestation_required: bool,
    pub cognitive_level: u8,
}

#[near_bindgen]
impl OpenXNearMarketplace {
    pub fn publish_brain(/* … */) { /* … */ }
    pub fn query_brain(/* … */) -> NearBrainQueryResult { /* … */ }
    pub fn settle_via_intents(/* … */) { /* … */ }
}
```

Modeled on `openx_memwal_marketplace.move` (Sui), but native Rust for NEAR.

### 7.2 Backend additions

`packages/api/src/routes/v3.ts`:

| Route | Purpose |
|---|---|
| `POST /v3/memory/near/publish` | Publish brain to NEAR tier |
| `POST /v3/memory/near/query/:id` | Paid query through NEAR AI Cloud TEE |
| `GET /v3/memory/near/attestation/:tx_hash` | Fetch + verify NEAR AI Cloud attestation hash |
| `POST /v3/memory/near/settle` | Trigger Intents settlement (calls n-payment adapter) |

## 8. Frontend integration

`packages/frontend/src/`:

| File | New |
|---|---|
| `app/marketplace/page.tsx` | Add `tier=near` filter pill |
| `app/brain/new/near/page.tsx` | NEAR-tier publish wizard (account creation, IronClaw runtime selection, Intents pricing) |
| `app/brain/[id]/near/page.tsx` | Detail view showing NEAR account, IronClaw runtime status, attestation hashes |
| `hooks/useNearWallet.ts` | NEAR wallet connect via Privy + near-api-js |
| `hooks/useNearIntents.ts` | Intent submission + tracking |
| `hooks/useNearAttestation.ts` | Verify TEE attestation hash on-chain |

## 9. The 7-day build plan

| Day | Deliverable | Frame driven |
|---|---|---|
| **D1** | NEAR Rust contract skeleton (`OpenXNearMarketplace`) + 5 unit tests | 7 |
| **D2** | Deploy contract to NEAR testnet + `seed-near-marketplace.ts` script | 6 |
| **D3** | Frontend tier filter + NEAR wallet connect via Privy | 10 |
| **D4** | API routes `/v3/memory/near/{publish,query,attestation}` + adapter to NEAR AI Cloud | 7 |
| **D5** | NEAR Intents settlement integration (depends on PRD-04 n-payment NEAR rail) | 1 |
| **D6** | E2E test: publish brain → buyer query → TEE attestation → Intents settlement | 7 |
| **D7** | Lighthouse seller onboard #1 (Pham reflective L5 brain on NEAR) + Substack post draft | 14 |

## 10. KPIs (Day 30 / 60 / 90)

| KPI | Day 30 | Day 60 | Day 90 |
|---|---|---|---|
| NEAR-tier brains live | 1 | 5 | 25 |
| Paid NEAR-tier queries | 10 | 200 | 2,000 |
| Intents volume from OpenX → NEAR buyback | $50 | $1K | $10K |
| Distinct NEAR-tier sellers | 1 | 3 | 10 |
| TEE attestation verifiable rate | 100% | 100% | 100% |

## 11. Risks + mitigations

| Risk | Probability | Mitigation |
|---|---|---|
| NEAR AI Cloud rate limits | Medium | Self-host IronClaw fallback (open source); buy reserved capacity from Sovereign |
| Tatum/Walrus integration drifts (Sui side) | Low | Tier isolation guarantees (G1–G5 from MemWal session) extend to NEAR |
| Buyer wallet UX (NEAR account creation) | High | Use chain abstraction: Privy → MetaMask → NEAR via FastAuth bridge |
| IronClaw early-stage bugs | Medium | Gate behind `OPENX_NEAR_USE_IRONCLAW=false` flag for first 30 days |
| Confidential Intents API not stable | Low | Fall back to vanilla Intents if confidential variant fails |

## 12. The pitch (for NEAR Foundation grant + Sovereign Backer Summit)

> *"OpenX is the cognitive memory marketplace built on Walrus. We add a third tier on NEAR for AI-native attestation: every paid recall happens inside NEAR AI Cloud TEE, settled via NEAR Intents, contributing to the hardcoded NEAR buyback. We're the first paid-recall product where the platform itself isn't in the trust path — and every transaction directly tightens NEAR's float."*

This pitch hits Frames 2 (convergence), 7 (burden of proof), 8 (tail optionality), 14 (contrarian-defensible), and 15 (burden-of-undoing) — five frames in three sentences.

## 13. Cross-references

- 01 — NEAR deep dive (the data this PRD relies on)
- 02 — NEAR Gstack scorecard (frames driven)
- 04 — n-payment × NEAR (provides the Intents rail this PRD calls)
- 05 — Kinetic × NEAR (parallel cross-chain agentic build)
- 06 — cross-product roadmap (combined grant pitch)
- Prior session 2026-06-04 cognitive-memory-marketplace-on-sui (the 6-anchor pitch that NEAR becomes anchor #7)
- Prior session 2026-06-04 memwal-openx-deep-integration (the technical foundation)
- Repo: `/Users/phamdat/privacy/fhe-ai-context/`
- Existing PRD-A through PRD-D in `docs/prd/` — this PRD is additive, doesn't modify
