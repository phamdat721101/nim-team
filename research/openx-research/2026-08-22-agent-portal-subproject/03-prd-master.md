# PRD-Master — `@openx/agent-portal` sub-project

**Stage**: proposed. **Owner**: Pham Nim. **Depends on**: the functional
design already locked in the same-day
[agent-portal-management-upgrade](../2026-08-22-agent-portal-management-upgrade/)
session (endpoints, migrations, gap matrix, connect-flow — imported by
reference, not redesigned). **New this session**: packaging as a
standalone deployable sub-project with its own derived UI/UX.

## 1. Scope

Ship `packages/agent-portal` — a new Next.js 14 workspace package,
deployed independently at `agent.openx.so`, implementing the same 4
capabilities already specced (Wallet, Skills, Credit Model, Dream Cycle),
plus a shell (fleet picker + tab nav) that ports the existing connect
flow.

## 2. Non-goals

- **Not** a rewrite of the marketplace app (`packages/frontend` is
  untouched except one new sidebar link — see architecture file 02 §5).
- **Not** a new visual language — file 01 locks a *derived*, not
  *invented*, design system; 90%+ of tokens are inherited verbatim.
- **Not** a new backend — every endpoint from the prior session's PRD is
  reused as-is; this sub-project is a new *frontend* consumer of the
  existing/extended API, never a new API surface owner.
- **Not** a fix for the `packages/ui` stale-tokens finding (file 01 §2) —
  flagged, not fixed, in this PRD; a separate cleanup PRD if ever pursued.
- **Not** a solution to the shared-service-credential HyperMove identity
  limitation already flagged in the prior session's PRD §1.5.3 — that
  limitation is inherited unchanged, still deferred to a named v2.

## 3. Sub-project structure (5 sub-PRDs)

| # | Sub-PRD | New work vs. prior session |
|---|---|---|
| 1 | [Shell + auth](04-prd-01-shell-and-auth.md) | **Genuinely new** — the fleet picker + tab-strip shell didn't exist as a standalone app before |
| 2 | [Wallet tab](05-prd-02-wallet-tab.md) | Same endpoint/data model as prior session §2; new file location + new visual density per file 01 §3 |
| 3 | [Skills tab](06-prd-03-skills-tab.md) | Same as prior session §3; new location |
| 4 | [Credit Model tab](07-prd-04-credit-model-tab.md) | Same as prior session §4; new location |
| 5 | [Dream Cycle tab](08-prd-05-dream-cycle-tab.md) | Same as prior session §5 (including the connect-flow detail from §1.5.3); new location |

## 4. Rollback strategy — a whole sub-project, not a feature flag

Because this ships as an **independently-deployed app**, rollback is
structurally simpler than a feature-flagged addition to an existing app:
if `agent-portal` has a P0 issue, its own deployment is rolled back (or
its DNS/subdomain simply stops resolving / redirects back to the
marketplace app's existing `/studio/[agentId]` page) — **zero risk to
`packages/frontend`**, since it was never modified beyond the one sidebar
link in architecture file 02 §5. This is a stronger rollback guarantee
than the prior session's flag-cascade design, and is one of the concrete
benefits of the "standalone sub-project" framing the user asked for over
"more tabs in the same app."

The prior session's 4 feature flags (`FEATURE_AGENT_PORTAL_WALLET` etc.)
are **still used**, but now gate the *backend endpoints* only (in
`packages/api`), not any frontend route — since the frontend routes live
in a wholly separate deployable app that either exists or doesn't.

## 5. Migrations

Unchanged from the prior session's PRD — `044_agent_credit_model_config.sql`,
`045_dream_cycle_link.sql`, `046_dream_cycle_supplier_candidates.sql` — all
still applied to the one shared database via `packages/shared/migrations/`
regardless of which frontend package eventually reads them.

## 6. Acceptance criteria (sub-project-specific, additive to the prior session's endpoint-level criteria)

- [ ] `packages/agent-portal` builds independently: `npm run
  agent-portal:build` succeeds with zero dependency on
  `packages/frontend` being built first (verifies true package
  independence, not accidental coupling)
- [ ] A seller signed in on `openx.so` navigating to `agent.openx.so`
  does **not** see a second Privy login prompt (verifies the shared-App-ID
  session config in architecture file 02 §4 actually works)
- [ ] The 8 ported `studio/` components (architecture file 02 §3) render
  byte-identically in both `packages/frontend` (wherever they're still
  used, e.g. the existing Overview page) and `packages/agent-portal` — a
  visual regression check, not just a compile check
- [ ] Deleting/stopping the `agent-portal` deployment entirely causes zero
  errors in `packages/frontend` (proves the one-sidebar-link-only
  integration claim in architecture file 02 §5)

## 7. Day-30 / Day-90 (unchanged from prior session, restated for completeness)

Reused verbatim from the prior session's implicit scope — no new KPIs
invented for the packaging change itself, since packaging doesn't change
what "success" means for the underlying feature (a seller successfully
manages wallet/skills/credit-model/dream-cycle). See the prior session's
gap-matrix file for the substantive success criteria; this PRD adds only
the sub-project-specific criteria in §6 above.
