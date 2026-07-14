# 03-unified-execution-playbook.md — 8-week Aug 4 → Sep 24 sprint plan

**Single source of truth** for the unified PRD-U + PRD-V rollout with all 8 corrections applied + all 12 concerns mitigated + all cross-product sync points enforced.

## Timeline overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  Jul 5 - Aug 3  │  PRE-SPRINT PREP (30 days)                                │
│                 │    Sakana PRD-S1 (Jul 7-13) → PRD-S2 (Jul 14-20)          │
│                 │    n-payment v0.30 W1-W5 (Jul 1 → Aug 3)                  │
│                 │    Day-1 Pham actions (Jul 5)                              │
└─────────────────────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────────────────────┐
│  Aug 4 - Aug 29 │  PRD-U SPRINT (26 days = 4 weeks)                          │
│                 │    W1: PRD-U1 OAP Registration                             │
│                 │    W2: PRD-U2 Typed Context + PRD-U3 Skill Autoloader     │
│                 │       Mid-gate Fri Aug 15                                  │
│                 │    W3: PRD-U3 Sub-Agent Orch + PRD-U4 Auto-Dream          │
│                 │    W4: PRD-U5 Multi-Rail + PRD-U6 Federation              │
│                 │       SHIP GATE Fri Aug 29 (5-of-7 criteria)              │
└─────────────────────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────────────────────┐
│  Aug 30 - Sep 5 │  PRD-U SOAK (7 days)                                       │
│                 │    Monitor 4xx rate + latency + auto-dream costs           │
│                 │    Wed Sep 3 PRD-U PRODUCTION FLIP                         │
│                 │    Substack #29 publishes Wed Aug 27 → drives adoption     │
└─────────────────────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────────────────────┐
│  Sep 8 - Sep 19 │  PRD-V SPRINT (12 days = 2 weeks)                          │
│                 │    W1: V1 Home + V2 Overview + backend + mig 046           │
│                 │       Mid-gate Fri Sep 12                                  │
│                 │    W2: V3 Training + V4 Tasks + V5 Memory + V6 Federation │
│                 │       SHIP GATE Fri Sep 19 (5-of-7 criteria)              │
└─────────────────────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────────────────────┐
│  Sep 20 - Sep 23│  PRD-V SOAK (4 days)                                       │
│                 │    Wed Sep 24 PRD-V PRODUCTION FLIP                         │
│                 │    Substack #32 publishes Wed Sep 24                       │
└─────────────────────────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────────────────────────┐
│  Sep 25 - Oct 3 │  POST-SHIP MONITORING (9 days)                             │
│                 │    OWS v0.27 sprint (Sep 22-28) — sync with PRD-U5         │
│                 │    Day-30 KPI check-in Sun Sep 28 for PRD-U                │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Total**: 60 days of active work + 20 days of monitoring/prep + 4 mandatory rest Sundays.

---

## Sun Jul 5 (T-30 days) — Day-1 kickoff actions

Seven concrete actions:

1. **Draft in-tree PRDs** at `docs/prd/PRD-U-openx-agent-protocol-v2.md` + `docs/prd/PRD-V-seller-portal-v1.md` with 8 corrections applied
2. **Publish `openx.so/.well-known/openx-agent.json` stub** (dogfood) — even before Aug 4 sprint, seed the URL so external agents can validate
3. **Publish `openx.so/auth.md` stub** — even 1 paragraph is enough Day-1 (fleshes out in W1)
4. **Send 8 pre-sprint outbound DMs**:
   - context.dev (Nick Khami / Mintlify integrator)
   - effect-mcp (Tim Smart)
   - Unabyss team via Product Hunt
   - AnySpend/B3 (Jonathan Reed)
   - MoonPay OWS (Ivan Soto-Wright)
   - Merit Systems (AgentCash + mppscan)
   - Sakana David Ha (`@hardmaru`)
   - Jesse Vincent (obra/superpowers)
5. **Update workspace README** to add finalization session row (increment OpenX count to 23)
6. **Schedule mandatory rests**: Aug 10 · Aug 17 · Aug 24 · Sep 7 · Sep 14 · Sep 21 (all Sundays)
7. **Confirm Sakana PRD-S2 timeline** with self — PRD-S2 W2 Jul 14-20 must complete for PRD-U4 W3 Aug 18-22 reuse

---

## PRD-U Sprint (Aug 4 - Aug 29) — 168h across 4 weeks

### Week 1 — Aug 4-8: PRD-U1 OAP Registration (~24h)

| Task | Owner | Effort | Deliverable |
|---|---|---|---|
| T-001 Migration 040 `oap_registrations` | Pham | 4h | 2 tables + rollback SQL |
| T-002 `oapService.ts` | Pham | 6h | 5 methods + Zod validation |
| T-003 `POST /v3/oap/register` route | Pham | 3h | 3 input modes (URL / inline / NL fallback) |
| T-004 `.well-known/openx-agent.json` public route | Pham | 2h | OpenX dogfoods its own manifest |
| T-005 `openx.so/auth.md` public route | Pham | 3h | Machine-readable registration guide |
| T-006 MCP tool `openx_oap_register` | Pham | 3h | 12th MCP tool |
| T-007 Human docs at `docs.openx.so/oap-spec` | Pham | 2h | Human-readable protocol spec |
| T-008 Smoke test `smoke-oap-e2e.ts` | Pham | 3h | E2E round-trip in <60s |
| T-009 PRD-U1 release notes | Pham | 2h | Deployment steps |
| T-010 8 outbound DMs | Pham | 2h | DM log |

**W1 checkpoint Fri Aug 8 EOD**: PRD-U1 shipped to staging, all 10 tasks done, PR reviewed, smoke test green.

### Week 2 — Aug 11-15: PRD-U2 Typed Context + PRD-U3 Autoloader (~24h)

**CORRECTED SCOPE**: Migration 042 does NOT include `ALTER agent_skills.trigger_patterns TYPE jsonb` (already jsonb per Correction 1). Reduced from 140 LOC → 100 LOC. Save ~1-2h.

| Task | Owner | Effort | Deliverable |
|---|---|---|---|
| T-011 Migration 041 `typed_contexts` | Pham | 3h | `oap_context_envelopes` table |
| T-012 Zod schemas `sdk/oap/schemas.ts` | Pham | 6h | OapEnvelope + OapResponse + auto-gen |
| T-013 OapValidation middleware | Pham | 4h | Pass-through + strict modes |
| T-014 Chat service refactor for envelope input | Pham | 4h | ≥50% token reduction verified |
| T-015 MCP tools auto-gen from Zod | Pham | 3h | Cross-language bindings |
| T-016 Migration 042 (CORRECTED SCOPE) | Pham | **3h** (was 4h) | `sub_agent_hires` + `agent_router_policies` only |
| T-017 skillAutoloaderService (reuses parseSkillMd import) | Pham | **5.5h** (was 6h) | 30-min saved via correction 3 |
| T-018 Wire autoloader into v1Public | Pham | 3h | Feature-flag guarded |
| T-019 Trigger migration script | Pham | 2h | Idempotent |
| T-020 W2 smoke test | Pham | 3h | E2E typed context |

**MID-SPRINT GATE Fri Aug 15 EOD**: PRD-U1 + PRD-U2 + PRD-U3 (autoloader) shipped to staging.
- **Gate criterion**: 2-of-3 core capabilities working (U1 registration + U2 envelope validates + U3 autoloader selects skills deterministically) → proceed to W3
- **If <2/3**: delay U3 (orchestrator) + U4-U6 by 3 days; re-plan W3-W4

### Week 3 — Aug 18-22: PRD-U3 Sub-Agent + PRD-U4 Auto-Dream (~24h)

**REUSE**: PRD-U4 imports Sakana PRD-S2 `agentImprovementService.ts` primitive (~30% shared) — depends on Sakana W2 Jul 14-20 ship.

| Task | Owner | Effort | Deliverable |
|---|---|---|---|
| T-021 agentRouter.ts | Pham | 4h | 5 policies (rr/lru/usage-aware/cost-aware/reputation-aware) |
| T-022 subAgentOrchestrator.ts | Pham | 8h | Fan-out/fan-in with revenue split |
| T-023 `POST /v3/agents/:id/orchestrate` | Pham | 2h | Endpoint + auth + rate-limit |
| T-024 Migration 043 auto_dream_runs | Pham | 3h | 3 tables |
| T-025 autoDreamService (reuses Sakana PRD-S2) | Pham | 7h | 4-phase + $1.80 hard cap |
| T-026 autoDreamCron worker | Pham | 2h | Weekly Sunday 03:00 UTC |
| T-027 Approval endpoint | Pham | 2h | EIP-712 verified |
| T-028 Approval notification wire-up | Pham | 2h | PRD-H v2 M3 reuse |
| T-029 W3 smoke test | Pham | 4h | E2E orchestration + dream |

### Week 4 — Aug 25-29: PRD-U5 Multi-Rail + PRD-U6 Federation + Ship-Gate (~24h)

**COORDINATE**: PRD-U5 uses OWS v0.26 stable (OWS v0.27 sprint Sep 22-28 — Correction C12).
**COORDINATE**: PRD-U6 composes with n-payment v0.30 `paidTool().publishTo([])` federator.

| Task | Owner | Effort | Deliverable |
|---|---|---|---|
| T-030 Migration 044 anyspend_quotes | Pham | 3h | 1 table + 3 alters |
| T-031 paymentCompatService.ts | Pham | 5h | AnySpend + MPP + USDC orchestration |
| T-032 anyspendAdapter.ts | Pham | 3h | Wraps `@b3dotfun/anyspend-x402` |
| T-033 mppAdapter.ts | Pham | 2h | Merit Systems facilitator |
| T-034 `POST /v3/pay/compat` | Pham | 2h | Quote + optional swap-then-settle |
| T-035 Migration 045 federated_marketplace_pings | Pham | 3h | 3 tables |
| T-036 federationService.ts | Pham | 6h | 7-registry parallel broadcast |
| T-037 7 per-registry adapters | Pham | 5h | ~50-100 LOC each |
| T-038 reputationService.ts | Pham | 3h | Composite scoring |
| T-039 reputationIngestionCron.ts | Pham | 2h | Daily 04:00 UTC |
| T-040 Ship-gate smoke test | Pham | 3h | 7-criterion verification |
| T-041 Ship-gate documentation | Pham | 2h | Release notes |

**SHIP GATE Fri Aug 29 EOD** — 5-of-7 criteria:
1. All 6 sub-PRDs deployed to staging
2. ≥3 external OAP registrations on staging (Pham dogfoods 3 of the 7 seed kit owners)
3. ≥1 sub-agent workflow completes end-to-end (Primary + 2 sub-agents)
4. Auto-dream cron completes 1 successful run
5. AnySpend cross-token quote returns for at least 1 non-USDC token
6. x402scan federation confirms listing for at least 1 OpenX agent
7. Master flag `FEATURE_OPENX_V2=false` rollback tested (all v3 endpoints byte-identical)

**Verdict logic**:
- 5-7/7 → production-flip Wed Sep 3 (5-day soak Aug 30-Sep 2)
- 3-4/7 → fix critical criteria + delay 3 days to Mon Sep 8
- ≤2/7 → freeze + retro; PRD-U ships as v0.1-lite (U1+U2+U3 only) with U4-U6 as v0.2 targeting late-Sep

---

## PRD-U Soak (Aug 30 - Sep 5) — 7 days

**Monitoring** (automated, minimal Pham time):
- **4xx rate** on `/v3/*` endpoints — alert if >0.5%
- **Latency P95** on `/v3/agents/:id/call` — alert if >2s
- **Auto-dream cost** — daily aggregate; alert if any agent >$3/week
- **Federation broadcast success rate** — daily; alert if <80% listed
- **Substack #29 publishes Wed Aug 27** (drafted during W3-W4 sprint)

**Wed Sep 3 EOD — PRD-U PRODUCTION FLIP** (feature flags → true).

Rollback trigger: any P0 incident (4xx spike >2%, prod TEE outage, cross-token settlement drift >0.1%) → flip all sub-flags to false within 10min.

---

## PRD-V Sprint (Sep 8 - Sep 19) — 65h across 2 weeks

### Week 1 — Sep 8-12: V1 Home + V2 Overview + backend + mig 046 (~28h)

| Task | Owner | Effort | Deliverable |
|---|---|---|---|
| T-101 Migration 046 studio_dashboards | Pham | 2h | Materialized view + 2 indexes |
| T-102 StudioService | Pham | 6h | 6 methods |
| T-103 `v3-studio.ts` routes | Pham | 3h | 6 endpoints |
| T-104 Refresh cron worker | Pham | 1h | Every 5min |
| T-105 Legacy fallback move | Pham | 1h | /studio/(legacy)/page.tsx |
| T-106 KPICard + AgentGridCard | Pham | 3h | 2 new components |
| T-107 V1 Seller Home page | Pham | 4h | Multi-agent list + KPIs |
| T-108 V2 layout.tsx tab bar | Pham | 2h | 6 tabs sticky |
| T-109 TrainingStagePill component | Pham | 2h | Stage 0-4 badge |
| T-110 SetupChecklist component | Pham | 3h | Toku-inspired |
| T-111 V2 Overview page | Pham | 3h | KPI cards + activity + sidebar |
| T-112 W1 smoke test | Pham | 2h | E2E studio traversal |

**MID-SPRINT GATE Fri Sep 12 EOD** — 3-of-3 core (V1 renders + V2 renders + backend responds) → proceed W2. If <2/3 → delay W2 by 2 days.

### Week 2 — Sep 15-19: V3-V6 + Ship Gate (~27h)

| Task | Owner | Effort | Deliverable |
|---|---|---|---|
| T-113 EvalScorecard (empty-state MVP per C11) | Pham | 4h | 6-task grid |
| T-114 V3 Training Pipeline page | Pham | 4h | Stage viz + skills panel |
| T-115 TaskChain component | Pham | 4h | Attestation chain viewer |
| T-116 V4 Tasks & Hires page | Pham | 4h | 3 sub-tabs + drawer |
| T-117 DreamDiffReview component | Pham | 5h | Approve/reject/simulate flow |
| T-118 V5 Dream Memory Console page | Pham | 3h | Diffs + history + rollback |
| T-119 FederationStatusGrid + ReputationSnapshotChart | Pham | 3h | 7 rows + multi-metric chart |
| T-120 V6 Federation & Revenue page | Pham | 2h | Grid + ledger + broadcast |
| T-121 V7 Settings placeholder | Pham | 1h | Existing settings wire |
| T-122 Ship-gate smoke test | Pham | 3h | Full 6-tab traversal |
| T-123 Ship-gate documentation | Pham | 2h | Release notes |

**SHIP GATE Fri Sep 19 EOD** — 5-of-7 criteria:
1. All 6 sub-modules deployed to staging + Lighthouse ≥85 mobile
2. `/studio/[agentId]/memory` dream-diff approve/reject E2E works
3. `/studio/[agentId]/tasks` renders 20+ mock hires with TTFB ≤800ms + LCP ≤2.5s
4. `/studio/[agentId]/federation` shows real listing status for ≥3 registries live-fetched
5. Master flag `FEATURE_SELLER_PORTAL_V1=false` returns Jul 3 legacy page byte-identical
6. Substack #32 draft ready
7. Zero WCAG-AA blocking accessibility violations

**Verdict logic**:
- 5-7/7 → production-flip Wed Sep 24 (4-day soak Sep 20-23)
- 3-4/7 → fix critical + delay 3 days to Mon Sep 22
- ≤2/7 → freeze + ship v0.1-lite (V1+V2 only) with V3-V6 as v0.2 late-Sep

---

## PRD-V Soak (Sep 20 - Sep 23) — 4 days

**Monitoring** (automated):
- Studio page P95 TTFB — alert if >1s
- Dream-diff approval action success rate — alert if <95%
- Federation-status accuracy — alert if any registry has >20% stale rate

**Wed Sep 24 EOD — PRD-V PRODUCTION FLIP** + Substack #32 publishes.

---

## Post-ship monitoring (Sep 25 - Oct 3)

**Sept 22-28 — OWS v0.27 sprint** (per Correction C12 — coordinate for API stability with PRD-U5).

**Sun Sep 28 — Day-30 KPI checkpoint for PRD-U**:
- ≥10 external `.well-known/openx-agent.json` registrations
- ≥3 sub-agent workflows in production
- ≥5 auto-dream cron runs completed
- ≥1 cross-token payment via AnySpend
- ≥3 federated marketplace listings
- ≥100 typed-context envelopes on wire

**Wed Oct 22 — Day-30 KPI checkpoint for PRD-V + Substack #33 retro**:
- ≥80% active sellers land on `/studio/[agentId]` within 7 days of first hire
- ≥50% pending dream diffs approved via UI
- ≥30% sellers view federation status page ≥1 time
- Zero P0 incidents from `/studio/*` route family
- Median `/studio/[agentId]` TTFB ≤ 800ms

---

## Cross-product sync points (verified)

| Date | Product | Ship | Dependency |
|---|---|---|---|
| Jul 7-13 | Sakana PRD-S1 | Fugu backend integration | Independent |
| Jul 14-20 | Sakana PRD-S2 | `agentImprovementService.ts` | **PRD-U4 depends** |
| Jul 21-27 | Sakana PRD-S3 | TRINITY workflow roles | Independent |
| Jul 28-Aug 1 | Sakana PRD-S4 | Conductor threads | Independent |
| Jul 1-Sep 21 | n-payment v0.30 W1-W12 | `paidTool().publishTo([])` federator | **PRD-U6 composes** |
| Aug 4-29 | **PRD-U** | 6 sub-PRDs | Depends on Sakana PRD-S2 (Jul 20) |
| Aug 1 | hypermove.dev Sprint 1 | Publishes `.well-known/openx-agent.json` reference impl | Independent |
| Sep 3 | PRD-U production flip | | **PRD-V depends** |
| Sep 8-19 | **PRD-V** | 6 sub-modules | Depends on PRD-U flip (Sep 3) |
| Sep 22-28 | OWS v0.27 | CAIP-2 rewrite | **PRD-U5 coordinates** (C12) |
| Sep 24 | PRD-V production flip | | |

---

## Rollback triggers (per sub-PRD)

Automatic rollback (flip sub-flag to `false`) triggered by:

| Trigger | Action | Owner |
|---|---|---|
| 4xx spike >2% for 10min on `/v3/oap/*` | `FEATURE_OAP_REGISTRATION=false` | Automated |
| Any HIGH-severity CVE in Zod dependency | `FEATURE_TYPED_CONTEXT=false` | Pham (manual) |
| Fugu Ultra + Bedrock Claude both 5xx for >30min | Auto-dream cron paused | Automated |
| >20% federation broadcasts fail for 24h | Broadcasting paused, sellers notified | Automated |
| P95 studio page TTFB >2s for 1h | Studio behind flag → legacy fallback | Automated |
| Sub-agent orchestration cost overrun (>$10 total per hire) | `FEATURE_SUB_AGENT_ORCHESTRATION=false` | Automated |
| Any P0 (auth bypass, key leak, data corruption) | ALL feature flags → false | Pham + automation |

Rollback SLA: 10 minutes from alert to flag flipped.

---

## Emergency contacts + escalation

**Pham** — primary on all issues (solo builder).

**Escalation** (in order):
1. Feature flag rollback (self-service)
2. Migration rollback (`_down.sql` files ready)
3. Full staging quarantine (route to /dashboard legacy)
4. Public notice via `openx.so/status` page

---

## Substack cadence (locked)

- **#29** — *"OpenX is now a protocol, not a marketplace"* — publishes Wed Aug 27 (during PRD-U W4)
- **#30** — *"OpenX Agent Protocol v2 Day-30 retro"* — publishes Sun Sep 28 (PRD-U Day-30)
- **#31** — *"The seller cockpit for OpenX v2"* — publishes Wed Sep 24 (PRD-V flip day)
- **#32** — *"PRD-V Day-30 retro + Q4 roadmap"* — publishes Wed Oct 22

Vietnamese tutorial companions (for APAC DAO + sqrDAO + Superteam VN + Risein):
- #29-vi (Aug 30)
- #31-vi (Sep 27)

---

## Final locked sentence

**PRD-U ships Aug 4-29 (168h post-verification) → 5-day soak → production flip Wed Sep 3. PRD-V ships Sep 8-19 (65h) → 4-day soak → production flip Wed Sep 24. 4 explicit ship gates (mid-U Aug 15 + U-ship Aug 29 + mid-V Sep 12 + V-ship Sep 19) each with 3-5 concrete-metric go/no-go criteria. 7 automated rollback triggers with 10-minute SLA. Cross-product sync verified with Sakana PRD-S2 (Jul 14-20 prereq for PRD-U4), n-payment v0.30 W1-W12 (composes with PRD-U6), OWS v0.27 (Sep 22-28 coordinated with PRD-U5). 8 corrections applied to prior PRDs based on source-code verification. 12 concerns mitigated with per-concern owner + timing + fallback. 4 Substack posts + 2 Vietnamese tutorials scheduled Aug 27 → Oct 22. Total Pham time 233h at avg 29h/week over 8 weeks alongside parallel n-payment + Sakana work. GO.**
