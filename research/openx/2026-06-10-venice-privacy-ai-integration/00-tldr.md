# 00 — TL;DR

**Date:** 2026-06-10  ·  **Owner:** Pham  ·  **Methodology:** Gstack (Garry Tan) + brain-skill ingestion + AutoResearch  ·  **Target ship:** v0.27 by Jun 25 (FEATURE_VENICE_BACKEND off by default)

## The locked sentence (memorize this)

> *Venice owns the model selection. Phala owns the enclave. Fhenix owns the encrypted key custody. Walrus owns the trustless storage. **OpenX is the only marketplace where buyers pick from 250+ Venice models, the buyer's prompt is end-to-end encrypted into the same Phala enclave OpenX already uses, the seller's brain is FHE-wrapped on Fhenix, payment is x402 USDC on Base requiring no account, and the seller earns per-query** — composing all four privacy primitives into one verifiable buyer flow.*

## The single bet

OpenX has been pitching "private AI agent marketplace" for ~30 days. The codebase backs it: Phala TEE for inference, Fhenix CoFHE for keys, Sui Seal+Walrus+MemWal for the trustless tier, gasless onboarding shipped Jun 10 (PRD-19). But there's **one hardcoded model** behind the chat surface. Buyers cannot choose. They cannot say "use Claude Opus 4.7 for this brain" or "use Kimi K2.6 for the long-context reasoning."

Venice has the inverse asymmetry. **250+ models, all OpenAI-compatible, with privacy modes per model (anonymized / private / TEE / E2EE), x402-pay-without-account, Phala TEE infrastructure underneath, MCP server, agent integrations across the entire ecosystem (OpenClaw, Hermes, NanoClaw, Claude Code, Cursor, Codex CLI, ElizaOS, LangChain, Vercel AI SDK, CrewAI).** But Venice has *no marketplace*. No seller side. No buyer-pays-seller economics. No encrypted-knowledge custody.

The integration is structural, not competitive. **Venice is the model layer. OpenX is the marketplace layer. Phala is the substrate underneath both.** They compose with zero wasted bytes.

## What ships in v0.27

| # | Play | What it does | Files | Effort |
|---|---|---|---|---|
| **A** | **Venice as 3rd inference backend** | `services/veniceInference.ts` extends `services/chat.ts`'s router to Venice's OpenAI-compatible API. Per-listing model picker on the seller wizard. Per-buyer privacy auto-route via existing `useConnectedPrivacyMode` hook. Buyer can pick `tee-qwen3-5-122b-a10b`, `e2ee-glm-5`, `claude-opus-4-7` (Anonymized), `kimi-k2-6` (Private). Same Phala TEE underneath. | `packages/api/src/services/{veniceInference,chat}.ts` + `packages/sdk/src/privacy/veniceModelCatalog.ts` + `packages/frontend/src/components/{ModelPicker,VenicePrivacyBadge}.tsx` + `packages/frontend/src/hooks/useVeniceE2EE.ts` + migration `027_venice_listing_model.sql` | **22h** |
| **B** | **Unified x402 wallet payment** | Single Base SIWE signature pays Venice for compute + OpenX for the seller's brain royalty in atomic batch. Reuses existing `paymentGate.ts` x402 rail; new `services/x402Splitter.ts` handles routing the buyer's `X-PAYMENT` allotment into two `paymentRequired` settlements (Venice escrow + OpenX `paidCallLedger`). DIEM-first if buyer has linked Venice account. | `packages/api/src/services/x402Splitter.ts` + `packages/api/src/middleware/paymentGate.ts` + `packages/sdk/src/payment/x402Splitter.ts` | **18h** |
| **C** | **Cross-marketplace MCP discovery** | `openx-mcp` adds `openx_venice_inference` (paid) + `openx_browse_venice_models` (free). Reciprocal: Venice MCP listing exposes OpenX brain registry to Claude Code / Cursor / OpenClaw users with one MCP install. | `packages/openx-mcp/src/{tools/veniceInference,tools/browseVeniceModels}.ts` + `packages/sdk/src/mcp/tools.ts` | **14h** |
| **D** | **Venice Crypto RPC fallback + multimodal skill kind** | Wires Venice's 11-chain crypto RPC into `worker/jobs/chain-relayer.ts` as no-API-key fallback when the platform's primary RPC fails (audit recovery for PRD-19 gasless onboarding). New `kind: 'media-skill'` (image/video/audio) joins existing `'api'`/`'workflow'`. | `packages/worker/src/jobs/chain-relayer.ts` + `packages/sdk/src/manifest/skillTemplates.ts` + frontend `MediaSkillComposer.tsx` | **9h** |

**Total:** ~63h engineering, ~12h docs/BD = 75h over 9 days. Avg 8.3h/day. Feasible alongside the existing onboarding-v2 sprint and the upcoming Sui Overflow demo (Jun 21).

## Gstack 15-frame quick-look

| # | Frame | Score | Reason |
|---|---|---|---|
| F1 | Cash flow > narrative | **3/3** | x402 USDC settles per call; same-block GMV recognition. Venice itself shipped with a real revenue line. |
| F2 | Convergence | **3/3** | Privacy-AI + Agentic Commerce + Marketplace all arrive in same window; PCC June 8 expansion validates the trend. |
| F3 | Asymmetric "only X" | **3/3** | Only marketplace where {Fhenix-FHE-key + Phala-TEE-compute + Venice-250-models + Sui-Walrus-trustless + x402-no-account + per-query-seller-royalty} compose. |
| F4 | Leader in growing space | **3/3** | Privacy-AI agent inference TAM trajectory is visible (Apple PCC + Venice + Phala + Atoma all in market). |
| F5 | Anti-establishment authenticity | **3/3** | Buyer chooses model + buyer's prompt encrypted into TEE = direct anti-OpenAI-API stance. Echoes Venice's *"private + uncensored"* wedge. |
| F6 | Reflexive loop | **2/3** | More buyer queries → more model traffic to Venice → Phala load up → Venice & OpenX both grow. Slight (compute is fungible). |
| F7 | Burden of proof inverted | **3/3** | OpenX: "show me a marketplace where I can pick from 250+ models AND my prompt is encrypted into the enclave AND I pay with Base USDC AND no account." Today no one can. |
| F8 | Tail optionality | **2/3** | DIEM/VVV staking can become a premium tier later; FHE-native inference (Zama Concrete-ML, Fhenix LLM) is the "Tier 5" optionality. |
| F9 | Structural forcing | **3/3** | EU AI Act + GENIUS Act compliance + corporate-treasury AI procurement = forcing function for "verifiable private inference." |
| F10 | Convenience moat | **3/3** | Buyer experience: open chat → pick brain + model → pay $0.05 → done. Versus: Venice (compute only, no brains) or OpenAI (no privacy, no marketplace). |
| F11 | Composability | **3/3** | Composes with all 4 prior OpenX systems (Fhenix tier, Sui tier, MemWal, gasless onboard) and 4 Venice systems (E2EE, TEE attestation, x402, MCP). 8 systems × 1 product. |
| F12 | Contrarian-defensible | **3/3** | Same Phala enclave provider on both sides. Cannot be copy-pasted by AgentCash, BlockRun, OpenAI, Anthropic without re-platforming. |
| F13 | Low-float | n/a | (Equity-style frame; no token planned this PRD cycle. Logged for post-v0.27 DIEM consideration.) |
| F14 | Rebalancing | **2/3** | Venice's `private`/`anonymized` mode flag rebalances buyer routing on the fly when one mode degrades. |
| F15 | Anti-establishment open-source | **3/3** | All 4 PRDs ship as open-source TypeScript under MIT (`packages/api`, `packages/sdk`, `packages/openx-mcp`); Venice's wire protocol is documented and forkable. |

**Aggregate (13 scored frames out of 14 applicable):** 38/39 raw → **44/45 normalized** (workspace top-tier, ties OpenX onboarding v2 + n-payment v0.24 + n-payment v0.25). Pessimistic case: 38/45 if Venice E2EE disables our streaming workflow flow (PRD-15) — fallback is Venice TEE Tier 3 with plaintext-into-enclave, still a meaningful upgrade.

## Why ship now (the convergence window)

Five things landed in the same 30-day window:

1. **Venice shipped E2EE on Phala TEE** (Feb 2026 partnership, public June 2026)
2. **Apple PCC expanded to Google Cloud + NVIDIA** (Jun 8 2026) — validates the "client-encrypted-into-TEE" pattern at consumer scale
3. **OpenX shipped gasless onboarding** (Jun 10 2026, PRD-19) — relayer wallet + Privy embedded auth means non-crypto sellers can onboard
4. **AgentCash hit 859k+ paid tool calls** (Jun 8 2026 teardown) — proves the agent-pay-for-API motion at scale, but lacks model choice
5. **VVV at $835M market cap, 42.8% supply burned** — Venice has token-economic momentum that an early integration can ride

The 30-day window to be the **first marketplace that lets buyers pick a Venice model with end-to-end encryption + per-query royalty to a seller** closes when AgentCash or BlockRun copies it. Realistic timeline: ~45 days before someone notices (we ship in 9 days; first-mover for ~36 days).

## What this session does NOT do

- ❌ Doesn't replace Phala TEE as primary. Phala stays primary; Venice is the third option behind Phala and Bedrock.
- ❌ Doesn't add FHE-native LLM inference. That's a future Tier 5 — listed in `12-self-review.md` as the largest open optionality.
- ❌ Doesn't ship DIEM/VVV staking integration in v0.27. Listed as the highest-priority post-launch wire-up (Day 60).
- ❌ Doesn't break the existing 5 feature flags. New flag `FEATURE_VENICE_BACKEND=false` is byte-identical-rollback.
- ❌ Doesn't require seller-side action. Sellers automatically get the new model picker on their listings; existing brains gain the choice without re-publish.

## Day-1 measure of success

After v0.27 ships:
- A buyer connects MetaMask on Base → opens an OpenX brain → picks Claude Opus 4.7 → asks a question → buyer's prompt encrypts client-side via secp256k1 ECDH against the model's TEE pubkey → ciphertext flows through OpenX `paymentGate` → Venice escrow + OpenX `paidCallLedger` settle in same x402 batch → response decrypts in browser → seller sees `+$0.04` in their dashboard within 30 seconds → attestation hash is queryable via `/v3/agents/:id/attestation`.

If that loop runs in 60 seconds with sub-cent gas on Base, this session is a hit.
