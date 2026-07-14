# 2026-06-10 — Venice × OpenX privacy-AI integration

> **Session theme:** Apply Garry Tan's Gstack 15-frame lens + AutoResearch 8-segment scan to the question "how should OpenX absorb Venice's privacy-AI surface?" — and answer it with a shippable PRD package.
>
> **Locked sentence:** *Venice owns the model selection. Phala owns the enclave. Fhenix owns the encrypted key custody. Walrus owns the trustless storage. OpenX is the only marketplace where buyers pick from 250+ Venice models, the buyer's prompt is end-to-end encrypted into the same Phala enclave OpenX already uses, the seller's brain is FHE-wrapped on Fhenix, payment is x402 USDC on Base requiring no account, and the seller earns per-query — composing all four privacy primitives into one verifiable buyer flow.*

## TL;DR (one-screen version)

| Question | Answer |
|---|---|
| Does Venice do FHE? | **No.** Venice's E2EE is "client encrypts → ciphertext relayed → attested TEE decrypts inside the enclave → plaintext inference." It is NOT homomorphic. Compute happens on plaintext, just inside an Intel TDX + NVIDIA enclave that Venice itself cannot inspect. |
| Who provides Venice's TEE? | **Phala Confidential AI Cloud** (Phala blog Feb 2026: *"Phala is proud to provide the core confidential computing infrastructure"*). |
| Who already provides OpenX's TEE? | **Phala** (`packages/api/src/services/chat.ts` — Phala TEE primary, Bedrock fallback). Same trust anchor — composition is structurally clean, not adversarial. |
| What's the strategic gap? | OpenX has **one hardcoded model**, no buyer choice. Venice has **250+ models** but no marketplace, no buyer-pays-seller economics, no encrypted brain custody. They are complementary planes. |
| What ships? | **3 anchor plays + 1 ride-along** wired into 5 sub-PRDs across the existing 13-package monorepo (api / sdk / sui-sdk / openx-mcp / frontend). 9-day sprint. ~63 engineering hours. Ships v0.27 by **Jun 25** before Sui Overflow demo (Jun 21) and overlapping the existing onboarding-v2 work. |
| Gstack score | **44/45** (12 frames maxed at 3/3). Pessimistic case 38/45. Workspace top-tier (ties OpenX onboarding v2 and n-payment v0.24/v0.25). |

## The 4 plays (locked)

| # | Play | PRD | Anchor / Ride-along | Effort | Gstack |
|---|---|---|---|---|---|
| **A** | **Venice as 3rd inference backend** — `services/veniceInference.ts` adds Venice as a third option behind Phala TEE primary; per-listing model picker exposes 250+ models on the buyer side; per-buyer privacy mode auto-routes (E2EE for confidential queries, TEE-plaintext for tool-using flows, Anonymized for non-sensitive); uses Venice's `tee-*` and `e2ee-*` model prefixes; supports the existing `cognitive_memory` writeback. | PRD-V1 | **Anchor 1** | ~22h | 44/45 |
| **B** | **Unified x402 wallet payment (atomic Venice-compute + OpenX-royalty)** — single buyer signature pays Venice for compute + OpenX for the seller's brain royalty; reuses OpenX `paymentGate.ts` x402 rail; shared SIWE-on-Base wallet auth; Venice escrow `0x2670…293F` and OpenX `paidCallLedger` settle in the same transaction batch. | PRD-V2 | **Anchor 2** | ~18h | 43/45 |
| **C** | **Cross-marketplace MCP discovery (`venice_search` ⇄ `openx_marketplace_search`)** — OpenX's existing `openx-mcp` package adds two new tools: `openx_venice_inference` (paid, Venice-backed) + `openx_use_venice_skill` (free discovery); Venice MCP server reciprocally lists OpenX brain registry; agents on Claude Code, Cursor, OpenClaw, Hermes, NanoClaw can now "buy a brain → run inference on the model of their choice → pay both sides x402" in one prompt. | PRD-V3 | **Anchor 3** | ~14h | 43/45 |
| **D** | **Venice Crypto RPC fallback for chain-ops queue + multimodal brain skills** — wires Venice's 11-chain crypto RPC into the existing `worker/jobs/chain-relayer.ts` (PRD-19 gasless onboard) as a no-API-key fallback; exposes Venice image/video/audio as new `kind` values for skill listings (`kind: 'media-skill'` joins existing `'api'`/`'workflow'`). | PRD-V4 | **Ride-along** | ~9h | 39/42 |

Total ~63h engineering, ~12h docs/BD = 75h over 9 days (avg 8.3h/day), feasible alongside ongoing onboarding-v2 sprint. Ships v0.27 (`FEATURE_VENICE_BACKEND`) on **Jun 25**.

## File layout

| File | Purpose |
|---|---|
| `00-tldr.md` | 1-page lock — locked sentence, top 3 plays, Gstack score, ship date |
| `01-context-refresh.md` | OpenX June 10 source state + 3 prior sessions stitched (no duplication) |
| `02-market-intel-privacy-ai.md` | June 2026 privacy-AI agentic market — 8-segment lens, competitor landscape (Apple PCC, Phala, Atoma, Nillion, Mind Network, Zama Concrete-ML), funding flow |
| `03-venice-deep-dive.md` | Full Venice teardown — 4-tier privacy model + wire protocol + 250+ model catalog + x402 + DIEM/VVV tokenomics + agent integrations |
| `04-encrypted-inference-architecture-comparison.md` | TEE vs FHE vs MPC vs ZK truth table; OpenX's existing stack (Fhenix CoFHE + Phala TEE + Sui Seal + Walrus + MemWal) mapped against Venice's stack |
| `05-six-integration-plays.md` | 6 plays brainstormed, rationale per, locked top 3 + ride-along |
| `06-prd-master-venice-integration.md` | Master PRD — flag matrix, migration sequence, file deltas |
| `07-prd-V1-venice-inference-backend.md` | Play A detail — `services/veniceInference.ts`, model picker, E2EE wire, attestation |
| `08-prd-V2-x402-unified-payment.md` | Play B detail — atomic compute + royalty, SIWE-on-Base reuse |
| `09-prd-V3-mcp-cross-marketplace.md` | Play C detail — `openx_venice_inference` MCP tool, Venice MCP reciprocal listing |
| `10-gstack-15-frame-scoring.md` | Per-frame 0-3 scoring with citations to source code |
| `11-implementation-plan.md` | 9-day sprint, 6 milestones, 38 bite-sized tasks, KPI dashboard, BD pipeline |
| `12-self-review.md` | Tigers / Paper Tigers / Elephants pre-mortem; what kills this thesis; rollback plan |

## Sources

Primary:
- https://docs.venice.ai/overview/about-venice
- https://docs.venice.ai/overview/privacy
- https://docs.venice.ai/models/overview
- https://docs.venice.ai/guides/overview
- https://docs.venice.ai/guides/features/tee-e2ee-models
- https://docs.venice.ai/guides/integrations/x402-venice-api
- https://venice.ai/

Secondary:
- Phala blog: *Phala Partners with Venice AI to Deliver Verifiably Private AI*
- Phala blog: *Confidential Computing vs Homomorphic Encryption (FHE)*
- Apple security blog: *Expanding Private Cloud Compute* (Jun 8 2026)
- ArXiv 2605.03213: *A Survey of Confidential Computing for Agentic AI*
- alearesearch.substack.com — Venice tokenized AI compute thesis
- coinex.com / kucoin.com / tapbit.com — VVV market data May 2026

Internal cross-refs:
- `../2026-06-09-agentcash-blockrun-onboarding-flow-v2/` — PRD-14/15/16 seller↔agent split, workflow listings, network-aware privacy router
- `../2026-06-08-agentcash-blockrun-openx-marketplace/` — PRD-09/10/11 marketplace v1, payment metering, MCP gateway runtime
- `../2026-06-04-memwal-openx-deep-integration/` — PRD-06/07/10 MemWal adapter, FHE-MemWal envelope, cognitive L1→L5
- `../../../_ingest/2026-06-10-venice-privacy-architecture/` — primary-source ingest with locked facts

## Key load-bearing decisions made this session

1. **OpenX does NOT pivot to Venice as the primary inference path.** Phala TEE stays primary. Venice becomes the *third* backend behind Phala and Bedrock, opt-in per buyer via the existing `useConnectedPrivacyMode` hook. Reason: Venice E2EE disables function calling and web search — incompatible with OpenX's tool-using workflow agents (PRD-15 workflow listings).
2. **OpenX exposes "encrypted-data-to-LLM-without-decrypt" as a separate FUTURE tier** (Tier 5: FHE-native inference via Zama Concrete-ML), not as a present claim. Today, OpenX's strongest privacy is the *composition* (Fhenix-encrypted seller key + Phala-attested compute + Walrus-trustless storage + MemWal-portable memory), not raw FHE inference.
3. **Venice × OpenX × Phala is a 3-vendor composition with one trust anchor (Phala).** This is the contrarian-defensible move (Gstack F12 = 3/3): no other AI marketplace can claim "buyer's query and seller's brain decrypt inside the same attested enclave provider" without re-platforming.
4. **DIEM/VVV staking integration deferred to post-v0.27.** Reason: DIEM is consumed before USDC on x402 — wiring this into OpenX revenue split adds tokenomics complexity without a clear buyer benefit in the first 30 days. Listed in `12-self-review.md` as the largest unfunded mandate.

## Day-30 / Day-60 / Day-90 KPIs

| Metric | Day 30 | Day 60 | Day 90 |
|---|---|---|---|
| Brains served via Venice backend | 5 | 25 | 100 |
| Buyer queries through `tee-*` / `e2ee-*` models | 100 | 1 000 | 10 000 |
| GMV through unified x402 (Venice-compute + OpenX-royalty) | $50 | $1 000 | $10 000 |
| Active Venice models exposed in OpenX UI | 12 | 50 | 250+ |
| Discord / X mentions citing the integration | 2 | 20 | 100 |
| Venice DevRel / Phala co-marketing posts | 0 | 1 | 3 |
| Tier-3 grant or partner intro from Venice | 0 | 1 in pipeline | 1 closed |
