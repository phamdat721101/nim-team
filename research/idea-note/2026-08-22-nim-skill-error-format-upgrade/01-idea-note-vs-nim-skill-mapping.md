# 01 · Idea note vs. nim-skill: skill-by-skill mapping

Every claim below is grounded in a specific file read from `/Users/phamdat/pqd/nim-skill`
(v0.9.0 committed, v0.10.0 built dist) on 2026-08-22, plus a `grep` pass across `src/` to
confirm the negative claims (fields genuinely absent, not just unread).

---

## Skill 1 — Error Interception & Formatting

### Idea note's proposal

A middleware layer wraps every tool execution and transforms `stderr`/exceptions into:

```json
{
  "status": "error",
  "error_type": "FileNotFound | CompilationFailed | SyntaxError | ...",
  "sanitized_message": "...",
  "fatal_errors_only": ["max 3 items"],
  "action_required": "Imperative next-action directive"
}
```

Plus a remediation-mapping table: missing-file → "call `list_directory`"; compiler error →
"examine line X, don't fix unrelated files"; tool-syntax error → "review the tool schema."

### What nim-skill ships today

`src/harness/types.ts`:

```ts
export type ErrorClass = 'transient' | 'permanent' | 'critical' | 'timeout' | 'ambiguous';
export interface ClassifiedError {
  class: ErrorClass;
  message: string;
  cause?: unknown;
  retryable: boolean;
  attempts: number;
}
```

`schema/classified-error.json` mirrors this exactly (`class`/`message`/`cause`/`retryable`/`attempts`,
`additionalProperties: false`).

`src/error-handler/classify.ts`'s `classify()` already does real interception + classification:
regex-based `CRITICAL` (`unauthorized|forbidden|permission denied|auth\w*|data-loss|corrupt\w*|40[13]`)
and `TRANSIENT` (`timeout|econnreset|econnrefused|network|rate-limit|429|503|504`) patterns, with
an explicit-hint override (`err.class`) taking precedence, and an `expectedErrorPatterns` gate
that demotes anything outside a skill's declared failure vocabulary to `'ambiguous'`.

### Gap analysis

| Idea note field | nim-skill equivalent | Verdict |
|---|---|---|
| `status: "error"` | The discriminated `Result<T> = {ok:false, error: ClassifiedError}` shape — `ok` IS the status | ✅ Already covered, different name |
| `error_type` (free-text category like `FileNotFound`) | `class` (5-value enum: transient/permanent/critical/timeout/ambiguous) | ⚠️ Different granularity — `class` answers "how to recover," `error_type` answers "what specifically broke." **Both are useful; neither replaces the other.** |
| `sanitized_message` | `message` (already produced via `messageOf()`, which stringifies `Error`/string/JSON-safe fallback) | ✅ Already covered |
| `fatal_errors_only` (max-3-items array of specific lines) | **Nothing.** `grep`-confirmed absent from `src/` | ❌ **Genuine gap** — but scoped narrowly: this is a compiler/linter-specific concern, not universal to all `ClassifiedError`s |
| `action_required` (imperative remediation string) | **Nothing.** `grep`-confirmed absent from `src/` | ❌ **Genuine gap, and the highest-value one** — this is the field that actually changes agent behavior post-failure |

### Verified negative claim

```
grep -r "action_required\|remediation\|error_type\|fatal_errors_only" src/
→ No matches found
```

### Why this gap matters (grounded in yesterday's own audit)

`research/cross-product/2026-08-21-nim-working-performance/03-anti-pattern-taxonomy-and-performance-playbook.md`
documents 2 failure modes that an `actionRequired` field would directly shorten the time-to-fix
for:

- **"The Single-Search Absence Bias"** — a single zero-result search accepted as proof of
  absence. An `actionRequired` value of `"Run a second verification method (find/ls) before
  concluding this file does not exist"` on a `FileNotFound`-classified error would have
  short-circuited exactly this anti-pattern the first time it happened, not after a post-mortem.
- **"The Transport Seam Blindspot"** — unit tests pass on isolated handlers, live transport
  fails to pass arguments. An `actionRequired` value tied to a `class:'permanent'` +
  `errorType:'tool-syntax'` combination ("your arguments were malformed against the real
  transport, not the isolated handler — re-test against the live call site") is exactly the
  idea note's "Tool Syntax Error" remediation, generalized.

---

## Skill 2 — Task Log & State Management (`plan.md`)

### Idea note's proposal

A `plan.md` file with rigid rules: (1) strict mutex — only one `[▶] Active` task at a time,
(2) no backtracking — a `[x] Complete` task cannot revert to `[▶] Active` without human
intervention, (3) ephemeral scratchpad — "Current Context" section aggressively overwritten
on task change. Agent interacts via dedicated `read_plan`/`update_plan_state` tools, never raw
text edits, "to ensure the schema is not corrupted."

### What nim-skill ships today

`src/workspace/bootstrap.ts`:

- `initializeWorkspace()` scaffolds `CONSTITUTION.md` (architectural invariants + agentic
  contract + definition-of-done, auto-detected stack, `REVIEW REQUIRED` markers for uncertain
  facts) + `docs/features/<feature>.md` (system boundaries, data models, tracer-bullet path,
  acceptance criteria) + `docs/state/active_session.md`.
- `appendHandoff({ goal, output, next, blocker?, attempted? })` appends a timestamped
  `## Session <ISO>` block to `active_session.md`. **Append-only** — "the final snapshot is
  the current working state, so prior handoffs remain recoverable" (this is functionally the
  idea note's "no backtracking" rule, implemented as immutability-by-construction rather than
  a runtime mutex check).
- `createFeatureBrief()` — one feature = one file, never mutated by the harness itself.

### Gap analysis

| Idea note requirement | nim-skill equivalent | Verdict |
|---|---|---|
| Persistent external-memory file | `docs/state/active_session.md` + `CONSTITUTION.md` + `docs/features/*.md` | ✅ Already covered, 3-file split instead of 1 monolithic `plan.md` — arguably **better separation of concerns** (immutable rules vs. per-feature scope vs. session-by-session state) |
| Dedicated `read_plan`/`update_plan_state` tools (never raw edits) | CLI: `workspace init`, `workspace feature`, `workspace handoff` — same "never hand-edit, always go through a tool" discipline | ✅ Already covered |
| Strict mutex: only ONE `[▶] Active` task | **Not enforced.** Nothing in `bootstrap.ts` or `workspace/index.ts` checks for a second concurrently-active handoff | ❌ **Genuine gap** — but note: nim-skill's model is "one append per session," which is a *softer* version of the same guarantee. A genuinely concurrent multi-agent scenario (two agents both writing handoffs) has no mutex today. |
| No backtracking without human intervention | Append-only file structure already makes this true by construction — you cannot edit a past `## Session` block via the `appendHandoff()` API; only a raw hand-edit could revert state | ✅ Already covered, arguably more robust (impossible via the tool, not just disallowed by convention) |
| Ephemeral scratchpad, aggressively overwritten | **Not present.** `active_session.md` accumulates, it does not overwrite | ⚠️ **Deliberate design difference, not a gap.** nim-skill optimizes for auditability (every session recoverable); the idea note optimizes for token minimization (old context aggressively dropped). Both are valid; conflating them would be a regression for one of the two goals. |

### Verdict

The idea note's Skill 2 is **90% already shipped**, with one genuine, narrow gap: a
machine-enforced "only one active goal" mutex, useful specifically for a stricter mode where
an agent must not silently start a second goal mid-session without explicitly closing the
first. This is exactly the kind of narrow, additive, opt-in extension nim-skill's own
`docs/prd/18-...` precedent models (an optional stricter mode, not a rewrite).

---

## Skill 3 — Loop Breaking (Circuit Breaker)

### Idea note's proposal

Track `consecutive_failures` per active step; `MAX_RETRIES = 3`; once the threshold is hit,
the orchestrator must NOT send the prompt back to the LLM — instead: set `plan.md` state to
`[!] Blocked`, execute a predefined rollback, halt and yield to human review.

### What nim-skill ships today

`src/error-handler/circuit-breaker.ts` — a genuine **sliding-window** circuit breaker:

```ts
export class CircuitBreaker {
  isOpen(key: string): boolean;   // true = deny; auto half-opens after cooldownMs
  record(key: string, success: boolean): void;
}
```

Constructed with `(failN, cooldownMs, windowSize)` — opens once `failN` failures occur within
the most recent `windowSize` outcomes (not just N *consecutive* failures — a sliding window is
strictly more forgiving of intermittent flakiness while still catching sustained failure),
cools down for `cooldownMs`, then half-opens for exactly one probe before fully resetting.
Wired directly into `src/error-handler/recover.ts`'s `run()`:

```ts
if (breaker?.isOpen(key)) return fail<T>('transient', `circuit breaker open for '${key}'`, attempts);
```

The doc comment states this was **"Ported from HyperMove `sentinel.ts`"** — i.e. this is not a
first draft, it's a second-generation port from a production system.

### Gap analysis

| Idea note requirement | nim-skill equivalent | Verdict |
|---|---|---|
| Track `consecutive_failures` | Sliding-window failure count (superset — also catches non-consecutive-but-frequent failures a flat counter misses) | ✅ **Already superior** |
| `MAX_RETRIES = 3` threshold | Configurable `failN` (any int) + `cooldownMs` + `windowSize` — the idea note's flat "3" is one specific, less flexible instance of this general mechanism | ✅ **Already superior** |
| Halt, don't retry, on threshold | `isOpen()` short-circuits before `fn()` is ever called again — `recover.ts`'s loop literally cannot re-invoke the wrapped function while the breaker is open | ✅ **Already covered** |
| Update `plan.md` to `[!] Blocked` on trip | Not automatic — the breaker returns a classified `'transient'` error, but nothing writes a `[Blocked]` marker to `active_session.md` | ❌ **Narrow gap, but this is a wiring gap (breaker → workspace file), not a breaker-logic gap** |
| Execute predefined rollback | Not present — no rollback-plan primitive exists anywhere in nim-skill today | ❌ **Genuine gap, out of scope for this PRD** (rollback execution is a different, much larger primitive — git-reset/file-restore automation — that deserves its own PRD, not a rider on this one) |
| Halt + yield to human review | `onEscalate` hook exists on `RecoverOptions` for `class:'critical'` errors specifically, not for breaker-open events | ⚠️ **Partial** — the escalation hook exists but isn't wired to breaker-open the way it's wired to critical-classified errors |

### Verdict

nim-skill's circuit breaker is **strictly more capable** than the idea note's proposal on the
breaker logic itself. The only real gaps are (a) wiring a breaker-open event to write a
`[Blocked]` marker into the workspace state file (small, in-scope for this PRD, and the natural
completion of the Skill 2 strict-mode work above), and (b) rollback execution, which is
correctly **out of scope** — a rollback primitive (git-reset/file-restore automation) is a
distinct, larger concern that would need its own problem statement, incident evidence, and
design, not a bolt-on to an error-format PRD.

---

## Summary table

| Idea note skill | % already shipped | Real gap (in scope) | Real gap (out of scope, future PRD) |
|---|---|---|---|
| 1. Error interception & formatting | ~60% | `errorType` + `actionRequired` on `ClassifiedError` | — |
| 2. Task log / state machine | ~90% | Mutex + no-backtrack strict mode on `active_session.md` | Ephemeral scratchpad (deliberately not built — conflicts with auditability goal) |
| 3. Loop breaking | ~85% (logic), ~50% (wiring) | Wire breaker-open → `[Blocked]` marker in workspace state | Rollback-plan execution primitive |
