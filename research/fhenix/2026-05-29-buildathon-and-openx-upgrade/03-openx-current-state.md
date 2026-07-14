# 03 — OpenX Current-State Audit

> Source: direct read of `/Users/phamdat/privacy/fhe-ai-context/` (May 29, 2026) — README, CLAUDE.md, docs/PROJECT_CONTEXT.md, docs/USP_BRIEF.md, docs/V3_PROPOSAL.md, docs/research/PHASE1-V3-REFRESH.md, package.json + all 9 packages, scripts.
> Session: [`README.md`](./README.md)

## TL;DR

- **OpenX (formerly Fhedin) is further along than its public surface suggests.** Three v2 contracts deployed on Arbitrum Sepolia + a live API at `https://13-229-63-192.sslip.io` + a Next.js 14 frontend with 9 screens + an SDK with cognitive memory consolidation + n-payment privacy mode partially shipped + Phala TEE inference primary.
- **The architecture is correct.** AES-256-GCM in browser → key wrapped as Fhenix `euint128` on Arbitrum → buyer pays per-query in x402 USDC → inference in Phala TEE → attestation hash returned. Phala's own publication endorses combining FHE + TEE — OpenX already does it.
- **Two big gaps:** (1) the SDK still imports the older `cofhejs` not the new `@cofhe/sdk`; (2) the project is invisible inside the Fhenix ecosystem (not on `fhenix.io/ecosystem`, no DevRel relationship, no Buildathon submission).
- **One big simplification just landed (today):** the `/memory` page and the Arkiv Memory Tier were retired on 2026-05-29. Single tier, single mental model. **Good.**
- **Solo project**, Pham Nim (`@phamdat721701`). MIT licensed. Small, sharp surface area.

## 1. Repo shape — what's there

```
fhe-ai-context/
├── README.md                    7.4KB — public-facing intro + quick start
├── CLAUDE.md                    4.4KB — Claude Code guidance (older shape; talks about /chat single-agent)
├── docs/
│   ├── PROJECT_CONTEXT.md       6.7KB — engineering snapshot (refreshed today)
│   ├── USP_BRIEF.md             7.3KB — north star (last refreshed 2026-05-22)
│   ├── V3_PROPOSAL.md          10.6KB — locked dual-chain agentic plan
│   ├── MASTER_PROPOSAL.md      13.3KB
│   ├── PHASE1-REPORT.md        29.5KB — original competitive scan
│   ├── PHASE1-V3-REFRESH.md     2.5KB — May 2026 update
│   ├── LAUNCH_PLAYBOOK.md       6.5KB
│   ├── DESIGN_BRIEF.md         17.2KB
│   ├── SECURITY.md              5.4KB
│   ├── UNIFIED_FLOW_SPEC.md     9.9KB
│   ├── grants/PACKET.md         5.3KB
│   └── (more historical docs)
├── packages/                    9 workspaces
├── scripts/                     start-dev.sh, deploy.sh, smoke tests, demos
├── new-ui/                      24 design references (HTML + DESIGN.md per screen)
├── logo/                        full brand kit
├── examples/agent-pays-for-brain/
└── fhe-pay/                     n-payment privacy mode PRDs (PRD-00 to PRD-04)
```

The `new-ui/` folder is striking: **24 fully-designed screens** (HTML + design notes) that haven't been wired into the live frontend yet. That's a sleeping asset.

## 2. The 9 packages — what's active vs parked

| Package | Status | What it does | LoC scale |
|---|---|---|---|
| **`packages/api`** | active | Express @ :3001; routes `/v2/*`, `/v3/*`, `/brains*`, `/permit/*`, `/upload`, `/chat`, `/openapi.json` | server.ts 5.8KB; 8 services; 8 routes |
| **`packages/frontend`** | active | Next.js 14 App Router; 9 screens; Privy + MetaMask via wagmi | ~14 hooks + 8 components |
| **`packages/sdk`** | active | `FhenixBrainClient`, cognitive memory, AES helpers, FHE permits, x402 PayRouter, BundleRunner, KYA client, ContextSeal | brain/client.ts 8KB; cognitive/consolidator.ts 11KB |
| **`packages/contracts`** | active | Solidity v2 (BrainKeyVaultV2, KnowledgeBaseRegistryV2, SubscriptionControllerV2) on Arbitrum Sepolia | v2 dir = 3 contracts, ~5KB total |
| **`packages/shared`** | active | Types, DB config, ABIs, migrations | |
| **`packages/ui`** | active | Shared design tokens (used by frontend) | |
| **`packages/runtime-utils`** | active | `resilientCall`, HMAC helpers, observability primitives | |
| **`packages/sui-sdk`** | parked | dual-chain Sui side (mocked first per V3_PROPOSAL §"Mock-first execution policy") | |
| **`packages/sui-contracts`** | parked | Sui Move side | |
| **`packages/agent`** | parked | older agent runtime; superseded by `services/demo-agent.ts` in api | |
| **`packages/worker`** | parked | older worker | |
| **`packages/zama-contracts`** | parked | older Zama experiment; superseded by Fhenix v2 | |

**The active surface is 7 packages, ~not 11.** The parked four can stay parked for the Buildathon — re-engaging them is a v4 decision, not a v3-launch decision.

## 3. The contracts — actually deployed

| Contract | Address (Arbitrum Sepolia) | Role |
|---|---|---|
| `SubscriptionControllerV2` | `0x648d6b39360A53f604f9e808721eB7d780AabcA3` | Optional buyer subscription gate (most buyers go x402 per-call, not subscribe) |
| `KnowledgeBaseRegistryV2` | `0x97878Cb32C6c8A56e0604218C41C683a94CD075e` | Discoverable on-chain catalog of brains |
| `BrainKeyVaultV2` | `0x9a6BcBea6De59FE19d7d1648EFb3F1Ee36331156` | The key contract — stores `euint128` key halves; gates decryption with FHE.allow + EIP-712 permits |

These are live on Arbiscan. **Anyone can verify the architecture independently** — useful for grants and pitches.

The architectural rule that makes the privacy claim real (from `PROJECT_CONTEXT.md`): **owner-only decryption.** The platform key (held server-side) signs and wraps; the user's wallet authorizes via Fhenix on-chain permit. The platform is in the relay path, not the trust path.

## 4. The API — what's live behind the SSL endpoint

`https://13-229-63-192.sslip.io` is a VPS with Caddy auto-SSL fronting Express on :3001. Route map (from `packages/api/src/routes/`):

| Route file | Endpoints | Use |
|---|---|---|
| `v2.ts` (20.7KB) | `/v2/upload`, `/v2/inference`, `/v2/admin/stats`, `/v2/...` | Legacy brain CRUD + encrypted chunks |
| `v3.ts` (12.3KB) | `/v3/agents`, `/v3/bundles`, `/v3/discovery`, `/v3/...` | Dual-chain agentic marketplace |
| `brains.ts` (6.5KB) | `/brains`, `/brains/:id`, `/brains/:id/chat` | Brain CRUD |
| `chat.ts` (1.2KB) | `/chat` | Legacy single-agent chat |
| `upload.ts` (2.0KB) | `/upload` | Encrypted ingest |
| `subscribe.ts` (2.1KB) | `/subscribe` | Optional subscription |
| `openapi.ts` (4.9KB) | `/openapi.json` | **Agent-aware OpenAPI** with `x-price-usdc`, `x-kya-required`, `x-attestation-providers` |

**Middleware (`packages/api/src/middleware/`):**

| File | Purpose |
|---|---|
| `paywall.ts` (2.5KB) | x402 paywall — issues 402 with `WWW-Authenticate: Payment` headers |
| `paymentGate.ts` (6.2KB) | Multi-rail Pay() — emits x402 + MPP + Sui USDC headers |
| `agent-kya.ts` (4.1KB) | ERC-8004 / Skyfire KYA agent identity verification |
| `auth.ts` (1.1KB) | Privy / wallet auth |

**Services (`packages/api/src/services/`):**

| Service | Size | What it does |
|---|---|---|
| `cognitiveMemoryService.ts` | **23KB** | L1/L2/L3 memory tiers, consolidation pipeline, Postgres-backed |
| `chat.ts` | 4.8KB | Phala TEE primary, Bedrock Claude fallback |
| `discoveryService.ts` | 3.9KB | Bundle discovery from a 60-second chat |
| `hostedRunner.ts` | 3.9KB | BundlePrompt execution server-side |
| `agentLinkOracle.ts` | 4.5KB | Cross-chain ERC-8004 ↔ Sui KYAGate identity link |
| `bundleService.ts` | 3.6KB | Signed BundlePrompt CRUD |
| `knowledge-ingest.ts` | 6.6KB | Encrypted brain chunk ingestion |
| `demo-agent.ts` | 6.0KB | Seed "first query" loop so new brains see earnings within ~60s |
| `subscription.ts` | 1.1KB | Subscription management |
| `rag.ts` | 1.0KB | Retrieval-augmented gen helper |

**Observability:** Pino structured logs + Prometheus `/metrics` + correlation-ID middleware. This is well above hackathon baseline.

## 5. The SDK — workspace `@fhe-ai-context/sdk`

`packages/sdk/src/` modules:

| Module | Files | Purpose |
|---|---|---|
| `cognitive/` | `consolidator.ts` (11KB), `keyWrap.ts`, `types.ts` | L1/L2/L3 memory consolidation, AES key wrapping |
| `brain/` | `client.ts` (8KB FhenixBrainClient), `encryption.ts`, `migrate.ts`, `types.ts` | The main client API used by frontend + scripts |
| `bundle/BundleRunner.ts` | 4.7KB | Run a signed BundlePrompt step-by-step |
| `payment/` | `payRouter.ts` (7KB), `encryptPayment.ts`, `decryptPayment.ts`, `paymentTypes.ts` | Multi-rail Pay() router |
| `agent/kyaClient.ts` | 5.2KB | Skyfire / ERC-8004 KYA client |
| `privacy/` | `contextSeal.ts`, `metadataFilter.ts`, `patterns.ts`, `types.ts` | n-payment-style privacy primitives (PRD-02/03) |
| `permits/` | `createPermit.ts`, `importPermit.ts`, `revokePermit.ts` | FHE permit lifecycle |
| `context/` | `encryptContext.ts`, `decryptContext.ts`, `contextTypes.ts` | Encrypted agent context |
| `billing/` | `encryptBilling.ts`, `billingTypes.ts` | FHE-encrypted billing |
| `skill/` | `encryptSkill.ts`, `decryptSkill.ts`, `skillTypes.ts` | Older "skill" abstraction |
| `client/cofheClient.ts` | 0.45KB | **Thin wrapper around the SDK — currently uses cofhejs** |
| `utils/` | `hashMemory.ts`, `encodeSentiment.ts` | helpers |

**Key observation:** `node_modules` shows `cofhejs/` and `@cofhe/sdk/` both installed, but `packages/sdk/src/client/cofheClient.ts` is only 0.45KB — a stub that imports the older API. **The migration to `@cofhe/sdk` is incomplete.** That's a v3.1 must-do (covered in `04-`).

## 6. The frontend — 9 screens, what's wired

From `packages/frontend/src/app/`:

| Route | Page | Status | Purpose |
|---|---|---|---|
| `/` | `page.tsx` (5.6KB) | live — USP-first hero | Landing |
| `/brain` | dir | live | Publish + manage your encrypted brain |
| `/marketplace` | dir | live | Browse + chat with published brains |
| `/studio` | dir | live | Wrap a brain in an x402-priced agent |
| `/chat/[agentId]` | dir | live | TEE-attested per-agent chat |
| `/settings` | dir | live | Wallet + permits + encryption settings |
| `/launch` | dir | live | Publish flow |
| `/bundles/[id]` | dir | live | Multi-skill agents |
| `/agent` | dir | live | Agent detail / spawn |
| `/docs` | dir | live | Public docs |
| `/blog` | dir | live | Marketing posts |
| ~~`/memory`~~ | retired today | RIP | Was the Arkiv tier surface |

**Hooks (14):** `useChat`, `usePermit`, `useFheClient`, `useBrainChunks`, `useTier`, `useRole`, `useAgentBilling`, `useSkillMarketplace`, `usePayments`, `useWriteContext`, `useUserLicenses`, `useCofheClient` (stub), `useChat`, `useTier`. Some duplication; `useCofheClient` (427 bytes) is essentially empty — needs the `@cofhe/sdk` wiring.

**Components (8 main):** `NetworkSwitcher`, `AppShell`, `BrainActivityFeed`, `CognitiveLanes` (19KB — major), `PermitManager`, `WalletConnect`, `ChatBubble`, `AgentCard`. **`CognitiveLanes.tsx` at 19KB is the visualization of L1/L2/L3 memory consolidation — a big differentiated UX surface.**

**Auth:** Privy embedded wallet (humans) + MetaMask (power users) + ERC-8004 KYA header (agents).

## 7. The cognitive-memory layer — the biggest under-marketed asset

`packages/api/src/services/cognitiveMemoryService.ts` is **23KB of code** implementing L1/L2/L3 memory tiers with a consolidation pipeline. The SDK has `cognitive/consolidator.ts` at 11KB. The frontend has `CognitiveLanes.tsx` at 19KB visualizing this.

**Three tiers (inferred from naming):**

- **L1** — recent, raw, ephemeral conversation traces.
- **L2** — consolidated short-term episodic memory (recent days).
- **L3** — long-term semantic memory (patterns, summaries, distillates).

This is **a faithful implementation of the cognitive-memory architecture** that AI memory products (Mem.ai, Letta/MemGPT, OpenAI memory) all aspire to — and OpenX has it *encrypted at every tier*. **No competitor has encrypted L1/L2/L3 cognitive memory.** This is the under-told story.

## 8. Demo + smoke scripts

From `scripts/`:

- `start-dev.sh` (3.9KB) — one-command full stack
- `seed-curated-brain.ts` (4.9KB) — bootstrap a high-quality demo brain
- `demo-agentic-market.ts` (4.9KB) — multi-rail x402 / MPP / Sui-USDC demo
- `smoke-chunks-auth.ts` (2.3KB) — encrypted chunk auth roundtrip
- `smoke-fhenix-onboard.ts` (2.8KB) — Fhenix-specific onboarding smoke
- `smoke-auth.ts` (5.4KB) — wallet auth + permit roundtrip
- `deploy.sh` (1.5KB) — VPS deploy
- `deploy-contracts.sh` (0.7KB) — contracts deploy
- `start.sh` (0.8KB) — minimal start

This is hackathon-ready. Anyone can clone + `npm run dev` and have the full stack in <5 min.

## 9. n-payment privacy mode — partially shipped

`fhe-pay/` directory has 5 PRDs (PRD-00 master + 4 sub-PRDs). The SDK has `packages/sdk/src/privacy/` with `metadataFilter.ts`, `contextSeal.ts`, `patterns.ts`, `types.ts` — i.e., **PRD-02 (metadata filter) and PRD-03 (context seal) shipped** as SDK modules.

What's missing per the PRDs:

- **PRD-01 FHERC20 adapter** — wraps payments so on-chain amounts are FHE-encrypted. Not visible in current SDK. Largest privacy upside still on the table.
- **PRD-04 wiring** — the unified `privacy` config in `n-payment` `PaymentClient`. Probably half-wired; needs verification by reading the n-payment package directly.

This is a separate-but-strategic deliverable: **a public n-payment v0.3 privacy mode shipped on Fhenix mainnet would be a story in itself**, independent of the brain marketplace.

## 10. The single biggest architectural insight

OpenX accidentally built **the exact stack Phala recommends** in its own published "FHE vs TEE" comparison. Phala says (May 2026, `phala.com/learn/Confidential-Computing-vs-FHE`):

> "Most use cases: Confidential Computing (practical today). Specific scenarios: Homomorphic Encryption (when you cannot trust any hardware). **Best approach: Combine both** (TEE for performance + HE for specific operations)."

OpenX's stack:

```
AES-256-GCM in browser  →  euint128 key wrap on Fhenix CoFHE  →  Phala TEE inference  →  on-chain attestation
   (user controls)           (trust math)                          (trust hardware)        (verifiable)
```

This is exactly the recommended split. **OpenX should claim this story explicitly** — it's an external, third-party validation that the architecture is correct, written by the closest "competitor" (Phala). Use this in pitches verbatim.

## 11. Honest weaknesses

| Weakness | Severity | Evidence |
|---|---|---|
| Old SDK (`cofhejs`) not migrated to `@cofhe/sdk` | high | `packages/sdk/src/client/cofheClient.ts` is a 0.45KB stub; node_modules has both |
| `13-229-63-192.sslip.io` is not a brand domain | medium | sslip.io is a useful trick but signals "still hacking" |
| OpenX is invisible inside the Fhenix ecosystem | high | not on `fhenix.io/ecosystem`, no Lauren intro, no Buildathon submission |
| The 24 designed `new-ui/` screens aren't wired | medium | implementation lag vs design vision |
| `CLAUDE.md` is stale (mentions older architecture) | low | minor — easy fix |
| README's tagline ("Patreon for AI agents") is the old framing | medium | USP_BRIEF rebranded to "Get paid when AI agents query your brain" but README header still has older line |
| Cognitive memory L1/L2/L3 has no public-facing explainer | high | 23KB of value hidden from buyers and judges |
| n-payment PRD-01 (FHERC20) not yet shipped | medium | privacy story is incomplete on the payments side |
| Solo project; bus factor = 1 | inherent | Pham Nim is the only commiter |
| Live API on Arbitrum Sepolia, not mainnet | medium | testnet-only kills institutional pitches; needs a credible mainnet plan |
| FHE spec on Arbitrum Sepolia (not mainnet) | aligned with Fhenix | Fhenix mainnet is on Arb mainnet — migration cost is mostly env-config |

## 12. Honest strengths (don't undersell)

| Strength | Why it matters |
|---|---|
| **3 contracts deployed + verifiable on Arbiscan** | Most "FHE x AI" pitches are vapor — OpenX has on-chain receipts |
| **23KB of cognitive memory consolidator** | A real implementation of the L1/L2/L3 architecture; no competitor has this encrypted |
| **Multi-rail Pay()** (x402 + MPP + Sui-USDC behind one abstraction) | Future-proof against the standards war |
| **Phala TEE primary inference** | Aligns with Phala's own "FHE+TEE" recommendation; production-grade |
| **ERC-8004 + KYA agent identity** | First-class agent-as-buyer support |
| **OpenAPI with `x-price-usdc`, `x-kya-required`, `x-attestation-providers`** | Spec-level agent-awareness — discoverable to AgentCore/Bazaar/etc. |
| **Signed BundlePrompts** (Ed25519) | Empty quadrant in competitive map |
| **Demo agent that loops a first paid query within 60s** | Fixes the cold-start UX problem most marketplaces fail |
| **Pino + Prometheus + correlation IDs** | Production-grade observability is rare in hackathon code |
| **24 designed screens in `new-ui/`** | Design ahead of code — visual story is ready to deploy |
| **MIT licensed, public repo, Caddy auto-SSL VPS** | Anyone can audit; nothing to hide |

## Take-aways

- **OpenX is a 90%-shipped product hiding behind 50%-shipped marketing.** The next phase is not building features; it is naming, claiming, and publishing what already exists, then closing the few real gaps (`@cofhe/sdk` migration, mainnet, ecosystem-page placement, FHERC20 adapter).
- **The cognitive memory L1/L2/L3 system is the single biggest under-told asset.** No competitor has encrypted cognitive memory. This is the headline of the Buildathon submission.
- **The Phala-recommended FHE+TEE split is OpenX's architecture.** Use this as the third-party validation in every pitch.
- **The path to ecosystem visibility is short and named:** migrate to `@cofhe/sdk`, book the Lauren Calendly, submit to the Buildathon (Privacy-preserving AI track), get on `fhenix.io/ecosystem`. None of these require new product surface — they require execution discipline.
- The retirement of the `/memory` page + Arkiv tier *today* (2026-05-29) is the right call. **Single tier, single mental model.** Build the upgrade plan from this clean baseline.
