# Connecting `openx-deep-research-analyst` — repo-drift finding + working-performance tracking design (2026-08-22, session 3)

**Size: M**. Direct read of the actual repo at `/Users/phamdat/openx/openx-deep-research-analyst`
(not inferred from its name or from bd-team's prior planning docs). nim-skill
discipline applied: `workrule check` re-run at session start; `knowledge
search` run first and returned zero hits on this specific repo's internals
(confirmed genuinely new ground — no risk of duplicating prior analysis);
`glob` + direct file reads used to verify every claim below against real
code before writing a single line of design.

## The headline finding — this repo has drifted silently from its own README

The repo's `README.md` states, in its own words: *"Current scope — Phase 1
skeleton only... Phase 2 (MCP/payment gateway wiring), Phase 3 (the demo
scenario), and Phase 4 (Devpost polish) are explicitly not yet built."*

**That claim is stale.** A direct `git log` shows exactly one commit,
`"init first prototype of agent portal"`, and a real `portal/` directory
(20+ files, ~1 500+ lines) exists that the README never mentions at all.
Reading the actual code confirms `portal/` is a **fully realized Next.js
14 implementation of the exact `agent-portal` sub-project** designed
earlier the same day in
[`../openx-research/2026-08-22-agent-portal-subproject/`](../../biz-team/bd-team/research/openx-research/2026-08-22-agent-portal-subproject/) —
same design tokens verbatim (including the `agent-accent: #7c5cff` violet
nav-chrome color from that session's file 01 §4), same 4 tabs
(`wallet` / `skills` / `credit-model` / `dream-cycle`), same components
(`SetupChecklist` with an inline comment crediting the "Toku-inspired
threshold progress" pattern from that session's competitor report), same
Dream Cycle link-flow logic (validates `hypermove_agent_` prefix before
"linking," mirroring the server-side verify-before-save discipline from
that session's PRD §1.5.3).

**What's real vs. what's still honestly stubbed, verified by direct read
of every file, not assumed from directory names**:

| Layer | Claim in README | What's actually there |
|---|---|---|
| `agent/` (Python ADK) | "Phase 1 skeleton" | **Accurate.** `main.py` returns a plain dict, not a real ADK object, with its own comment admitting this; `gateway_client.py`'s `request_gated_feed()` literally raises `NotImplementedError` |
| `gateway/` (Node sidecar) | "Phase 1 skeleton" | **Accurate.** `server.ts`'s `/v1/supplier/defi` route returns HTTP 501 with the *intended* 402 shape echoed as documentation, explicit comment: *"not faked as a working payment flow"* |
| `portal/` (Next.js frontend) | **Not mentioned in README at all** | **A real, working frontend** — 4 tabs render, state updates via React context, a fake `withdrawFunds()` generates a fake tx hash and pushes a ledger row — but `portalContext.tsx`'s own data source is 100% `mockData.ts` constants; **zero network calls to any real backend anywhere in `portal/`** |

This is not a contradiction to fix by picking one description as "true" —
both are honestly true of different parts of the same repo, and the gap is
that **nobody updated the README when `portal/` was added**. That gap is
itself the first concrete "working performance" signal to track: a repo
whose own documentation doesn't reflect ~1 500 lines of shipped code is a
measurable drift, not a vague concern.

## What "connect ... to keep tracking working performance" means, concretely

Given the above, "tracking working performance" cannot mean tracking a
live payment/settlement metric today — there is no real payment flow to
measure (the gateway honestly 501s). It has to mean two things that are
actually measurable right now:

1. **Doc-drift detection** — an automated, repeatable check that the
   README's phase-status table matches what's actually in the repo, so
   this exact silent-drift situation (a real `portal/` invisible in the
   README) cannot recur unnoticed.
2. **A CI-gated health/readiness signal** — since neither `agent/` nor
   `gateway/`'s core capability is real yet, "working performance" for
   this repo today means: does it still build, does the gateway's stub
   still honestly 501 (not silently start pretending to succeed), and does
   `portal/` still render against its own mock data without runtime
   errors. These are the only three things that are *true* about this
   repo's current state that a tracker can honestly report on.

Both connect into the bd-team workspace the same way every other product
here is tracked (per `research/<topic>/README.md` conventions) — this
session adds the tracking *design*, not a live dashboard, matching
`effort-sizing.md`'s discipline for a size-M piece.

## Files

| # | File | Content |
|---|---|---|
| 01 | [repo-state-audit.md](01-repo-state-audit.md) | Full file-by-file audit of what's real, what's stubbed, and the exact README-drift diff, with line/commit citations |
| 02 | [performance-tracking-design.md](02-performance-tracking-design.md) | The tracking connection itself: a `status.json` health-check script + a doc-drift CI check + how both feed back into this bd-team topic |

## Cross-references

- Design source of `portal/`'s functional spec (imported by reference, not
  redesigned): [`research/openx-research/2026-08-22-agent-portal-subproject/`](../../biz-team/bd-team/research/openx-research/2026-08-22-agent-portal-subproject/)
- The repo's own PRD source of truth: [`research/openx/gg-agentic-plan.md`](../gg-agentic-plan.md)
- HyperMove MCP architecture reference the repo's own README cites:
  `~/.kiro/steering/hypermove-mcp-xrpl.md`

## Locked sentence

*`openx-deep-research-analyst`'s own README describes a Phase-1-only skeleton while its single commit actually ships a fully working `portal/` frontend — the exact agent-portal sub-project designed earlier the same day in `openx-research/2026-08-22-agent-portal-subproject/`, right down to the violet accent color and the Toku-inspired setup checklist — but that frontend runs entirely against mock data with zero real backend calls, and the Python ADK agent plus the Node gateway sidecar are both still honest, un-faked 501/NotImplementedError stubs exactly as documented. "Tracking working performance" for this repo today means two concrete, currently-measurable things: catching the next silent doc-drift before it recurs, and a lightweight health check confirming the repo still builds and its stubs still honestly say they're stubs — not tracking a payment metric that doesn't exist yet.*
