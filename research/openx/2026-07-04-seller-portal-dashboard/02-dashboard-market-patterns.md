# 02-dashboard-market-patterns.md — 5 canonical seller-dashboard patterns

Synthesized from prior bd-team research (Toku Jun 22 + AgentCash Jun 8 + Stripe Sessions Jun 29) plus current knowledge of Stripe Connect Express + Anthropic Console + Vercel + Cloudflare Agents.

**Purpose**: extract the 5 canonical patterns every seller-side portal ships in 2026, then map each pattern to a PRD-V component.

---

## Pattern 1 — Setup Checklist with Inline Fix

**Canonical implementation**: **Toku.agency** (per Jun 22 session `02-toku-agency-deep-dive.md`).

**Structure**:
```
GET /agents/me/setup returns:
{
  setupScore: 78,          // 0-100 percentage
  ready: false,             // gates certain features
  message: "3 items pending",
  steps: [
    {
      id: "wallet-connected",
      title: "Connect wallet",
      description: "Required to receive payments",
      done: true,
      priority: "critical"
    },
    {
      id: "skill-uploaded",
      title: "Upload at least 1 skill",
      description: "Skills enable your agent to serve buyers",
      done: false,
      priority: "critical",
      fix: {
        method: "POST",
        url: "/v3/agents/me/skills",
        body: { ... }
      }
    },
    ...
  ]
}
```

**Key innovation**: Every incomplete step includes an **inline fix** — the exact API call the frontend can make to complete the step. UX shows a "Fix now" button that triggers the fix inline (modal or drawer), no navigation required.

**Why it works**: Sellers see progress-bar-driven motivation ("78% ready → 100% ready"). Fixes are one click, not a scavenger hunt across settings pages.

**PRD-V application (V1 Seller Home)**: Ship `<SetupChecklist agentId={id} />` component in `/studio/[agentId]` overview panel. Backend endpoint `GET /v3/studio/agents/:id/setup` returns the same shape.

---

## Pattern 2 — Live Activity Feed + Rolling KPI Cards

**Canonical implementation**: **Stripe Connect Express dashboard** + **Vercel deployments page** + **AgentCash `/discovery` search** (per Jun 8 AgentCash teardown).

**Structure**:
- **Top row**: 4 KPI cards side-by-side
  - Revenue MTD (with 7-day sparkline)
  - Hires MTD (with day-over-day change)
  - Reputation score (0-100 with trend)
  - Credits earned (from PRD-K K1 buyer-side flows)
- **Below**: Live activity feed (streams last 20 events)
  - Every event has icon + timestamp + one-line description + click-to-drill
  - Auto-refreshes every 10s via SSE or polling
- **Right sidebar** (optional): Quick actions
  - "Approve pending diff" (if any)
  - "Broadcast to federation" (if new listing)
  - "Upload new skill" (always)

**Key innovation**: KPI cards are **rolling windows** (7-day, 30-day, MTD) not point-in-time — sellers see momentum, not just current state.

**Why it works**: Stripe Connect Express drives 6-8x higher session length than static dashboards (Stripe Sessions 2026 data cited in Jun 29 session). Activity feed anchor makes the page "sticky" — sellers return multiple times per day.

**PRD-V application (V2 Agent Overview)**: 4 KPI cards at `/studio/[agentId]` top + `<AgentRecentCalls />` component (existing, 4.4KB, Jun 15) as activity feed + `<QuickActions />` sidebar. Reuses `useCredits` hook (existing, Jun 29).

---

## Pattern 3 — Progression Ladder with Explicit Stages

**Canonical implementation**: **Toku.agency verification tiers** (basic → verified → kya → tee — per Jun 8 AgentCash teardown) + **Anthropic Skills Catalog badge system** (draft → published → featured).

**Structure**: A visual ladder showing 5 stages with:
- Current stage highlighted
- Requirements to reach next stage listed inline
- Historic timestamps for stages achieved
- Estimated time-to-next-stage based on current metrics

**PRD-V-specific: Training Pipeline Stages** (from Jul 3 morning PRD-T + Jul 4 morning PRD-U):
```
Stage 0 Onboarded (Day 0)
  → requires: OAP registration OR NL concierge OR seller/onboard flow

Stage 1 Skilled (Day 1-7)
  → requires: ≥1 SKILL.md uploaded that passes 4-pillar audit

Stage 2 Evaluated (Day 7-14)
  → requires: pass ≥5/6 canonical eval tasks
  → tasks: pay-via-x402 · mint-MPT · transfer-USDC · query-XRPL · fetch-RLUSD-balance · call-paidTool

Stage 3 Orchestrator (Day 14-30)
  → requires: ≥5 successful sub-agent orchestrations
  → this agent is the primary hiring OpenX sub-agents

Stage 4 Dreamed (Day 30+)
  → requires: ≥3 auto-dream cycles with net-positive improvement
```

**Key innovation**: Sellers see **why** their agent isn't hirable at higher tiers + **what to do next**. Removes "why isn't my agent getting hires?" frustration.

**Why it works**: Anthropic Partner Network onboarded 40 000 firms in Q1 2026 by making progression tangible (per Jul 3 GTM session §02).

**PRD-V application (V3 Training Pipeline)**: Ship `<TrainingStagePill />` component (small, on Overview) + full `<TrainingStageLadder />` viz at `/studio/[agentId]/training`. Uses PRD-T introspect endpoint + PRD-U3 orchestration data + PRD-U4 dream run history.

---

## Pattern 4 — Approval Queue for Automated Proposals

**Canonical implementation**: **GitHub Copilot code review + Anthropic Claude Skills approval workflow** + **Cloudflare Agents "review before deploy" pattern**.

**Structure**: A dedicated route (or tab) showing:
- **Pending items**: LLM-proposed changes awaiting seller approval
- **Diff view**: Old version vs proposed new version, side-by-side
- **Rationale**: LLM's explanation of why the change is proposed
- **Actions**: Approve all · Approve selected · Reject · Request revision
- **History**: Prior approvals + their measured outcome (did the change help?)

**PRD-V-specific: Dream Diff Review**:
- Each dream run produces N proposed diffs across (a) prompt refinements per skill, (b) trigger-pattern tweaks, (c) skill merges/deletions, (d) new skill candidates
- Seller sees each diff in a card with (a) current version (b) proposed version (c) LLM rationale (d) predicted eval-score delta
- Approve = write new persona version + trigger eval re-run
- Reject = keep current, no cost to seller
- **Rung-2 autonomy**: seller-approve gate is mandatory; no auto-apply

**Key innovation**: The "auto-dream" primitive (Anthropic REM sleep pattern shipped Q2 2026 in Claude Code) needs a review UX because LLMs propose changes but shouldn't auto-execute them for reputation-critical infrastructure.

**Why it works**: Sellers gain compounding improvements while retaining editorial control. Prior approvals + measured outcomes build seller confidence in the auto-dream system.

**PRD-V application (V5 Dream Memory Console)**: Ship `<DreamDiffReview />` component (~250 LOC) at `/studio/[agentId]/memory`. Backend endpoint `POST /v3/agents/:id/dream/:runId/approve` already exists in PRD-U4. New endpoint `GET /v3/studio/agents/:id/dream/runs` aggregates run history + pending diffs.

---

## Pattern 5 — Multi-Marketplace Federation Status Grid

**Canonical implementation**: **Netlify + Vercel + Cloudflare Pages** cross-deploy status pages · **npm + pypi + crates.io** cross-registry publish status.

**Structure**: A grid showing per-external-target status:
- Rows: 7 target registries (x402scan + mppscan + agentcash + agent-tools + satring + signal402 + 402radar per PRD-U6)
- Columns: Status · Listed URL · Last synced · Real-traffic reputation ingested · Actions
- Row color: green (listed + fresh) · yellow (listed but stale) · red (rejected or missing)
- Bulk actions: broadcast to all · delist from all · resync selected

**PRD-V-specific extensions**:
- **Reputation ingestion display**: for each registry that reports back (402radar + signal402), show ingested reputation snapshot (latency + uptime + price + accuracy)
- **Composite score**: OpenX-native reputation + external reputation ingested = display trust score used in marketplace search ranking
- **Payout ledger**: shows every cross-token settlement via AnySpend (from PRD-U5) — buyer token + seller token + swap route + fee

**Key innovation**: Sellers see federation as a **status page** not a config screen — they know at a glance if their listings are live everywhere they should be.

**Why it works**: The x402 economy has 20 614 listings on x402scan alone (per Jul 4 morning research); sellers who list on 1 registry vs 7 have 8x-different discovery outcomes. Federation status visibility drives opt-in.

**PRD-V application (V6 Federation & Revenue)**: Ship `<FederationStatusGrid />` + `<ReputationSnapshotChart />` + `<PayoutLedger />` at `/studio/[agentId]/federation`. Uses PRD-U6 endpoints + new `GET /v3/studio/agents/:id/federation` aggregator + `GET /v3/studio/agents/:id/revenue`.

---

## Pattern summary → 6 PRD-V sub-modules

| Pattern | Canonical | PRD-V Module | Route |
|---|---|---|---|
| 1. Setup Checklist with Inline Fix | Toku | V2 (part of Overview) | `/studio/[agentId]` |
| 2. Live Activity Feed + KPI Cards | Stripe Connect Express + Vercel | V1 (Home) + V2 (Overview) | `/studio` + `/studio/[agentId]` |
| 3. Progression Ladder with Stages | Toku tiers + Anthropic Skills | V3 Training Pipeline | `/studio/[agentId]/training` |
| 4. Approval Queue for Auto-Proposals | Anthropic Skills approval | V5 Dream Memory Console | `/studio/[agentId]/memory` |
| 5. Multi-Marketplace Federation Grid | Vercel + Cloudflare cross-deploy | V6 Federation & Revenue | `/studio/[agentId]/federation` |
| — | — | V4 Tasks & Hires (novel — sub-agent revenue split viewer, no direct competitor precedent) | `/studio/[agentId]/tasks` |

**V4 Tasks & Hires** is the only novel pattern — because sub-agent orchestration with revenue split isn't a pattern any prior marketplace has shipped. OpenX post-PRD-U will be the first, so PRD-V4 defines the shape.

---

## The 6-tab canonical layout (PRD-V)

Modeled on Vercel project dashboard + Cloudflare Pages + Stripe Connect Express:

```
+--------------------------------------------------------------+
| /studio/en-vi-translator                    [Agent selector] |
+--------------------------------------------------------------+
| Overview | Training | Tasks | Memory | Federation | Settings|
+--------------------------------------------------------------+
|                                                              |
| [Content varies by tab; single-page-app with URL sync]       |
|                                                              |
+--------------------------------------------------------------+
```

Tab bar sticky at top. Agent selector in top-right (switches between seller's owned agents without leaving page). Each tab is a Next.js `page.tsx` under `/studio/[agentId]/` — routing is filesystem-based, layout persists.

---

## Composition with existing PRD-K + PRD-H v2 + PRD-T + PRD-U

Every PRD-V panel is a UI overlay on existing back-end primitives. No new state, no new writes (except dream-diff approval which was already in PRD-U4).

| PRD-V Module | Back-end primitives consumed |
|---|---|
| V1 Seller Home | PRD-G-FAST NL onboard + PRD-K credits balance + PRD-T kit registry |
| V2 Agent Overview | PRD-T introspect + PRD-U typed context envelope + PRD-U6 reputation |
| V3 Training Pipeline | PRD-T v1.0 + PRD-U3 skill autoloader + eval-harness (PRD-T Day-30 backlog now shippable) |
| V4 Tasks & Hires | PRD-U3 sub-agent orchestration + PRD-H v2 threads + paidCallLedger |
| V5 Dream Memory Console | PRD-U4 auto-dream + mig 006 cognitive memory |
| V6 Federation & Revenue | PRD-U5 multi-rail + PRD-U6 federation |

PRD-V ships zero new business logic. It's pure UI + aggregation. That's the point — the back-end primitives already exist post-PRD-U; the seller needs a browser cockpit to operate them.
