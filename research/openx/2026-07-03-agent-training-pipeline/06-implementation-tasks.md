# 06 · Implementation tasks (pm-skill bite-sized) — Agent Training Pipeline v1.0

**72 tasks · T-001 → T-072 · 4-week sprint · Mon Jul 21 → Fri Aug 15 · ~130h engineering**

## Task-list conventions
- Each task has: **ID** · **PRD** · **File path** · **LOC** · **Effort (h)** · **Dependencies** · **Acceptance criterion**
- Tasks are ordered so all dependencies resolve before dependent tasks fire
- Sprint days = Mon-Sat (Sun rest); ~5-6 hours/day within Pham's 60h/week cap
- **Ship-gate mid-sprint: Fri Aug 1 (end of W2)** — if fewer than 3 of PRD-T1 + T2 + T3 are green, freeze T4-T6 and re-scope

## Week 1 (Jul 21-27): PRD-T1 Kit Registry — ~24h · 24 tasks (T-001 → T-024)

### Mon Jul 21 (~5h) — Database + migration

| ID | File | LOC | h | Acceptance |
|---|---|---:|---:|---|
| T-001 | `packages/shared/migrations/039_agent_kit_registry.sql` | 80 | 2 | Migration runs cleanly on staging; 3 tables created; indexes present |
| T-002 | `packages/shared/migrations/039_down.sql` | 20 | 0.5 | Rollback drops 3 tables cleanly; no orphan indexes |
| T-003 | `packages/shared/src/types/agentKit.ts` | 60 | 1 | Types for `AgentKit`, `AgentKitVersion`, `AgentKitCapability` re-exported from `packages/shared/src/index.ts` |
| T-004 | `packages/api/src/services/agentKitService.ts` (skeleton) | 40 | 1.5 | Class with 6 method stubs: `listKits`, `getKitBySlug`, `getVersions`, `getCapabilities`, `createKit`, `updateKit` |

### Tue Jul 22 (~5h) — Service implementation

| ID | File | LOC | h | Acceptance |
|---|---|---:|---:|---|
| T-005 | `packages/api/src/services/agentKitService.ts` (full impl) | 150 | 3 | All 6 methods work; JOIN with agent_kit_versions + agent_kit_capabilities; pg query optimized |
| T-006 | `packages/api/src/services/agentKitService.test.ts` | 80 | 1.5 | 5 unit tests covering happy path + not-found + admin-only guards |
| T-007 | Update `packages/shared/src/index.ts` to export types | 5 | 0.5 | `import { AgentKit } from '@fhe-ai-context/shared'` works in api + sdk |

### Wed Jul 23 (~5h) — API routes

| ID | File | LOC | h | Acceptance |
|---|---|---:|---:|---|
| T-008 | `packages/api/src/routes/v3-kits.ts` (new) | 120 | 3 | 6 endpoints: `GET /v3/kits`, `/v3/kits/:slug`, etc.; Zod validation; Pino logging |
| T-009 | `packages/api/src/server.ts` register router | 3 | 0.25 | Mount at `/v3/kits`; feature-flag gate via `FEATURE_AGENT_KIT_REGISTRY` |
| T-010 | `packages/api/src/routes/v3-kits.test.ts` | 100 | 1.5 | Supertest 6 integration tests for endpoints; feature-flag rollback verified |

### Thu Jul 24 (~5h) — Seed data script

| ID | File | LOC | h | Acceptance |
|---|---|---:|---:|---|
| T-011 | `scripts/seed-agent-kits.ts` (skeleton) | 30 | 1 | Reads kit metadata from YAML files in `scripts/kits/*.yaml` |
| T-012 | `scripts/kits/n-payment.yaml` | 80 | 1 | Full Pocock-quality metadata; 5 capabilities; SKILL.md URL; audit score 0.94 |
| T-013 | `scripts/kits/payment-skill.yaml` | 60 | 1 | Post-split slug reflects `n-payment-pay` (base) + reference to full 8-family |
| T-014 | `scripts/kits/agent-payment.yaml` | 60 | 1 | Audit score 0.92; 4 capabilities |
| T-015 | `scripts/kits/brain-skill.yaml` | 55 | 1 | v0.1 shipped Jun 27; 8-host installer note |

### Fri Jul 25 (~5h) — Remaining seed data

| ID | File | LOC | h | Acceptance |
|---|---|---:|---:|---|
| T-016 | `scripts/kits/openx-builder-skill.yaml` | 55 | 1 | v0.1 shipped Jun 28; wraps Alfonso AutoAgent |
| T-017 | `scripts/kits/xrpl-builder.yaml` | 60 | 1 | 27 MCP tools; 6 capabilities |
| T-018 | `scripts/kits/ows.yaml` | 60 | 1 | 11 chain families; sprint Sep 22-28 note |
| T-019 | `scripts/seed-agent-kits.ts` (full impl) | 60 | 1 | Reads all 7 YAML files; inserts into agent_kits + agent_kit_versions + agent_kit_capabilities |
| T-020 | Run seed script on staging | - | 0.5 | 7 kits + 7 versions + 30+ capabilities present in staging DB |

### Sat Jul 26 (~4h) — Documentation + polish

| ID | File | LOC | h | Acceptance |
|---|---|---:|---:|---|
| T-021 | `docs/prd/PRD-T1-agent-kit-registry.md` | 250 | 1.5 | Full PRD-T1 spec ported from research/openx/2026-07-03-agent-training-pipeline/05-locked-prds.md |
| T-022 | `packages/openx-mcp/README.md` (update) | 30 | 0.5 | Mention 5 new tools coming in PRD-T3 |
| T-023 | Integration smoke test `scripts/smoke-agent-kit-registry.ts` | 80 | 1.5 | End-to-end: list kits + get details + get versions + get capabilities |
| T-024 | Deploy to staging + verify | - | 0.5 | All 7 kits queryable via `GET /v3/kits` on 13-229-63-192.sslip.io/staging |

**Week 1 checkpoint (Sun Jul 26)**: PRD-T1 shipped on staging with 7 seed kits + 6 API endpoints + smoke tests green.

## Week 2 (Jul 27 - Aug 2): PRD-T2 Skill Ingest + PRD-T3 Introspection — ~40h · 22 tasks (T-025 → T-046)

### Mon Jul 27 (~5h) — PRD-T2 schema + service skeleton

| ID | File | LOC | h | Acceptance |
|---|---|---:|---:|---|
| T-025 | `packages/shared/migrations/040_agent_skills.sql` | 90 | 2 | 2 tables (agent_skills + agent_kit_mappings); indexes |
| T-026 | `packages/shared/migrations/040_down.sql` | 20 | 0.5 | Rollback clean |
| T-027 | `packages/shared/src/types/agentSkill.ts` | 80 | 1.5 | Types + Zod schemas for API validation |
| T-028 | `packages/api/src/services/skillIngestService.ts` (skeleton) | 40 | 1 | 5 method stubs: `uploadSkill`, `autoGenerate`, `runAudit`, `getSkill`, `archiveSkill` |

### Tue Jul 28 (~6h) — Skill ingest (manual upload path)

| ID | File | LOC | h | Acceptance |
|---|---|---:|---:|---|
| T-029 | `packages/api/src/services/skillIngestService.ts` (uploadSkill) | 100 | 2.5 | Multipart form upload → parses YAML frontmatter → stores in agent_skills |
| T-030 | Wire `brain-skill audit` CLI subprocess | 60 | 1.5 | Shell out to `brain-skill audit <path>`; parse JSON output; store audit_score |
| T-031 | Audit gate: reject if <0.7 score | 20 | 0.5 | Returns 400 with audit report if any pillar fails |
| T-032 | `packages/api/src/services/skillIngestService.test.ts` (upload path) | 80 | 1.5 | 4 tests: happy path + malformed YAML + audit fail + duplicate slug |

### Wed Jul 29 (~6h) — Skill ingest (LLM auto-generate path)

| ID | File | LOC | h | Acceptance |
|---|---|---:|---:|---|
| T-033 | `packages/api/src/services/skillGenerationService.ts` (new) | 200 | 4 | LLM prompt template + Fugu Ultra call (with Bedrock fallback) + retry logic (3 attempts) |
| T-034 | Cost tracking + $2 cap enforcement | 30 | 0.75 | Each generation logs actual cost; fails cleanly if >$2 |
| T-035 | `services/skillGenerationService.test.ts` | 60 | 1.25 | Mock LLM response; verify 3 retries + audit gate + cost cap |

### Thu Jul 30 (~5h) — API routes for skill ingest

| ID | File | LOC | h | Acceptance |
|---|---|---:|---:|---|
| T-036 | `packages/api/src/routes/v3-agent-skills.ts` (new) | 150 | 3 | 7 endpoints: list/upload/auto-gen/details/audit/update/archive |
| T-037 | `packages/api/src/server.ts` register + feature-flag gate | 5 | 0.25 | Mounted at `/v3/agents/:id/skills` behind `FEATURE_AGENT_SKILL_INGEST` |
| T-038 | Integration test `scripts/smoke-skill-ingest.ts` | 100 | 1.75 | Manual upload + auto-gen + audit path E2E |

### Fri Jul 31 (~5h) — PRD-T3 Introspection API (MCP tools)

| ID | File | LOC | h | Acceptance |
|---|---|---:|---:|---|
| T-039 | Extend `@fhe-ai-context/sdk/src/mcp/OpenXMcpServer.ts` — `openx_agent_introspect` | 60 | 1 | Returns agent profile + TRINITY role (or "worker" default) + memory snapshot |
| T-040 | Extend OpenXMcpServer — `openx_list_kits` | 40 | 0.75 | Returns 7 kits from `/v3/kits` |
| T-041 | Extend OpenXMcpServer — `openx_get_kit_details` | 50 | 1 | Returns single kit + version + capabilities |
| T-042 | Extend OpenXMcpServer — `openx_list_my_skills` | 40 | 0.75 | Returns skills for authenticated agent |
| T-043 | Extend OpenXMcpServer — `openx_list_my_kits` | 40 | 0.75 | JOIN via agent_kit_mappings |
| T-044 | Update `packages/openx-mcp/src/bin.ts` docstring | 20 | 0.25 | Lists 5 new tools |
| T-045 | Update `packages/api/src/routes/mcp.ts` (HTTP variant) | 30 | 0.5 | Same 5 tools exposed over HTTP |

### Sat Aug 1 (~5h) — Integration + polish

| ID | File | LOC | h | Acceptance |
|---|---|---:|---:|---|
| T-046 | Integration test `scripts/smoke-mcp-introspection.ts` | 120 | 2 | Claude Desktop config → agent introspects → returns 5 tool results |

**Week 2 checkpoint (Fri Aug 1)**: PRD-T2 + PRD-T3 shipped on staging.

**🎯 MID-SPRINT SHIP-GATE Fri Aug 1**:
- ✅ PRD-T1 kit registry live on staging (7 kits queryable)
- ✅ PRD-T2 skill ingest live on staging (manual upload + LLM auto-gen)
- ✅ PRD-T3 introspection API live (5 MCP tools)
- **Decision**: if 3 of 3 green → proceed to T4-T6; if 2 of 3 → fix critical + delay 3 days; if ≤1 → freeze + retro.

## Week 3 (Aug 3-9): PRD-T4 Training Loop — ~30h · 15 tasks (T-047 → T-061)

### Mon Aug 3 (~5h) — Schema + service skeleton

| ID | File | LOC | h | Acceptance |
|---|---|---:|---:|---|
| T-047 | `packages/shared/migrations/041_agent_training_runs.sql` | 70 | 1.5 | 2 tables; indexes |
| T-048 | `packages/shared/migrations/041_down.sql` | 15 | 0.25 | Rollback clean |
| T-049 | `packages/shared/src/types/agentTrainingRun.ts` | 70 | 1 | Types + Zod |
| T-050 | `packages/api/src/services/agentTrainingService.ts` (skeleton) | 50 | 1.25 | 6 method stubs |
| T-051 | Wire dependency on Sakana PRD-S2 `agentImprovementService.ts` | 30 | 1 | Check S2 shipped (W2 Sakana sprint Jul 14-20); import primitive |

### Tue Aug 4 (~6h) — Golden set + baseline eval

| ID | File | LOC | h | Acceptance |
|---|---|---:|---:|---|
| T-052 | Pull last N=25 paid_calls as golden set | 60 | 1.5 | JOIN with `paid_calls` + `chat_output`; format for LLM |
| T-053 | Baseline eval integration with PRD-T5 harness | 40 | 1 | Runs eval against agent's current skills before proposing changes |
| T-054 | LLM proposer via Fugu Ultra (Sakana PRD-S1) | 100 | 2.5 | M=3 variants per skill; parallel calls; cost tracking |
| T-055 | Bedrock Claude fallback if Fugu unavailable | 30 | 1 | Graceful degradation |

### Wed Aug 5 (~6h) — DGM loop core

| ID | File | LOC | h | Acceptance |
|---|---|---:|---:|---|
| T-056 | Branch-per-hypothesis: create temp skill inventory per variant | 100 | 2.5 | Non-destructive; scoped to training_run_id |
| T-057 | Validate variants: replay golden set + eval scoring | 120 | 3 | Parallel validation; timeout at 60s/variant |
| T-058 | Strict-improvement filter | 40 | 0.5 | Keep only variants where ALL metrics ≥ baseline AND ≥1 > baseline + 0.05 |

### Thu Aug 6 (~5h) — Seller approval flow

| ID | File | LOC | h | Acceptance |
|---|---|---:|---:|---|
| T-059 | Candidate v_new draft creation | 60 | 1.5 | Store deltas in agent_training_deltas |
| T-060 | Notify seller via notifyService | 30 | 1 | Email + push + Zalo (VN cohort) |
| T-061 | Approve/reject endpoints + EIP-712 signature verify | 100 | 2.5 | POST `/v3/agents/:id/train/:runId/approve` verifies signature; promotes v_new |

### Fri Aug 7 - Sat Aug 8 (~8h) — API routes + tests

| ID | File | LOC | h | Acceptance |
|---|---|---:|---:|---|
| — | 6 endpoints for PRD-T4 in `packages/api/src/routes/v3-agent-training.ts` | 150 | 3 | Trigger/status/list/approve/reject/deltas |
| — | `packages/api/src/routes/v3-agent-training.test.ts` | 100 | 2 | Supertest integration; 5 test cases |
| — | Async job wiring via chainOpsQueue | 60 | 1.5 | Training run runs async; status polling from UI |
| — | Integration smoke test `scripts/smoke-training-loop.ts` | 100 | 1.5 | Full DGM loop with mock paid_calls |

**Week 3 checkpoint (Sun Aug 9)**: PRD-T4 training loop live on staging.

## Week 4 (Aug 10-15): PRD-T5 Eval Harness + PRD-T6 Seller UI — ~36h · 11 tasks (T-062 → T-072)

### Mon Aug 10 (~5h) — PRD-T5 eval schema + tasks

| ID | File | LOC | h | Acceptance |
|---|---|---:|---:|---|
| T-062 | `packages/shared/migrations/042_agent_evals.sql` | 85 | 1.5 | 3 tables (tasks + runs + scores); 6 canonical tasks seeded via INSERT |
| T-063 | `packages/api/src/services/agentEvalService.ts` | 200 | 3 | Task executor + score aggregator + weekly cron scheduler |
| T-064 | Devnet/Sepolia fixture setup for 6 tasks | 40 | 0.5 | Test wallets + Devnet endpoints in env |

### Tue Aug 11 (~5h) — Eval task implementations

| ID | File | LOC | h | Acceptance |
|---|---|---:|---:|---|
| T-065 | Task impl: `pay-x402`, `mint-mpt`, `transfer-usdc` | 80 | 2 | 3 executor fns; assertions on chain state |
| T-066 | Task impl: `query-xrpl`, `fetch-rlusd-balance`, `call-paidtool` | 80 | 2 | 3 executor fns |
| T-067 | Aggregate scorer + badge computation | 60 | 1 | 5/6 pass = badge earned; badge stored on agent_eval_scores |

### Wed Aug 12 (~5h) — Eval API + weekly cron

| ID | File | LOC | h | Acceptance |
|---|---|---:|---:|---|
| T-068 | `packages/api/src/routes/v3-eval.ts` | 100 | 2 | 4 endpoints + feature-flag gate |
| T-069 | Weekly cron job (uses existing worker package) | 40 | 1 | Cron runs Sunday 00:00 UTC; iterates all active agents |
| T-070 | Integration smoke `scripts/smoke-eval-harness.ts` | 100 | 2 | 6 tasks against seed agent; badge earned |

### Thu Aug 13 - Fri Aug 14 (~14h) — PRD-T6 Seller UI

| ID | File | LOC | h | Acceptance |
|---|---|---:|---:|---|
| T-071 | Frontend `packages/frontend/src/app/agent/[id]/train/page.tsx` + 6 components | 300 | 10 | Full seller UI with SkillInventory + KitAccess + EvalHarness + TrainingHistory + TrainingRunDetail + CostEstimator |
| T-072 | Hooks + integration test `packages/frontend/src/hooks/useAgentTraining.ts` | 100 | 4 | Data fetching hooks + approve/reject flow with EIP-712 |

### Sat Aug 15 (~2h) — Final ship-gate

| ID | Task | h | Acceptance |
|---|---|---:|---|
| — | Master flag `FEATURE_AGENT_TRAINING_PIPELINE=false` verified | 0.5 | Byte-identical rollback confirmed via git diff |
| — | All 4 migrations run on staging | 0.25 | 039 + 040 + 041 + 042 present |
| — | 5 integration smoke tests pass | 0.5 | agent-kit-registry + skill-ingest + mcp-introspection + training-loop + eval-harness all green |
| — | 7 seed kits + 6 eval tasks + first seed agent through pipeline | 0.5 | E2E validation complete |
| — | Substack #24 draft ready | 0.25 | Draft at `~/writing/substack/24-agent-training-pipeline.md` |

## Aggregate summary

| Week | Focus | Tasks | Hours | LOC |
|---|---|---:|---:|---:|
| W1 (Jul 21-27) | PRD-T1 Kit Registry | 24 | 24 | ~700 |
| W2 (Jul 27-Aug 2) | PRD-T2 Ingest + PRD-T3 MCP | 22 | 40 | ~1 100 |
| W3 (Aug 3-9) | PRD-T4 Training Loop | 15 | 30 | ~800 |
| W4 (Aug 10-15) | PRD-T5 Eval + PRD-T6 UI | 11 | 36 | ~850 |
| **Total** | 4-week sprint | **72** | **130h** | **~3 450 LOC** |

Plus:
- 4 SQL migrations (039-042 placeholder)
- 5 integration smoke tests
- 3 documentation files
- 1 Substack #24 draft

## Post-ship (Aug 15 → Sep 15)

| Date | Action |
|---|---|
| Sun Aug 17 | 24h staging soak; 3 seed agents through pipeline |
| Wed Aug 20 | Production flip if 5-of-7 ship-gate criteria green |
| Fri Aug 22 | 7-day soak checkpoint |
| Wed Aug 27 | Substack #24 publish + 8 outbound DMs (Anthropic + Sakana + Coinbase AgentKit migration cohort) |
| Sun Sep 14 | Day-30 KPI review |

## Cross-references

- **Sakana PRD-S2 dependency** — training loop reuses `agentImprovementService.ts` from Sakana W2 sprint Jul 14-20
- **bd-team `brain-skill audit`** — CLI shipped in bd-team W1 Jul 3-11 agent-skills-upgrade session
- **PRD-K K1-K4** — buyer credit pool (Jun 29 shipped); buyers pay via credits for trained-agent hires
- **PRD-G-FAST** — Stage 1 onboard (Jun 26 shipped)
- **PRD-H** — chain-agnostic auth (Jul 1 shipped)
- **`openx-builder-skill` v0.1** — reference AutoAgent pattern (Jun 28 shipped)
