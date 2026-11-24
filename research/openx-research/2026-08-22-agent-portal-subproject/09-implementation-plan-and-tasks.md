# Implementation plan + cross-PRD task list

Ordered so the sub-project is independently testable at every step —
scaffolding first, then the genuinely-new shell, then the 4 ported tabs in
order of dependency-complexity (simplest/most-isolated first, Dream Cycle
last since it's the most cross-system-dependent).

## Phase 0 — monorepo scaffolding (~2h, ~60 LOC)

- [ ] T-101: Add `packages/agent-portal` to root `package.json`'s
  `workspaces` array + the 3 new npm scripts (architecture file 02 §2).
- [ ] T-102: Create `packages/agent-portal/package.json` +
  `next.config.mjs` + `tailwind.config.ts` (design file 01 §4, copy
  verbatim) + `globals.css` (4 named effects copied from
  `packages/frontend`, per architecture file 02 §6 — copy the CSS text,
  don't re-derive it).
- [ ] T-103: Verify `npm run agent-portal:dev` boots a blank Next.js app
  on port 3010 with zero errors before writing any real page — a genuine
  "does the scaffold work" checkpoint before building on top of it.

## Phase 1 — component move (~4h, ~50 LOC changed, high blast-radius awareness)

- [ ] T-104: Move (not copy) the 8 `packages/frontend/src/components/studio/*`
  files into `packages/ui/src/studio/` (architecture file 02 §3). Update
  `packages/ui/src/index.ts` to export the new `studio/` subpath.
- [ ] T-105: Update every existing import in `packages/frontend` that
  referenced the old `components/studio/*` path (grep first — the exact
  file count is the existing marketplace Overview/Training/Tasks/Memory
  pages, per the same-day gap-matrix session's read of those routes) to
  import from `@openx/ui/studio` instead. **This is the single riskiest
  task in this whole plan** — run the marketplace app's existing full
  build + any existing visual/smoke tests immediately after this task,
  before proceeding to Phase 2, per this workspace's own verification
  discipline (batch related edits, then verify, don't proceed on an
  unverified refactor).
- [ ] T-106: Confirm `packages/agent-portal` can import the same
  `@openx/ui/studio` components (a trivial smoke — one test page rendering
  one moved component) before building the 4 real tabs on top of it.

## Phase 2 — Shell (sub-PRD 1, ~5h, ~300 LOC)

- [ ] T-107: `layout.tsx` (root) — sign-in gate + agent-accent header.
- [ ] T-108: `page.tsx` (fleet picker) — port `V1Home.tsx`'s fetch logic,
  new spacing tokens, links to `[agentId]/wallet`.
- [ ] T-109: `[agentId]/layout.tsx` (tab strip) — 4 links.
- [ ] T-110: Smoke test — fleet-picker-renders-same-set-as-marketplace-app
  (PRD-Master §6 acceptance criterion).

## Phase 3 — Wallet tab (sub-PRD 2, ~4h, ~250 LOC)

- [ ] T-111: `wallet/page.tsx` — port from prior session's design, new
  location, denser table spacing.
- [ ] T-112: Wire the existing `GET /v3/studio/agents/:id/wallet` endpoint
  (backend already specced in the prior session — verify it's actually
  been implemented in `packages/api` before this task; if not, this task
  blocks on the backend PRD's own T-004 from the prior session's task
  list, not duplicated here).
- [ ] T-113: Smoke test — breakdown-sums-to-total.

## Phase 4 — Skills tab (sub-PRD 3, ~4h, ~280 LOC)

- [ ] T-114: `skills/page.tsx` — list/status-pill/deprecate view.
- [ ] T-115: Smoke test — list renders + PATCH transitions work.

## Phase 5 — Credit Model tab (sub-PRD 4, ~3h, ~230 LOC)

- [ ] T-116: `credit-model/page.tsx` — one operating-rules card.
- [ ] T-117: Smoke test — PATCH preserves unrelated `pricing` keys.

## Phase 6 — Dream Cycle tab (sub-PRD 5, ~6h, ~380 LOC — largest, most safety-sensitive)

- [ ] T-118: `dream-cycle/page.tsx` — not-yet-linked CTA + dashboard,
  ported exactly per sub-PRD 5 §3's verbatim 8-step sequence.
- [ ] T-119: **Write the reject-if-not-in-list test FIRST**, before the
  happy-path UI (matches the prior session's own T-023 discipline —
  restated here because this is the one place where "port, don't
  redesign" could tempt skipping the safety test since "it already
  works" — it must still be independently verified against THIS
  package's actual deployed code path, not assumed inherited).
- [ ] T-120: Smoke test — no MCP call fires before a link is saved.

## Phase 7 — cross-app integration (~2h)

- [ ] T-121: Add the one new sidebar link in `packages/frontend`'s
  `/studio/[agentId]` Overview page → `agent.openx.so/[agentId]/wallet`
  (architecture file 02 §5 — the only marketplace-app change in this
  entire plan).
- [ ] T-122: Deploy `packages/agent-portal` to a real `agent.openx.so` (or
  equivalent staging subdomain) and manually verify the shared-Privy-
  session claim (architecture file 02 §4 / PRD-Master §6) — sign in on
  the marketplace app, navigate to the new subdomain, confirm no second
  login prompt.

## Total estimate

~30h across 22 tasks — comparable in size to the prior session's
tabs-in-place estimate (~29h/25 tasks), which makes sense: the
*functional* work is identical (same endpoints, same data), and the
*packaging* overhead (Phase 0, Phase 1's component move, Phase 7's
cross-app wiring) roughly offsets the time saved by not needing new
feature-flag plumbing inside an existing app (PRD-Master §4's rollback
simplification).

## Explicit sequencing note

Phase 1 (component move) is the one task with real regression risk to
the *existing, shipped* marketplace app. It is placed early (before any
new tab is built) specifically so that if it needs to be reverted, it can
be reverted cleanly before 6 phases of new work are built on top of a
half-migrated component location — matching the "verify before proceeding
on a risky refactor" discipline already applied once in this same task
list at T-105.
