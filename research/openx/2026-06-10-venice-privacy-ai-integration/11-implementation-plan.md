# 11 — Implementation plan

> 9-day sprint, 6 milestones, 38 bite-sized tasks. Ships v0.27 with `FEATURE_VENICE_BACKEND=false` on **Wed Jun 25 2026**. Flag flips to `true` after 24h staging soak. Demo-able at Sui Overflow (Jun 21 — partial, behind flag) and Tatum × Walrus follow-up channel.

## Sprint overview

```
Week 1 (Jun 16–22)
  Mon Jun 16  Day 1  Migration 027 + Venice attestation cache + SDK model catalog
  Tue Jun 17  Day 2  services/veniceInference.ts (Tier 3 TEE path) + smoke
  Wed Jun 18  Day 3  E2EE Tier 4 path + frontend useVeniceE2EE hook
  Thu Jun 19  Day 4  services/x402Splitter.ts + paymentGate wiring + smoke
  Fri Jun 20  Day 5  ModelPicker.tsx + VenicePrivacyBadge.tsx + seller wizard step 4
  Sat Jun 21  ◾ Sui Overflow demo day (live demo of staging-flag-on)
  Sun Jun 22  Day 6  Frontend chat surface SSE wiring + buyer model override

Week 2 (Jun 23–25)
  Mon Jun 23  Day 7  openx-mcp tools + sdk/mcp/tools.ts wiring + smoke
  Tue Jun 24  Day 8  Crypto RPC fallback in chain-relayer + media-skill composer + e2e smoke
  Wed Jun 25  Day 9  v0.27 ship (flag off) + docs + release notes + Substack #6 draft

Week 3 (Jun 26+)
  Thu Jun 26  Staging soak (24h)
  Fri Jun 27  Flip FEATURE_VENICE_BACKEND=true on prod
  Mon Jun 30  Substack #6 publishes
  Jun 30 → Jul 30  Day 1–30 KPI window
```

## 38 bite-sized tasks

### Day 1 — foundations (8 tasks)

- [ ] T1.1 Write `packages/shared/migrations/027_venice_listing_model.sql` (~50 LOC)
- [ ] T1.2 Apply migration on dev DB; verify columns present, defaults correct
- [ ] T1.3 Write `packages/api/src/services/veniceAttestationCache.ts` (~120 LOC)
- [ ] T1.4 Add `VENICE_API_KEY` + `VENICE_PLATFORM_WALLET_KEY` + 4 feature flags to `.env.example`
- [ ] T1.5 Write `packages/sdk/src/privacy/veniceModelCatalog.ts` (~150 LOC) — curated 12-model list
- [ ] T1.6 Re-export new types from `packages/sdk/src/index.ts`
- [ ] T1.7 Write unit tests for `VeniceAttestationCache.getOrFetch` — 4 cases (cache hit, cache miss, expired, nonce-mismatch reject)
- [ ] T1.8 Run `npm run sdk:build` + `npm run api:dev` → verify clean compile

### Day 2 — Venice TEE Tier 3 (5 tasks)

- [ ] T2.1 Write `packages/api/src/services/veniceInference.ts` for Tier 3 path (~200 LOC)
- [ ] T2.2 Extend `packages/api/src/services/chat.ts` switch with `case 'venice-tee'` (~40 LOC delta)
- [ ] T2.3 Add SSE streaming support to `/v3/agents/:slug/chat` route (~30 LOC delta)
- [ ] T2.4 Write `scripts/smoke-venice-tee-flow.ts` against Venice prod with test wallet (~100 LOC)
- [ ] T2.5 Run smoke; iterate until stream returns plaintext + attestation surfaces

### Day 3 — Venice E2EE Tier 4 (6 tasks)

- [ ] T3.1 Write `packages/sdk/src/privacy/veniceE2EE.ts` (~220 LOC) — encryptForVenice / decryptFromVenice / generateClientKeypair / zeroFillPrivKey
- [ ] T3.2 Extend `veniceInference.ts` with `e2ee` branch (relay-encrypted-message mode) (~80 LOC delta)
- [ ] T3.3 Write `packages/frontend/src/hooks/useVeniceE2EE.ts` (~210 LOC) — three-state hook
- [ ] T3.4 Write `packages/frontend/src/hooks/useVeniceModels.ts` (~80 LOC)
- [ ] T3.5 Write `scripts/smoke-venice-e2ee-flow.ts` (separate flag-gated)
- [ ] T3.6 Run E2EE smoke; verify ECDH shared secret correctness (server pubkey ≠ ephemeral pubkey)

### Day 4 — x402 splitter (5 tasks)

- [ ] T4.1 Write `packages/api/src/services/x402Splitter.ts` (~280 LOC)
- [ ] T4.2 Write `packages/sdk/src/payment/x402Splitter.ts` (~180 LOC) — buyer-side envelope builder
- [ ] T4.3 Extend `packages/api/src/middleware/paymentGate.ts` to detect `split` envelope hint (~60 LOC delta)
- [ ] T4.4 Extend `packages/api/src/services/paidCallLedger.ts` with `insertSplit()` (~30 LOC delta)
- [ ] T4.5 Write `scripts/smoke-x402-splitter.ts` against Base testnet — 4 cases (happy / openx-fails / venice-fails / both-fail)

### Day 5 — frontend seller side (4 tasks)

- [ ] T5.1 Write `packages/frontend/src/components/ModelPicker.tsx` (~200 LOC)
- [ ] T5.2 Write `packages/frontend/src/components/VenicePrivacyBadge.tsx` (~80 LOC)
- [ ] T5.3 Extend `packages/frontend/src/app/seller/onboard/page.tsx` step 4 with model picker (~120 LOC delta)
- [ ] T5.4 Manual QA: publish a brain with `inference_backend = 'venice-tee'` + model `tee-qwen3-5-122b-a10b`

### Day 6 — frontend buyer side (4 tasks)

- [ ] T6.1 Extend `packages/frontend/src/app/marketplace/agent/[slug]/page.tsx` with ModelPicker for buyer override (~60 LOC delta)
- [ ] T6.2 Extend `packages/frontend/src/app/chat/[agentId]/page.tsx` with SSE streaming + decryption (~110 LOC delta)
- [ ] T6.3 Wire `useVeniceE2EE` hook into chat page; auto-zero key on unmount
- [ ] T6.4 Manual QA: query published brain with custom model override; verify attestation pill, settlement summary, decryption

### Day 7 — MCP cross-marketplace (5 tasks)

- [ ] T7.1 Write `packages/openx-mcp/src/tools/veniceInference.ts` (~180 LOC)
- [ ] T7.2 Write `packages/openx-mcp/src/tools/browseVeniceModels.ts` (~90 LOC)
- [ ] T7.3 Register both tools in `packages/sdk/src/mcp/tools.ts` (~90 LOC delta)
- [ ] T7.4 Write `scripts/smoke-venice-mcp.ts`
- [ ] T7.5 Draft Venice DevRel email/X DM asking for reciprocal `openx_brain_search` listing on Venice MCP

### Day 8 — ride-along + e2e (4 tasks)

- [ ] T8.1 Extend `packages/worker/src/jobs/chain-relayer.ts` with Venice Crypto RPC fallback (~70 LOC delta)
- [ ] T8.2 Extend `packages/sdk/src/manifest/skillTemplates.ts` with `media-skill` template (~60 LOC delta)
- [ ] T8.3 Write `packages/frontend/src/components/MediaSkillComposer.tsx` (~150 LOC)
- [ ] T8.4 Write `scripts/smoke-media-skill-publish.ts`

### Day 9 — ship (3 tasks)

- [ ] T9.1 Run all 5 smoke scripts in CI; assert green
- [ ] T9.2 Update `docs/PROJECT_CONTEXT.md` with the new lifecycle table rows (one §"Venice integration v0.27")
- [ ] T9.3 Tag v0.27, draft GitHub release notes, push staging deploy with `FEATURE_VENICE_BACKEND=false`; flip to `true` 24h later

## Coordination tracks (parallel to engineering)

### BD pipeline

- **D-1 to D+0** Draft warm-intro email to Venice DevRel referencing the Phala-Phala composition; include the staging URL after staging deploy.
- **D+1** Same email to Phala Confidential AI Cloud team — they have direct incentive to amplify a Phala-on-Phala composition.
- **D+3** X / Substack #6 announcement post: *"OpenX × Venice — the first marketplace where you pick the model AND the prompt is end-to-end encrypted into the enclave."*
- **D+7** Light follow-up to Venice DevRel + Phala BD with traction metrics (queries, attestation count, GMV).
- **D+14** Apply for Phala Confidential AI Cloud Showcase listing; submit to Venice DevRel for partner showcase.
- **D+30** Substack post #7 with first 30 days of traction.
- **D+60** Pitch enterprise discovery call to first Tier-2 enterprise lead found through Venice's outbound (e.g., a regulated industries case-study).

### Documentation track

| Doc | Day | Audience |
|---|---|---|
| `docs/PROJECT_CONTEXT.md` lifecycle update | D+9 | Internal/AI agents |
| README on `packages/openx-mcp/` for new tools | D+9 | MCP devs |
| Substack #6 — *Venice on OpenX: pick any model, encrypted into Phala* | D+10 | Public |
| `docs/runbooks/VENICE_ROLLOUT.md` (rollback playbook + ops dashboard pointers) | D+10 | Internal ops |
| Substack #7 — Day-30 retro | D+30 | Public + investors |

## Critical-path dependency graph

```
T1.1  →  T1.2  →  (T1.3 || T1.4 || T1.5 || T1.6) →  T1.7 → T1.8
                       │                                  │
                       ▼                                  ▼
                   T2.1 →  T2.2 →  T2.3 →  T2.4 →  T2.5
                       │                            │
                       ▼                            ▼
                   T3.1 →  T3.2 →  T3.3            T3.5 → T3.6
                                       │
                                       ▼
                                   T4.1 →  T4.2 →  T4.3 →  T4.4 → T4.5
                                                                     │
                                                                     ▼
                                                                 T5.1 → T5.2 → T5.3 → T5.4
                                                                                         │
                                                                                         ▼
                                                                                     T6.1 → T6.2 → T6.3 → T6.4
                                                                                                              │
                                                                                                              ▼
                                                                                                          T7.* + T8.* (parallel)
                                                                                                              │
                                                                                                              ▼
                                                                                                          T9.1 → T9.2 → T9.3
```

Bottlenecks:
- T1.7 unit tests block T2.x (8h critical path)
- T4.5 splitter smoke blocks T5.x (no useful frontend without splitter)
- T6.x browser-side ECDH is the riskiest path (E2EE math); buffer extra ~3h here

## Engineering buffer

Total task estimate: 63h.
Calendar slack: 9 days × 8.3h/day = 75h target.
Buffer: 12h (16%).

If buffer consumed:
- D+10 ship slips to D+11 (Thu Jun 26)
- Sui Overflow demo on D+5 (Sat Jun 21) reverts to "preview only" — flagged in advance.
- Venice DevRel email sends on schedule regardless of code completion.

## KPI dashboard (after ship)

| Metric | Day 30 target | Day 60 target | Day 90 target |
|---|---|---|---|
| Brains using Venice backend | 5 | 25 | 100 |
| Buyer queries via `tee-*` | 100 | 1k | 10k |
| Buyer queries via `e2ee-*` | 10 | 100 | 1k |
| GMV through unified x402 | $50 | $1k | $10k |
| Attestation verifications | ≥99% pass | ≥99.5% | ≥99.9% |
| Mean settlement latency | <2.5s | <2s | <1.5s |
| Discord/X mentions citing the integration | 2 | 20 | 100 |
| Venice/Phala DevRel co-marketing | 0 | 1 | 3 |
| Tier-3 grant or partner intro | 0 | 1 in pipeline | 1 closed |

## Grant/partner pipeline (90-day weighted ~$70K)

| Target | Ask | Window | Probability | Weighted |
|---|---|---|---|---|
| Phala Confidential AI Cloud Showcase grant | $10–25K | D+14 submit | 50% | $9K |
| Venice DevRel reference-implementation badge + co-marketing | $0 + amplification | D+7 ask | 60% | (in-kind) |
| Sui Overflow Walrus track ($70K pool) | $10K | D+5 demo, D+11 submit | 30% | $3K |
| Apple PCC reference architecture pitch (cold ask) | none, in-kind | D+30 | 5% | (in-kind) |
| Anthropic / OpenAI marketplace co-marketing (cold ask) | none, in-kind | D+45 | 10% | (in-kind) |
| Enterprise Tier-2 discovery call ($2-10k/mo concierge) | $5K MRR | D+60 | 25% | $30K (annualized) |
| Cross-product: n-payment v0.27 grant overlap | $5K | D+30 | 40% | $2K |
| Substack ad sponsorship for #6 + #7 | $0–5K | D+10 | 20% | $1K |
| **Total weighted** | | | | **~$45K cash + sizeable in-kind** |
| Day-90 cash floor | | | | **$15K (Phala + Sui Overflow + ad)** |

## Rollback plan

Single switch: `FEATURE_VENICE_BACKEND=false`.

When flipped:
- All `inference_backend != 'phala'` listings degrade to use Phala TEE silently.
- ModelPicker UI hidden.
- MCP tools `openx_venice_*` return `-32601 method not found`.
- Crypto RPC fallback disabled in `chain-relayer.ts`.
- Migration 027 stays applied (additive only; no schema removed).

Rollback time: <30s. No data loss.

## Communication plan

| Channel | When | Message |
|---|---|---|
| Internal Notion (N-Payment Solution page) | D-3 | "v0.27 sprint plan locked; flag off by default" |
| OpenX repo CHANGELOG | D+9 | Full feature list with feature-flag hint |
| GitHub release notes | D+9 | Same + smoke tests |
| Substack #6 | D+10 | Public announcement |
| X (@phamnim) | D+10, D+11 | Thread: 1) what shipped, 2) wire-protocol diagram, 3) buyer flow GIF |
| Discord (Phala + Venice) | D+10 | Cross-post the Substack |
| Notion bd-team workspace | D+10 | Update top-index README |
