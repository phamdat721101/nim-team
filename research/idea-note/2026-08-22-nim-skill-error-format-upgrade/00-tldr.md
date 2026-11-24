# 00 · TL;DR

## The ask

`research/idea-note/error-format.md` is an external LLM-generated PRD proposing 3 new
agent skills: (1) error interception/formatting into a strict JSON payload with an
`action_required` remediation directive, (2) a `plan.md` task-log with a mutex/no-backtrack
state machine, (3) a circuit breaker that halts after `MAX_RETRIES=3`. It asks: analyze,
then design and finalize a nim-skill upgrade that implements all three.

## What's actually true

nim-skill (v0.9.0 committed / v0.10.0 built, 15 shipped primitives, 20 prior PRDs)
already ships mature, more capable versions of skills 2 and 3:

- **Skill 3 (circuit breaker)**: `src/error-handler/circuit-breaker.ts` is a sliding-window
  breaker (open on `failN` failures in `windowSize`, half-open after `cooldownMs`) — strictly
  more sophisticated than the idea note's flat `consecutive_failures >= 3` counter. **Zero
  new code needed.**
- **Skill 2 (`plan.md` state tracker)**: `src/workspace/bootstrap.ts` already ships
  `CONSTITUTION.md` + `docs/features/<feature>.md` + append-only `docs/state/active_session.md`
  handoffs with `goal/output/blocker/attempted/next` fields. It does the same job the idea
  note's `plan.md` does, just as a markdown handoff log instead of a hard mutex state machine.
  **The idea note's actual value-add here is the mutex/no-backtrack rigor** — worth adding as
  an *optional stricter mode*, not a replacement.
- **Skill 1 (error interception/formatting)**: `ClassifiedError` (`src/harness/types.ts` +
  `schema/classified-error.json`) already does `class/message/retryable/attempts`. It does
  **not** have `error_type` (a human-readable category name), `action_required` (an imperative
  next-step string), or `fatal_errors_only` (a capped array of specific failure lines). Grepped
  the entire `src/` tree for these three field names — genuinely zero hits. **This is the real,
  confirmed gap.**

## The locked design

Two small, additive changes, both following nim-skill's byte-identical-when-off discipline
and its own `docs/prd/18-...` precedent (turn an incident into a targeted enforcer/workspace
extension, never a new primitive when an existing one is one field away):

1. **`nim-error-handler` v0.2** — add `errorType: string` and `actionRequired?: string` as
   optional fields on `ClassifiedError`, populated by an extensible remediation-mapping table
   (`REMEDIATION_MAP: Record<ErrorTypePattern, string>`) inside `classify.ts`. Absent config,
   both fields are `undefined` — byte-identical to today.
2. **`nim-workspace` v0.6** — add an opt-in `strictPlanMode` config that, when enabled, enforces
   the idea note's 3 rules on `docs/state/active_session.md`: (a) only one `[Active]`-tagged
   entry at a time, (b) a completed entry cannot be reopened without a human-authored override
   line, (c) consecutive-failure count is tracked per active goal and surfaces a `[Blocked]`
   recommendation once it reaches the *existing* circuit breaker's `failN` — reusing skill 3's
   machinery instead of adding a second counter.

No new primitive, no new SKILL.md, no new CLI top-level command — `errorType`/`actionRequired`
extend an existing type; `strictPlanMode` extends an existing config block.

## Gstack score

**33/42** (F13 N/A — no token/float dimension for an OSS dev-tool). Workspace 3rd-tier.
Honestly modest — this is infrastructure work with indirect-only monetization (same category
nim-skill's own master PRD scores itself in for F1). Pre-mortem weighted risk: 2.4/15 (healthy
ship-it zone) — the only real risk is scope creep into "5th thing the idea note didn't ask for."

## What ships where

- Design + Gstack review: this folder (`research/idea-note/2026-08-22-nim-skill-error-format-upgrade/`)
- Finalized PRD with detailed tasks: `nim-skill/docs/prd/19-master-prd-v13-remediation-and-strict-plan-mode.md`
- Updated agent-facing product context: `nim-skill/docs/product-context-for-agent.md`
- First captured lesson: `bd-team/.nim/lessons.jsonl` (first entry ever — the store was configured
  but empty until this session)
