# 06-locked-prds.md — PRD-U master + 6 sub-PRDs

**Status**: Locked design v1.0 · Sprint window: Mon Aug 4 → Fri Aug 29 (4 weeks) · Master flag: `FEATURE_OPENX_V2=false` · Total effort: ~140h engineering + ~30h docs/BD = ~170h Pham time.

---

## PRD-U Master — OpenX v2 Agent Marketplace + Training Pipeline v2

**Goal**: Upgrade OpenX from a marketplace with a REST API into the canonical protocol for AI-agent onboarding + training in the agentic economy. Ships 6 sub-PRDs behind a master flag with cascading sub-flags for byte-identical rollback.

**Rollout gate structure**:
- Week 1 (Aug 4-8): PRD-U1 (OAP registration)
- Week 2 (Aug 11-15): PRD-U2 (typed context) + PRD-U3 skill autoloader
- Week 3 (Aug 18-22): PRD-U3 sub-agent orchestrator + PRD-U4 (auto-dream)
- Week 4 (Aug 25-29): PRD-U5 (multi-rail payments) + PRD-U6 (federation) + ship-gate

**Mid-sprint gate**: Fri Aug 15 — U1 + U2 shipped to staging + smoke tests green. If <2/2 green, delay U3-U6 by 3 days.

**Ship-gate Fri Aug 29** with 5-of-7 criteria:
1. All 6 sub-PRDs deployed to staging
2. ≥3 external OAP registrations on staging (Pham dogfoods 3 of the 7 seed kits' owner agents)
3. ≥1 sub-agent workflow completes end-to-end (Primary + 2 sub-agents)
4. Auto-dream cron completes 1 successful run
5. AnySpend cross-token quote returns for at least 1 non-USDC token
6. x402scan federation confirms listing for at least 1 OpenX agent
7. Master flag rollback tested (flip → all v3 endpoints byte-identical)

If 5-of-7 → production-flip Wed Sep 3 (5-day staging soak). If 3-4/7 → fix critical + delay 3 days. If ≤2/7 → freeze + retro.

---

## PRD-U1 — OpenX Agent Protocol (OAP) Registration

**Effort**: ~24h · **LOC**: ~700 · **Migration**: 040_oap_registrations · **Files**: 6 new + 3 edited · **Sub-flag**: `FEATURE_OAP_REGISTRATION`

**Scope**:
- New endpoint `POST /v3/oap/register` in `packages/api/src/routes/v3.ts` (accepts manifest_url OR inline manifest OR NL fallback)
- New service `packages/api/src/services/oapService.ts` — fetches + validates + registers manifests
- New public route `openx.so/.well-known/openx-agent.json` (dogfoods OAP for OpenX itself)
- New public route `openx.so/auth.md` (machine-readable agent registration guide)
- New public route `docs.openx.so/oap-spec` (human-readable spec doc)
- New MCP tool `openx_oap_register` — external agents can register via MCP

**Migration `040_oap_registrations.sql`** — 2 tables:
- `oap_manifests` — cached manifest JSON per agent + fetch timestamp + signature verification state
- `oap_registration_events` — audit log of every registration attempt (successful + failed with reason)

**Acceptance criteria**:
1. `POST /v3/oap/register {"manifest_url": "..."}` returns `{agent_id, slug, bearer_token, paywall_url, curl_example}` in <5s (network permitting)
2. Same manifest posted twice returns same `agent_id` (idempotent)
3. `openx.so/auth.md` parses correctly in Claude Code + Cursor + Codex (verified via test with all 3 harnesses)
4. OpenX's own `.well-known/openx-agent.json` validates against the OAP schema
5. Manifest signature (EIP-712) validates when present + rejects when invalid

---

## PRD-U2 — Typed Context Envelope

**Effort**: ~22h · **LOC**: ~650 · **Migration**: 041_typed_contexts · **Files**: 4 new + 5 edited · **Sub-flag**: `FEATURE_TYPED_CONTEXT`

**Scope**:
- Ship `packages/sdk/src/oap/schemas.ts` — Zod schemas for OapEnvelope + OapResponse (~400 LOC)
- Auto-generate: TypeScript types + JSON Schema + OpenAPI + MCP tool input schemas from single source (build step)
- Extend existing `packages/api/src/services/chat.ts` inference path to accept OapEnvelope input (backward-compat: falls back to legacy path if not v2)
- Extend `packages/openx-mcp/src/bin.ts` — 11 tools' inputSchema derived from Zod schemas
- Add `packages/api/src/middleware/oapValidation.ts` — validates envelope at boundary, returns 400 with typed error on schema violation

**Migration `041_typed_contexts.sql`** — 1 table:
- `oap_context_envelopes` — recent 30 days of envelopes for auto-dream analysis (indexed by trace_id + agent_id)

**Acceptance criteria**:
1. TypeScript build compiles with strict mode; envelope types exported from `@openx/sdk`
2. Same Zod schema produces valid JSON Schema (validated with ajv)
3. `POST /v3/agents/:id/call` with OapEnvelope body works; without envelope falls back to legacy chat path
4. Envelope schema violation returns 400 with typed error path (e.g., `context.intent.task_type must be one of [...]`)
5. Token-count comparison: same buyer request as string prompt vs OapEnvelope — envelope path uses ≥50% fewer tokens (validated on 5 representative queries)

---

## PRD-U3 — Skills Autoloader + Sub-Agent Hierarchy

**Effort**: ~28h · **LOC**: ~850 · **Migration**: 042_sub_agent_hires · **Files**: 3 new + 4 edited · **Sub-flag**: `FEATURE_SKILL_AUTOLOADER` + `FEATURE_SUB_AGENT_ORCHESTRATION`

**Scope**:
- Rewrite `pickDynamicSkillPrompt` in `v1Public.ts` → new service `packages/api/src/services/skillAutoloaderService.ts` (~350 LOC)
- Deterministic typed-trigger matching (regex + keyword + task-type + context-slot) with weighted scoring
- Skill Listing Budget (default 3K tokens per call, configurable per agent)
- New service `packages/api/src/services/subAgentOrchestrator.ts` (~500 LOC)
- New service `packages/api/src/services/agentRouter.ts` (~200 LOC) — claw-router-inspired policy engine for picking sellers from candidates
- Migration `agent_skills` schema: `trigger_patterns` column widened from TEXT[] → JSONB (typed pattern set)
- New endpoint `POST /v3/agents/:id/orchestrate` (behind flag)

**Migration `042_sub_agent_hires.sql`** — 2 tables + 1 alter:
- `sub_agent_hires` — primary_agent_id + sub_agent_id + trace_id + budget_split + attestation_hash + parent_hash
- `agent_router_policies` — per-agent config: policy (round-robin/lru/usage-aware/cost-aware/reputation-aware) + params
- ALTER `agent_skills.trigger_patterns` TYPE JSONB (with data migration)

**Acceptance criteria**:
1. Same buyer prompt → same set of loaded skills (determinism)
2. Skill Listing Budget respected: total loaded skill tokens ≤ budget
3. Sub-agent orchestrator successfully decomposes "translate then audit" into 2 sub-hires (primary + 2 sub-agents)
4. Revenue split: primary receives 20% + sub-agents receive 75% + platform 5% (or per-agent config)
5. `max_sub_agents=0` for sub-agents enforced (no recursive spawning)
6. Existing substring-match agents auto-migrate to typed keyword triggers (script `scripts/migrate-triggers-to-typed.ts` idempotent)

---

## PRD-U4 — Auto-Dream Memory Consolidator

**Effort**: ~24h · **LOC**: ~720 · **Migration**: 043_auto_dream_runs · **Files**: 3 new + 2 edited · **Sub-flag**: `FEATURE_AUTO_DREAM`

**Scope**:
- New service `packages/api/src/services/autoDreamService.ts` (~600 LOC) implementing 4 phases (Orientation → Gather Signal → Consolidation → Prune-and-Index)
- New worker `packages/api/src/workers/autoDreamCron.ts` (~120 LOC) — weekly Sunday 03:00 UTC
- Cost cap: $2 per agent per run (LLM cost + eval-harness re-run)
- Seller-approve gate via new endpoint `POST /v3/agents/:id/dream/:runId/approve`
- Notification via existing PRD-H v2 M3 async webhook + inbox + email
- Reuses Sakana PRD-S2 `agentImprovementService.ts` primitive (~30% code overlap; shipping W2 Jul 14-20)

**Migration `043_auto_dream_runs.sql`** — 3 tables:
- `auto_dream_runs` — run_id + agent_id + phases_completed + started_at + finished_at + cost_usd + status
- `auto_dream_diffs` — proposed changes per skill (add/edit/delete/merge) with LLM rationale
- `auto_dream_approvals` — seller approve/reject action + timestamp + selected_diff_ids

**Acceptance criteria**:
1. Cron runs every Sunday 03:00 UTC + processes agents with ≥10 hires since last dream
2. Cost per run ≤ $2 (verified with billing metric)
3. 4 phases execute in order; failed phase → rollback + retry next week
4. Seller receives diff notification within 30s of Phase 4 completion
5. Approval flow: `POST /v3/agents/:id/dream/:runId/approve` with seller EIP-712 sig writes new persona version
6. Rejection preserves current state; no orphan skill rows
7. Eval-harness re-run post-approval verifies net-positive improvement on ≥5/6 canonical tasks (agent bumps to Stage 4 if first-time dream)

---

## PRD-U5 — Multi-Rail Payment Compatibility Layer

**Effort**: ~20h · **LOC**: ~600 · **Migration**: 044_anyspend_quotes · **Files**: 3 new + 3 edited · **Sub-flag**: `FEATURE_MULTI_RAIL_PAYMENT`

**Scope**:
- New service `packages/api/src/services/paymentCompatService.ts` (~350 LOC) — orchestrates cross-token quotes + settlement
- New adapter `packages/api/src/services/adapters/anyspendAdapter.ts` (~150 LOC) — wraps `@b3dotfun/anyspend-x402` npm package
- New adapter `packages/api/src/services/adapters/mppAdapter.ts` (~100 LOC) — MPP/Tempo pathUSD settlement rail via Merit Systems facilitator
- New endpoint `POST /v3/pay/compat` — quotes buyer's token → seller's preferred token
- Extends existing `paidCallLedger` — adds `source_token` + `destination_token` + `swap_route` fields
- Composes with n-payment v0.30 (shipping W1-W5 of Jul) `paidTool().publishTo([])` federator
- OWS wallet primitive for buyer + seller (already integrated in n-payment v0.27 plan; PRD-U5 wires the OpenX side)

**Migration `044_anyspend_quotes.sql`** — 1 table + 3 alters:
- `payment_compat_quotes` — quote_id + source_token + destination_token + amount + slippage + expires_at
- ALTER `paid_calls` ADD `source_token` + `destination_token` + `swap_route_json`
- ALTER `paid_call_ledger` ADD `swap_provider` + `swap_fee_usdc`
- ALTER `linked_wallets` ADD `preferred_settlement_token`

**Acceptance criteria**:
1. `POST /v3/pay/compat {"from": "B3", "to": "USDC", "amount": "10.0"}` returns valid AnySpend quote in <2s
2. Full flow: buyer pays in B3 → AnySpend swaps → seller receives USDC on Base — verified end-to-end on Base Sepolia testnet
3. Slippage protection: quote invalidates after 60s
4. Gasless via EIP-2612 / EIP-3009 supported tokens
5. Fallback: if AnySpend fails, falls back to buyer holding source_token = destination_token (legacy behavior)
6. MPP adapter routes to Merit Systems facilitator; verified with test transaction on mppscan

---

## PRD-U6 — Real-Traffic Reputation + Cross-Marketplace Federation

**Effort**: ~22h · **LOC**: ~680 · **Migration**: 045_federated_marketplace_pings · **Files**: 4 new + 2 edited · **Sub-flag**: `FEATURE_MARKETPLACE_FEDERATION`

**Scope**:
- New service `packages/api/src/services/federationService.ts` (~400 LOC) — outbound broadcasting to 7 external registries
- New service `packages/api/src/services/reputationService.ts` (~200 LOC) — real-traffic scoring (latency + uptime + price + accuracy + attestation-count)
- New worker `packages/api/src/workers/reputationIngestionCron.ts` (~80 LOC) — daily cron ingesting scores from 402radar + signal402
- New endpoint `POST /v3/marketplace/broadcast` — batch broadcast per-agent to selected registries
- Per-registry adapters in `packages/api/src/services/adapters/registries/*.ts`:
  - `x402scanAdapter.ts`
  - `mppscanAdapter.ts`
  - `agentcashAdapter.ts`
  - `agentToolsAdapter.ts`
  - `satringAdapter.ts`
  - `signal402Adapter.ts`
  - `402radarAdapter.ts`

**Migration `045_federated_marketplace_pings.sql`** — 3 tables:
- `federated_listings` — agent_id + registry + external_id + status (pending/listed/failed) + last_synced_at
- `reputation_snapshots` — agent_id + source (openx-native/402radar/signal402/…) + latency_p50 + latency_p99 + uptime_pct + price + accuracy_score + snapshot_at
- `federation_broadcast_events` — audit log of every broadcast attempt

**Acceptance criteria**:
1. Broadcast to all 7 registries in one API call; each per-registry adapter runs in parallel with own retry logic
2. x402scan listing confirmed via HEAD request within 24h of broadcast (registry auto-detects `.well-known/x402`)
3. mppscan listing confirmed via API response within 5min
4. AgentCash listing confirmed via `POST /apis` API response within 30s
5. Reputation cron runs daily 04:00 UTC + updates `reputation_snapshots` from 402radar + signal402
6. Composite reputation score surfaces on OpenX search ranking (agents with 402radar-verified 99%+ uptime rank higher)
7. Delisting works: `mode="delist"` removes agent from all 7 registries

---

## Total sprint arithmetic

| PRD | Effort (h) | LOC | Files new | Files edited | Migration | Sub-flag |
|---|---|---|---|---|---|---|
| U1 | 24 | 700 | 6 | 3 | 040 | FEATURE_OAP_REGISTRATION |
| U2 | 22 | 650 | 4 | 5 | 041 | FEATURE_TYPED_CONTEXT |
| U3 | 28 | 850 | 3 | 4 | 042 | FEATURE_SKILL_AUTOLOADER + FEATURE_SUB_AGENT_ORCHESTRATION |
| U4 | 24 | 720 | 3 | 2 | 043 | FEATURE_AUTO_DREAM |
| U5 | 20 | 600 | 3 | 3 | 044 | FEATURE_MULTI_RAIL_PAYMENT |
| U6 | 22 | 680 | 4 | 2 | 045 | FEATURE_MARKETPLACE_FEDERATION |
| **Total** | **140** | **4 200** | **23** | **19** | **6** | **7 sub-flags** |

+ ~30h docs/BD (Substack #29 + 8 outbound DMs + spec repo + human-facing docs)

= **170h Pham time over 4 weeks = ~42.5h/week**, well within 60h/week cap alongside n-payment v0.30 W1-W5 + Sakana PRD-S1-S4 W2-W4 shipping in parallel.

---

## Feature-flag rollback contract

Any sub-flag → `false`:
- U1 off → `POST /v3/oap/register` returns 501 · public `.well-known/openx-agent.json` still readable but unused · `openx.so/auth.md` still readable
- U2 off → `POST /v3/agents/:id/call` falls back to legacy chat path (untyped string prompts)
- U3 autoloader off → falls back to Jul 3 morning substring `pickDynamicSkillPrompt`
- U3 orchestrator off → `POST /v3/agents/:id/orchestrate` returns 501 · agents work 1:1
- U4 off → auto-dream cron skipped · no new dream_runs rows
- U5 off → payments settle in seller's preferred token only (legacy) · buyers with wrong token get 400
- U6 off → broadcasts skipped · reputation ingestion cron skipped · marketplace search uses only OpenX-native reputation

Master flag `FEATURE_OPENX_V2=false` cascades all 7 sub-flags to false in one env var flip.

Byte-identical rollback verified in ship-gate criterion 7 (Fri Aug 29).

---

## Migration order (Aug 4 - Aug 29)

```
W1: 040 (OAP registrations) + smoke test
W2: 041 (typed contexts) + 042 (sub-agent hires) + smoke test
W3: 043 (auto dream) + smoke test
W4: 044 (payment compat) + 045 (federation) + smoke test
```

Migrations are idempotent + independent — any can be applied without others.

---

## Cross-product synergies

- **n-payment v0.30 W1-W5 (Jul 1-Sep 21)** — ships `paidTool().publishTo([])` federator; PRD-U6 wires OpenX as one of its clients
- **Sakana PRD-S2 (Jul 14-20)** — ships `agentImprovementService.ts` DGM primitive; PRD-U4 reuses ~30% of code
- **hypermove.dev Sprint 1 (Aug 1)** — publishes its own `.well-known/openx-agent.json` as reference implementation of PRD-U1
- **PRD-K K1-K4 (Jun 29 shipped)** — Coinflow + Privy adapters wrapped as one rail in PRD-U5
- **PRD-G-FAST (Jun 26 shipped)** — NL concierge remains fallback in PRD-U1 registration
- **PRD-H v2 (Jul 1 shipped)** — M3 async webhook pattern reused in PRD-U3 sub-agent fan-out
- **PRD-T v1.0 (Jul 3 shipped)** — kit registry + SKILL.md upload extended by PRD-U3 typed-trigger schema
- **Jul 3 GTM Funnel v1.0** — PRD-U closes 7 gaps that were identified as roadmap items in the GTM plan (Substack #27 Cần Thơ pilot narrative now has "OpenX is a protocol" hero framing)

---

## Locked sentence per sub-PRD

- **U1**: *"Every seller who wants to be OpenX-hirable publishes one JSON file at `.well-known/openx-agent.json` — same URL pattern Anthropic ships as `.well-known/mcp.json`. Any AI agent (Claude Code, Cursor, Codex) can parse it, follow `auth.md`, and register the human as an OpenX seller in one HTTP round-trip with zero human clicks. Same UX context.dev shipped to onboard 5 000 devs."*
- **U2**: *"Every OpenX↔agent runtime call is a typed OapEnvelope validated by Zod schema at boundary. Same schema auto-generates TypeScript types, JSON Schema, OpenAPI, and MCP tool input schemas. Buyer prompts cost 10x fewer tokens than string blobs (Unabyss claim, validated on 5 representative queries)."*
- **U3**: *"Skills fire deterministically on typed triggers — regex + keyword + task-type + context-slot patterns with weighted scoring. Primary agents decompose buyer intent into 3-10 sub-tasks and hire specialized OpenX sellers per node. Superpowers has 246 000 stars proving mandatory skill activation works; AbdoMobayad proves sub-agent hierarchy delivers 300-500% efficacy at 1/10 token cost."*
- **U4**: *"Every agent with ≥10 hires per week gets an auto-dream cycle. 4 phases (Orientation → Gather Signal → Consolidation → Prune-and-Index) match Anthropic's Claude Code Auto-Dream feature verbatim. $2 cost cap per run. Seller-approve gate before persona rewrites. Solves the noise-decay problem PRD-T4 DGM was going to hit."*
- **U5**: *"Buyer holds any token; AnySpend adapter quotes the cross-token swap; seller receives their preferred token. Composes with n-payment v0.30 paidTool federator + OWS wallet primitive. Removes the last UX friction that made non-USDC-holding buyers bounce."*
- **U6**: *"OpenX seller listings federate to 7 external registries (x402scan + mppscan + agentcash + agent-tools + satring + signal402 + 402radar) in one broadcast call. Real-traffic reputation ingested daily from 402radar + signal402. OpenX becomes the highest-connected node in the x402 discovery graph — every listing is visible on 8 sites simultaneously without seller doing 8 onboarding flows."*

Full implementation task list in [07-implementation-tasks.md](./07-implementation-tasks.md).
