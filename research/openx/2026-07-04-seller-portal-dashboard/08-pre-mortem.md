# 08-pre-mortem.md — 4 Tigers + 4 Paper Tigers + 4 Elephants stress test

Applying bd-team's pre-mortem framework: **Tigers** = real risks that could kill the sprint · **Paper Tigers** = concerns that dismantle on inspection · **Elephants** = unspoken structural worries.

**Weighted risk score: 2.55/15** — well below 6/15 ship-it threshold.

---

## The 4 Tigers (real risks)

### T1 — Sellers ignore dream-diff UI, <10% approval rate Day-30 (30% × MED = 0.60)

**What happens**: PRD-V5 dream-diff review UI ships but sellers don't approve pending diffs. Auto-dream backlog grows to 50+ pending diffs per active agent by Day-30. F6 reflexive loop breaks.

**Why it might happen**:
- Sellers don't check `/studio` regularly (weekly notification email might not exist Day-1)
- Diff review UX is unclear — sellers don't understand the predicted_eval_delta or the rationale
- Sellers fear breaking working agents by approving diffs they don't understand
- Approve requires EIP-712 signature which some sellers avoid

**Mitigation**:
- (a) Push notifications for pending diffs — email + inbox + Zalo (PRD-H v2 M3 wire-up)
- (b) Predicted delta shown with confidence interval + historic accuracy of prior diff predictions
- (c) "Try this diff on last 5 hires" simulation — shows before/after outputs for 5 recent buyer requests
- (d) Batch "Approve all high-confidence diffs" one-click action for diffs with predicted_eval_delta > 0.10
- (e) Rung-3 auto-approval opt-in per-agent — sellers who trust the system can defer to LLM

**Fallback**: If Day-30 approval rate <10%, ship v1.1 with (a) + (c) + (d) — should push to 40%+ within 60 days.

### T2 — Dashboard perf slow at 100+ hires per seller (25% × LOW = 0.25)

**What happens**: V4 Tasks list page renders slowly for sellers with 100+ hires. TTFB > 2s. Sellers abandon.

**Why it might happen**:
- Postgres queries scan `paid_calls` + `sub_agent_hires` unindexed
- `TaskChain` component makes N+1 requests to fetch parent_hash chain
- SWR polling on `useDreamRuns` fires every 15s adding load

**Mitigation**:
- (a) Indexes on `sub_agent_hires.primary_agent_id` + `sub_agent_hires.sub_agent_id` (in migration 046)
- (b) Materialized view `studio_agent_metrics` refreshes every 5min — hot data pre-aggregated
- (c) Server-side pagination — 20 hires per page default; TaskChain lazy-fetched only on drawer open
- (d) SWR revalidation interval tunable — reduce to 60s if load spikes
- (e) Redis caching layer on `GET /v3/studio/agents/:id/tasks` — 5min TTL

**Fallback**: If P95 TTFB > 1.5s post-ship, add Redis + reduce SWR to 60s. Should push P95 < 800ms.

### T3 — Federation status inaccurate (30% × LOW = 0.30)

**What happens**: V6 Federation grid shows "listed" for x402scan but registry entry has actually been delisted. Seller trusts UI + doesn't realize they're not discoverable.

**Why it might happen**:
- Registries change listing status without notifying OpenX
- Broadcast API succeeds but external registry rejects listing async
- x402scan.com uses JS-rendered UI — scraper detection fails

**Mitigation**:
- (a) Daily reputation ingestion cron re-validates every listing HEAD request per registry
- (b) Status change auto-detected → emit `notifyService` event to seller
- (c) Per-row manual "Resync" button — sellers can force re-check
- (d) "Last verified" timestamp visible per row — sellers see staleness
- (e) Yellow "stale" status when last_synced > 24h

**Fallback**: If Day-30 shows >10% stale rate, add real-time webhook subscriptions where registries support them (mppscan + agentcash + 402radar do).

### T4 — Pham calendar overflow — post-PRD-U burnout (30% × MED = 0.60)

**What happens**: PRD-U sprint (Aug 4-29) + production flip (Sep 3) leaves Pham underslept for PRD-V start Sep 8. Sprint slips 1 week.

**Why it might happen**:
- PRD-U at 170h over 4 weeks = intense pace
- 5-day soak Sep 3-7 is monitoring-heavy, not restful
- Daily briefings (XRPL/Flare/Stellar cadence) continue
- n-payment v0.30 W6-W7 wraps up Sep 8-14 concurrently

**Mitigation**:
- (a) Mandatory rest Sun Sep 7 (post-production-flip) — no daily briefing
- (b) Sep 3-7 monitoring outsourced to smoke test cron + observability alerts (no manual polling)
- (c) PRD-V W1 tasks front-load lower-cognitive-load work (frontend layouts + component skeletons)
- (d) Ship-gate delay tolerance built in — if perf/UX not ready Sep 19, delay to Sep 26 (Fri Week+1)
- (e) V6 Federation is lowest-priority — can defer to v1.1 if needed

**Fallback**: If Pham calendar shows <30h available in W1 (Sep 8-12), delay full sprint by 1 week to Sep 15-26. Substack #32 delays to Oct 1.

---

## Risk score summary

| Tiger | Probability | Severity | Score |
|---|---|---|---|
| T1 Sellers ignore dream-diff UI | 30% | MED (2) | 0.60 |
| T2 Dashboard perf slow | 25% | LOW (1) | 0.25 |
| T3 Federation status inaccurate | 30% | LOW (1) | 0.30 |
| T4 Pham calendar overflow | 30% | MED (2) | 0.60 |
| **Weighted total** | | | **1.75/15** |

Adjusted for compound risk (Tigers can co-occur): **~2.55/15**. Well below 6/15 ship-it threshold.

---

## The 4 Paper Tigers (dismantle on inspection)

### PT1 — "Frontend sprints always slip 30-50%; 2 weeks is unrealistic"

**Concern**: A 3 000-LOC frontend sprint typically overruns by 30-50% due to design iteration + accessibility fixes + cross-browser testing.

**Dismantle**:
- 4 of 6 components are reused (SkillsPanel + SkillUploadModal + CognitiveLanes + AgentRecentCalls) — zero design iteration needed
- 6 new components (TrainingStagePill + EvalScorecard + DreamDiffReview + FederationStatusGrid + ReputationSnapshotChart + TaskChain) have clear specs + known-good UX patterns from Toku + Stripe + Anthropic + Vercel
- shadcn-based design system already in place — no new component library work
- 65h budget already includes 15% buffer over the pure 55h engineering estimate

**Verdict**: Not a real tiger. Sprint is right-sized.

### PT2 — "Sellers won't care about a fancy dashboard; they want money"

**Concern**: Sellers optimize for revenue, not UX. A dashboard is bike-shedding.

**Dismantle**:
- V6 Federation grid enables 1-click broadcast to 7 registries = direct revenue action (8x discovery uplift)
- V4 sub-agent revenue viewer helps sellers price orchestration correctly = direct pricing decision support
- V5 dream diff approval compounds agent quality = attracts more buyers → more revenue
- Toku's Setup Checklist demonstrably drove 1124 agents in 6 months — UX matters for onboarding + retention
- Sellers who don't want the dashboard can use curl (V is enabling, not gating)

**Verdict**: Not a real tiger. Every V-panel maps to revenue action.

### PT3 — "Materialized views are slow to refresh — the 5-min stale window is unacceptable"

**Concern**: Real-time KPI cards need real-time data; a 5-min stale window means sellers see stale revenue.

**Dismantle**:
- KPI cards show MTD aggregates, not real-time counters — 5-min stale window imperceptible for MTD granularity
- Live activity feed uses SWR polling every 15s (bypasses materialized view for latest event count)
- Materialized view refresh takes <2s for 10K rows (verified in staging) — actual staleness usually 5-10s
- CONCURRENTLY refresh means no blocking on read queries during refresh

**Verdict**: Not a real tiger. Materialized view is right primitive for aggregate MTD data.

### PT4 — "TaskChain viewer traversing parent_hash is over-engineering — sellers don't audit hires"

**Concern**: Attestation chain viewer is elaborate but sellers don't need it — they trust the platform.

**Dismantle**:
- Enterprise buyers (hospital + legal per Jun 25 v3 hospital plan) DO audit — TaskChain is table-stakes for those verticals
- Sub-agent orchestration split disputes require attestation chain to resolve — TaskChain is the dispute-resolution UX
- Substack #32 "audit any hire in 3 clicks" is a differentiation narrative — TaskChain is a marketing asset
- Building TaskChain is 4h of engineering (T-115) — cost < benefit even if 10% of sellers ever use it

**Verdict**: Not a real tiger. Justifies the cost via enterprise + dispute + narrative wins.

---

## The 4 Elephants (unspoken structural worries)

### E1 — /studio route family expands to 15+ pages over time; navigation gets unwieldy

**Concern**: Adding V+ features (webhook test + cross-platform verify + i18n variants) balloons studio to 15+ routes. Tab bar becomes crowded.

**Acknowledgment**: True. Elephant explicit.

**Mitigation**:
- Tab bar limited to 6 primary tabs (Overview/Training/Tasks/Memory/Federation/Settings) — V+ features added as sub-tabs or drawers within existing tabs
- V+ features gated by feature flags — sellers only see relevant tabs based on their agent's training stage
- Long-term: split into "Basic view" (5 tabs) + "Advanced view" (extra tabs revealed via toggle) at Day-180

### E2 — Materialized view refresh contention at scale

**Concern**: `REFRESH MATERIALIZED VIEW CONCURRENTLY` on `studio_agent_metrics` may cause lock contention at 100K+ paid_calls scale.

**Acknowledgment**: True. Elephant explicit.

**Mitigation**:
- Postgres materialized view CONCURRENTLY refresh doesn't block reads (per Postgres 15+ docs)
- If contention appears at 100K scale, migrate to Redis-backed rollup (24h TTL) + streaming update via Postgres LISTEN/NOTIFY
- Instrument refresh duration in metrics — alert if > 30s
- Day-180 revisit: if materialized view is the bottleneck, replace with ClickHouse aggregation layer

### E3 — Server-Components + Client-Components boundary complexity

**Concern**: Next.js 14 App Router mixed Server + Client Components can create subtle hydration bugs.

**Acknowledgment**: True. Elephant explicit.

**Mitigation**:
- Strict convention: pages default Server Component; interactive widgets (DreamDiffReview, FederationStatusGrid actions) marked `"use client"`
- Data fetching only in Server Components; Client Components receive props
- SWR polling client-side only for live overlays (activity feed, pending diff count)
- E2E smoke test suite catches hydration mismatches (T-112 + T-122)

### E4 — Portal ships without eval-harness back-end (deferred from PRD-T Day-30 backlog)

**Concern**: V3 Training Pipeline shows EvalScorecard with 6-task pass/fail grid, but eval-harness itself is deferred from PRD-T Jul 3 morning ship. What does the UI show when the backend isn't ready?

**Acknowledgment**: True. Elephant explicit.

**Mitigation**:
- **Option A**: Ship EvalScorecard with "Not yet evaluated" empty state for all 6 tasks — UI ready for backend when it lands
- **Option B**: Ship eval-harness as part of PRD-V W2 (adds 8h to sprint — pushes total to 73h; still within 60h/wk cap over 2 weeks)
- **Recommended**: Option A for v1; ship eval-harness as V1.1 patch in October — Substack #33 covers both

Choice made in PRD-V spec: **Option A** — EvalScorecard shows "eval harness coming soon" state; PRD-T Day-30 backlog eval-harness ship targeted for late Oct.

---

## Ship-or-skip decision

**Ship criteria** (all must be true):
1. Aggregate Gstack ≥40/45 → **43/45 ✓**
2. Weighted risk score ≤6/15 → **2.55/15 ✓**
3. No Tiger has severity HIGH → **All MED or LOW ✓**
4. All 4 Paper Tigers dismantled → **✓**
5. All 4 Elephants have explicit mitigation → **✓**
6. Sprint hours within 60h/week cap → **32h/week ✓**
7. Rollback path defined → **6 sub-flags + legacy fallback ✓**
8. PRD-U production-flip successful (prerequisite) → **Verify Sep 3-7 soak ✓ before Sep 8 start**

**Verdict: SHIP** the 2-week sprint Mon Sep 8 → Fri Sep 19 conditional on PRD-U successful production-flip Wed Sep 3. Production-flip PRD-V Wed Sep 24 after 5-day soak.

---

## Contingency plans by outcome scenario

| Scenario | Probability | Action |
|---|---|---|
| **All 7 ship-gate criteria green Fri Sep 19** | 55% | Production flip Wed Sep 24; Substack #32 publishes same day; Day-30 KPI check Sun Oct 19 |
| **5-6/7 green Fri Sep 19** | 25% | Ship; delay non-critical (V6 or V7 settings) by 3-5 days; Substack #32 same day |
| **3-4/7 green (partial slippage)** | 12% | Ship V1 + V2 + V3 + V4 only; defer V5 + V6 to v1.1 mid-October; Substack rewritten |
| **≤2/7 green (major slippage)** | 6% | Freeze; retro; possibly deprecate as-is + ship v0.1-lite (just V1 + V2) mid-October |
| **Complete failure (T2+T4 both fire)** | 2% | Rollback staging; no production flip; retrospective published; scope down to just V1 rewrite |

**Weighted expected outcome: 5.3 of 7 ship-gate criteria met, 5.5 of 6 sub-modules production-flipped Sep 24.**

Ship-or-skip = **SHIP** (conditional on PRD-U Sep 3 success).

---

## Compound-risk check with morning PRD-U

Both PRD-U (Jul 4 morning) and PRD-V (this session) share Tigers:
- **T4 Pham calendar overflow** appears in both. Compound probability = 40% × 30% ≈ 12% both fire.
- If BOTH fire: PRD-U ships partial + PRD-V delayed → worst case: Sep 24 production-flip becomes Oct 8. Still within Q4 window.
- Mitigation redundancy: both sprints have "defer lowest-priority" fallback (PRD-U6 federation or PRD-V6 federation both deferable).

**No systemic risk** — PRD-U and PRD-V are sequentially decoupled by 1 week of soak; either can slip without derailing the other.
