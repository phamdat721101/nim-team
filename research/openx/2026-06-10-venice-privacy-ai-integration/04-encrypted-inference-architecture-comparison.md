# 04 — Encrypted-inference architecture comparison

> Locks down the privacy-primitive truth table so future OpenX sessions reasoning about TEE / FHE / MPC / ZK don't conflate them. Maps OpenX's existing stack against Venice's stack and shows where each piece fits.

## The honest truth table

| Property | TEE / E2EE-into-TEE | FHE | MPC | ZK |
|---|---|---|---|---|
| **What it does** | Compute on plaintext inside an attested hardware enclave | Compute directly on ciphertext, never decrypts | Compute split across non-colluding parties | Prove correctness of compute without revealing inputs |
| **Where the privacy boundary lives** | Hardware enclave attestation + side-channel hardening | Mathematical hardness assumption (LWE) | Collusion threshold (t-of-n) | Soundness of the proof system |
| **Who can see plaintext** | Anyone inside the enclave (the model code itself) | NO ONE EVER | The combined parties (if they collude) | Only the prover; verifier sees only the proof |
| **Performance overhead** | <2% (Intel TDX) to <15% (NVIDIA H100 Conf Comp) | 1000–10000× slower for LLM-scale | 10–100× network overhead | Prover-heavy; verifier <1ms |
| **Production-ready for LLM inference (Jun 2026)?** | **Yes** (Phala, Apple PCC, Venice TEE/E2EE) | No (demos only — Zama Concrete-ML for small models) | No (Nillion/Lit narrow use cases) | No (ZKML is research-grade for LLMs) |
| **Vulnerability class** | Side channels (Spectre, plaintext-in-RAM if enclave compromised), supply-chain attacks on quote verification | Mathematical (LWE breaks) — no plaintext to attack | Collusion of >t parties | Trusted setup ceremony (some schemes), proof bugs |
| **Trust the…** | Hardware vendor (Intel/NVIDIA/AMD) + attestation chain | The math | The non-colluding parties | The proof system + setup |

**Key sentence:** *Venice E2EE is row 1, not row 2.* Anyone marketing Venice as "compute on encrypted data" is technically wrong. The correct phrasing is "**client-encrypted-into-attested-enclave** — Venice cannot read your prompt, but the enclave decrypts it before running inference."

## OpenX's existing privacy stack (what's shipped)

| Layer | Primitive | Implementation | Where in source |
|---|---|---|---|
| **Inference** | TEE | Phala Confidential AI Cloud (primary) → AWS Bedrock Claude (fallback) | `packages/api/src/services/chat.ts` |
| **Seller knowledge encryption** | AES-256-GCM (browser-side) | Symmetric encryption of brain content before upload | `packages/sdk/src/brain/*` |
| **Symmetric-key custody** | FHE (Fhenix CoFHE) | Key wrapped on-chain in `BrainKeyVaultV2`; only authorized callers can derive | `packages/contracts/contracts/BrainKeyVault.sol` + `packages/sdk/src/client/cofheClient.ts` |
| **Permit (decryption authorization)** | EIP-712 typed-data + Fhenix `createSharing` | One-shot permits scoped to onboard / read / etc. | `packages/sdk/src/permits/createPermit.ts` + `packages/api/src/fhe/permits.ts` |
| **Trustless storage tier (Sui)** | Identity-Based Encryption (Seal) + Walrus blob storage | Sealed envelope; storage cost ~$0.028/yr/brain | `packages/sui-sdk/src/SealBrainClient.ts` + `packages/sui-contracts/sources/brain_registry.move` |
| **Portable memory (cross-chain)** | MemWal (operator-mediated; encryption-at-rest) | Persistent agent memory; 5/95 revenue split | `packages/sdk/src/memwal/*` + `packages/sui-contracts/sources/openx_memwal_*.move` |
| **Confidential payment** | FHERC20 (Fhenix encrypted ERC-20) | `WrappedStablecoin.encryptedTransfer` — buyer's spending amount is hidden | `packages/contracts/contracts/WrappedStablecoin.sol` + `packages/contracts/contracts/AgentBilling.sol` |
| **Verifiable execution receipt** | Phala attestation hash | Returned in `services/chat.ts`, surfaced via `/v3/brains/:id/sovereignty-proof` | `packages/api/src/routes/v3.ts` |

### What this means

OpenX is **the only product in market** that composes:
- FHE (key custody)
- TEE (inference)
- IBE (Sui Seal)
- Walrus (decentralized storage)
- AES-256-GCM (browser-side encryption)
- ECDH-permit (FHE permit lifecycle)
- FHERC20 (confidential payment)

That's 7 distinct privacy primitives wired together for one buyer flow. Venice has 1 (TEE/E2EE).

## Venice's privacy stack (what they ship)

| Layer | Primitive | Implementation |
|---|---|---|
| Inference | TEE (Tier 3) + E2EE-into-TEE (Tier 4) | Phala TEE on Intel TDX + NVIDIA H100/H200 |
| Client-side encryption | secp256k1 ECDH → HKDF-SHA256 → AES-256-GCM | `npm install elliptic @noble/ciphers @noble/hashes` |
| Attestation | Intel TDX quote + NVIDIA Conf Comp payload | `/api/v1/tee/attestation` endpoint |
| Response signing | secp256k1 ECDSA | `/api/v1/tee/signature` endpoint |
| No-account auth | EIP-4361 SIWE on Base + SIWX on Solana | `X-Sign-In-With-X` header |
| Pay-per-call | x402 v2 | Venice escrow + Circle USDC |

That's it. Venice has *one* privacy story (TEE-anchored), executed cleanly. They don't have FHE, IBE, MPC, ZK, FHERC20, or any storage primitive.

## How they compose (the OpenX × Venice merged stack)

```
Buyer (browser)
  │
  │  1. SIWE-on-Base sign-in (one signature, reused for both legs)
  │  2. Pick brain "X" + model "claude-opus-4-7" or "tee-qwen3-5-122b-a10b"
  │  3. Buyer prompt
  │
  ▼ x402 envelope
   POST /v3/agents/X/chat (OpenX paymentGate)
  │
  │  ┌───────────── x402Splitter ─────────────┐
  │  │ • Settle to OpenX paidCallLedger       │   [seller royalty]
  │  │ • Forward signed envelope to Venice    │   [Venice compute fee]
  │  └────────────────────────────────────────┘
  │
  ├─ inference_backend = 'phala' (default, hardcoded)
  │     └→ services/chat.ts → Phala TEE → response
  │
  ├─ inference_backend = 'venice-tee' (NEW)
  │     └→ services/veniceInference.ts
  │     └→ POST https://api.venice.ai/api/v1/chat/completions
  │     └→ X-Sign-In-With-X header (delegated to platform x402 wallet)
  │     └→ model = 'tee-{X}', stream = true
  │     └→ Venice attests via /tee/attestation, echoes signing_address
  │     └→ response decrypts as plaintext (no client-side ECDH)
  │
  ├─ inference_backend = 'venice-e2ee' (NEW, opt-in for confidential queries)
  │     └→ services/veniceInference.ts in client-cooperative mode
  │     └→ Browser fetches Venice attestation via OpenX proxy
  │     └→ Browser does ECDH(client, model_pubkey) → AES key
  │     └→ Browser encrypts user/system messages → ciphertext
  │     └→ Forwards to Venice with TEE headers (X-Venice-TEE-*)
  │     └→ Venice TEE decrypts inside enclave → plaintext inference
  │     └→ Streamed encrypted chunks → client decrypts
  │
  └─ inference_backend = 'venice-anonymized' (NEW)
        └→ For non-sensitive cases. Buyer trades privacy for SOTA models (Claude Opus 4.7).
        
                                                    ▲
                                                    │
   ┌── Seller's brain (encrypted) ──────────────────┤
   │                                                │
   │  Sui tier:                                     │
   │   AES-GCM browser-side                         │
   │   → Seal IBE wrap                              │
   │   → Walrus blob storage                        │
   │   → MemWal permission                          │
   │                                                │
   │  Fhenix tier:                                  │
   │   AES-GCM browser-side                         │
   │   → BrainKeyVaultV2.wrap (FHE-wrapped key)     │
   │   → KnowledgeBaseRegistryV2 metadata           │
   │                                                │
   │  ON RETRIEVAL                                  │
   │   Permit verification → key unwrap →           │
   │   chunks decrypted → fed to inference engine ─┘
```

**Where Venice stops:** their privacy is "your prompt is private from Venice." That's it. Knowledge they don't have.

**Where OpenX continues:** "your prompt is private from Venice AND from OpenX (E2EE) AND the seller's brain is private from OpenX (FHE-wrapped) AND the seller earns royalty without revealing the brain content AND the storage is trustless (Sui Seal+Walrus) AND the memory is portable (MemWal) AND the payment amount is encrypted (FHERC20 optional)."

## What an OpenX × Venice buyer query looks like end-to-end

```
1. Buyer connects MetaMask on Base; signs ONE SIWE message.
2. Buyer browses OpenX marketplace, picks "MarketingExpertGPT" brain.
3. UI shows ModelPicker: 12 Venice models (filtered by privacy_mode = 'tee'
   for default; 'e2ee' if buyer toggles "Maximum privacy").
4. Buyer types: "Write me a product launch plan for a B2B SaaS in agentic AI."
5. Browser:
   a. Fetches Venice attestation via OpenX-proxied GET /api/v1/tee/attestation
      (OpenX cache-aside: 5-minute TTL).
   b. Performs ECDH against attested model pubkey.
   c. Encrypts the prompt (and any system message) with HKDF-SHA256-derived
      AES-256-GCM key.
   d. Wraps result in OpenX's standard x402 envelope.
6. Buyer signs ONE x402 payment header for $0.10 USDC. (Atomic split: $0.06
   to seller via paidCallLedger; $0.04 to Venice escrow.)
7. POST /v3/agents/marketing-expert-gpt/chat with:
   - X-PAYMENT: <atomic split header>
   - X-Venice-TEE-Client-Pub-Key: <browser ephemeral>
   - X-Venice-TEE-Model-Pub-Key: <attested>
   - X-Venice-TEE-Signing-Algo: ecdsa
8. OpenX paymentGate verifies the split, settles seller leg into ledger,
   forwards Venice leg as the X-Sign-In-With-X to api.venice.ai.
9. Venice TEE (Phala enclave) decrypts buyer prompt.
10. Inside enclave: OpenX's seller permit unwraps the seller brain key →
    seller brain chunks loaded → inference runs on Claude/Kimi/Qwen
    based on buyer's pick.
11. Encrypted response streams back. Browser decrypts via the same ECDH
    shared secret. Renders message + attestation pill.
12. UI shows: ✓ TEE-attested by Phala / signing_address 0x... / model
    tee-qwen3-5-122b-a10b / cost $0.10 / seller earned $0.06.
13. Cognitive memory L1 writeback: encrypted memory snippet stored in
    user's MemWal namespace.
14. Total wall-clock: ~3 seconds (most of it streaming).
```

That entire flow is impossible on:
- OpenAI direct API (no privacy, no marketplace, no per-query royalty)
- Venice alone (no marketplace, no seller, no FHE-wrapped key)
- AgentCash (no buyer UI, no human concierge, no encrypted memory)
- BlockRun (no buyer UI, no concierge, no model choice within the same brain)
- Anthropic / Google direct (no privacy boundary against the provider)

## Trust anchor concentration analysis

| Trust dependency | OpenX-only (today) | OpenX × Venice (post-v0.27) |
|---|---|---|
| Phala enclave provider | 1 instance | 1 instance (shared!) |
| Intel TDX security | 1 instance | 1 instance (shared) |
| NVIDIA Conf Comp security | optional fallback | both sides use it |
| AWS Bedrock | fallback only | fallback only |
| Fhenix CoFHE coprocessor | required for EVM tier | required for EVM tier |
| Sui validators | required for Sui tier | required for Sui tier |
| Walrus storage | required for Sui tier | required for Sui tier |
| MemWal operator | required for memory | required for memory |
| **Total unique trust anchors** | **6** | **6** (no new anchors!) |

**Critical:** the integration adds **zero new trust anchors**. Venice composes through Phala, which OpenX already trusts. From the buyer's perspective, the trust surface stays the same.

This is rare in privacy-stack composition and is the key reason the integration is **structurally clean**, not an "oh-and-also" graft.

## What FHE-native LLM inference would require (Tier 5 — future)

If/when Zama Concrete-ML, Fhenix LLM, or Mind Network ships production-grade FHE for transformer inference:

| Required component | Where it would slot |
|---|---|
| FHE-encrypted prompt format | New `inference_backend = 'fhenix-llm'` value |
| FHE-compatible model weights | Sourced from FHE-native model providers |
| FHE-result-to-plaintext gateway | New service `fheLlmGateway.ts` |
| Migration to write prompts as FHE ciphertexts on-chain | New `028_fhe_inference_log.sql` |

**Pessimistic estimate:** 18–24 months until this is production-grade for LLMs. **Optimistic:** Mind Network or Zama could demo it earlier; OpenX should be the first marketplace to add a Tier 5 listing kind when that day arrives.

For v0.27, OpenX accurately positions as: **"the most-private AI agent marketplace today, with a clear path to compute-on-ciphertext when the math gets fast enough."** Don't claim FHE-LLM today.

## Locked claims for the master PRD

1. **TEE wins production today; FHE wins research today.** OpenX rides TEE for inference, FHE for keys. This is the optimal current allocation.
2. **Venice E2EE is structurally identical to Apple PCC.** Marketing should reference Apple PCC familiarity to make the OpenX × Venice flow feel native to enterprise buyers.
3. **Phala concentration risk exists but is mitigated by Bedrock fallback.** Future Tier 5 should diversify TEE vendors (AWS Nitro, GCP Confidential).
4. **OpenX privacy stack > Venice privacy stack.** Integration upgrades Venice's reach by giving its model catalog access to OpenX's full privacy stack.
5. **Cross-vendor TEE composition is the next frontier.** OpenX × Venice × Phala is the canonical demo. Could be cited in arxiv:2605.03213 follow-up papers.
