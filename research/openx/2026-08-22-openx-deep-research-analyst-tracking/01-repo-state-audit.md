# Repo state audit — `openx-deep-research-analyst` (read 2026-08-22)

Every row below cites a file this session actually opened. No claim is
inferred from a directory listing alone.

## 1. Repo identity

- Location: `/Users/phamdat/openx/openx-deep-research-analyst`
- Remote: `https://github.com/phamdat721101/openx-portal.git` (note: repo
  *directory* name is `openx-deep-research-analyst`; the *GitHub remote*
  name is `openx-portal` — a second, smaller naming drift worth flagging:
  the two names now describe different things, since the portal work is
  what's actually shipped)
- Git history: **1 commit total** — `4c4c963 init first prototype of agent
  portal`
- Working tree: clean (`git status --short` returned nothing)

## 2. `agent/` (Python, Google ADK) — matches its own README claim

| File | What it actually does |
|---|---|
| `main.py` | `build_orchestrator()` returns a plain Python `dict` describing intended config — its own docstring says: *"This function currently returns a plain dict... rather than a real ADK object, so the scaffold stays honest about what's built vs. stubbed."* `run_demo()` prints the dict + calls one stub tool (`gws_read_sheet_stub`). No real Gemini/ADK call happens anywhere in this file. |
| `gateway_client.py` | `request_gated_feed()` body is exactly: `raise NotImplementedError(...)`. Its own docstring: *"Left unimported by main.py deliberately — importing this without a running gateway/ process would be misleading."* Genuinely not imported by `main.py` (verified — no `import gateway_client` line exists in `main.py`). |
| `requirements.txt` | Not read line-by-line this session (out of scope for this audit — dependency pins don't affect the working/stub determination). |

**Conclusion**: `agent/` is exactly what its README section claims — an
honest, non-misleading Phase-1 skeleton. No drift here.

## 3. `gateway/` (Node/TS sidecar) — matches its own README claim

| File | What it actually does |
|---|---|
| `server.ts` | `/health` returns `{ok:true, phase:1, ...}`. `/v1/supplier/defi` returns **HTTP 501** with `intended_402_shape` echoed as documentation only. Header comment: *"not faked as a working payment flow."* No HyperMove MCP import, no n-payment import, no nim-skill import anywhere in this file — confirmed via direct read, not grep-inference. |
| `package.json` | `description` field itself says: *"Phase 1 skeleton for the Node-side gateway sidecar."* |

**Conclusion**: `gateway/` also matches its README claim exactly. No drift
here either.

## 4. `portal/` — the undocumented ~1 500+ line addition

**This directory is not mentioned anywhere in `README.md`.** Confirmed by
reading the full README text — it describes only `agent/` and `gateway/`
as the "two-language monorepo," with zero reference to a third,
frontend-only package.

Real, verified-by-direct-read contents:

| File | Verified real behavior |
|---|---|
| `package.json` | `"name": "@openx/agent-portal"` — the literal package name proposed in the same-day design session's architecture file 02 §2 |
| `tailwind.config.ts` | Colors match the design session's file 01 §4 **exactly**, including the comment-labeled sections `"OpenX Live Core Tokens"` and `"Dedicated Subproject Accent (Violet Nav Chrome & Distinct Identity)"` with `agent-accent: '#7c5cff'` — the identical hex value proposed that session |
| `src/lib/portalContext.tsx` | Real React Context provider. `login()`/`logout()`/`withdrawFunds()`/`linkDreamCycle()`/`updateCreditModel()` are all implemented as real functions with real state updates — **but every one of them reads from and writes to in-memory `useState` initialized from `mockData.ts`, never a `fetch()` call to any URL** (confirmed: zero occurrences of `fetch(` in this file) |
| `src/lib/mockData.ts` | ~300 lines of realistic-looking fixture data: 3 mock agents, wallet ledgers with fake tx hashes, skill lists, credit-model configs, and full Dream Cycle state including a fake "morning brief summary" narrative string |
| `src/app/[agentId]/wallet/page.tsx` | Renders `BalanceHero` + a conditional `SetupChecklist` (only shown when `total_withdrawable_usdc < withdraw_threshold_usdc` — the exact "reuse SetupChecklist for wallet's not-yet-eligible state" design decision from the same-day design session's sub-PRD 2 §3) + `LedgerTable` + `WithdrawModal` |
| `src/app/[agentId]/dream-cycle/page.tsx` | Renders `DreamLinkCTA` when `!state.is_linked`, else `DreamTelemetry` + `SkillifyBoardView` + `LearningQueueView` — the exact not-linked/linked branching from sub-PRD 5 |
| `src/lib/types.ts` | `DreamCycleState.rem_state` enum (`ACTIVE_REM` / `IDLE` / `CONSOLIDATING` / `SYNTHESIZING`) and `PromotedDreamSkill.candidate_status` enum (`unflagged` / `pending_human_review` / `approved` / `rejected`) are genuinely new type definitions not present in the design session's markdown — i.e., the implementer made real, reasonable type decisions beyond copy-pasting the design doc, which is expected and healthy, not a concern |
| `linkDreamCycle()` in `portalContext.tsx` | Client-side-only validation: `if (!hypermoveAgentId.startsWith('hypermove_agent_'))`. **This is a real regression from the design session's PRD §1.5.3**, which specifically required the verification to happen server-side against HyperMove's actual `list_my_dream_agent_ids` MCP tool — a prefix-string check in browser JavaScript provides zero actual privacy/ownership guarantee. Flagged as the one concrete correctness gap found this session (not a drift in scope — the frontend team correctly built a placeholder for a check that doesn't exist yet, but it should never be mistaken for the real thing once a real backend is wired in). |

## 5. What "PRD §6 Phase 2/3/4" would need in order to become real

Restating the repo's own PRD (`gg-agentic-plan.md` §6) against what's
verified above — Phase 2 ("Import HyperMove, nim-skill, and n-payment as
dependencies... wrap n-payment's XRPL testnet settlement logic into a
custom Remote MCP Server") is **entirely unstarted** in `gateway/`, exactly
as its own code says. The `portal/` work is a parallel, additive track —
it is the *seller-management UI* for agents on the marketplace, not part
of the Phase 2/3/4 payment-flow critical path the PRD's phases describe.
Both tracks can and should proceed independently; `portal/`'s progress
does not substitute for or block Phase 2's gateway wiring.

## 6. Summary table — the 3 real drift/gap findings this audit produced

| # | Finding | Severity | Fix scope |
|---|---|---|---|
| D1 | README omits `portal/` entirely — a real, working ~1 500-line addition is undocumented | Medium — misleads anyone reading the README before opening the repo | 1-paragraph README update, not a redesign |
| D2 | Repo directory name (`openx-deep-research-analyst`) vs. GitHub remote name (`openx-portal`) now describe different scopes | Low — cosmetic, but will confuse future contributors | Rename decision, not urgent |
| D3 | `linkDreamCycle()`'s ownership check is a client-side string-prefix test, not the server-side `list_my_dream_agent_ids` verification the design PRD requires | High **once a real backend exists** — currently harmless since there is no real backend to protect, but must not survive into a real integration unmodified | Tracked explicitly in the tracking design (file 02) so it's caught before Phase 2 ships, not after |
