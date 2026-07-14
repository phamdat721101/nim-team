# 01 — Source-code context for OpenX as of 2026-06-22

> All claims in this document are grounded in `/Users/phamdat/privacy/fhe-ai-context/docs/PROJECT_CONTEXT.md` (37K Jun 15) and `/Users/phamdat/privacy/fhe-ai-context/docs/audits/AGENT_WORKSPACE_AUDIT.md` (25K Jun 15). No claims here are projected from older sessions — all 11 prior OpenX research sessions predate the Jun 10-14 Sui-removal relaunch and are NOT load-bearing for what's currently in production.

## The single most important fact

**OpenX is single-stack** (Arbitrum Sepolia + Fhenix CoFHE + Phala TEE + x402 USDC on Base + Privy embedded wallet) as of Jun 22, 2026. The Sui + Walrus + Seal + MemWal trustless tier described in PRD-14/15/16 and in the 2026-06-04 + 2026-06-09 + 2026-06-10 research sessions **was removed** between Jun 10 and Jun 14. The removal is documented in audit fix #4 (Jun 15) which uses the phrase *"Sui-removal relaunch"*.

This means any plan that ships against OpenX today must work inside:
- ONE chain for contracts (Arbitrum Sepolia)
- ONE chain for payment settlement (Base, for x402 USDC)
- ONE privacy primitive (Fhenix CoFHE — FHE-wrapped symmetric key custody)
- ONE inference TEE (Phala — Bedrock as fallback only)
- ONE wallet vendor (Privy embedded MPC + MetaMask + wagmi for power users)

If any of those expand back to multi-stack, a follow-up session at that point — but not in this one.

## Live web routes (12 surfaces shipped)

From PROJECT_CONTEXT.md lifecycle table:

| # | Route | What | Buyer-side / Seller-side |
|---|-------|------|--------------------------|
| 1 | `/` | Landing, USP-first hero | both |
| 2 | `/brain` | Publish + manage knowledge | seller |
| 3 | `/marketplace` | Browse + chat with published brains | buyer |
| 4 | `/studio` | Agent builder (wraps a brain in an x402-priced agent) | seller |
| 5 | `/chat/[agentId]` | TEE-attested chat per agent | buyer + owner debug |
| 6 | `/settings` | Wallet + permits + networks | both |
| 7 | `/launch` | Publish wizard wraps `/brain` | seller |
| 8 | `/bundles/[id]` | Multi-skill agent bundles (v3) | both |
| 9 | `/docs` | Static onboarding docs + onboard-permit minter | seller |
| 10 | `/agent/[id]` | Detail bento (PRD-E shipped) — buyer-focused | buyer + owner |
| 11 | `/agent/[id]/run` | Workspace — task params + 50 MB upload + tiered free/paid + TX history | buyer |
| 12 | `/agent/[id]/integrate` | AI-integrator hero — curl, prompt, bundle JSON, agent.json, FAQ | AI buyer |

## Live API surfaces (`packages/api/src/routes/`)

| Surface | Path | Stage |
|---------|------|-------|
| brains | `routes/brains.ts` | shipped — brain CRUD, search, earnings |
| upload | `routes/upload.ts` | shipped — wallet-auth ingestion |
| openapi | `routes/openapi.ts` | shipped — `x-price-usdc`, `x-kya-required`, `x-attestation-providers` |
| v2 | `routes/v2.ts` | shipped — opaque `/v2/upload` + `/v2/inference` |
| v3 | `routes/v3.ts` | shipped — agentic-marketplace internal API |
| v3-marketplace | `routes/v3-marketplace.ts` | shipped — seller publish + listings (v2 flag-gated additions) |
| v1Public | `routes/v1Public.ts` | shipped — buyer paywall, n-payment middleware + fherc20Verifier |
| chat (legacy) | `routes/chat.ts` | shipped — 308 redirects to `/v2/inference` |
| subscribe | `routes/subscribe.ts` | parked — `SubscriptionControllerV2` is a v2 artifact |

## Live API services (`packages/api/src/services/`)

| Service | Stage |
|---------|-------|
| `paymentGate.ts` (`/v3` paywall) | shipped — 402 multi-rail (x402 / mpp / sui_usdc) — Sui hint preserved in code |
| `paywall.ts` (legacy) | parked — superseded by `paymentGate.ts` + `v1Public.ts` |
| `agent-kya.ts` | shipped — ERC-8004 KYA header parser |
| `auth.ts` middleware | shipped — wallet-address auth + permit cache + PUBLIC_PATHS regex allowlist |
| `paidCallLedger.ts` | shipped — one insertion point for `paid_calls`; idempotent on `(network, tx_hash)` |
| `fherc20Verifier.ts` | shipped — on-chain verification of `WrappedStablecoin.Transfer` events (Note: WrappedStablecoin itself is parked) |
| `cognitiveMemoryService.ts` | shipped — L1/L2/L3 memory consolidator, Postgres-backed |
| `bundleService.ts` | shipped — issues + verifies signed BundlePrompt manifests |
| `discoveryService.ts` | shipped — LLM-ranked concierge (Bedrock Claude → OpenAI fallback → TF-IDF floor); 60s in-memory corpus cache, capped at 50 agents; toggleable via `OPENX_DISCOVERY_LLM` |
| `hostedRunner.ts` | shipped — server-side bundle execution |
| `agentLinkOracle.ts` | shipped — EVM↔Sui canonical agent identity registry (vestigial; Sui half disabled) |
| `demo-agent.ts` | shipped — seeds first earning event for new brains |
| `chat.ts` (LLM gateway) | shipped — Phala TEE primary, Bedrock Claude fallback |
| `knowledge-ingest.ts` | shipped — encrypted-chunk ingestion + retrieval |
| `sellerPublishService.ts` | shipped — atomic publish (brain + agent), upsert agent if exists (Jun 15 fix #5), free-slug resolver (Jun 15 fix #4) |
| `chainOpsQueue.ts` | shipped — relayer drain queue for gasless onboarding (PRD-19, Jun 10) |

## Smart contracts (`packages/contracts/contracts/`)

| Contract | Stage | Address (Arbitrum Sepolia) |
|----------|-------|---------------------------|
| **BrainKeyVaultV2** | shipped | `0x9a6BcBea6De59FE19d7d1648EFb3F1Ee36331156` |
| **KnowledgeBaseRegistryV2** | shipped | `0x97878Cb32C6c8A56e0604218C41C683a94CD075e` |
| SubscriptionControllerV2 | shipped (deprecated) | `0x648d6b39360A53f604f9e808721eB7d780AabcA3` |
| AgentRegistry | shipped | (in v2 deploy bundle) |
| AIContextManager | shipped | — |
| AIMemoryStore | shipped | — |
| WrappedStablecoin | **stub** (compiled, deploy script exists, never deployed) | TBD |
| AgentBilling | **stub** (compiled, never deployed) | TBD |
| SettlementLedger | **stub** (compiled, never deployed) | TBD |
| EncryptedPaymentToken | parked | — |
| AgentSkillVault | parked | — |
| EncryptedPricer | parked | — |
| PrivPayGateway | parked | — |
| SkillRegistry / SkillAccessController | parked | — |

The 3 stub contracts (WrappedStablecoin, AgentBilling, SettlementLedger) are gated behind `FEATURE_FHE_PAY=false`. The 100-users plan does **not** require their deployment.

## SDK packages (`packages/sdk/src/`)

| Module | Stage | Used by 100-users plan? |
|--------|-------|------------------------|
| `client/cofheClient.ts` | shipped — singleton CoFHE client | yes (existing flow) |
| `client/chains.ts` | shipped — Arbitrum Sepolia + Base Sepolia + Sui chain configs (Sui half dormant) | partial |
| `context/*` | shipped — encrypted user-context CRUD via CoFHE | yes |
| `memory/*` | shipped — encrypted memory + permit-decrypt helpers | yes |
| `permits/*` | shipped — FHE permit create / import / revoke | yes |
| `cognitive/*` | shipped — L1/L2/L3 memory schema | yes |
| `payment/payRouter.ts` | shipped — rail dispatcher (x402 / mpp / sui-usdc) | yes |
| `payment/fherc20Adapter.ts` | shipped — FHERC20 client adapter | no (FHE_PAY off) |
| `payment/encryptPayment.ts` | shipped — encrypted payment field utils | no |
| `bundle/BundleRunner.ts` | shipped — client-side bundle executor | partial |
| `brain/*` | shipped — typed brain client + multi-tier migration | yes |
| `mcp/tools.ts` | shipped — 4 MCP tools | yes (critical for distribution) |
| `manifest/index.ts` | shipped — 5 workflow + 2 skill YAML templates inlined | yes (PRD-15 flag) |
| `privacy/types.ts` | shipped — `PrivacyConfig`, `PaymentEvent`, `SealedPaymentEvent` | yes |
| `privacy/metadataFilter.ts` | shipped — regex-based PII redaction | yes |
| `privacy/contextSeal.ts` | shipped — CoFHE-seals `PaymentEvent` for analytics | yes |
| `privacy/networkDetect.ts` | shipped — pure chain-id → mode helper (v2 flag) | partial |
| `privacy/privacyModeRouter.ts` | shipped — SOLID router (constructor-injected adapters) | partial |
| `private-adapter.ts` | PRD-only — wraps any `PaymentAdapter` with metadata filter + context seal | no |
| `permits/createPermit.ts` mintOnboardPermit | shipped (PRD-18) — scoped child-permit for onboarding | yes |

## Frontend packages (`packages/frontend/src/`)

| Module | Stage |
|--------|-------|
| `app/page.tsx` (landing) | shipped |
| `app/brain/*` | shipped — publish + manage |
| `app/marketplace/*` | shipped — browse |
| `app/marketplace/workflow/[slug]/*` | shipped (v2 flag-gated) — workflow buyer detail |
| `app/chat/[agentId]/*` | shipped — per-agent chat with paywall integration |
| `app/studio/*` | shipped — Creator|User toggle, archived section, "Hide all" CTA (Jun 14 PRD-21) |
| `app/settings/*` | shipped — wallet + networks + permits |
| `app/seller/onboard/*` | shipped — 3-step v1 wizard live; 5-step v2 wizard exists but flag-gated |
| `app/seller/onboard/composers/WorkflowComposer.tsx` | shipped (flag-gated) |
| `app/seller/onboard/composers/SkillComposer.tsx` | shipped (flag-gated) |
| `app/dashboard/page.tsx` | shipped — seller earnings section (flag-gated section for v2) |
| `app/agent/[id]/page.tsx` | shipped (PRD-E) — bento layout with owner-aware sidebar (Jun 15 fix #1) |
| `app/agent/[id]/run/page.tsx` | shipped (PRD-E) — workspace |
| `app/agent/[id]/integrate/page.tsx` | shipped (PRD-E) — AI integrator hero |
| `app/docs/page.tsx` | shipped — single canonical prompt + 3 host configs (Claude / Cursor / curl) + Section B "Mint your onboard token" |
| `hooks/useChat.ts` | shipped — chat hook with 402 awareness |
| `hooks/usePermit.ts` | shipped — FHE permit lifecycle |
| `hooks/useFherc20Pay.ts` | shipped — silent CoFHE encrypt + WrappedStablecoin transfer (parked path) |
| `hooks/useUsdcBalance.ts` | shipped — plaintext USDC balance |
| `hooks/useAgentBilling.ts` | shipped — top-up + balance for AgentBilling (parked path) |
| `hooks/usePayments.ts` | shipped — rail picker |
| `hooks/useConnectedPrivacyMode.ts` | shipped (v2 flag) — reads `useNetwork`, projects mode |
| `components/PublishWizard.tsx` | shipped (legacy v1) — preserved one release cycle, source untouched |
| `components/PublishDraftDialog.tsx` (inline in `/agent/[id]/page.tsx`) | shipped Jun 15 fix #3 — popup-confirm 4-field draft publish |
| `components/MarketplaceCard.tsx` | shipped — domain chip + verification_tier badge |
| `components/PrivacyBadge.tsx` | shipped (v2 flag) |
| `components/WorkflowDagViz.tsx` | shipped (v2 flag) — custom SVG horizontal flow chart |
| `components/AgentRecentCalls.tsx` | shipped (PRD-E) — public TX feed, 15s polling |

## MCP server (`packages/openx-mcp/src/`)

| Tool | Stage | What |
|------|-------|------|
| `openx_marketplace_search` | shipped — free | LLM concierge → ranked agents |
| `openx_agent_invoke` | shipped — paid (-32402 envelope) | Invoke a paid agent via x402 USDC |
| `openx_workflow_run` | shipped (v2 flag-gated) — paid | Run a workflow listing |
| `openx_seller_publish` | shipped (PRD-18) — free | Publish an agent with an onboard permit |

## Migrations status

Latest in `packages/shared/migrations/`: **028_agent_archive.sql** (Jun 14, PRD-21).

Notable recent migrations:
- 023 — seller-first marketplace v1 (`domain`, `short_description`, `verification_tier`, `manifest_yaml`, `manifest_hash` on `agents`)
- 024 — seller-first marketplace v2 (sellers table + agent extensions: `seller_id`, `kind`, `workflow_ref`, `privacy_mode`, `privacy_source`, `connected_chain_id`)
- 025 — `onboard_permits_spent` table (PRD-18 idempotent onboarding)
- 026 — `chain_ops_queue` (PRD-19 gasless relayer drain queue)
- 027 — Venice listing model (PRD-only, never applied per Venice deferral)
- 028 — `agent_archive` (`agents.archived_at` + 2 partial indexes, PRD-21)

Next migration the 100-users plan will write: **029 — job_posts + job_bids** (PRD-22 in this session).

## Feature flags as of Jun 22

From `.env.example` and PROJECT_CONTEXT.md:

| Flag | Default | What controls |
|------|---------|---------------|
| `FEATURE_MARKETPLACE_V1` | true | UI-gates the v1 seller wizard (always-mounted backend) |
| `FEATURE_MARKETPLACE_V1_SELLER_FIRST` | **false** | Gates v2 5-step wizard, workflow listings, network-aware privacy router |
| `FEATURE_PERMIT_AUTH` | **false** | Single-route gate on `/v3/marketplace/seller/publish`; requires migration 025 applied |
| `FEATURE_GASLESS_ONBOARD` | true (in prod per audit) | Master flag for PRD-19 — chain_ops_queue worker + onchain-status endpoint + soft-show wallet pill |
| `FEATURE_FHE_PAY` | **false** | Master flag for FHE-Pay v4 (WrappedStablecoin + AgentBilling + SettlementLedger + /v4 routes + freemium gate) |
| `OPENX_DISCOVERY_LLM` | (toggle) | discoveryService LLM concierge on/off |
| `MEMWAL_PEERDEP_ENABLED` | false | MemWal adapter (now vestigial; Sui half disabled) |
| `SMOKE_PERMIT` | (smoke test) | gates the smoke-marketplace-seller-flow permit assertions |
| `SMOKE_RELAYER` | (smoke test) | gates the relayer-confirm assertion (90s wait) |

## Smoke tests (`scripts/`)

| Smoke | Run command | What |
|-------|-------------|------|
| `smoke-workspace-e2e.ts` | `npm run smoke:workspace` | PRD-E flow: detail bento → workspace upload → /try paid → /buyer/me/tasks |
| `smoke-marketplace-seller-flow.ts` | `npm run smoke:marketplace-seller-flow` | publish → list → discover → 402 loop; archive → restore; permit + relayer assertions |
| `smoke-marketplace-seller-first.ts` | `npm run smoke:marketplace-seller-first` | (v2 flag) publish API + workflow + dashboard + recall |
| `smoke-translator-e2e.ts` | (added Jun 14) | EN→VI translator lighthouse demo |
| `smoke-cognitive-l4-l5.ts` | — | L4 + L5 memory consolidation (uses MemWal stubs; runs but doesn't gate Sui) |
| `smoke-workflow-runner.ts` | `npm run smoke:workflow-runner` | (v2 flag) 4-step types: skill / brain_ask / procedure / transform |
| `smoke-marketing-workflow.ts` | `npm run smoke:marketing-workflow` | (v2 flag) 7-step marketing pipeline; $0.90 cumulative cost, 7 attestations |
| `smoke-x402.ts` | — | x402 payment rail smoke |
| `smoke-fhenix-onboard.ts` | — | Fhenix CoFHE onboarding smoke |

## Production deployment

- API hostname: `https://13-229-63-192.sslip.io`
- Built via `Dockerfile.frontend` + `Dockerfile.agent` + `docker-compose.yml`
- Caddy reverse-proxy (`Caddyfile`)
- Relayer wallet: `RELAYER_PRIVATE_KEY` (falls back to `DEPLOYER_PRIVATE_KEY`); balance threshold 0.005 ETH for gasless onboarding drain
- Slack alerts: `SLACK_ALERTS_WEBHOOK` (once-per-hour low-balance alert)

## What the recent Jun 15 fixes solved

5 post-ship regression fixes shipped in one day:

| Fix | What broke | What landed |
|-----|-----------|-------------|
| #1 | Owner couldn't publish — clicking publish moved to `/agent/[id]` without a publish button | Owner-aware sidebar (3-way switch: owner-draft / owner-published / anyone-else) + return-URL flow back to detail page |
| #2 | `/v4/cognitive/brain/:id/snapshot` 401 anon → public detail page can't render | Added `/cognitive/brain/:id/snapshot` + `/agents/:id/recent-calls` to PUBLIC_PATHS regex |
| #3 | Publish wizard always created NEW brain (orphaned drafts) | `existing_brain_id?: number` on `SellerPublishInput`; UPDATE branch reuses existing draft brain |
| #4 (the Sui-removal cue) | Studio "✓ Published" vs detail-page DRAFT divergence | Studio key changed from `a.published` (legacy bool) to `a.slug` (real "has agent row"); slug auto-suffix scoped to INSERT branch |
| #5 | Publish creates a new agent every retry (23 hidden assistants) | True UPSERT in `sellerPublishService.publish()` — detect existing live agent for this brain; UPDATE if found, INSERT new with auto-suffix if not |

All 5 fixes are in production. The deployed API at `13-229-63-192.sslip.io` reportedly still ran pre-fix code as of Jun 15; assume current-week deploys have caught up.

## What the 100-users plan adds to this substrate

A single new migration (029), a new sub-router (`routes/jobs.ts`), 4 new endpoints, 2 new web routes (`/marketplace/jobs` + `/marketplace/jobs/[id]`), and no contract changes. Full source-grounded delta detailed in `06-first-100-users-plan.md` PRD-22 section.

## Cross-references

- PROJECT_CONTEXT canonical: `/Users/phamdat/privacy/fhe-ai-context/docs/PROJECT_CONTEXT.md` (37K Jun 15)
- AGENT_WORKSPACE_AUDIT canonical: `/Users/phamdat/privacy/fhe-ai-context/docs/audits/AGENT_WORKSPACE_AUDIT.md` (25K Jun 15)
- Marketing-7-step lighthouse smoke: `/Users/phamdat/privacy/fhe-ai-context/scripts/smoke-marketing-workflow.ts` (Jun 06)
- Translator lighthouse smoke: `/Users/phamdat/privacy/fhe-ai-context/scripts/smoke-translator-e2e.ts` (Jun 14)
- v1 marketplace seller PRDs: `/Users/phamdat/privacy/fhe-ai-context/docs/prd/PRD-A-contracts.md` through `PRD-E-agent-workspace.md`
- Pitch deck (latest, agentic-only): `/Users/phamdat/privacy/fhe-ai-context/docs/pitch/` (6 files, Jun 04)
