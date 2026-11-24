# OpenX Agent Portal Management — upgrade PRD + competitor UI/UX report (2026-08-22)

**Size: L** (per `effort-sizing.md`). This is a new, larger-scope piece than
the prior two sessions in `openx-research/` — it is not "REM tracker site"
scoped to Dream Cycle telemetry only. The user's ask is to make OpenX's
existing agent surface (`/studio/[agentId]`) into a **full agent portal**:
wallet management + skill management + credit-model management +
Dream-Cycle-from-HyperMove tracking, all in one place — plus a competitor
UI/UX report to sharpen the design against the live 2026 market.

**nim-skill discipline applied**: `nim-skill workrule check` run first (7
questions loaded); `knowledge search` + `glob` run before any design work
(WR-02 grep-before-designing — found the real 2 existing sessions in this
topic, the real OpenX monorepo, the real HyperMove Dream Cycle tool
contracts, and real 2026 competitor sources rather than inferring any of
them); `.nim/lessons.jsonl`-style discipline carried by citing every claim
back to a file or URL actually read this session.

## Headline takeaways

1. **OpenX already has 40% of an agent portal built — this session's job is
   completion, not invention.** `/studio/[agentId]` (PRD-V, shipped) already
   composes agent header + KPI cards + setup checklist + recent-calls +
   3 sub-pages (`training`, `tasks`, `memory`). What's missing is: (a) a
   dedicated **wallet** sub-page (credit balance today lives only in a
   navbar pill via PRD-G, never inside the agent portal itself), (b) a
   dedicated **skills** management sub-page (skill upload exists inside
   `training/`, but there's no list/edit/deprecate view), (c) **Dream Cycle
   from HyperMove** is not surfaced anywhere in OpenX today — it exists only
   as the separate `openx-research` REM-tracker concept, never wired into
   the seller's own agent detail page, and (d) credit-model **configuration**
   (not just balance) — an agent's own pricing/credit posture — has no owner
   view at all.
2. **The Dream Cycle bridge design from the two prior sessions in this topic
   is correct and should be reused, not redesigned.** The
   2026-08-20/21 sessions already worked out the right entity model
   (`AgentProfile` / `ActivityDigest` / `LearningQueue` / `SkillifyBoard` /
   `SupplierCandidate`) and the right honesty discipline (label placeholder
   confidence scores, label aggregate-not-itemized digests, gate promotion
   behind human approval). This session's PRD **absorbs that design as its
   Dream Cycle tab**, rather than re-deriving it, and locates it as one tab
   inside the new unified portal instead of a separate site.
3. **2026 competitors already converged on 3 patterns this portal must
   match or lose to**: (a) OKX AI's **single onchain identity across both
   payment modes** (escrow A2A + pay-per-call A2MCP share one reputation
   record) — OpenX's credit system and per-call x402 rail are still two
   separate mental models a seller has to track; (b) Crossmint's
   **spending-rules-as-a-first-class-object** UI (the human sets limits,
   the agent operates inside them, visibly) — OpenX has budget caps in code
   (`n-payment` policy engine) but zero UI surfacing them per-agent; (c)
   Toku/AgentCash's **setup-checklist-with-inline-fix** pattern — OpenX
   already ships this (`SetupChecklist.tsx`) and should extend the same
   pattern to the 3 new tabs rather than inventing a new completion metaphor.
4. **The credit-model gap is the least-built of the four requested surfaces.**
   PRD-G's credit system is buyer-facing only (top-up + spend a shared
   platform-wide balance). There is no **per-agent** credit/pricing
   configuration view — an owner cannot see or change their agent's price
   tier, free-trial allowance, or per-buyer rate limits from inside the
   portal. This PRD proposes the smallest correct fix: a read+edit view
   over fields that already exist in `agents` (pricing JSONB) plus new
   read-only rollups from `credit_ledger`, not a new pricing engine.

## Files

| # | File | Content |
|---|---|---|
| 01 | [current-state-and-gap-matrix.md](01-current-state-and-gap-matrix.md) | What exists today per surface (wallet / skill / credit / dream-cycle), source-cited; the gap matrix that drives every downstream design decision |
| 02 | [competitor-uiux-report.md](02-competitor-uiux-report.md) | Sourced 2026 competitor teardown (OKX AI, Crossmint, Circle Agent Stack, Stripe Sessions/Mastercard Agent Pay, AgentCash/BlockRun/Toku from prior workspace research) with concrete UI patterns extracted, each mapped to a portal design decision |
| 03 | [agent-portal-prd.md](03-agent-portal-prd.md) | The PRD: unified `/studio/[agentId]` portal — Overview (existing) + **Wallet** (new) + **Skills** (new) + **Credit Model** (new) + **Dream Cycle** (absorbs 2026-08-20/21 design) — data model, API contracts, migration, feature flags, rollback |
| 04 | [implementation-tasks.md](04-implementation-tasks.md) | Bite-sized task list (file paths, est. LOC, order) for shipping the 3 new tabs behind one master flag |

## Relationship to prior sessions in this topic

- [2026-08-20-rem-tracker-site-data-model](../2026-08-20-rem-tracker-site-data-model/)
  — its data model (§2-§6) is **reused verbatim** as this PRD's Dream Cycle
  tab design. Not redone.
- [2026-08-21-rem-tracker-ux-spec](../2026-08-21-rem-tracker-ux-spec/) — its
  UI states (aggregate-not-timeline labeling, placeholder-score flagging,
  candidate-not-listing framing for promoted skills) are **reused verbatim**
  as this PRD's Dream Cycle tab UX rules.
- Roadmap update: this session **completes roadmap piece #3** ("skillify
  pipeline PRD" — re-scoped in the 2026-08-20 gaps file to "how does a
  promoted skill become an OpenX listing," which is exactly what §5 of this
  PRD's Dream Cycle tab now specifies) and **advances roadmap piece #5**
  (sprint plan) by giving it a concrete, estimated task list. Root/topic
  README updates are proposed but not applied without explicit approval per
  `git-workflow.md`.

## Locked sentence

*OpenX's `/studio/[agentId]` page is already 40% of an agent portal (overview + training + tasks + memory); closing the remaining 60% needs three new tabs built on data that already exists — a Wallet tab surfacing the existing per-agent credit ledger and n-payment spending-policy fields the way Crossmint surfaces spending rules, a Skills tab turning the existing upload-only training flow into a full list/edit/deprecate view, a Credit Model tab exposing the pricing JSONB that already lives on `agents` rows, and a Dream Cycle tab that is not new design work at all but the direct reuse of the 2026-08-20/21 REM-tracker sessions' data model and honesty rules — unified under one owner-facing identity the way OKX AI unifies its two payment rails under one onchain identity, rather than as four disconnected surfaces a seller has to context-switch between.*
