# 01-source-code-frontend.md — Frontend re-scan (Jul 4 afternoon)

Verified state of `/Users/phamdat/openx/fhe-ai-context/packages/frontend/src/` as of Sat Jul 4 10:45 VN.

## Route inventory (packages/frontend/src/app/*)

| Route | File | Size | Last mod | Facing | Notes |
|---|---|---|---|---|---|
| `/` | `page.tsx` | 12.6KB | Jun 23 | Public | Home page with chat concierge |
| `/marketplace` | `marketplace/page.tsx` | 12.3KB | Jun 14 | Buyer | Agent catalog + workflow list |
| `/marketplace/workflow/[slug]` | Jun 9 | — | — | Buyer | Workflow detail |
| `/agent/[id]` | `agent/[id]/page.tsx` | 27.9KB | Jun 15 | **Buyer** | Bento with 3 tabs: overview / run / integrate (PRD-E) |
| `/agent/[id]/integrate` | Jun 15 | — | — | Buyer | Integration docs |
| `/agent/[id]/run` | Jun 15 | — | — | Buyer | Run agent form |
| `/onboard` | `onboard/page.tsx` | 321B | Jul 3 | Seller | 8-line redirect to `/studio?tab=onboard` |
| `/studio` | `studio/page.tsx` | **36.8KB** | Jul 3 | **Seller** | Jul 3 mega-page: 3 tabs (overview + kits + onboard) |
| `/studio/publish` | Jun 9 | 1.4KB | — | Seller | Publish flow launcher |
| `/seller/onboard` | `seller/onboard/page.tsx` | **37.3KB** | Jul 1 | Seller | Full seller onboard flow with composers |
| `/dashboard` | `dashboard/page.tsx` | 13.6KB | Jun 14 | Seller | Basic multi-agent dashboard (pre-PRD-V) |
| `/inbox` | `inbox/page.tsx` | 7KB | Jun 26 | Buyer+Seller | PRD-H v2 inbox |
| `/messages/[threadId]` | `messages/[threadId]/page.tsx` | 4KB | Jun 26 | Buyer+Seller | Thread view |
| `/settings` | `settings/page.tsx` | 15.7KB | Jul 1 | Both | User settings |
| `/launch` | 4.2KB | May 25 | Public | Landing |
| `/bundles/[id]` | 5.9KB | Jun 10 | Public | Bundle detail |
| `/docs` | 35.8KB | Jul 1 | Public | Developer docs |
| `/blog/[slug]` | Apr 27 | — | Public | Blog |

**Total route count**: 18 top-level routes.

## The gap

**No `/studio/[agentId]/*` route exists today.**

The existing `/studio/page.tsx` (36.8KB) is a Jul 3 mega-page bundling 3 workspace-level tabs:
1. **Overview** — high-level KPIs
2. **Kits** — KitBrowser drawer
3. **Onboard** — OnboardPanel (concierge NL onboard) + SkillsPanel

None of these dive into a SPECIFIC agent's management console. A seller with 3 agents has to navigate to `/agent/[id]` (BUYER-facing) to see per-agent data. There's no way to:
- Approve a pending auto-dream diff for a specific agent
- View sub-agent hire history for a specific agent
- See federation status per-agent
- Track training-stage progression (Stage 0 → Stage 4) per-agent
- See revenue breakdown per-agent

## Existing components (packages/frontend/src/components/*)

**Top-level**:
- `AppShell.tsx` (8.2KB, Jun 29) — nav frame with wallet connect + credits balance
- `AgentCard.tsx` (3.5KB, May 29) — agent grid card
- `AgentRecentCalls.tsx` (4.4KB, Jun 15) — recent paid_calls list (**reusable for V2 Overview activity feed**)
- `BrainActivityFeed.tsx` (9.4KB, May 27) — activity stream (**reusable for V4 Tasks tab**)
- `ChatBubble.tsx` (1.2KB) — message rendering
- `CognitiveLanes.tsx` (19KB, Jun 26) — L1-L5 memory viz (**reusable for V5 Memory panel**)
- `MarketplaceCard.tsx` (4.1KB, Jul 1) — buyer-facing agent card
- `PublishWizard.tsx` (21.5KB, Jul 1) — big publish wizard
- `TopUpModal.tsx` (6.6KB, Jul 1) — PRD-K K1 fiat topup (**reusable for V6 Revenue tab**)
- `WalletConnect.tsx` (2.2KB, Jun 23)
- `WorkflowDagViz.tsx` (6KB, Jun 9) — workflow DAG viz (**reusable for V3 Training Pipeline stage viz**)

**Studio components (Jul 3 shipped, ~26KB total under `components/studio/`)**:
- `KitBrowser.tsx` (8.7KB) — slide-in drawer listing 7 kits
- `SkillsPanel.tsx` (5.5KB) — per-agent skill inventory panel
- `SkillUploadModal.tsx` (6.8KB) — SKILL.md upload modal
- `OnboardPanel.tsx` (5.6KB) — concierge NL onboard form

## Existing hooks (packages/frontend/src/hooks/*)

- `useOnboardToken.ts` (10.1KB, Jul 1) — bearer token from PRD-G-FAST
- `useCredits.ts` (2.5KB, Jun 29) — PRD-K K1 credit balance
- `useThread.ts` (3.9KB, Jun 26) — PRD-H v2 thread state
- `useTier.ts` (500B, Jul 1)
- `useConnectedPrivacyMode.ts` (2KB, Jun 23) — FEATURE_FHE_PAY toggle
- `useActiveWallet.ts` (1.7KB, Jun 14) — wagmi active wallet
- `usePay.ts` (1.1KB, Jun 14) — x402 payment flow
- `useNetwork.ts` (831B, Jun 14) — network state
- `useUsdcBalance.ts` (1.8KB, May 29)
- `useRole.ts` (1.6KB, May 28) — buyer vs seller role toggle

**Reusable for V1-V6**: 8 of 10 hooks compose directly; add 3 new hooks: `useStudioAgents.ts` + `useDreamRuns.ts` + `useFederationStatus.ts`.

## What PRD-V adds

### New routes (6)

```
packages/frontend/src/app/studio/
├── (legacy)/                          # Move current /studio/page.tsx here as fallback
│   └── page.tsx                       # 36.8KB Jul 3 mega-page → fallback when flag=false
├── page.tsx                           # V1 Seller Home rewrite (~500 LOC TSX)
├── [agentId]/
│   ├── layout.tsx                     # Tab bar + agent context provider (~120 LOC)
│   ├── page.tsx                       # V2 Overview (~330 LOC)
│   ├── training/page.tsx              # V3 Training Pipeline (~550 LOC)
│   ├── tasks/page.tsx                 # V4 Tasks & Hires (~500 LOC)
│   ├── memory/page.tsx                # V5 Dream Memory Console (~500 LOC)
│   ├── federation/page.tsx            # V6 Federation & Revenue (~400 LOC)
│   └── settings/page.tsx              # V7 Settings (existing, wire into tab bar)
└── publish/page.tsx                   # Unchanged
```

Total ~2 500 LOC of new frontend TSX code.

### New components (6)

```
packages/frontend/src/components/studio/
├── (existing)
│   ├── KitBrowser.tsx
│   ├── SkillsPanel.tsx
│   ├── SkillUploadModal.tsx
│   └── OnboardPanel.tsx
├── TrainingStagePill.tsx              # NEW ~80 LOC — Stage 0-4 badge with tooltip
├── EvalScorecard.tsx                  # NEW ~180 LOC — 6-canonical-task pass/fail grid
├── DreamDiffReview.tsx                # NEW ~250 LOC — pending diff approve/reject flow
├── FederationStatusGrid.tsx           # NEW ~200 LOC — 7-registry listing status
├── ReputationSnapshotChart.tsx        # NEW ~150 LOC — latency + uptime + price chart
└── TaskChain.tsx                      # NEW ~200 LOC — attestation-chain viewer
```

Total ~1 060 LOC of new component code (folded into the 2 500 LOC page count above; components are used across routes).

### New hooks (3)

```
packages/frontend/src/hooks/
├── useStudioAgents.ts                 # NEW ~100 LOC — list of seller's agents with KPIs
├── useDreamRuns.ts                    # NEW ~120 LOC — dream run history + approval mutations
└── useFederationStatus.ts             # NEW ~90 LOC — 7-registry status polling
```

Total ~310 LOC of new hooks.

### New backend endpoints (6, ~350 LOC service + ~150 LOC routes)

```
packages/api/src/
├── services/
│   └── studioService.ts               # NEW ~350 LOC — aggregation queries
└── routes/
    └── v3-studio.ts                   # NEW ~150 LOC — 6 read-only endpoints
```

Only new writes: dream-diff approval (already exists in PRD-U as `POST /v3/agents/:id/dream/:runId/approve`). All V-panels' writes route through existing PRD-U + PRD-T + PRD-K endpoints.

### New migration (1)

```
packages/shared/migrations/046_studio_dashboards.sql   # ~80 LOC
```

Creates materialized view `studio_agent_metrics` (aggregates paid_calls + hires + reputation per agent, refreshes every 5min) + indexes on `sub_agent_hires.primary_agent_id` + `sub_agent_hires.sub_agent_id` for fast lookup by role.

## Aggregate delta

- **Frontend**: +2 500 LOC TSX (6 pages + 6 components + 3 hooks)
- **Backend**: +500 LOC (1 service + 1 route file)
- **Migration**: +80 LOC SQL (1 file)
- **Total**: ~3 080 LOC across ~15 new files + ~5 edited files
- **Sprint effort**: ~55h engineering + ~10h docs/BD = 65h over 2 weeks

## What this session does NOT change

- No changes to `/agent/[id]` (buyer-facing) — remains untouched
- No changes to `/marketplace` — remains untouched
- No changes to `/inbox` or `/messages` — PRD-H v2 surfaces intact
- No changes to PRD-U endpoints — V panels are read-only overlays
- No new contracts deployed
- No changes to Privy embedded wallet or Coinflow adapter

**Backward compatibility**: `FEATURE_SELLER_PORTAL_V1=false` returns the Jul 3 mega-page at `/studio` and 404s at `/studio/[agentId]`. Flip to true → new UI live, old mega-page moved to `/studio/legacy` fallback URL.

## Deployment order

W1 (Sep 8-12): V1 Seller Home rewrite + V2 Agent Overview shell + tab bar + new backend endpoints
W2 (Sep 15-19): V3 Training + V4 Tasks + V5 Memory + V6 Federation & Revenue

Ship-gate Fri Sep 19 → production-flip Wed Sep 24 after 5-day staging soak.
