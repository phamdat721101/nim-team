# Implementation tasks — bite-sized, ordered

Estimates are rough LOC + hours; not a committed sprint calendar (per
`effort-sizing.md`, this session's job is the PRD, not a locked sprint plan
— roadmap piece #5 in the topic README still owns the sprint-plan
decision). Ordered so each task is independently shippable behind its own
sub-flag before the next one starts.

## Phase 0 — shared scaffolding (do first, ~1h, ~40 LOC)

- [ ] T-001: Add `FEATURE_AGENT_PORTAL_V1` master flag + 4 cascading
  sub-flags (`_WALLET`, `_SKILLS`, `_CREDIT_MODEL`, `_DREAM_CYCLE`) to the
  existing flag-resolution helper (same file/pattern PRD-U's
  `isOpenxV2SubFlagOn` uses — reuse the helper shape, add new flag names).
- [ ] T-002: Add the 4 new nav links to `/studio/[agentId]/layout.tsx`,
  each conditionally rendered on its sub-flag (client reads flag state from
  the existing `/v3/studio/agents/:id` response — add 4 booleans to that
  response's shape as a tiny additive extension, not a new endpoint).

## Phase 1 — Wallet tab (~6h, ~450 LOC)

- [ ] T-003: Migration `044` is NOT needed for wallet (no schema change) —
  skip to endpoint.
- [ ] T-004: `GET /v3/studio/agents/:id/wallet` — new file
  `packages/api/src/routes/v3-studio-wallet.ts` (~120 LOC). 3 SQL
  aggregations (credit share / x402 direct / sub-agent earnings) + reuse of
  existing withdraw-threshold/cooldown read logic from
  `v3-marketplace.ts`'s withdraw endpoint (read-only reuse, no
  duplication — import the threshold constants, don't hardcode `$5` again).
- [ ] T-005: `packages/frontend/src/app/studio/[agentId]/wallet/page.tsx`
  (~180 LOC) — header card, breakdown rows, ledger table, Withdraw button
  wired to existing `POST /v3/marketplace/seller/withdraw`.
- [ ] T-006: `WalletLedgerRow.tsx` component (~60 LOC) — small, extracted
  because the ledger table needs the same row shape in 2 places (Wallet tab
  + Overview's existing recent-activity feed, if we later want to add a
  "credits" filter — deferred, but designed for it now to avoid a rewrite).
- [ ] T-007: Smoke test `scripts/smoke-agent-portal-wallet.ts` (~90 LOC) —
  breakdown-sums-to-total assertion (acceptance criterion #6).

## Phase 2 — Skills tab (~7h, ~520 LOC)

- [ ] T-008: `GET /v3/studio/agents/:id/skills` + `PATCH .../skills/:skillId`
  — new file `packages/api/src/routes/v3-studio-skills.ts` (~140 LOC).
  Reuses existing `agent_skills` table (no migration).
- [ ] T-009: `packages/frontend/src/app/studio/[agentId]/skills/page.tsx`
  (~220 LOC) — table view + status pills + Deprecate/Reactivate actions.
- [ ] T-010: `packages/frontend/src/app/studio/[agentId]/training/page.tsx`
  — modify existing file: replace body with a `redirect()` call to
  `skills/`, gated on `FEATURE_AGENT_PORTAL_SKILLS` (off → keep existing
  behavior, no redirect). **Read the existing file in full before editing**
  — not done this session, flagged as the first thing an implementer must
  do before T-010 (WR-04 partial-read discipline: read only the relevant
  section, but read it before writing).
- [ ] T-011: Reuse existing skill-upload widget from `training/`'s current
  body — extract into `SkillUploadForm.tsx` if not already its own
  component (verify first; do not duplicate if it already is).
- [ ] T-012: Smoke test `scripts/smoke-agent-portal-skills.ts` (~90 LOC).

## Phase 3 — Credit Model tab (~5h, ~380 LOC)

- [ ] T-013: Migration `044_agent_credit_model_config.sql` +
  `044_down.sql` (per PRD §4.3).
- [ ] T-014: `GET`/`PATCH /v3/studio/agents/:id/credit-model` — new file
  `packages/api/src/routes/v3-studio-credit-model.ts` (~110 LOC). Merge
  logic for `agents.pricing` JSONB (read-modify-write, preserve unrelated
  keys like `pricing.tmgusd`).
- [ ] T-015: `packages/frontend/src/app/studio/[agentId]/credit-model/page.tsx`
  (~200 LOC) — one "Operating rules" card, 3 editable fields, save button.
- [ ] T-016: Smoke test `scripts/smoke-agent-portal-credit-model.ts`
  (~70 LOC) — verify PATCH preserves unrelated `pricing` keys (regression
  guard against the read-modify-write merge logic silently dropping data).

## Phase 4 — Dream Cycle tab (~10h, ~700 LOC — largest phase, external dependency)

- [ ] T-017: Migration `045_dream_cycle_link.sql` + `045_down.sql`.
- [ ] T-018: Migration `046_dream_cycle_supplier_candidates.sql` +
  `046_down.sql`.
- [ ] T-019: `POST /v3/studio/agents/:id/dream-cycle/link` — per PRD
  §1.5.3's literal 8-step sequence: accepts `{hypermove_agent_id}`, calls
  `list_my_dream_agent_ids` server-side (using OpenX's own configured
  service credential — never a value from the request body), rejects with
  an inline 422 error if the entered id is not in the returned list, only
  writes `hypermove_dream_agent_id` on success. New file
  `packages/api/src/services/dreamCycleBridgeService.ts` (~150 LOC) — one
  service file owning all HyperMove MCP calls, per the "one owner per
  external integration" convention already used elsewhere in this codebase
  (e.g. `fherc20Verifier.ts` owns all on-chain verification calls). **Write
  the reject-if-not-in-list test before the happy path** (this is the
  privacy boundary from §1.5.3 — same "assertion first" discipline as
  T-023 below).
- [ ] T-020: `GET /v3/studio/agents/:id/dream-cycle` — composes the 5
  parallel MCP reads per the 2026-08-20 session's §5 "Dashboard read
  sequence" (reuse that exact sequence, do not redesign it). ~180 LOC in
  `v3-studio-dream-cycle.ts`.
- [ ] T-021: `POST /v3/studio/agents/:id/dream-cycle/flag-candidate` —
  writes to `dream_cycle_supplier_candidates`, does **not** call any
  onboard endpoint (per PRD §5.2 point 5 — this is the hard boundary; a
  reviewer of this PR should specifically check this endpoint never
  imports or calls `openx-builder-skill`'s onboard client).
- [ ] T-022: `packages/frontend/src/app/studio/[agentId]/dream-cycle/page.tsx`
  (~280 LOC) — not-yet-linked CTA state + full dashboard per the
  2026-08-21 UX spec's states (reuse those states verbatim, this is the
  bulk of the LOC here since it's porting an already-designed spec, not
  designing fresh).
- [ ] T-023: Smoke test `scripts/smoke-agent-portal-dream-cycle.ts`
  (~90 LOC) — the acceptance-criteria #7 assertion (no MCP call before
  link is saved) is the one that most matters here; write it first
  (test-first for this specific assertion, since it's a privacy/safety
  boundary, not just a functional check).

## Phase 5 — nav label rename + docs (~30 min, ~5 LOC)

- [ ] T-024: One-line label change in `/studio/[agentId]/layout.tsx`'s nav
  array: `"Review dream diffs"` → `"Cognitive memory (dream diffs)"`. No
  flag needed (per PRD §6, independent of all 4 sub-flags).
- [ ] T-025: Update `PROJECT_CONTEXT.md`'s lifecycle table to add the 4 new
  surfaces as `PRD-only` initially, flipping to `shipped` per-phase as each
  ships — matching the existing convention in that file exactly.

## Total estimate

~29h engineering across 25 tasks, ~2 100 LOC net-new + ~5 LOC modified in
existing files (the redirect in `training/page.tsx` and the nav label are
the only two touches to already-shipped code — everything else is new
files, migrations, or new routes, matching the PRD's additive-only
rollback guarantee).

## Explicit deferrals (not tasks in this list — flagged so they aren't lost)

- Wiring `free_trial_calls`/`per_buyer_daily_limit` into paywall
  enforcement (PRD §4.4 non-goal) — separate future PRD.
- The `dream_cycle_supplier_candidates` admin review list UI (an internal
  Pham-only view, not seller-facing) — this session's PRD stops at "the row
  exists and is writable"; the review UI itself is a small follow-up, not
  included here to keep this task list scoped to the seller-facing portal.
- **Per-seller HyperMove OAuth/device-code connection** (PRD §1.5.3's
  called-out v2 follow-up) — T-019 ships the shared-service-credential
  version of the link/verify flow; replacing that shared credential with a
  per-seller HyperMove login is real, additional work (a new OAuth/device-
  code UI flow + token storage) and is explicitly NOT in this task list's
  ~29h estimate.
