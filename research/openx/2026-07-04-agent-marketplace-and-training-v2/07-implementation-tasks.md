# 07-implementation-tasks.md — 4-week sprint task list (~80 tasks)

**Sprint window**: Mon Aug 4 → Fri Aug 29, 2026 (4 weeks, 20 working days + 4 mandatory rest Sundays) · **Total**: ~140h engineering + ~30h docs = 170h Pham time.

Every task has: ID · file path(s) · LOC estimate · acceptance criterion · day-of-sprint.

Mandatory rest: Aug 10 · Aug 17 · Aug 24 (all Sundays).

---

## Week 1 (Aug 4-8) — PRD-U1 OAP Registration (~24h)

### T-001 · Migration 040 · scripts/kits + shared/migrations · 4h · Mon Aug 4

- File: `packages/shared/migrations/040_oap_registrations.sql` + `040_down.sql`
- LOC: ~120 SQL
- Creates `oap_manifests` + `oap_registration_events` tables (idempotent CREATE TABLE IF NOT EXISTS)
- Acceptance: `psql -f 040_...sql` applies cleanly on staging DB; `040_down.sql` drops in reverse-FK order

### T-002 · OAP service · packages/api/src/services/oapService.ts · 6h · Mon Aug 4

- LOC: ~250
- Methods: `fetchManifest(url)` · `validateManifest(json)` · `registerFromManifest(manifest, ownerAddress)` · `verifyEip712Signature(manifest)` · `getManifestByAgentId(agentId)`
- Reuses existing `sellerPublishService.publish()` atomic 5-step TX
- Acceptance: Unit tests for validate + verify pass; integration test with mocked HTTP fetch

### T-003 · Route: POST /v3/oap/register · packages/api/src/routes/v3.ts · 3h · Tue Aug 5

- LOC: ~80 (endpoint handler + validation + response shaping)
- Accepts 3 modes: manifest_url · inline manifest · NL prompt (falls through to `conciergeOnboardService`)
- Behind `FEATURE_OAP_REGISTRATION=true`; returns 501 otherwise
- Acceptance: Smoke test `scripts/smoke-oap-register.ts` passes all 3 modes

### T-004 · Public route: .well-known/openx-agent.json · packages/frontend/src/app/.well-known/openx-agent.json/route.ts · 2h · Tue Aug 5

- LOC: ~60
- Serves OpenX's own manifest (dogfoods OAP for OpenX as an agent-orchestration seller)
- Acceptance: `curl openx.so/.well-known/openx-agent.json` returns valid manifest; `curl -sI` includes `Content-Type: application/json`

### T-005 · Public route: openx.so/auth.md · packages/frontend/src/app/auth.md/route.ts · 3h · Wed Aug 6

- LOC: ~140 (mostly markdown content)
- Machine-readable agent registration guide (per §A.2 in [04-openx-agent-protocol.md](./04-openx-agent-protocol.md))
- Acceptance: Test with Claude Code + Cursor + Codex — all 3 harnesses parse + follow the flow

### T-006 · MCP tool: openx_oap_register · packages/openx-mcp/src/bin.ts + packages/sdk/src/mcp/tools.ts · 3h · Wed Aug 6

- LOC: ~80
- New MCP tool with typed inputSchema
- Acceptance: MCP inspector shows the tool; call from Claude Desktop succeeds

### T-007 · Human docs · docs.openx.so/oap-spec · 2h · Thu Aug 7

- File: `packages/frontend/src/app/docs/oap-spec/page.tsx`
- LOC: ~200 (MDX)
- Human-readable protocol doc referencing [04-openx-agent-protocol.md](./04-openx-agent-protocol.md)
- Acceptance: Renders correctly + external URL is shareable

### T-008 · Smoke test: OAP end-to-end · scripts/smoke-oap-e2e.ts · 3h · Thu Aug 7

- LOC: ~200
- Tests: publish `.well-known/openx-agent.json` on test URL → `POST /v3/oap/register` → verify agent live → call agent via existing `runInference` → verify paid_call ledger row
- Acceptance: E2E completes in <60s; smoke test added to `scripts/run-all-smokes.sh`

### T-009 · W1 doc: PRD-U1 release notes · docs/prd/PRD-U-openx-agent-protocol-v2.md · 2h · Fri Aug 8

- LOC: ~150
- Deployment steps + rollback contract + Day-30 KPIs
- Acceptance: PR merged; CI green; staging deploy successful

### T-010 · W1 outbound DMs · 8 DMs · 2h · Fri Aug 8

- Targets: Tim Smart (effect-mcp) · Nick Khami (context.dev) · Anyspend/B3 · OpenWallet (MoonPay) · Merit Systems (AgentCash + mppscan) · Dennison Bertram (claw-router) · Jesse Vincent (obra/superpowers) · Abdo Mobayad
- Message template: OAP spec link + "would love your review" + specific mention of how their work informed PRD-U1
- Acceptance: 8 DMs sent; log responses in bd-team `_ingest/dm-log/2026-08-08.md`

**W1 checkpoint (Fri Aug 8 EOD)**: PRD-U1 shipped to staging + all 10 tasks done + PR reviewed + smoke test green.

---

## Week 2 (Aug 11-15) — PRD-U2 Typed Context + PRD-U3 Skill Autoloader (~26h)

### T-011 · Migration 041 · 3h · Mon Aug 11
- `packages/shared/migrations/041_typed_contexts.sql` — `oap_context_envelopes` table + indexes
- LOC: ~80 SQL
- Acceptance: Applied cleanly on staging + rollback works

### T-012 · Zod schemas · packages/sdk/src/oap/schemas.ts · 6h · Mon Aug 11
- LOC: ~400
- Full envelope schema per [04-openx-agent-protocol.md](./04-openx-agent-protocol.md) §B
- Zod → JSON Schema → OpenAPI → MCP tool input auto-generation via build script
- Acceptance: TypeScript build passes strict mode; sample envelope validates

### T-013 · Envelope middleware · packages/api/src/middleware/oapValidation.ts · 4h · Tue Aug 12
- LOC: ~200
- Validates OapEnvelope at v3 endpoint boundary; returns typed 400 error on violation
- Backward-compat: if request body doesn't match envelope shape, passes through to legacy handler
- Acceptance: 5 unit tests for schema violations pass; legacy string-prompt calls unaffected

### T-014 · Chat service refactor · packages/api/src/services/chat.ts · 4h · Tue Aug 12
- LOC edit: ~150 (extend `runInference` to accept OapEnvelope input)
- Token comparison test: same request as string vs envelope — envelope path uses ≥50% fewer tokens
- Acceptance: 5 representative queries measured + token savings confirmed

### T-015 · MCP tools auto-gen · packages/openx-mcp/src/bin.ts · 3h · Wed Aug 13
- LOC edit: ~120
- All 11+3 (new) MCP tools' inputSchema derived from Zod schemas
- Acceptance: MCP inspector shows typed schemas; existing MCP clients continue to work

### T-016 · Migration 042 · 4h · Wed Aug 13
- `packages/shared/migrations/042_sub_agent_hires.sql` — `sub_agent_hires` + `agent_router_policies` + ALTER `agent_skills.trigger_patterns` to JSONB with data migration
- LOC: ~140 SQL
- Data migration: existing substring triggers → `[{type: "keyword", match: ["<substring>"]}]`
- Acceptance: Applied cleanly; existing agents' skills still trigger correctly post-migration

### T-017 · Skill autoloader service · packages/api/src/services/skillAutoloaderService.ts · 6h · Thu Aug 14
- LOC: ~350
- Deterministic typed-trigger matching with weighted scoring
- Skill Listing Budget (default 3K tokens, configurable per agent)
- Acceptance: 10 unit tests for scoring + budget-packing pass; regression test with pre-v2 substring-triggered skills works identically post-migration

### T-018 · Wire autoloader into v1Public inference · packages/api/src/routes/v1Public.ts · 3h · Thu Aug 14
- LOC edit: ~80 (replace `pickDynamicSkillPrompt` with `skillAutoloaderService.load(agentId, envelope, budget)`)
- Behind `FEATURE_SKILL_AUTOLOADER=true`; falls back to legacy substring path otherwise
- Acceptance: Existing agents work identically; new typed-trigger agents work with weighted scoring

### T-019 · Trigger migration script · scripts/migrate-triggers-to-typed.ts · 2h · Fri Aug 15
- LOC: ~100
- Idempotent: reads all `agent_skills` rows, converts `trigger_patterns` TEXT[] → JSONB `[{type: "keyword", match: [...]}]`
- Acceptance: Run twice = no changes second run; existing 3 hardcoded skills convert cleanly

### T-020 · W2 smoke test · scripts/smoke-typed-context-and-autoloader.ts · 3h · Fri Aug 15
- LOC: ~250
- Tests: publish agent with typed triggers → call with OapEnvelope → verify correct skills loaded within budget
- Acceptance: E2E in <60s; added to `run-all-smokes.sh`

**W2 mid-sprint gate (Fri Aug 15 EOD)**: PRD-U1 + PRD-U2 + PRD-U3 (autoloader half) shipped to staging. If <2/2 core capabilities working (U1 registration works + U2 envelope validates), delay U3-U6 by 3 days.

**Mandatory rest Sun Aug 10** ✓ + **Sun Aug 17** ✓

---

## Week 3 (Aug 18-22) — PRD-U3 sub-agent orchestrator + PRD-U4 auto-dream (~26h)

### T-021 · Agent router service · packages/api/src/services/agentRouter.ts · 4h · Mon Aug 18
- LOC: ~200
- claw-router-inspired: policies round-robin / lru / usage-aware / cost-aware / reputation-aware
- Acceptance: 5 unit tests for each policy pass; can pick from 5 candidate sellers

### T-022 · Sub-agent orchestrator · packages/api/src/services/subAgentOrchestrator.ts · 8h · Mon-Tue Aug 18-19
- LOC: ~500
- Decomposes buyer intent via LLM (Bedrock Claude) into typed sub-task list
- Fan-out to N sub-agent calls (via Transport A HTTP / B MCP / C webhook per PRD-H v2 M3)
- Fan-in synthesizes final output
- Revenue split via `CallBudget` (primary_share + sub_agent_share + platform_fee)
- Acceptance: End-to-end orchestration test — "translate + audit" decomposes to primary + 2 sub-agents

### T-023 · Route: POST /v3/agents/:id/orchestrate · packages/api/src/routes/v3.ts · 2h · Tue Aug 19
- LOC: ~80
- Endpoint handler + auth middleware + rate-limit
- Acceptance: Route responds correctly to sample request + returns proper attestation chain

### T-024 · Migration 043 · 3h · Wed Aug 20
- `packages/shared/migrations/043_auto_dream_runs.sql` — 3 tables (runs + diffs + approvals)
- LOC: ~110 SQL
- Acceptance: Applied cleanly

### T-025 · Auto-dream service · packages/api/src/services/autoDreamService.ts · 7h · Wed-Thu Aug 20-21
- LOC: ~600
- 4-phase algorithm: Orientation → Gather Signal → Consolidation → Prune-and-Index
- Reuses ~30% code from Sakana PRD-S2 `agentImprovementService.ts` (shipped W2 Jul)
- $2 cost cap enforced; Fugu Ultra primary + Bedrock Claude Opus 4.8 fallback
- Acceptance: Dream run on test agent completes in <60s + produces valid diff proposal

### T-026 · Auto-dream cron worker · packages/api/src/workers/autoDreamCron.ts · 2h · Thu Aug 21
- LOC: ~120
- Weekly Sunday 03:00 UTC via `node-cron`
- Processes agents with ≥10 paid_calls since last dream
- Acceptance: Cron fires on schedule + processes eligible agents

### T-027 · Approval endpoint · packages/api/src/routes/v3.ts + services · 2h · Thu Aug 21
- LOC: ~80
- `POST /v3/agents/:id/dream/:runId/approve` with EIP-712 sig
- Acceptance: Approval flow writes new persona version + eval-harness re-run scheduled

### T-028 · Approval notification wire-up · packages/api/src/services/notifyService.ts · 2h · Fri Aug 22
- LOC edit: ~60
- Reuses PRD-H v2 M3 multichannel notify (inbox + email + Zalo + push)
- Acceptance: Test seller receives dream diff notification within 30s of Phase 4 completion

### T-029 · W3 smoke test · scripts/smoke-sub-agent-and-dream.ts · 4h · Fri Aug 22
- LOC: ~350
- Tests: orchestrate → 2 sub-hires → collect → dream cycle → approve diff → verify new persona
- Acceptance: E2E completes in <5min (dream is longer than other smoke tests)

**W3 checkpoint (Fri Aug 22 EOD)**: PRD-U3 (orchestrator) + PRD-U4 shipped to staging.

**Mandatory rest Sun Aug 24** ✓

---

## Week 4 (Aug 25-29) — PRD-U5 multi-rail payments + PRD-U6 federation + ship-gate (~30h)

### T-030 · Migration 044 · 3h · Mon Aug 25
- `packages/shared/migrations/044_anyspend_quotes.sql` — 1 table + 3 alters
- LOC: ~90 SQL
- Acceptance: Applied cleanly + existing paid_calls unaffected

### T-031 · Payment compat service · packages/api/src/services/paymentCompatService.ts · 5h · Mon-Tue Aug 25-26
- LOC: ~350
- Orchestrates AnySpend + MPP + legacy USDC quote/settle
- Acceptance: 5 test quotes for different source-tokens return valid AnySpend responses

### T-032 · AnySpend adapter · packages/api/src/services/adapters/anyspendAdapter.ts · 3h · Tue Aug 26
- LOC: ~150
- Wraps `@b3dotfun/anyspend-x402` npm package
- Acceptance: B3 → USDC swap quote returns in <2s; gasless flow verified on Base Sepolia

### T-033 · MPP adapter · packages/api/src/services/adapters/mppAdapter.ts · 2h · Tue Aug 26
- LOC: ~100
- MPP/Tempo pathUSD settlement via Merit Systems facilitator
- Acceptance: Test transaction shows up on mppscan.com

### T-034 · Route: POST /v3/pay/compat · packages/api/src/routes/v3.ts · 2h · Wed Aug 27
- LOC: ~80
- Endpoint returns quote + optional swap-then-settle in one call
- Acceptance: Route documented + smoke-tested end-to-end

### T-035 · Migration 045 · 3h · Wed Aug 27
- `packages/shared/migrations/045_federated_marketplace_pings.sql` — 3 tables
- LOC: ~130 SQL
- Acceptance: Applied cleanly

### T-036 · Federation service · packages/api/src/services/federationService.ts · 6h · Wed-Thu Aug 27-28
- LOC: ~400
- Orchestrates broadcasting to 7 external registries in parallel with per-registry retry
- Acceptance: `POST /v3/marketplace/broadcast` returns per-registry status within 30s

### T-037 · 7 per-registry adapters · packages/api/src/services/adapters/registries/*.ts · 5h · Thu Aug 28
- 7 files, ~50-100 LOC each = ~500 LOC total
- x402scan + mppscan + agentcash + agent_tools + satring + signal402 + 402radar
- Acceptance: Each adapter has unit test; batch broadcast to all 7 succeeds

### T-038 · Reputation service · packages/api/src/services/reputationService.ts · 3h · Fri Aug 29
- LOC: ~200
- Real-traffic scoring (latency + uptime + price + accuracy + attestation-count)
- Composite score surfaces on `discoveryService` ranking
- Acceptance: 5 agents' reputation scores computed correctly

### T-039 · Reputation ingestion cron · packages/api/src/workers/reputationIngestionCron.ts · 2h · Fri Aug 29
- LOC: ~80
- Daily 04:00 UTC ingesting from 402radar + signal402
- Acceptance: Cron fires + writes reputation_snapshots rows

### T-040 · Ship-gate smoke tests · scripts/smoke-oap-v2-full.ts · 3h · Fri Aug 29
- LOC: ~500
- Full end-to-end: OAP register → typed envelope call → orchestration → dream → federation broadcast → cross-token payment
- Acceptance: Ship-gate criterion 1-7 verified programmatically

### T-041 · Ship-gate documentation · README + release notes · 2h · Fri Aug 29
- LOC: ~200
- Full PRD-U release notes with rollback contract
- Acceptance: PR merged to main; production-flip scheduled Wed Sep 3

**W4 ship-gate (Fri Aug 29 EOD)**: All 6 sub-PRDs deployed to staging + 5-of-7 criteria green → production-flip Wed Sep 3.

---

## Docs + BD tasks (parallel across all 4 weeks, ~30h)

### T-042 · Draft PRD-U in-tree · docs/prd/PRD-U-openx-agent-protocol-v2.md · 4h · Sun Jul 5
- LOC: ~500
- Copy of [06-locked-prds.md](./06-locked-prds.md) adapted for in-tree PRD format
- Acceptance: Committed to OpenX repo; linked from README

### T-043 · Substack #29 outline + draft · 6h · W2-W3 · Publishes Wed Aug 27
- LOC: ~2 500 words
- Title: *"OpenX is now a protocol, not a marketplace"*
- Sections: The 13 sources + The 5 patterns + The 6 sub-PRDs + The ship gate + Day-90 KPIs + Call-to-action to register your `.well-known/openx-agent.json`

### T-044 · 8 outbound DMs (W1) · 2h · Fri Aug 8
- Already scheduled in T-010

### T-045 · Vietnamese tutorial: OAP for Vietnamese devs · 5h · W4 · Publishes Wed Sep 3
- LOC: ~1 500 words
- Explains OAP + sub-agent hierarchy + auto-dream for Vietnamese Web3 developer audience
- Cross-post to sqrDAO + APAC DAO + Superteam VN

### T-046 · Reference implementation at hypermove.dev · 4h · W4
- Publishes hypermove.dev's own `.well-known/openx-agent.json` as reference
- Cross-product tie-in with hypermove Sprint 1 (Aug 1)

### T-047 · GitHub spec repo · openx-protocol/spec · 3h · W4
- Open-source the OAP spec as MIT-licensed markdown
- Accept community RFC-style contributions post-Sep 3 production-flip

### T-048 · Anthropic Skills Catalog submission · 3h · W4
- Submit OpenX as an Anthropic Skills Catalog member
- OAP `.well-known/openx-agent.json` becomes the Anthropic-Skills registration payload

### T-049 · x402scan submission · 1h · W4
- Manual submission to x402scan.com/register
- Verifies federation adapter works before Aug 29 ship-gate

### T-050 · mppscan submission · 1h · W4
- POST to api.mppscan.com/v1/servers
- Verifies MPP adapter works before Aug 29 ship-gate

### T-051 · AgentCash listing · 1h · W4
- POST to api.agentcash.dev/v1/apis
- OpenX becomes an AgentCash-searchable service

---

## Post-ship (Sep 3+)

Week 5 (Sep 1-5) — production-flip + staging soak + retro (~10h; not in 170h budget)
Week 6+ — Day-30 KPIs measurement (Sep 28) + Substack #30 retro

---

## Task summary

| Week | Tasks | Effort (h) | Cumulative |
|---|---|---|---|
| W1 | T-001 to T-010 | 30 | 30 |
| W2 | T-011 to T-020 + T-042 (parallel) | 34 | 64 |
| W3 | T-021 to T-029 + T-043 (parallel) | 36 | 100 |
| W4 | T-030 to T-051 | 55 | 155 |
| **Docs/BD** | T-042 to T-051 (spread) | ~15 already counted | ~170 |

**Total: 51 tasks · ~170h Pham time · 4 weeks · avg 42.5h/week**

Within 60h/week cap alongside n-payment v0.30 W1-W5 + Sakana PRD-S1-S4 W2-W4 shipping in parallel.
