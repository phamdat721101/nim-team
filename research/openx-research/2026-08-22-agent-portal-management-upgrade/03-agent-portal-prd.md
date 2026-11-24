# PRD — OpenX Agent Portal Management (Wallet + Skills + Credit Model + Dream Cycle)

**Stage**: proposed (this session). **Owner**: Pham Nim. **Depends on**:
PRD-G (credit system, shipped), PRD-U (skill autoloader + `agent_skills`,
in-flight), PRD-V (seller portal shell, shipped), HyperMove Dream Cycle MCP
surface (shipped, external system, read-only dependency).

## 0. Why

`/studio/[agentId]` is already a portal shell (Overview + Training + Tasks +
Memory). The gap matrix in file 01 shows the specific holes: no agent-scoped
wallet view, no skill management list, no pricing/credit-model editor, and
zero visibility into HyperMove's Dream Cycle even though the data and API
already exist. This PRD closes those four holes with **one master flag**,
reusing existing components (`SetupChecklist`, `KPICard`,
`AgentRecentCalls`) and existing data (`agents.pricing`, `credit_ledger`,
HyperMove's 16 MCP tools) rather than building new pricing logic, new
payment rails, or a new memory pipeline.

## 1. Scope — 4 new/upgraded tabs under `/studio/[agentId]`

```
/studio/[agentId]/
  page.tsx           (Overview — existing, unchanged)
  training/          (existing — Skills tab absorbs + extends this)
  tasks/              (existing — unchanged)
  memory/             (existing — OpenX's own L1-L3, unchanged, renamed in nav to "Cognitive Memory" for clarity vs new Dream Cycle tab)
  wallet/             (NEW)
  skills/             (NEW — supersedes training/'s upload-only scope; training/ redirects here)
  credit-model/       (NEW)
  dream-cycle/         (NEW — external HyperMove read-only bridge)
```

**Nav rename note**: per gap G4, the existing `memory/` tab is renamed in
the sidebar label only (from "Review dream diffs" to "Cognitive memory
(dream diffs)") — the route and all its logic are **unchanged**. This is a
one-line label change, not a re-architecture, included to prevent seller
confusion against the new `dream-cycle/` tab's name.

## 1.5 Connect-to-manage flow (the gap this revision closes)

The first version of this PRD assumed the reader already knows how a
seller reaches `/studio/[agentId]` at all, and only specified the *new*
linking step for HyperMove (§5.2 point 4). That left two things unstated:
how a seller reaches the portal in the first place, and — separately —
how each of the 3 *other* new tabs (Wallet / Skills / Credit Model)
establishes "this connected identity is allowed to manage this agent"
before rendering anything. Both are now made explicit below, grounded in
code already read this session — **no new auth mechanism is introduced**.

### 1.5.1 What already exists (unchanged by this PRD)

Confirmed by direct read of `V1Home.tsx` + the ownership-check pattern
repeated across `studioService.ts` / `v3-studio.ts` / `v3-marketplace.ts`:

```
1. Seller opens /studio
2. Not authenticated → "Sign in" button (usePrivy's login())
3. Privy resolves an embedded or connected wallet → address available
   via useActiveWallet()
4. Frontend calls GET /v3/studio/agents  with header
   x-wallet-address: <address>
5. Server: studioService.listSellerAgents(ownerAddress) —
     SELECT ... FROM agents a WHERE LOWER(a.owner_address) = LOWER($1)
6. Seller sees their agent fleet (StudioHomeV1's card grid)
7. Clicking one agent card navigates to /studio/[agentId]
8. Every /studio/[agentId]/* endpoint re-checks ownership itself
   (v3-studio.ts's requireOwner() pattern: 401 if no wallet header,
   403 if the row's owner_address doesn't match) — ownership is
   NOT trusted from step 4-6, it is independently re-verified per request.
```

**This is the existing, shipped "connect to manage" flow for the whole
portal.** It is wallet-identity-based, already re-verified per-request, and
this PRD adds zero new steps to it — every new tab in §2-§5 reuses this
exact `x-wallet-address` header + per-request ownership re-check, with no
exceptions.

### 1.5.2 What each new tab needs, explicitly

| Tab | "Connect to manage" requirement | New auth work needed? |
|---|---|---|
| Wallet (§2) | Same wallet-owns-agent check as every existing `/v3/studio/agents/:id/*` route | **None** — `v3-studio-wallet.ts` reuses the identical `requireOwner()` helper already imported by `v3-studio.ts` |
| Skills (§3) | Same | **None** — same helper |
| Credit Model (§4) | Same | **None** — same helper |
| Dream Cycle (§5) | Same wallet-owns-*OpenX*-agent check, **PLUS** a second, separate identity check: does this wallet's OpenX agent actually correspond to a HyperMove `agent_id` this same person owns on HyperMove? | **Yes — this is the one genuinely new connect step, and it is the only place in this PRD where two separate identity systems must be bridged, not just OpenX's own.** |

### 1.5.3 The Dream Cycle tab's connect step, made explicit (expands §5.2 point 4)

This is the actual new thing a user has to *do* that didn't exist before —
spelled out as a literal sequence, not just referenced:

```
1. Seller is already inside /studio/[agentId] (wallet-owns-this-OpenX-agent
   already verified per §1.5.1 — this step assumes that, doesn't redo it)
2. Seller clicks the "Dream Cycle" tab
3. hypermove_dream_agent_id IS NULL on this agent row → render the
   "Link your HyperMove agent" CTA (NOT the dashboard)
4. Seller is shown a plain-text input: "Enter your HyperMove agent_id"
   — this is a value the seller ALREADY has, from having used HyperMove
   directly (submit_episode_log / start_dream calls they made there);
   this PRD does not create or discover this value, the seller supplies it
5. Seller clicks "Verify ownership"
6. Server-side (never client-side — the HyperMove bearer token used here
   is OpenX's own service credential, configured once via env var, NOT
   per-seller): calls HyperMove's list_my_dream_agent_ids MCP tool
7. If the entered agent_id is NOT in the returned list → show an inline
   error ("This agent_id isn't registered under your HyperMove identity")
   and do NOT save anything
8. If it IS in the list → save hypermove_dream_agent_id on the OpenX
   agents row, THEN render the dashboard (§5's composed read sequence)
```

**Why step 6 has to be server-side and why it can't just trust the
seller's typed input**: `list_my_dream_agent_ids`'s own description states
it "never exposes another identity's namespaces" — but that guarantee only
holds if the *check* actually runs against HyperMove's own session, not
against whatever string the seller types into a box. Skipping step 6-7
(i.e., saving whatever the seller types with no verification) would let
seller A link agent_id belonging to seller B and silently read B's Dream
Cycle data through OpenX's UI — a real privacy break, not a hypothetical
one. This is why §5.2's original text said "verified against HyperMove's
own caller-scoped list" — this subsection just makes that sequence
literal instead of implicit.

**One identity gap this PRD does not solve, flagged rather than hidden**:
there is no cryptographic proof that the OpenX wallet and the HyperMove
session used in step 6 belong to the "same real person" — only that (a)
this OpenX wallet owns this OpenX agent, and (b) *some* currently-configured
HyperMove service session's `list_my_dream_agent_ids` call includes the
typed value. Today, OpenX's service credential in step 6 is a single
shared credential (per §5.2 point 3's original design: "an OpenX-held
service credential, configured once via env var — not per-seller
credentials"), which means step 6 checks against **whichever HyperMove
identity that shared service credential is authenticated as**, not
against "this specific seller's own HyperMove login." This is a real,
un-glossed-over limitation of shipping the linking flow with a single
shared service credential rather than a per-seller HyperMove OAuth
connection — accepted as a v1 scope boundary, not solved, and called out
explicitly as a follow-up rather than left implicit: **v2 should replace
the shared service credential with a per-seller HyperMove OAuth/device-code
flow** (HyperMove already documents a no-wallet device-code flow
elsewhere) so step 6 checks the actual signed-in seller's own list, not a
shared platform identity's list.



### 2.1 Design decision (from competitor report §6.1 — OKX AI unification)

One headline number: **total agent-attributable balance**, broken down
underneath into its 3 real sources. Not 3 separate KPI cards.

### 2.2 New endpoint

```
GET /v3/studio/agents/:id/wallet
```

Response:
```jsonc
{
  "total_withdrawable_usdc": 42.10,
  "breakdown": {
    "credit_share_usdc": 30.00,      // this agent's share of seller_balances.accrued_usdc,
                                       // attributed via paid_calls WHERE method='credit' AND agent_id=:id
    "x402_direct_usdc": 10.00,       // paid_calls WHERE method='exact' AND agent_id=:id
    "sub_agent_earnings_usdc": 2.10  // sub_agent_hires WHERE sub_agent_id=:id, budget_split resolved
  },
  "withdraw_threshold_usdc": 5,
  "withdraw_cooldown_active": false,
  "last_withdraw_at": "2026-08-15T09:00:00Z",
  "ledger": [ /* last 20 rows from credit_ledger, filtered to this agent's paid_calls, cursor-paginated */ ]
}
```

**Implementation note — no new attribution logic needed for 2 of 3
components.** `paid_calls` already has an implicit per-agent linkage (every
row is written against one agent's slug/id via `paidCallLedger.ts` per
PROJECT_CONTEXT's own description: *"one insertion point for `paid_calls`;
idempotent on `(network, tx_hash)`"*). The credit-share breakdown is the one
genuinely new piece of SQL: `SUM` over `credit_ledger` joined through
`paid_calls.agent_id = :id AND paid_calls.method='credit'`. This is a
**read-only aggregation query**, not a new ledger or new money-movement
code path.

### 2.3 UI

- Header card: total balance (large number) + "Withdraw" button (reuses
  the existing `POST /v3/marketplace/seller/withdraw` endpoint — **no new
  withdraw logic**, this tab is the first UI ever built for it per gap G1).
- Breakdown as 3 small stat rows underneath (credit / x402 / sub-agent),
  each linking out to the relevant existing tab (`tasks/` for sub-agent,
  Overview's recent-calls for x402).
- Ledger table (paginated, reuses `AgentRecentCalls`-style polling pattern).
- **SetupChecklist reuse** (per competitor report §6.3): if
  `withdraw_threshold_usdc` not yet met, render the existing
  `SetupChecklist` component with one step: `{done: false, priority: 'low',
  fix: {method: 'GET', url: '/agent/:slug', body: null}}` (i.e., "earn $X
  more — visit your buyer listing to drive traffic"), not a bespoke
  "you have no money yet" empty state.

### 2.4 Feature flag

`FEATURE_AGENT_PORTAL_WALLET` (sub-flag). Off → tab hidden from nav, route
404s cleanly (same convention as PRD-U's sub-flags: *"Feature flag →
501/404"*).

## 3. Skills tab (`/studio/[agentId]/skills`)

### 3.1 Design decision (from competitor report §6.2 adapted — rules visible, not buried in a form)

Replace the (likely) single-upload form with a **list** of every skill
attached to the agent, each row showing: name, status (`draft` / `active` /
deprecated per PRD-U's 3-state model), trigger pattern summary, and
`audit_last_run` (per PRD-U's concern-mitigation table: *"`agent_skills.
audit_last_run` surfaced in V3"* — confirming this field already exists and
is intended to be shown here).

### 3.2 New/extended endpoints

```
GET  /v3/studio/agents/:id/skills          # list, replaces implicit single-file assumption
POST /v3/studio/agents/:id/skills           # upload new (existing upload logic, new route shape)
PATCH /v3/studio/agents/:id/skills/:skillId  # status change: active <-> deprecated (never hard-delete — audit trail)
```

**Do not build**: a new trigger-pattern editor UI (PRD-U's typed-trigger
matching is a backend concern; this tab surfaces the pattern as read-only
text, edit-by-re-upload only, matching the existing upload-replaces-file
UX rather than adding a rich pattern builder — scope discipline per
`nim-workrule` WR-03, essential files only).

### 3.3 UI

- Table: Name | Status pill | Trigger summary | Last audit | Actions
  (Deprecate / Reactivate).
- "Upload new skill" button reuses existing upload component from
  `training/` verbatim (no new upload widget).
- **SetupChecklist reuse**: zero-skills state renders the existing
  `SetupChecklist` step shape rather than a bespoke empty state.
- **`training/` route**: converts to a client-side redirect to `skills/`
  (301-equivalent via `redirect()` in the page component) so existing
  bookmarks/links (e.g. the Overview sidebar's "Upload SKILL.md" link) keep
  working with zero broken-link risk.

### 3.4 Feature flag

`FEATURE_AGENT_PORTAL_SKILLS`. Off → `training/`'s existing behavior is
unchanged (redirect logic is also gated — off means old upload-only page
stays as-is).

## 4. Credit Model tab (`/studio/[agentId]/credit-model`)

### 4.1 Design decision (from competitor report §2/§6.2 — Crossmint's rules-as-object)

One editable "Operating rules" card, not a scattered settings form:
- **Price per call** (reads/writes `agents.pricing.usdc` — the field
  already exists per §1c gap analysis; this is the first UI to ever expose
  it for editing post-publish).
- **Free-trial call count** (new field, additive — see migration below).
- **Per-buyer rate limit** (new field, additive).

### 4.2 New endpoint

```
GET  /v3/studio/agents/:id/credit-model
PATCH /v3/studio/agents/:id/credit-model
```

Body/response:
```jsonc
{
  "price_usdc": 0.05,
  "free_trial_calls": 3,
  "per_buyer_daily_limit": 100
}
```

`PATCH` writes directly into `agents.pricing` (merge, not replace — existing
`pricing.tmgusd` and any other asset keys stay untouched) plus the 2 new
columns from the migration below.

### 4.3 Migration (additive only)

```sql
-- 044_agent_credit_model_config.sql
ALTER TABLE agents
  ADD COLUMN IF NOT EXISTS free_trial_calls INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS per_buyer_daily_limit INTEGER;
-- Rollback: 044_down.sql
--   ALTER TABLE agents DROP COLUMN IF EXISTS free_trial_calls, DROP COLUMN IF EXISTS per_buyer_daily_limit;
```

No new table needed — this is 2 nullable/defaulted columns on an existing
row, matching PRD-U's own migration-correction discipline (correction 1:
*"no `ALTER agent_skills.trigger_patterns` (already jsonb per mig 039)"* —
same principle: extend the existing row, don't create a parallel table).

### 4.4 Enforcement note (explicitly out of scope for this PRD)

`free_trial_calls` and `per_buyer_daily_limit` are **read/write config
fields only** in this PRD. Wiring them into the actual paywall/rate-limit
enforcement path (`v1Public.ts` / `paymentGate.ts`) is a **separate,
follow-up PRD** — this PRD ships the view+edit surface; enforcement is
explicitly deferred so this PRD stays scoped to "management," matching the
user's literal ask ("credit model **management**"), not a new billing
engine. Flagged here so it is not silently assumed to already work.

### 4.5 Feature flag

`FEATURE_AGENT_PORTAL_CREDIT_MODEL`. Off → tab hidden, `PATCH` 404s, `agents`
row's new columns simply sit unused (their `DEFAULT 0` / nullable design
means no existing code path is affected by their mere existence).

## 5. Dream Cycle tab (`/studio/[agentId]/dream-cycle`)

**This section is not new design — it is the direct reuse of
[2026-08-20's data model](../2026-08-20-rem-tracker-site-data-model/01-data-model-and-api-mapping.md)
and [2026-08-21's UX spec](../2026-08-21-rem-tracker-ux-spec/01-rem-tracker-ui-ux-spec.md),
relocated from a standalone site concept into one tab of this portal.**

### 5.1 What's reused verbatim (see prior sessions for full detail, not restated here)

- The 6-entity read model: `AgentProfile`, `ActivityDigest`,
  `LearningQueue`, `SkillifyBoard`, dashboard composition table, and the
  `SupplierCandidate` bridge entity.
- The read sequence: `dream.session`, `get_dream_stats`,
  `get_wake_context`, `get_dream_episode_diagnostics`, `get_dream_skills`
  in parallel; `get_morning_brief` and `get_dream_skill_validation` on
  panel-open only.
- Every UX honesty rule from the 2026-08-21 spec: "aggregate, not an
  episode timeline" labeling, placeholder-confidence flagging, staleness
  states, ownership-denial states, promoted-skill-is-a-candidate-not-a-
  listing framing.

### 5.2 What's new in THIS PRD vs. the prior 2 sessions

1. **Location**: it's a tab inside `/studio/[agentId]`, keyed off the
   *same* `agentId` the portal already uses for OpenX's own agent, not a
   separate site with its own agent-selection UI. This requires a mapping
   step: OpenX `agent.id` (a UUID from OpenX's own `agents` table) is
   **not the same identifier** as HyperMove's `agent_id` (an opaque string
   the HyperMove caller chose at registration time, per
   `list_my_dream_agent_ids`'s scoping). **New field needed**: a
   `hypermove_dream_agent_id TEXT` column on OpenX's `agents` table, set by
   the seller once (an explicit opt-in linking step), not auto-derived.
2. **New migration**:
   ```sql
   -- 045_dream_cycle_link.sql
   ALTER TABLE agents ADD COLUMN IF NOT EXISTS hypermove_dream_agent_id TEXT;
   -- Rollback: 045_down.sql — ALTER TABLE agents DROP COLUMN IF EXISTS hypermove_dream_agent_id;
   ```
3. **New endpoint — the bridge proxy** (server-side, so the HyperMove MCP
   bearer token never reaches the browser):
   ```
   GET /v3/studio/agents/:id/dream-cycle
   ```
   Server resolves `hypermove_dream_agent_id` for `:id`, then calls the
   HyperMove MCP tools server-side (using an OpenX-held service credential,
   configured once via env var — **not** per-seller credentials, since the
   seller is linking an agent_id they already own on HyperMove, verified by
   `list_my_dream_agent_ids`'s own caller-scoping doing the ownership check
   on HyperMove's side). Returns the composed dashboard shape from the
   2026-08-20 session's §5 table, unchanged.
4. **Not-yet-linked state**: if `hypermove_dream_agent_id IS NULL`, the tab
   renders the "Link your HyperMove agent" CTA — the full literal
   step-by-step sequence for this (including the single-shared-credential
   scope boundary and its v2 follow-up) is now specified in **§1.5.3**,
   not restated here. Resolves the opt-in registry design gap G3 flagged
   in the prior session's roadmap piece #5 as: **explicit per-agent
   opt-in, verified against HyperMove's own caller-scoped list, never a
   public/auto-discovered registry.**
5. **The `SupplierCandidate` bridge action** (promote a skill to an OpenX
   listing candidate): reuses the exact same approval-gate discipline
   already locked in the prior session — *"This bridge call is a write to
   an external system and requires the same explicit-approval gate as any
   other OpenX/Notion/Substack write."* Concretely: the button labeled
   "Flag for OpenX review" does **not** call `openx-builder-skill`'s
   `POST /v3/concierge/onboard` automatically. It writes a row to a new,
   tiny `dream_cycle_supplier_candidates` table (agent_id, skill_id,
   artifact_hash, status='pending_human_review') that shows up in a
   to-be-defined admin review list — the actual onboard call remains a
   human-triggered, explicitly-approved action outside this PRD's
   automation scope.
6. **Migration for the candidate table** (additive, minimal):
   ```sql
   -- 046_dream_cycle_supplier_candidates.sql
   CREATE TABLE IF NOT EXISTS dream_cycle_supplier_candidates (
     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
     agent_id UUID NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
     hypermove_skill_id TEXT NOT NULL,
     artifact_hash TEXT NOT NULL,
     status TEXT NOT NULL DEFAULT 'pending_human_review' CHECK (status IN ('pending_human_review','approved','rejected')),
     created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
     UNIQUE (agent_id, hypermove_skill_id, artifact_hash)
   );
   -- Rollback: 046_down.sql — DROP TABLE IF EXISTS dream_cycle_supplier_candidates;
   ```

### 5.3 Feature flag

`FEATURE_AGENT_PORTAL_DREAM_CYCLE`. Off → tab hidden; the
`hypermove_dream_agent_id` column and candidate table simply sit unused
(same additive-safety pattern as §4.5).

## 6. Master flag + rollback

All 4 new capabilities nest under one master flag,
`FEATURE_AGENT_PORTAL_V1`, cascading to the 4 sub-flags above (same
cascade pattern PRD-U already uses for its own 4 sub-flags — reused
convention, not invented). Rollback is byte-identical: every new route
404s, every new column is unused-and-harmless (all nullable/defaulted),
every new table is simply empty and unread. No existing route, component,
or data path is modified — the Overview/Training/Tasks/Memory tabs are
**100% unchanged** except the one nav-label rename in §1 (which is
independent of any flag and safe regardless of flag state).

## 7. Non-goals (explicitly out of scope)

- New pricing/billing **engine** logic (§4.4) — config surface only.
- Wiring `free_trial_calls`/`per_buyer_daily_limit` into paywall
  enforcement — follow-up PRD.
- A public/auto-discovered cross-agent Dream Cycle registry — violates
  HyperMove's own caller-scoping privacy boundary (gap G3, both sessions).
- A rich trigger-pattern editor for skills — read-only display,
  edit-by-re-upload only.
- Automating the OpenX listing action from a promoted Dream Cycle skill —
  stays human-approved (§5.2 point 5).
- Any change to OpenX's own `memory/` (L1-L3 cognitive memory) tab beyond
  the one-line nav label rename.

## 8. Acceptance criteria

- [ ] `npx tsc --noEmit -p packages/api/tsconfig.json` — 0 errors
- [ ] `npx tsc --noEmit -p packages/frontend/tsconfig.json` — 0 errors
- [ ] All 3 new migrations (`044`, `045`, `046`) apply idempotently on a DB
      that already has migrations through `043` applied
- [ ] `FEATURE_AGENT_PORTAL_V1=false` — all 4 new routes 404, zero change
      in behavior on Overview/Training/Tasks/Memory
- [ ] `FEATURE_AGENT_PORTAL_V1=true` + all 4 sub-flags true — all 4 new tabs
      render for an agent owner, 403 for a non-owner (same ownership check
      pattern as the existing `/v3/studio/agents/:id` endpoint)
- [ ] Wallet tab's 3-way breakdown sums to the same total as manually
      summing the 3 underlying queries (regression-style smoke test)
- [ ] Dream Cycle tab's not-yet-linked state never calls any HyperMove MCP
      tool before a `hypermove_dream_agent_id` is saved (verified by log
      inspection in the smoke test)
