# 04-ship-decision-matrix.md — Per-sub-PRD go/no-go criteria

**Purpose**: Every sub-PRD (U1-U6 + V1-V6) has explicit go/no-go criteria with measurable thresholds. Sprint decisions are data-driven, not vibes-driven.

---

## PRD-U ship gates

### Mid-sprint gate — Fri Aug 15 EOD

**Purpose**: Verify PRD-U1 + PRD-U2 + PRD-U3 (autoloader half) shipped correctly before committing to W3-W4.

| # | Criterion | Threshold | Verification |
|---|---|---|---|
| M1 | PRD-U1 OAP endpoint responds | `POST /v3/oap/register` returns 200 with valid manifest input | Smoke test T-008 |
| M2 | PRD-U1 dogfood | `openx.so/.well-known/openx-agent.json` returns valid JSON | curl on staging |
| M3 | PRD-U2 envelope validation | 20 recorded pre-v2 requests return byte-identical responses | Contract test T-020 |
| M4 | PRD-U2 token reduction | ≥50% token savings on 5 representative queries | Metric log |
| M5 | PRD-U3 autoloader determinism | Same buyer prompt → same skill set loaded 3 consecutive runs | Smoke test T-020 |

**Verdict logic**:
- **5/5** → Proceed to W3 as planned
- **4/5** → Fix 1 failed criterion by EOD Sat Aug 16; proceed W3 Mon Aug 18
- **3/5** → Delay W3 by 3 days (start Wed Aug 20); notify stakeholders
- **≤2/5** → Freeze W3; retrospective; possibly ship v0.1 as U1+U2 only

---

### PRD-U Ship Gate — Fri Aug 29 EOD

**Purpose**: Green-light 5-day soak + Wed Sep 3 production flip.

| # | Criterion | Threshold | Verification |
|---|---|---|---|
| S1 | Deployment | All 6 sub-PRDs deployed to staging | Deploy log |
| S2 | External adoption seed | ≥3 external OAP registrations (Pham dogfoods 3 of 7 kit-owner agents) | `SELECT COUNT(*) FROM oap_manifests WHERE owner_type='external'` |
| S3 | Sub-agent orchestration | ≥1 primary + 2 sub-agents workflow completes end-to-end with correct revenue split | Smoke test T-040 |
| S4 | Auto-dream | 1 dream cycle completes 4 phases + produces valid diff proposal + cost ≤$2 | `SELECT * FROM auto_dream_runs WHERE status='completed' LIMIT 1` |
| S5 | Cross-token payment | AnySpend quote returns for at least 1 non-USDC token pair | `curl /v3/pay/compat {"from":"B3","to":"USDC","amount":"10.0"}` |
| S6 | Federation | x402scan OR mppscan OR agentcash confirms at least 1 OpenX agent listing | External URL check |
| S7 | Rollback tested | `FEATURE_OPENX_V2=false` returns pre-v2 endpoints byte-identical | Diff test against Jul 3 baseline |

**Verdict logic**:
- **5-7/7** → Proceed to soak Aug 30-Sep 2; PRODUCTION FLIP Wed Sep 3
- **3-4/7** → Fix critical (S1 + S7 mandatory) + delay flip 3 days to Sat Sep 6
- **≤2/7** → Freeze; ship v0.1-lite (U1+U2+U3 only) mid-Sep; U4-U6 as v0.2 late-Sep or early Oct

---

## PRD-V ship gates

### Mid-sprint gate — Fri Sep 12 EOD

**Purpose**: Verify V1 + V2 + backend + migration 046 before committing to V3-V6.

| # | Criterion | Threshold | Verification |
|---|---|---|---|
| VM1 | V1 renders | `/studio` shows multi-agent list for test seller with 3 agents | Manual E2E |
| VM2 | V2 renders | `/studio/en-vi-translator` shows Overview tab with correct data | Manual E2E |
| VM3 | Backend responds | All 6 new endpoints return 200 on staging | Smoke test T-112 |
| VM4 | Migration 046 stable | `studio_agent_metrics` materialized view refreshes without lock contention | `EXPLAIN ANALYZE REFRESH MATERIALIZED VIEW ...` |
| VM5 | Lighthouse ≥85 mobile | V1 + V2 pages both hit target | Lighthouse CLI |

**Verdict**:
- 3-5/5 → Proceed to W2
- <3/5 → Delay W2 by 2 days

---

### PRD-V Ship Gate — Fri Sep 19 EOD

| # | Criterion | Threshold | Verification |
|---|---|---|---|
| VS1 | 6 sub-modules deployed | All V1-V6 routes accessible on staging | Deploy log |
| VS2 | Lighthouse target | V2 Overview + V3 Training + V4 Tasks + V5 Memory + V6 Federation all ≥85 mobile | Lighthouse CLI |
| VS3 | Dream diff E2E | `/studio/[id]/memory` approve → new persona version written → new hire uses new persona | Smoke test T-122 |
| VS4 | V4 perf | Renders 20+ mock hires with TTFB ≤800ms + LCP ≤2.5s | Perf trace |
| VS5 | V6 federation status | Shows real listing for ≥3 registries live-fetched | Manual verify |
| VS6 | Rollback tested | `FEATURE_SELLER_PORTAL_V1=false` returns Jul 3 legacy page byte-identical | Diff test |
| VS7 | Accessibility | Zero WCAG-AA blocking violations | axe-core audit |

**Verdict**:
- 5-7/7 → Soak Sep 20-23 + PRODUCTION FLIP Wed Sep 24
- 3-4/7 → Fix critical + delay flip 3 days to Sat Sep 27
- ≤2/7 → Freeze; ship V1+V2 only as v0.1-lite; V3-V6 as v0.2 late-Sep

---

## Individual sub-PRD acceptance (all ship-gate items above pass = sub-PRD accepted)

### PRD-U1 — OAP Registration

- ✅ `POST /v3/oap/register` returns `{agent_id, slug, bearer_token, paywall_url, curl_example}` in <5s
- ✅ Same manifest posted twice returns same `agent_id` (idempotent)
- ✅ `openx.so/auth.md` parses correctly in Claude Code + Cursor + Codex (3 harness test)
- ✅ OpenX's own `.well-known/openx-agent.json` validates against OAP schema
- ✅ EIP-712 sig validates when present; rejects invalid

### PRD-U2 — Typed Context Envelope

- ✅ TypeScript build strict mode passes; envelope types exported from `@openx/sdk`
- ✅ Zod schema → valid JSON Schema (verified with ajv)
- ✅ `POST /v3/agents/:id/call` with OapEnvelope works; without envelope falls back to legacy
- ✅ Envelope schema violation returns 400 with typed error path
- ✅ ≥50% token savings on 5 representative queries (envelope vs string blob)

### PRD-U3 — Skill Autoloader + Sub-Agent Hierarchy

- ✅ Same buyer prompt → same set of loaded skills (determinism)
- ✅ Skill Listing Budget respected: total loaded skill tokens ≤ budget (3000 default)
- ✅ Sub-agent orchestrator decomposes "translate then audit" into 2 sub-hires
- ✅ Revenue split: primary 20% + sub-agents 75% + platform 5%
- ✅ `max_sub_agents=0` for sub-agents enforced (no recursive spawning)
- ✅ Existing substring-match agents auto-migrate to typed keyword triggers idempotently

### PRD-U4 — Auto-Dream Memory Consolidator

- ✅ Cron runs Sunday 03:00 UTC + processes agents with ≥10 hires since last dream
- ✅ Cost per run ≤ $1.80 (verified with billing metric; below $2 nominal cap)
- ✅ 4 phases execute in order; failed phase → rollback + retry next week
- ✅ Seller receives diff notification within 30s of Phase 4
- ✅ `POST /v3/agents/:id/dream/:runId/approve` with EIP-712 sig writes new persona version
- ✅ Rejection preserves current state; no orphan skill rows
- ✅ Post-approval eval-harness re-run verifies net-positive on ≥5/6 canonical tasks

### PRD-U5 — Multi-Rail Payment Compatibility Layer

- ✅ `POST /v3/pay/compat {"from":"B3","to":"USDC","amount":"10.0"}` returns valid AnySpend quote <2s
- ✅ Full flow: buyer B3 → AnySpend swap → seller USDC on Base — verified on Base Sepolia
- ✅ Slippage protection: quote invalidates after 60s
- ✅ Gasless via EIP-2612 / EIP-3009 supported tokens
- ✅ Fallback: if AnySpend fails, source_token = destination_token legacy behavior
- ✅ MPP adapter routes to Merit Systems facilitator; verified test tx on mppscan

### PRD-U6 — Federation + Reputation

- ✅ Broadcast to all 7 registries in one API call; per-registry parallel with retry
- ✅ x402scan listing confirmed via HEAD within 24h of broadcast (auto-crawl detects .well-known)
- ✅ mppscan listing confirmed via API within 5min
- ✅ AgentCash listing confirmed via `POST /apis` within 30s
- ✅ Reputation cron runs daily 04:00 UTC; updates `reputation_snapshots`
- ✅ Composite reputation surfaces on OpenX search ranking
- ✅ Delisting works: `mode="delist"` removes from all 7 registries

### PRD-V1 — Seller Home

- ✅ Renders 3 agent cards + aggregate header with correct KPI sums for test seller
- ✅ Empty state renders CTA to `/studio?tab=onboard`
- ✅ Click agent card navigates to `/studio/[agentId]`
- ✅ Lighthouse ≥85 mobile

### PRD-V2 — Agent Overview

- ✅ Renders correctly for Stage 0 + Stage 2 + Stage 4 fixture agents
- ✅ Setup checklist inline-fix button opens correct modal per step
- ✅ Tab bar persists on navigation to child tabs (no re-render)
- ✅ Live activity feed updates within 15s of new paid_call
- ✅ Quick actions badge count matches `pending_actions` in API response

### PRD-V3 — Training Pipeline

- ✅ Stage 0 agent shows Stage 0 highlighted + progress-to-Stage-1 correct
- ✅ Stage 4 agent shows all 5 stages checkmarked
- ✅ EvalScorecard shows 5/6 pass state for Stage-2 agent (empty state if harness deferred per C11)
- ✅ SKILL.md upload increments skill count + updates training_stage if needed
- ✅ "Run eval harness" button rate-limits correctly (1/hour)

### PRD-V4 — Tasks & Hires

- ✅ Primary tab: hires where agent is primary
- ✅ Sub-Agent tab: hires where agent is a sub-hire
- ✅ Attestation chain viewer traverses `parent_hash` pointers correctly
- ✅ Revenue breakdown sums to total cost
- ✅ Empty state renders "No hires yet" CTA
- ✅ Load 20+ hires with pagination <500ms

### PRD-V5 — Dream Memory Console

- ✅ Pending diff renders with old/new text + rationale + predicted delta
- ✅ Approve writes new persona version → agent inference immediately uses new version
- ✅ Reject preserves state; no orphan skill rows
- ✅ Approve requires EIP-712 signature (owner-only)
- ✅ Version history shows chronological list; rollback restores atomically
- ✅ CognitiveLanes renders L1-L5 correctly (per existing test suite)

### PRD-V6 — Federation & Revenue

- ✅ All 7 registries render with correct status (verified against real API responses)
- ✅ Composite reputation matches OpenX-native scoring
- ✅ Revenue ledger sums correctly across primary + sub-agent + credit-pool
- ✅ Cross-token settlement rows show AnySpend swap route
- ✅ Broadcast-to-all button completes in <30s + updates all row statuses

---

## Aggregate decision framework

If we grade every sub-PRD on: **(acceptance-pass-count) / (total-acceptance-criteria)**:

- PRD-U aggregate: 7 sub-PRDs × ~5 criteria each = ~35 criteria total; **target ≥90% pass rate (32/35)**
- PRD-V aggregate: 6 sub-modules × ~5 criteria each = ~30 criteria total; **target ≥90% pass rate (27/30)**

If pass rate is:
- **≥90%** → Ship
- **75-89%** → Ship v0.1-lite (deferred sub-PRDs shipped v0.2 2-4 weeks later)
- **<75%** → Retro + reshape scope

---

## Anti-goals (explicit non-scope)

To prevent scope creep during sprint:

**PRD-U anti-goals**:
- ❌ No new smart contract deployments
- ❌ No changes to Fhenix CoFHE / Phala TEE / x402 USDC settlement
- ❌ No changes to Privy embedded wallet or Coinflow adapter
- ❌ No changes to `sellerPublishService.publish()` atomic 5-step TX
- ❌ No changes to `paidCallLedger`

**PRD-V anti-goals**:
- ❌ No changes to `/agent/[id]` buyer-facing routes
- ❌ No changes to `/marketplace`
- ❌ No changes to `/inbox` or `/messages`
- ❌ No changes to PRD-U endpoints
- ❌ No new smart contracts
- ❌ No changes to Privy / Coinflow

If any task creeps into anti-goal territory, defer to v1.1.

---

## Success declaration

**PRD-U success declared Sun Sep 28**:
- ≥10 external OAP registrations recorded
- ≥3 sub-agent workflows in production
- ≥5 auto-dream cron runs completed
- ≥1 cross-token payment via AnySpend
- ≥3 federated marketplace listings
- ≥100 typed-context envelopes on wire
- Zero P0 incidents 30 days post-flip

**PRD-V success declared Wed Oct 22**:
- ≥80% active sellers land on `/studio/[agentId]` within 7 days of first hire
- ≥50% pending dream diffs approved via UI
- ≥30% sellers view federation status page ≥1 time
- Zero P0 incidents from `/studio/*` route family
- Median `/studio/[agentId]` TTFB ≤ 800ms

If success declared → Substack #33 retro publishes Wed Oct 22 + Q4 roadmap locked.

If any criterion misses → retrospective + scope adjustment for v1.1 (target mid-Nov).
