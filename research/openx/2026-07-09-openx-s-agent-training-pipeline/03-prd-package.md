# 03 — PRD package (5 sub-PRDs T-S1 through T-S5, locked)

**Master flag**: `FEATURE_OPENX_S_TRAINING_PIPELINE=false` + 5 cascading sub-flags per stage.

**Sprint window**: **Mon Sep 22 - Tue Oct 21, 2026** (30 days; 22 working days at ~5h/day = ~110h total = ~5h/day within 60h/week cap).

**Prerequisites (must ship before Sep 22)**:
- PRD-M1 (Aug 4-15) — MGUSD × x402 v2 SHIPPED
- PRD-M2 (Aug 18-Sep 5) — BudgetVault Soroban contract SHIPPED
- PRD-U OAP v2 (Aug 4-29) — Skills autoloader + Sub-agent hierarchy SHIPPED
- Sakana PRD-S2 (Aug 4-29) — `agentImprovementService.ts` SHIPPED
- K2 Stellar Raven PR (this weekend Jul 11-12) — Pham's n-payment + OpenX-S + moneygram-stellar-agent-kit registered in Raven catalog

## Sub-PRD T-S1 — Stage-state migration + `/studio/[agentId]/training` route extension (~4h · Days 1-2)

**Purpose**: Add stage tracking to `agents` table + extend PRD-V frontend for stage visualization.

**Files** (~200 LOC + 60 LOC tests):
- `packages/shared/migrations/048_agent_stages.sql` — add `stage` enum col + create `agent_training_events` table (mig 049 folded in)
- `packages/api/src/services/agentStageService.ts` — 6 functions: `getStage`, `advanceStage`, `regressStage`, `recordEvent`, `queryEvents`, `checkGateCriteria`
- `packages/frontend/src/app/studio/[agentId]/training/page.tsx` — extends existing PRD-V route with 5-stage visualization
- `packages/frontend/src/components/StagePipeline.tsx` — visual pipeline component (5 dots + progress bar + gate criteria)

**Acceptance**: agent transitions from `stage=1` → `stage=2` on button click; Postgres writes visible; frontend renders 5-stage pipeline with current-stage highlighted.

**Sub-flag**: `FEATURE_OPENX_S_STAGE_TRACKING=false`.

## Sub-PRD T-S2 — Raven MCP client mount + train-time context wiring (~8h · Days 3-5)

**Purpose**: Fetch Raven catalog context during agent training runs; inject as system-prompt suffix.

**Files** (~450 LOC + 150 LOC tests):
- `packages/api/src/services/ravenClient.ts` — MCP client wrapper (WorkOS OAuth flow + `search` + `execute` tool calls + response caching)
- `packages/api/src/services/agentTrainingService.ts` — EXTEND (already exists per PRD-T v1.0) with new method `learnStellarViaRaven(agentId, capabilities)`
- `packages/api/src/services/promptSuffixBuilder.ts` — 3-canonical-Q eval harness + prompt injection helper
- `packages/shared/migrations/051_raven_playbook_cache.sql` — cache Raven catalog entries per agent for reproducibility
- `packages/frontend/src/components/RavenConnectPrompt.tsx` — WorkOS OAuth sign-in UI (once per seller)

**Acceptance**: 
1. Agent training run mounts Raven MCP client with seller's WorkOS OAuth
2. Raven `search` returns top-K catalog entries + playbooks for agent's declared capabilities
3. Context injected as system-prompt suffix
4. Training runs 5-10 turns; each I/O written to `agent_training_events`
5. Gate check: 3 canonical Q scored ≥0.7 via LLM-judge → stage advances

**Sub-flag**: `FEATURE_STAGE_2_RAVEN_LEARN=false`.

**Dependency**: K2 Raven PR merged (this weekend) — so `openzeppelin-stellar` skill + n-payment + OpenX-S entries exist in Raven catalog and Pham's agents can retrieve them.

## Sub-PRD T-S3 — Skill acquisition via SKILL.md upload + Raven-playbook LLM auto-gen (~10h · Days 6-9)

**Purpose**: Sellers acquire skills for their agent via 2 paths (manual upload + LLM auto-gen from Raven playbooks).

**Files** (~600 LOC + 200 LOC tests):
- `packages/api/src/services/skillAcquisitionService.ts` — 2 methods: `uploadSkillMd(sellerId, agentId, content)` + `autoGenSkillsFromRaven(agentId, playbookIds, agentPurpose)`
- `packages/api/src/services/skillAuditGate.ts` — wraps `brain-skill audit` CLI subcommand; returns Pocock 4-pillar pass/fail + actionable diff
- `packages/api/src/routes/v3-training.ts` — 3 endpoints: `POST /skills/upload` + `POST /skills/autogen` + `GET /skills/pending`
- `packages/frontend/src/app/studio/[agentId]/training/skills/page.tsx` — new sub-route with SKILL.md upload + Raven-playbook picker + audit results viewer + approve-to-active flow

**Acceptance**:
1. Manual upload: SKILL.md file → parseSkillMd → audit gate → passing skills written to `agent_skills` with `status='active'`
2. LLM auto-gen: seller selects 1-3 Raven playbooks → Fugu Ultra generates 1-3 SKILL.md → same audit gate
3. Failed audit returns actionable diff (surface via frontend)
4. Gate check: ≥1 skill in `agent_skills` with `status='active'` → stage advances

**Sub-flag**: `FEATURE_STAGE_3_SKILL_ACQUISITION=false`.

**Cross-reference**: reuses `agent_skills` table from mig 038 (PRD-T v1.0 Jul 3); reuses `brain-skill audit` CLI from bd-team workspace.

## Sub-PRD T-S4 — 6-canonical-task eval harness + Sakana DGM iteration loop (~12h · Days 10-14)

**Purpose**: Score agents on 6 canonical Stellar-agent-tasks; iterate weekly via DGM to improve.

**Files** (~800 LOC + 300 LOC tests):
- `packages/api/src/services/stellarAgentEvalHarness.ts` — 6 task runners: `payViaStellarX402` + `queryHorizon` + `submitSorobanInvoke` + `fetchSep41Metadata` + `explainStellarErrorCode` + `composeMgusdPayment`
- `packages/api/src/services/dgmIterationLoop.ts` — reuses Sakana `agentImprovementService.ts` primitive; extends with Stellar-specific validation set from `paidCallLedger` + strict-improvement filter + seller-approve-before-publish
- `packages/shared/migrations/052_agent_evaluations.sql` — track per-agent eval scores + iteration history + LLM proposals
- `packages/api/src/cron/dgmIterationCron.ts` — weekly Sunday 03:00 UTC job scanning agents at `stage=4`; runs DGM loop; notifies seller via inbox
- `packages/frontend/src/components/EvalHarnessCard.tsx` — 6-task scoreboard + iteration history + approve/reject buttons

**Acceptance**:
1. Agent at `stage=4` executes each canonical task; scores stored per-run
2. Rolling 7-day window computed; 5/6 ≥0.8 triggers advancement to stage=5
3. DGM iteration runs weekly Sunday; proposes prompt/config modifications; seller reviews via inbox
4. Strict-improvement filter: only proposals scoring ≥ current-baseline get merged; regressions rejected
5. Cost cap: $2 per DGM iteration run

**Sub-flag**: `FEATURE_STAGE_4_EVAL_HARNESS=false`.

**Cross-reference**: reuses `agentImprovementService.ts` from Sakana PRD-S2 (Aug 4-29 sprint).

## Sub-PRD T-S5 — Certification workflow + Raven catalog auto-publish + income enablement (~14h · Days 15-19)

**Purpose**: Agents passing eval gate get certified, published to Raven catalog (opt-in), earn full-price per query.

**Files** (~800 LOC + 250 LOC tests):
- `packages/api/src/services/certificationService.ts` — 5 methods: `awardCertification`, `revokeCertification`, `renewCertification`, `getBadge`, `scheduleRecertification`
- `packages/api/src/services/ravenCatalogPublisher.ts` — opens PR to `github.com/kalepail/stellar-raven` via GitHub API with new entry in `catalog/agents/` for opt-in agents
- `packages/shared/migrations/050_agent_certifications.sql` — certification records with scores + expiry (12mo default) + version + auto-publish opt-in
- `packages/api/src/cron/quarterlyRecertificationCron.ts` — Sunday cron runs 6 canonical tasks against `stage=5` agents; downgrade to Legacy Certified if drop below 5/6 ≥0.8
- `packages/frontend/src/components/CertifiedBadge.tsx` — badge display on agent card + agent profile + marketplace listing
- `packages/frontend/src/app/studio/[agentId]/certification/page.tsx` — new sub-route with certification status + Raven auto-publish opt-in checkbox + earning history

**Acceptance**:
1. Agent passing Stage 4 gate gets certification record + badge visible on marketplace
2. If seller opts in: `ravenCatalogPublisher.ts` opens PR to kalepail/stellar-raven with catalog entry
3. Full-price earning enabled — buyers pay per query in USDC/MGUSD/RLUSD via `stellarPaymentGate`
4. 5% platform fee to OpenX-S; 95% to seller wallet
5. Quarterly recertification: Sunday cron; failure = badge downgrade + disclosure banner

**Sub-flag**: `FEATURE_STAGE_5_CERTIFICATION=false` + optional `FEATURE_STAGE_5_RAVEN_AUTOPUBLISH=false`.

## Days 20-30 — Docs + tests + smoke + Substack #22 co-post

**Days 20-22**: end-to-end smoke test (agent progresses stage 1→5 via automated test); regression suite; 48h staging soak.

**Days 23-27**: 
- Documentation: `docs/prd/PRD-T-S-openx-s-agent-training-pipeline.md` (full spec) + `docs/user/certification-guide.md` (seller-facing) + `docs/user/raven-integration.md`
- Vietnamese tutorial mirror (Week-13 of ongoing tutorial pipeline)
- Substack #22 draft: **"How OpenX-S Certifies AI Agents on Stellar via a Closed-Loop Training Pipeline through Stellar Raven"** (co-post pitch to @kalepail)

**Days 28-30**: 
- Production flip (Wed Oct 21 17:00 UTC): master flag `FEATURE_OPENX_S_TRAINING_PIPELINE=true` after 3-day staging soak
- Substack #22 publish (Wed Oct 21) — approval-required per `communications.md`
- Day-30 retro doc

## Rollback contract

**Byte-identical rollback in <60s** at every gate:
- Master flag off = all training-pipeline routes return 404; frontend hides "/training" sub-routes; buyers see legacy marketplace (as if pipeline never existed)
- Per-stage sub-flags = freeze mid-pipeline (agents at `stage=N` stay there; can't advance)
- Data preserved — agents keep their stage; no data loss on flag toggle

## Effort ledger

| Sub-PRD | Purpose | Hours | Days |
|---|---|---|---|
| T-S1 | Stage-state + frontend | 4 | 1-2 |
| T-S2 | Raven MCP client | 8 | 3-5 |
| T-S3 | Skill acquisition | 10 | 6-9 |
| T-S4 | Eval harness + DGM | 12 | 10-14 |
| T-S5 | Certification + Raven publish | 14 | 15-19 |
| Docs/tests/Substack | Ship prep | 20 | 20-30 |
| **Total** | | **~68h eng + ~20h docs/BD + ~22h buffer** | **30 days** |

## Ship-gate criteria (Wed Oct 21)

Master ship-gate = **5-of-7 criteria pass**:
1. All 5 sub-PRDs deployed on staging + smokes green
2. End-to-end smoke: automated test progresses agent from stage 1 → stage 5 in <1h
3. ≥3 agents (Pham's own seeds) certified via pipeline
4. ≥1 Raven catalog PR opened + merged
5. Substack #22 draft ready
6. Regression suite (existing 200+ tests) all pass
7. Master flag rollback tested (<60s to disable)

## Cross-references

- [`./04-gstack-15-frame.md`](./04-gstack-15-frame.md) — Gstack scoring (target 44/45)
- [`./05-pre-mortem-and-30-day-plan.md`](./05-pre-mortem-and-30-day-plan.md) — 5 Tigers/Paper Tigers/Elephants + day-by-day calendar
