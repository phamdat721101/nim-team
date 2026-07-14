# 02-concerns-resolved.md — 12 concerns with concrete mitigations

Every concern collected from Jul 4 morning PRD-U pre-mortem (5 Tigers) + Jul 4 afternoon PRD-V pre-mortem (4 Tigers) + explanation Q&A discussion + verification pass findings. Each has (a) description, (b) probability × severity, (c) concrete mitigation with owner + timing.

---

## From PRD-U pre-mortem (5 Tigers)

### C1 — External adoption of OAP <5% Day-30 (30% × MED)

**What could happen**: `.well-known/openx-agent.json` doesn't get organic adoption; only Pham's 7 seed kits register.

**Concrete mitigations**:
1. **Pham dogfoods**: Publish OpenX's own `.well-known/openx-agent.json` at `openx.so` Day-1 (T-001 in Aug 4 sprint)
2. **hypermove.dev reference impl**: Ship `.well-known/openx-agent.json` on hypermove.dev by Aug 1 (Sprint 1 kickoff already planned)
3. **8 named outbound DMs** (in PRD-U T-010): context.dev + effect-mcp + Unabyss team + AnySpend/B3 + MoonPay OWS + Merit Systems + claw-router author + Sakana David Ha
4. **Anthropic Skills Catalog submission** (in PRD-U T-048): submit OpenX-as-a-skill hosting page for cross-marketplace discovery
5. **Coinbase AgentKit migration cohort**: T-150 to Nov 30 sunset — target with `openx-migrate-agentkit` skill (Day-30 backlog)

**Owner**: Pham · **Timing**: Day-1 (Sun Jul 5) draft outbound DMs + Aug 4 send

**Fallback if Day-30 shows <5 external registrations**: pivot Substack #30 retro to "why OAP adoption lagged" + accelerate `openx-migrate-agentkit` skill from Day-30 to Day-14.

---

### C2 — Typed schemas break existing v3 clients (20% × MED)

**What could happen**: Zod strict-mode validation rejects requests from Pham's 7 seed kits + Toku cross-listings.

**Concrete mitigations**:
1. **PASS-THROUGH middleware** by default — OapValidation returns 400 only for explicit `Content-Type: application/oap+json` requests; other requests fall through to legacy handler
2. **`.passthrough()` on optional fields** in Zod schemas — accept unknown keys without rejecting
3. **20-request replay contract test** — recorded pre-v2 requests must return byte-identical responses post-v2 (T-005 in Aug 4 sprint smoke test)
4. **Staging soak Aug 30-Sep 5** with 4xx-rate monitor — spike triggers rollback
5. **Sub-flag rollback**: `FEATURE_TYPED_CONTEXT=false` disables all envelope enforcement

**Owner**: Pham · **Timing**: Aug 11-15 (PRD-U2 sprint week) + soak Aug 30

**Fallback**: Flip `FEATURE_TYPED_CONTEXT=false` + ship U2.1 with looser envelope (metadata-only, not gating)

---

### C3 — Auto-dream cost blowup (25% × LOW)

**What could happen**: $2/agent/week cost cap ignored; $100+/month LLM bill for 50 agents.

**Concrete mitigations**:
1. **Per-phase budget hard-cap**:
   - Phase 1 Orientation ≤ $0.10
   - Phase 2 Gather Signal ≤ $0.20
   - Phase 3 Consolidation ≤ $1.20
   - Phase 4 Prune ≤ $0.30
   - Total ≤ $1.80 (below the $2 nominal)
2. **Fugu Ultra primary + Bedrock Claude fallback** — if Fugu 5xx, fallback keeps cost predictable
3. **Weekly aggregate cost report email** to Pham with alert threshold at $50/week total
4. **Failsafe**: `FEATURE_AUTO_DREAM=false` disables cron immediately
5. **Anthropic API credits** from Sakana + partnership pipeline offset first 100 dream runs (~$180 = 90 runs × $2)

**Owner**: Pham · **Timing**: PRD-U4 W3 Aug 18-22 with cost telemetry from day 1

**Fallback**: Bi-weekly cron cadence OR only dream agents with ≥25 hires between runs (higher signal-to-cost).

---

### C4 — Federation partners reject broadcast (40% × MED)

**What could happen**: x402scan doesn't have public API (JS-rendered); AgentCash slow-walks approval; 402radar requires 100+ traffic events before scoring.

**Concrete mitigations**:
1. **Prioritize 3 friendly registries first**: mppscan (Merit Systems API) + agentcash (Merit Systems) + agent-tools.cloud
2. **Crawler-based fallback for 4 registries**: x402scan + satring + signal402 + 402radar — publish `.well-known/openx-agent.json` + `.well-known/x402` at seller domain + wait for auto-crawl
3. **Pre-partnership DMs Day-1 (Jul 5)** — reach out to Merit Systems + x402scan admin BEFORE Aug 25-29 ship
4. **Per-registry status field** in `federated_listings` table: `pending / listed / failed / delisted` — graceful degradation UI
5. **Manual "Resync" button** per registry — sellers can force re-check

**Owner**: Pham · **Timing**: Day-1 outreach + PRD-U6 W4 Aug 25-29 sprint

**Fallback**: Ship with 3-4 friendly registries confirmed; expand to 7 over Day-30 to Day-90 as trust builds.

---

### C5 — Pham calendar overflow post-PRD-U (40% × MED) — highest-weighted Tiger

**What could happen**: PRD-U 168h + n-payment v0.30 W1-W5 (Jul-Aug 20-25h) + Sakana W2-W4 (~80h Jul 14-Aug 1) + daily briefings (15h/week) + Substack cadence overflows 60h/week cap.

**Concrete mitigations**:
1. **Sakana PRD-S2 code reuse** (30% shared with PRD-U4) — reduces PRD-U4 from 24h → ~17h
2. **PRD-U W1 (Aug 4-8) front-loads lower-cognitive-load work** (migration + endpoint scaffolds) so Pham can pace up
3. **Daily-briefing template auto-generation** (from Jul 3 v3.9 XRPL + v3.6 Flare patches) — reduces to 5h/week
4. **Substack cadence trimmed to #29 (Aug 27) + #30 retro (Sep 3) only** during Aug PRD-U sprint
5. **Mid-sprint gate Fri Aug 15** — if PRD-U2 slips >3 days, defer PRD-U6 federation to v0.1.1 patch mid-Sep
6. **Mandatory rest Aug 10 + Aug 17 + Aug 24** (all Sundays)
7. **PRD-V starts 5 days AFTER PRD-U flip** (Sep 3 flip → Sep 8 start) — recovery buffer

**Owner**: Pham · **Timing**: Daily calendar review; mid-sprint check-in Fri Aug 15

**Fallback**: If Pham hours <40h/wk in W1 of PRD-U, defer PRD-U6 to v0.1.1 (mid-Sep). If <30h/wk, defer PRD-U5 too.

---

## From PRD-V pre-mortem (4 Tigers)

### C6 — Sellers ignore dream-diff UI, <10% approval Day-30 (30% × MED)

**Concrete mitigations**:
1. Push notification triple-channel (email + inbox + Zalo via PRD-H v2 M3) on new pending diff
2. Predicted delta shown with confidence interval + historic accuracy of prior diff predictions
3. Simulation button — "Try this diff on last 5 hires" preview before approval
4. Batch "Approve all high-confidence diffs" (predicted_eval_delta >0.10) one-click
5. Rung-3 auto-approval opt-in per-agent for sellers who trust the system

**Owner**: Pham · **Timing**: PRD-V5 W2 Sep 15-19 + Day-15 usage review

**Fallback**: If Day-30 approval rate <10%, ship v1.1 with mitigations (2), (3), (4) — should push to 40%+.

---

### C7 — Dashboard perf slow at 100+ hires (25% × LOW)

**Concrete mitigations**:
1. Indexes on `sub_agent_hires.primary_agent_id` + `sub_agent_hires.sub_agent_id` (in migration 046 — verified in [04-portal-architecture.md](../2026-07-04-seller-portal-dashboard/04-portal-architecture.md))
2. Materialized view `studio_agent_metrics` refreshes every 5min — hot data pre-aggregated
3. Server-side pagination — 20 hires per page default
4. TaskChain lazy-fetched only on drawer open
5. SWR revalidation interval tunable — reduce to 60s if load spikes
6. Redis caching layer on `GET /v3/studio/agents/:id/tasks` — 5min TTL if needed

**Owner**: Pham · **Timing**: PRD-V W1 mig 046 + W2 perf monitoring

**Fallback**: If P95 TTFB > 1.5s post-ship, add Redis + reduce SWR to 60s.

---

### C8 — Federation status inaccurate (30% × LOW)

**Concrete mitigations**:
1. Daily reputation ingestion cron re-validates every listing via HEAD request
2. Status change auto-detected → emit notifyService event to seller
3. Per-row manual "Resync" button — sellers force re-check
4. "Last verified" timestamp visible per row — sellers see staleness
5. Yellow "stale" status when last_synced > 24h

**Owner**: Pham · **Timing**: PRD-V6 W2 + Day-15 accuracy audit

**Fallback**: If Day-30 shows >10% stale rate, add real-time webhooks where supported (mppscan + agentcash + 402radar have APIs).

---

### C9 — Pham calendar overflow post-PRD-U burnout (30% × MED)

**Same mitigation family as C5**. Additionally:
- **Mandatory rest Sun Sep 7** (post-PRD-U production-flip) — no daily briefing
- **Sep 3-7 monitoring outsourced** to smoke test cron + observability alerts
- **PRD-V W1 front-loads lower-cognitive-load work** (frontend layouts + component skeletons)

**Fallback**: If Pham calendar <30h available in W1 (Sep 8-12), delay PRD-V sprint by 1 week to Sep 15-26. Substack #32 delays to Oct 1.

---

## From explanation Q&A discussion (3 new concerns)

### C10 — LLM auto-generation of SKILL.md still deferred to Day-30

**What could happen**: Non-technical sellers can't onboard skills without technical help (must write SKILL.md manually).

**Concrete mitigations**:
1. **PRD-G-FAST NL concierge** (shipped Jun 26) still works for Stage 0→1 without LLM auto-gen
2. **AI-authoring path via Cursor / Claude Code** — external AI agents can call `openx_get_kit_details` MCP tool to auto-write SKILL.md
3. **7 seed kits + example SKILL.md files** at `github.com/openx/example-skills` — sellers copy-paste + modify
4. **Day-30 backlog LLM auto-gen** shipped as v1.1 (target late-Oct) with schema-verified `source_type='llm_auto'` (correction 2 saves migration work)

**Owner**: Pham · **Timing**: v1.1 late-Oct

**Fallback**: v1 relies on the 3 alternative paths (NL concierge + external AI agent + example SKILL.md). Day-30 KPI check: if <5 non-technical sellers onboarded successfully, accelerate LLM auto-gen from Day-30 to Day-14.

---

### C11 — Eval-harness back-end deferred; V3 EvalScorecard shows empty state

**What could happen**: PRD-V3 Training Pipeline UI ships but the 6-canonical-task eval harness isn't runnable (deferred from PRD-T Day-30).

**Concrete mitigations**:
1. **PRD-V3 EvalScorecard designed for empty state** ("Eval harness coming soon" placeholder)
2. **Manual `agent_skills.audit_last_run` timestamp** already exists in schema (verified correction 6) — surface this instead
3. **Eval harness ship target**: v1.1 late-Oct (parallel with LLM auto-gen)
4. **Alternative**: Ship a "Basic eval" MVP in v1 with just 2 tasks (query-XRPL + call-paidTool) instead of full 6 — 4h engineering vs 20h full harness

**Owner**: Pham · **Timing**: PRD-V W2 or defer to v1.1

**Fallback**: EvalScorecard renders "coming soon" state; agents with 4-pillar audit pass can still reach Stage 2 via `agent_skills.audit_pillars` field (already populated).

---

### C12 — OWS v0.27 sprint overlaps PRD-V — potential integration break

**What could happen**: OWS v0.27 sprint (Sep 22-28) refactors CAIP-2 rewrite; PRD-V ships Sep 19 → prod-flip Sep 24. PRD-U5 uses OWS wallet primitive → OWS v0.27 refactor could break integration.

**Concrete mitigations**:
1. **PRD-U5 uses OWS v0.26 stable API** until v0.27 lands
2. **OWS v0.27 keeps v0.26 API surface backward-compat for 60 days** post-Sep 28 ship
3. **Coordinate with Pham (self-authoring both)**: OWS v0.27 timeline is Pham's own; enforce API stability
4. **Contract test**: `scripts/smoke-ows-integration.ts` runs against both v0.26 + v0.27 to catch drift

**Owner**: Pham · **Timing**: Sep 22-28 dual-authoring window

**Fallback**: If OWS v0.27 breaks PRD-U5 integration, hotfix via `n-payment` OWS shim adapter (temporary compat layer).

---

## Aggregate concern summary

| # | Concern | Prob × Severity | Weighted score | Status |
|---|---|---|---|---|
| C1 | External OAP adoption <5% Day-30 | 30% × MED (2) | 0.60 | Mitigated (5 tactics) |
| C2 | Typed schemas break v3 clients | 20% × MED (2) | 0.40 | Mitigated (pass-through + contract tests) |
| C3 | Auto-dream cost blowup | 25% × LOW (1) | 0.25 | Mitigated (per-phase budgets) |
| C4 | Federation partners reject broadcast | 40% × MED (2) | 0.80 | Mitigated (prioritize 3 friendlies) |
| C5 | Pham calendar overflow (PRD-U) | 40% × MED (2) | 0.80 | Mitigated (7 tactics + mid-sprint gate) |
| C6 | Sellers ignore dream-diff UI | 30% × MED (2) | 0.60 | Mitigated (5 tactics) |
| C7 | Dashboard perf slow at scale | 25% × LOW (1) | 0.25 | Mitigated (indexes + caching + pagination) |
| C8 | Federation status inaccurate | 30% × LOW (1) | 0.30 | Mitigated (5 tactics) |
| C9 | Pham calendar overflow (PRD-V) | 30% × MED (2) | 0.60 | Mitigated (rest + delay tolerance) |
| C10 | LLM auto-gen deferred | 30% × LOW (1) | 0.30 | 3 alternative paths |
| C11 | Eval harness deferred | 40% × LOW (1) | 0.40 | Alternative: audit_last_run in UI |
| C12 | OWS v0.27 sprint overlaps | 20% × LOW (1) | 0.20 | Contract test + hotfix path |
| **Aggregate** | | | **~5.50/60 = 9.2%** | **All mitigated** |

**Compound risk** (multiple concerns firing together): ~15% probability of any two co-firing; ~3% for three; ~1% for four+.

**Threshold check**: Individual weighted scores all ≤ 0.80 (below the 1.00 threshold for HIGH-severity flag). Aggregate 5.50/60 = 9% of possible max — comfortably in "ship-it" zone.

---

## Consolidated mitigation ownership

**Pham owns**: All 12 concerns (solo builder).

**Automated mitigations** (no active human management):
- C2 pass-through middleware
- C3 per-phase cost caps + auto-shutoff
- C7 materialized view refresh + pagination
- C8 daily reputation ingestion cron
- C10 3 alternative onboarding paths continue working

**Manual watch items** (need weekly Pham review):
- C1 external OAP adoption metrics
- C4 registry-partner responses
- C5 + C9 Pham calendar hours
- C6 dream-diff approval rate
- C11 eval harness ship decision

**One-time actions**:
- C4 Day-1 outreach to Merit Systems + x402scan
- C10 v1.1 late-Oct LLM auto-gen scope decision
- C11 v1 vs v1.1 eval harness scope decision (make Day-1 based on W1 Aug 4-8 velocity)
- C12 OWS v0.27 API stability enforcement (Sep 22 kickoff)

---

## Risk vs prior sprints

Comparison to prior workspace sprint pre-mortems:

| Sprint | Weighted risk score | Ship-it threshold | Verdict |
|---|---|---|---|
| **PRD-U (Aug 4-29)** | 3.65/15 | 6.00 | ✅ SHIP |
| **PRD-V (Sep 8-19)** | 2.55/15 | 6.00 | ✅ SHIP |
| **Combined post-verification** | 5.50/60 (~9%) | 24% | ✅ SHIP BOTH |
| Sakana (Jul 7-Aug 1) | 2.70/15 | 6.00 | ✅ (shipping) |
| n-payment v0.30 (Jul 1-Sep 21) | 4.67/15 | 6.00 | ✅ (shipping) |
| Toku 100-user plan (Jun 22) | 4.55/15 | 6.00 | ✅ (shipped) |
| PRD-K K1-K4 (Jun 29) | 4.15/15 | 6.00 | ✅ (shipped) |

PRD-U + PRD-V are BELOW workspace-average risk. Verification pass didn't surface any new HIGH concerns.
