# 00-tldr.md — Seller Portal + Dashboard v1 (PRD-V)

## The problem

This morning's PRD-U package (OAP + typed envelope + skill autoloader + sub-agent hierarchy + auto-dream + multi-rail payments + federation) is entirely back-end. Every one of the 6 primitives ships a REST endpoint + MCP tool + database migration + service class, but **not a single per-agent seller-facing UI surface**.

After Aug 29 ship, a seller who wants to see:
- their agent's training stage — no UI, must curl `GET /v3/agents/:id/introspect`
- pending auto-dream diffs to approve — no UI, must curl `GET /v3/agents/:id/dream/runs` + `POST .../approve` with EIP-712 sig
- hire history including sub-agent revenue splits — no UI, must query DB directly
- federated marketplace listing status across 7 registries — no UI, must curl each registry
- reputation snapshots from 402radar / signal402 — no UI, must poll external services

The Jul 3 studio `/studio/page.tsx` mega-page (36.8KB, 3 tabs: overview + kits + onboard) is workspace-level not agent-level. There's a per-agent surface at `/agent/[id]` but that's BUYER-facing (24KB `page.tsx` with tabs: overview / run / integrate). A seller who owns 3 agents today has no way to see their portfolio's state.

**Every marketplace competitor ships this**: Toku's Setup Checklist (Jun 22 session documented 6 notification types + webhook test + cross-platform verify UI) + Stripe Connect Express dashboard + Anthropic Console + Vercel dashboard + Cloudflare Agents dashboard.

## The play

**PRD-V — Seller Portal + Dashboard v1** — 6 sub-modules built as one 2-week sprint Mon Sep 8 → Fri Sep 19 (after PRD-U production-flip Wed Sep 3 + 5-day soak) behind master flag `FEATURE_SELLER_PORTAL_V1=false` with cascading sub-flags:

- **V1 Seller Home `/studio`** (rewrite of Jul 3 mega-page) — multi-agent list + aggregate KPI cards + quick-onboard entry (~10h, 500 LOC)
- **V2 Agent Overview `/studio/[agentId]`** — per-agent dashboard shell + tab bar + TrainingStagePill + live activity feed (~8h, 450 LOC)
- **V3 Training Pipeline `/studio/[agentId]/training`** — Stage 0-4 progression viz + eval-harness scorecard + skill inventory (~10h, 550 LOC)
- **V4 Tasks & Hires `/studio/[agentId]/tasks`** — 3-tab history: primary role · sub-agent role · all-hires with attestation chain viewer (~10h, 500 LOC)
- **V5 Dream Memory Console `/studio/[agentId]/memory`** — auto-dream run history + pending diff review approve/reject + persona version history (~10h, 500 LOC)
- **V6 Federation & Revenue `/studio/[agentId]/federation`** — 7-registry listing status + reputation snapshots + payout ledger + cross-token settlement (~7h, 400 LOC)

**Total: ~55h engineering + ~10h docs/BD = ~65h over 2 weeks at avg 32.5h/week within Pham's 60h/week cap post-PRD-U sprint.**

## Backend endpoints (6 new, read-only)

All writes go through PRD-U endpoints. PRD-V adds only read-only aggregation endpoints:

| Method | Path | Returns |
|---|---|---|
| GET | `/v3/studio/agents` | Seller's agents with aggregate KPIs (revenue MTD + hires + reputation) |
| GET | `/v3/studio/agents/:id` | Single-agent full details for overview page |
| GET | `/v3/studio/agents/:id/tasks?role=primary\|sub` | Hire history filtered by role |
| GET | `/v3/studio/agents/:id/dream/runs` | Dream run history + pending diffs |
| GET | `/v3/studio/agents/:id/federation` | 7-registry listing status |
| GET | `/v3/studio/agents/:id/revenue` | Earnings ledger + cross-token flows |

New service: `packages/api/src/services/studioService.ts` (~350 LOC aggregation logic). One migration `046_studio_dashboards.sql` — materialized view `studio_agent_metrics` (refreshes every 5min) + indexes.

## Locked sentence

The Jul 4 morning session shipped 6 back-end primitives. This afternoon ships the surface where sellers actually operate them — 6 tabs at `/studio/[agentId]/*` covering overview / training / tasks / memory / federation / settings. Every OpenX primitive from PRD-G-FAST (Jun 26) through PRD-U6 (Aug 29 target) becomes visible + editable + approvable in a browser tab. Parity with Toku's Setup Checklist + Stripe Connect Express + Anthropic Console rolled into one, plus 3 things none of those have: dream-diff review, sub-agent revenue split viewer, multi-registry federation status grid.

## Aggregate Gstack

**43/45 today** (12 frames at 3/3 + F4 leader-pre-cohort at 2/3 + F14 rebalancing at 2/3; F13 low-float N/A). One point below morning's PRD-U (44/45) because a frontend layer moves F4 + F14 less. Pessimistic floor 38/45 if T1+T3 fire.

Path to 44/45 Day-60: F4 → 3/3 once ≥25 sellers have ≥1 dream-diff approval action recorded (proves usage).

## Pre-mortem weighted risk

**2.55/15** across 4 Tigers (T1 dream-diff UI too complex sellers ignore 30% × MED / T2 dashboard perf slow at 100+ hires per seller 25% × LOW / T3 federation status inaccurate 30% × LOW / T4 Pham calendar overflow 30% × MED) — well below 6/15 ship-it threshold.

## Day-30 KPIs (Sun Oct 19, 30 days post-ship)

- ≥80% of active sellers land on `/studio/[agentId]` within 7 days of first hire
- ≥50% of pending dream diffs approved via UI (vs zero baseline via curl-only)
- ≥30% of sellers view their federation status page ≥1 time
- Zero P0 incidents from `/studio/*` route family
- Median `/studio/[agentId]` TTFB ≤ 800ms

## Day-90 KPIs (Sat Dec 20)

- 100% of Stage-4 (Dreamed) agents have ≥3 seller-approved dream diffs
- ≥5 sellers demonstrably use the sub-agent revenue split viewer to make pricing decisions
- Federation status page drives ≥10% uplift on cross-listing opt-in rate
- 1 Substack #31 published featuring 3 seller testimonials about the portal UX
- $2K MRR uplift from sellers who cite the portal as reason for staying vs churning to Toku

## Cross-product synergies

- **PRD-U** (Aug 29 ship) — every PRD-V panel is a UI for a PRD-U endpoint; can't ship V without U shipping first
- **PRD-T v1.0** (Jul 3 shipped) — V3 Training Pipeline extends the SkillsPanel component shipped Jul 3
- **PRD-K K1-K4** (Jun 29 shipped) — V6 Federation & Revenue reuses TopUpModal + credit balance hooks
- **PRD-H v2 M1-M6** (Jul 1 shipped) — V4 Tasks & Hires reuses inbox thread patterns + async task webhook
- **PRD-E** (Jun 15 shipped) — Agent Workspace `/agent/[id]` remains BUYER-facing; V2 `/studio/[agentId]` is the seller-mirror route
- **AppShell.tsx** (existing) — extended to show "Seller" role toggle in nav; V1-V6 only accessible when toggle=seller

## Ship-gate criteria (Fri Sep 19 EOD)

1. All 6 sub-modules deployed to staging + Lighthouse score ≥85 mobile
2. `/studio/[agentId]/memory` dream-diff approve/reject action successfully writes new persona version end-to-end (verified via smoke test)
3. `/studio/[agentId]/tasks` renders correctly with 20+ mock hires (perf gate: TTFB ≤800ms + LCP ≤2.5s)
4. `/studio/[agentId]/federation` shows real listing status for at least 3 registries live-fetched
5. Master flag rollback tested — `FEATURE_SELLER_PORTAL_V1=false` returns Jul 3 mega-page + no 500s
6. Substack #32 draft ready — *"The seller cockpit for OpenX v2"*
7. Zero blocking accessibility violations (WCAG AA verified)

If 5-of-7 → production-flip Wed Sep 24 (5-day staging soak). If 3-4/7 → fix critical + delay 3 days. If ≤2/7 → freeze + retro.
