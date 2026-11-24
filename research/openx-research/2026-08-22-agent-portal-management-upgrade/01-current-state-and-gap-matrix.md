# Current state + gap matrix (source-cited)

Every claim below is grounded in a file this session actually read — no
inference about OpenX internals not directly observed.

## 1. What exists today, per requested surface

### 1a. Agent portal shell — `/studio/[agentId]`

Source: `packages/frontend/src/app/studio/[agentId]/page.tsx` (read in full,
Jul 4 build per file mtime) + `layout.tsx` (Jul 4) + PRD-V
(`docs/prd/PRD-V-seller-portal-v1.md`, shipped).

- **Overview tab (`page.tsx` itself)** — agent header, `TrainingStagePill`,
  4 `KPICard`s (revenue MTD, hires MTD, reputation, credits earned),
  `SetupChecklist`, `AgentRecentCalls` feed, and a sidebar of quick-action
  links to `training/`, `memory/`, `tasks/`, and the buyer-facing listing.
- **`training/` sub-page** — exists (`page.tsx`, 7 084 bytes, Jul 4) but not
  read line-by-line this session; per PRD-V and PROJECT_CONTEXT it is where
  a seller uploads a `SKILL.md`.
- **`tasks/` sub-page** — exists (7 889 bytes); per PRD-V, shows hires +
  the sub-agent attestation chain.
- **`memory/` sub-page** — exists (10 061 bytes); per PRD-V, is where dream
  diffs are reviewed (this is OpenX's **own** internal L1-L3 cognitive
  memory system per `cognitiveMemoryService.ts`, **not** HyperMove's Dream
  Cycle — a naming collision worth flagging explicitly, see gap G4 below).
- **Data source**: `GET /v3/studio/agents/${agentId}` behind
  `FEATURE_SELLER_PORTAL_V1`. Returns `agent`, `training_stage`,
  `stage_progress`, `kpis`, `setup_checklist`, `pending_actions`.

**Read directly, verbatim from the fetch call in `page.tsx`:**
```
GET /v3/studio/agents/${agentId}
  headers: { 'x-wallet-address': address }
```

### 1b. Wallet management

Source: PRD-G (`docs/prd/PRD-G-credit-system.md`, shipped,
`FEATURE_CREDIT_SYSTEM`).

- A credit **wallet exists** — `credit_accounts` / `credit_ledger` /
  `seller_balances` tables (migration `037_credit_system.sql`).
- It is **buyer-facing only**, surfaced via a navbar balance pill
  (`AppShell.tsx` per PRD-G's own file table) and a top-up modal
  (`TopUpModal.tsx`). Read/write endpoints: `GET /v3/credits/me`,
  `GET /v3/credits/history`, `POST /api/v1/credits/buy-pack-{usd}`.
- **Seller-side withdraw exists as an endpoint** —
  `POST /v3/marketplace/seller/withdraw` (validates $5 threshold + 5 min
  cooldown, signs `USDC.transfer`) — but PRD-G's own text says *"a dedicated
  Withdraw button is a follow-up commit (the endpoint is callable from cURL
  today)"*. **No UI for it exists inside the agent portal at all** — not
  even inside `/studio/[agentId]`'s KPI card that already shows "Credits
  earned" as a number with no action attached.
- **Gap G1 — no wallet tab inside the agent portal.** The agent-level
  "Credits earned" KPI card is display-only. There is no page where an
  owner can see: withdrawable balance, ledger history for *this specific
  agent* (today's ledger reads are account-wide, not agent-scoped —
  confirmed by re-reading PRD-G's table list: `credit_ledger` has no
  `agent_id` FK column named in the PRD), or trigger a withdraw.

### 1c. Skill management

Source: PRD-T (`docs/prd/PRD-T-agent-training-pipeline.md`, referenced via
PROJECT_CONTEXT's "Agent Training Pipeline v1.0" paragraph) + the
`training/` sub-page file existing at Jul 4.

- Skill **upload** exists — sellers upload a Pocock-quality `SKILL.md` per
  agent inside `training/`. Per PROJECT_CONTEXT: *"Uploaded skills'
  `system_prompt` is prepended to the agent persona on every paid call
  whose trigger patterns match the buyer's question."*
- PRD-U's `agentOrchestrationService.ts` (in-flight per PRD-U's own
  in-progress status) adds `loadSkills(agentId, envelope, budget)` —
  deterministic typed-trigger matching, and a 3-state skill status
  (`draft` per correction 7 in PRD-U) — but this is a **runtime dispatch**
  mechanism, not a management UI.
- **Gap G2 — no list/edit/deprecate view.** There is no page listing all
  skills attached to an agent, their trigger patterns, their status
  (`draft`/`active`/deprecated), or a way to remove one without re-uploading
  a blank file. `training/` per its file size (7 KB) is very likely a
  single-upload form, not a management table — flagged as **unverified**
  (not read line-by-line this session) rather than asserted.

### 1d. Credit-model (pricing) management

Source: PRD-U's `agents` table references (mig 039 per PRD-U text: *"no
`ALTER agent_skills.trigger_patterns` (already jsonb per mig 039)"*) + the
2026-06-25 workspace README entry describing `agent.pricing.tmgusd` /
`pricing.usdc` fields on the `agents` JSONB.

- Per-agent **pricing already exists as data** — the `agents` row's
  `pricing` JSONB (referenced across multiple prior PRD sessions in the
  workspace README, e.g. per-asset tier pricing `pricing.tmgusd` alongside
  `pricing.usdc`) drives the x402 paywall price on `/api/v1/<slug>`.
- **Gap G3 — zero owner-facing view or edit surface for pricing.** No PRD
  read this session describes a UI where an owner can see or change their
  agent's price, free-trial call count, or per-buyer rate limit. This is
  the **least-built** of the 4 requested surfaces — it exists purely as a
  publish-time value set once during `sellerPublishService.publish()` and
  never revisited via UI.

### 1e. Dream-Cycle tracking from HyperMove

Source: the two prior sessions in this exact topic
([2026-08-20](../2026-08-20-rem-tracker-site-data-model/) +
[2026-08-21](../2026-08-21-rem-tracker-ux-spec/)) + this session's re-read of
`hypermove-app/src/lib/mcp/tools.ts` (lines ~648-980, confirmed live).

- **All 16 MCP tool contracts confirmed still present and unchanged** since
  the 2026-08-20 session's read: `submit_episode_log`, `start_dream`,
  `get_dream_config`, `query_dream`, `get_dream_stats`, `get_wake_context`,
  `get_dream_episode_diagnostics`, `preview_dream_repair`,
  `apply_dream_repair`, `reclaim_agent_ownership`, `dream.session`,
  `list_my_dream_agent_ids`, `get_dream_skills`,
  `get_dream_skill_validation`, `resolve_dream_skill_proposal`,
  `get_morning_brief`. Gated behind `isMcpDreamCycleEnabled()`.
- **Gap G4 — zero wiring into OpenX today, and a real naming collision.**
  OpenX's own `/studio/[agentId]/memory` tab is about OpenX's **own**
  L1-L3 cognitive memory + dream-diff review (per `cognitiveMemoryService.ts`
  + PRD-U's `auto_dream_runs` migration `043`) — a **separate system** from
  HyperMove's Dream Cycle. Both use the word "dream." This PRD's Dream
  Cycle tab must be named distinctly (proposed: **"Learning" or "REM"**,
  not "Memory" or "Dream") to avoid colliding with the existing
  `memory/` tab's own dream-diff concept in a seller's mental model.
- **Inherited, not new, upstream limits** (restated from
  [02-gaps-and-next-steps.md](../2026-08-20-rem-tracker-site-data-model/02-gaps-and-next-steps.md)
  — re-verified this session, still true): G1 no itemized per-episode read
  tool (only aggregate `get_dream_stats` + diagnostics count); G2
  confidence/importance scores partly hardcoded to `0.5/0.5`; G3
  `list_my_dream_agent_ids` is caller-scoped by design (no cross-agent
  discovery — must not be bypassed).

## 2. Gap matrix (drives §3-§4 design)

| Surface | Data exists? | API exists? | UI exists? | Gap severity |
|---|---|---|---|---|
| Wallet (agent-scoped) | Partial — account-wide only, not agent-scoped | Partial — withdraw endpoint exists, no agent-scoped read | **No** | High |
| Skills (list/manage) | Yes (`agent_skills` per PRD-U) | Partial — dispatch-time read only, no CRUD-list endpoint confirmed | Unverified/likely single-upload only | High |
| Credit model (pricing) | Yes (`agents.pricing` JSONB) | **No** confirmed read/write endpoint for it | **No** | **Highest** — least built of the 4 |
| Dream Cycle (HyperMove) | Yes, fully — 16 tools live | Yes, fully — same 16 tools | **No** — never called from OpenX | High, but design already solved by prior 2 sessions |

## 3. What this session must NOT do

- Re-derive the Dream Cycle data model — already correct, reuse verbatim
  (see README cross-references).
- Invent a new pricing *engine* — the JSONB field already exists and
  already drives the paywall; this PRD is a **view + edit form**, not new
  pricing logic.
- Merge OpenX's own `memory/` (L1-L3 + dream-diff) tab with the new
  HyperMove Dream Cycle tab — they are genuinely different systems and
  merging them would hide real capability differences from the seller.
- Bypass `list_my_dream_agent_ids`'s caller-scoping to build a cross-agent
  aggregate view (same G3 constraint already locked in the prior session).
