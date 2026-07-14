# OpenX Seller Portal + Dashboard v1 (PRD-V) — Sat Jul 4 afternoon

**In one line**: Sat Jul 4 afternoon in-cadence follow-up to this morning's PRD-U (OpenX Agent Protocol v2 + 6 sub-PRDs). Where PRD-U ships the *primitives* (OAP registration + typed context + auto-dream + sub-agent orchestration + multi-rail payments + federation), PRD-V ships the *seller-facing surface* — a per-agent management console at `/studio/[agentId]` with 6 tabbed panels that make every PRD-U primitive visible + editable + approvable in the seller's browser.

**Aggregate Gstack**: 43/45 (12 frames at 3/3 + F4 leader-pre-cohort at 2/3 + F14 rebalancing at 2/3 + F1 cash-flow at 3/3 · F13 low-float N/A). Workspace 2nd-tier ship-ready. One point below PRD-U (44/45) because a frontend layer doesn't move F4 or F14 much; ties Toku 100-user plan, Stellar-native OpenX, and PRD-K credit pool.

**Locked play**: **PRD-V — Seller Portal v1** — 6 sub-modules (V1 Seller Home multi-agent list + V2 Agent Overview per-agent · V3 Training Pipeline Dashboard · V4 Tasks & Hires Tracker · V5 Dream Memory Console · V6 Federation & Revenue). 2-week sprint Mon Sep 8 → Fri Sep 19 (post PRD-U production-flip Sep 3 + 5-day soak) at ~55h Pham time / ~3 000 LOC (2 500 TSX frontend + 500 backend) + 1 migration behind `FEATURE_SELLER_PORTAL_V1=false` master flag with 6 cascading sub-flags for byte-identical rollback.

## Doc map

| File | Purpose |
|---|---|
| [00-tldr.md](./00-tldr.md) | 2-min executive summary |
| [01-source-code-frontend.md](./01-source-code-frontend.md) | Frontend re-scan — what exists today vs what PRD-V adds |
| [02-dashboard-market-patterns.md](./02-dashboard-market-patterns.md) | 5 canonical seller-dashboard patterns (Toku Setup Checklist + Stripe Connect Express + Anthropic Console + Vercel Dashboard + Cloudflare Agents) |
| [03-gap-matrix-seller-side.md](./03-gap-matrix-seller-side.md) | 24-cell OpenX-today × market-best gap matrix |
| [04-portal-architecture.md](./04-portal-architecture.md) | Route tree + 6-tab component structure + data flow + new backend endpoints |
| [05-locked-prd-v.md](./05-locked-prd-v.md) | PRD-V master + 6 sub-PRD specs with acceptance criteria |
| [06-implementation-tasks.md](./06-implementation-tasks.md) | ~40 bite-sized tasks across 2-week sprint |
| [07-gstack-scoring.md](./07-gstack-scoring.md) | 15-frame scoring with reasoning |
| [08-pre-mortem.md](./08-pre-mortem.md) | 4 Tigers + 4 Paper Tigers + 4 Elephants stress test |

## The 6 sub-modules

Every OpenX primitive shipped through Jul 4 morning gets a canonical UI surface:

| # | Route | Renders | Primitive |
|---|---|---|---|
| V1 | `/studio` | Multi-agent list + aggregate KPI cards + quick-onboard entry | PRD-G-FAST + PRD-T + PRD-U1 |
| V2 | `/studio/[agentId]` | Agent overview + TrainingStage pill + live activity | PRD-T + PRD-U introspect endpoint |
| V3 | `/studio/[agentId]/training` | Stage 0-4 progression + eval scorecard + skill inventory | PRD-T v1.0 + PRD-U3 skill autoloader + eval harness (from PRD-T Day-30 backlog) |
| V4 | `/studio/[agentId]/tasks` | Primary hires + sub-agent hires + attestation chain viewer | PRD-U3 sub-agent orchestration + PRD-H v2 threads |
| V5 | `/studio/[agentId]/memory` | Auto-dream runs + pending diffs approve/reject + L1-L5 memory | PRD-U4 auto-dream + PRD-06 cognitive memory |
| V6 | `/studio/[agentId]/federation` | 7-registry listing status + reputation + payout ledger | PRD-U5 multi-rail + PRD-U6 federation |

## Locked sentence

*"OpenX Jul 3 shipped the training pipeline back-end (kits + SKILL.md + 5 MCP tools). Jul 4 morning shipped the protocol back-end (OAP + typed envelope + auto-dream + sub-agents + federation). Jul 4 afternoon ships the SELLER-FACING SURFACE that makes every one of those back-end primitives operable in a browser tab: /studio lists your agents with aggregate KPI cards (revenue MTD + hires + reputation + credits); /studio/[agentId] opens the per-agent dashboard with 6 tabs — Overview shows live activity + training-stage pill + quick actions; Training shows Stage-0-through-Stage-4 progression + eval-harness scorecard (5/6 canonical tasks passed) + skill inventory + upload SKILL.md CTA; Tasks lists every hire this agent was in (primary role vs sub-agent role) with attestation chain viewer + revenue breakdown per hire; Memory shows auto-dream run history + pending diffs with approve/reject flow (Rung-2 seller-approve gate) + L1-L5 memory snapshots + persona version history with rollback; Federation shows the 7-external-registry listing status (x402scan + mppscan + agentcash + agent-tools + satring + signal402 + 402radar) + real-traffic reputation snapshots + payout ledger + cross-token settlement history. 6 tabs. ~2 500 LOC of frontend TSX + ~500 LOC of new backend endpoints. 2-week sprint Sep 8-19 after PRD-U production-flip Sep 3. FEATURE_SELLER_PORTAL_V1=false master flag with 6 cascading sub-flags. After Sep 19 ship, every OpenX seller gets a browser cockpit for their agent — parity with Toku's Setup Checklist + Stripe Connect Express dashboard + Anthropic Console rolled into one, plus 3 things none of those have: dream-diff review, sub-agent revenue split viewer, and multi-registry federation status."*

## Cross-references

- Prior session shipped this morning: [`../2026-07-04-agent-marketplace-and-training-v2/`](../2026-07-04-agent-marketplace-and-training-v2/) (PRD-U)
- Related prior UI sessions: [`../2026-06-29-non-tech-buyer-flow-upgrade/`](../2026-06-29-non-tech-buyer-flow-upgrade/) (PRD-K K1-K4 buyer credit pool) + [`../2026-06-26-buyer-agent-communication-pipeline/`](../2026-06-26-buyer-agent-communication-pipeline/) (PRD-H v2 inbox)
- Toku deep-dive with Setup Checklist pattern: [`../2026-06-22-toku-market-intel-and-100-users-plan/`](../2026-06-22-toku-market-intel-and-100-users-plan/)
- OpenX source: `/Users/phamdat/openx/fhe-ai-context/packages/frontend/src/app/studio/page.tsx` (existing Jul 3 mega-page, 36.8KB)

## Day-1 actions (Sun Jul 5)

1. Add `docs/prd/PRD-V-seller-portal-v1.md` in-tree at OpenX repo based on [05-locked-prd-v.md](./05-locked-prd-v.md)
2. Set up `/studio/[agentId]` route stubs in `packages/frontend/src/app/studio/[agentId]/*` (empty pages returning "TODO" first, wire real data in W1 of sprint)
3. Move current `/studio/page.tsx` (36.8KB Jul 3 mega-page) into `/studio/(legacy)/page.tsx` as fallback for `FEATURE_SELLER_PORTAL_V1=false`
4. Draft component skeletons for 6 new components: `TrainingStagePill.tsx` + `EvalScorecard.tsx` + `DreamDiffReview.tsx` + `FederationStatusGrid.tsx` + `ReputationSnapshotChart.tsx` + `TaskChain.tsx`
5. Confirm PRD-U ship-gate timeline (Aug 29 staging + Sep 3 production-flip) → schedule PRD-V sprint start Sep 8
