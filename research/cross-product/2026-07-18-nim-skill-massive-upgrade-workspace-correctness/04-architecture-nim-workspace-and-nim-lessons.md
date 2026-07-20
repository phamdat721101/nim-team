# 04 — Architecture: `nim-workspace` + `nim-lessons` + dual hook adapters

## 0. Design invariants carried forward (non-negotiable, per nim-skill's own house rules)

Per `AGENTS.md`'s 5 principles and the `CHANGELOG.md`'s consistent pattern across every prior
version:

1. **Author writes only `execute()`; the harness supplies the rest.** New primitives must not
   require bd-team (or any consumer) to change how they write skills — only how they configure the
   harness.
2. **Enforce, don't instruct — verification runs inside the runtime, unbypassable** where it must
   be unbypassable (identity/existence gating), while staying advisory (`mode:'warn'`) where false
   positives are a real risk (per `nim-baseline`'s own precedent — only `BL-LEN` hard-blocks).
3. **Local-first — externals are opt-in with graceful no-op fallback.** No new network dependency
   ships by default.
4. **Config-gated no-op passthrough — every layer off ⇒ bare run (rollback contract).** This is
   the single hardest test both new primitives must pass: absent config ⇒ byte-identical to not
   having the primitive installed at all.
5. **SOLID, small files, no duplication.**

And per `nim-profile`'s own documented, deliberate exception (the one place nim-skill already
departs from invariant #4, explicitly named in its own PRD rather than silently normalized): an
absent detection signal maps to the **strictest** default, not the loosest, specifically for
identity/safety-relevant primitives. `nim-workspace` follows this exact precedent for the same
reason — "no signal" about workspace identity is evidence of nothing, and nothing must map to "be
careful," not "be permissive." This is called out explicitly here, matching the discipline
`nim-profile`'s design doc already established, rather than treated as a new invention.

## 1. Why two new primitives, not one merged tool

Mirrors the precedent set by `nim-context`/`nim-memory`/`nim-cache` already being three separate
modules for three separate verbs, and reused explicitly in the v0.4 PRD's Decision #1 (*"three
separate primitives, not one merged tool... mirrors nim-context/nim-memory/nim-cache already being
three separate modules for three separate verbs"*). `nim-workspace` and `nim-lessons` solve two
genuinely different problems (pre-write gating vs. post-failure capture-and-recall) and should ship
independently shippable, per the same "no primitive depends on another primitive's code" discipline
`06-master-prd-v04.md`'s task breakdown already demonstrates for baseline/index/profile.

## 2. `nim-workspace` — the hook-native existence + identity + subject-matter + staleness gate

### 2.1 What it checks, in order, before a Write/Edit executes

Generalizes `claude-creation-guard`'s 5-way taxonomy (PROCEED/EXTEND/COMPOSE/ITERATE/BLOCK) from
"skills/agents/commands only" to **any file**, and adds two checks that tool doesn't have:

1. **Identity** (NEW vs. `claude-creation-guard`) — does the proposed content's declared or
   inferred subject matter match the workspace's declared stack? Reads a small, explicit
   `nim.json` → `workspace.stack` declaration (e.g. `["typescript", "web3", "solidity"]` for
   bd-team) and scans the proposed write's content for a configurable set of off-stack signal
   terms (e.g. `spring`, `@Transactional`, `gradle`, `AbstractRoutingDataSource` — the exact terms
   that would have caught the Jul 17 incident). This is a **deny-by-signal-match** check, not an
   allow-list — false negatives (missing an off-stack term) degrade to "no signal, proceed" per
   invariant #4's design, while false positives (an off-stack term appearing legitimately, e.g. a
   comparison table mentioning Spring Boot as a competitor architecture) are handled by scoping the
   check to files ≥N lines whose *majority* content matches off-stack terms, not any single mention
   — this mirrors `nim-baseline`'s `checkTaskSpecific`'s existing "contiguous ≥8-line block with ≥3
   clustered domain terms" pattern almost exactly, and reuses that exact algorithm rather than
   inventing a new one (see §2.3).
2. **Existence** (generalizes `claude-creation-guard`) — does a file/skill/pattern already claim
   this territory? Runs a fast, deterministic search (glob + grep, not an LLM call — measure, don't
   guess, per `nim-index`'s own precedent) across the workspace for files whose name or declared
   purpose overlaps the proposed write's declared purpose above a configurable threshold.
3. **Subject-matter-to-location** (NEW) — does the proposed *file path* match the proposed
   *content's* subject matter? E.g. writing Java/Spring content to `research/cross-product/` (a
   TypeScript/web3 workspace's research folder) fails this check even if the identity check above
   passed for some reason (belt-and-suspenders; the Jul 17 incident would have been caught by either
   check independently).
4. **Staleness** (NEW, closes root cause #1 directly) — is the workspace's own memory file (bd-team:
   `_brain/product-state.md`; generalized: any file path declared in `nim.json` →
   `workspace.livenessFile`) older than its own declared cadence, checked against a small cadence
   grammar (`"Mon-Wed-Fri" + "Sun weekly"` parsed the same way `nim-baseline`'s existing rule-file
   parsing already works)? If stale, the hook does not block the write — it **injects a warning
   into the tool call's `additionalContext`** (per the `PreToolUse` JSON shape documented in `02`)
   recommending the consumer re-run its own sync step before proceeding, mirroring bd-team's
   existing `product-sync` skill's Phase 0 intent but making it hook-triggered instead of skill-
   invoked-by-choice.

### 2.2 The 5-way recommendation (reused verbatim from `claude-creation-guard`, generalized)

| Recommendation | Trigger | Hook action |
|---|---|---|
| **PROCEED** | Identity match + no existence overlap + location matches subject matter | Allow (defer to normal permission flow) |
| **EXTEND** | ≥50% existence overlap with exactly one existing artifact | `ask` — surface the existing artifact's path + overlap %, let the human decide |
| **COMPOSE** | Multiple existing artifacts together cover ≥80% of the proposed content | `ask` — surface the composition candidates |
| **ITERATE** | 20-50% existence overlap | `ask` — surface the overlap, suggest differentiation |
| **BLOCK** | Identity mismatch (off-stack signal terms clustered) OR subject-matter-to-location mismatch | `deny` with a `permissionDecisionReason` naming exactly what mismatched (e.g. *"this content clusters 4 Java/Spring-family terms; bd-team's declared stack is typescript+web3; refusing write to research/cross-product/. If this is intentional cross-project reference material, add an explicit override comment or move it to the correct sibling workspace."*) |

Staleness is orthogonal to this 5-way decision — it never blocks, only warns, per §2.1's design
(a stale memory file is a *process* signal, not a *content* signal, and blocking on it would create
exactly the kind of over-eager false-positive risk the pre-mortem in `07` flags as a real Tiger).

### 2.3 Implementation — new files in `/Users/phamdat/pqd/nim-skill`

```
src/workspace/
  rules.ts          # pure (content, cfg) -> CheckResult functions, same shape as src/baseline/rules.ts
  signal-scan.ts     # off-stack signal-term clustering, LITERALLY REUSES checkTaskSpecific's
                      # 8-line-window + >=3-clustered-terms algorithm from src/baseline/rules.ts
                      # (imported, not copied -- see note below)
  existence-scan.ts  # glob + grep based overlap search; no LLM call
  staleness.ts       # cadence-grammar parser + mtime check; reuses date-diff pattern already
                      # used in bd-team's own scripts/product-status.sh logic, ported to TS
  index.ts           # createWorkspaceGuard(cfg) factory -- CLI-callable AND hook-callable
```

**Reuse note**: `checkTaskSpecific` in `src/baseline/rules.ts` is currently exported as a pure
function taking `(text, stopwords)`. `signal-scan.ts` imports it directly rather than duplicating
the clustering logic — the only new code is the off-stack *signal-term list* (workspace-configured,
not baked in, since "off-stack" is relative to each project's declared stack) and the wiring that
calls it from the hook path instead of the `baseline lint` CLI path. This keeps nim-skill's own
"shared code is imported, never copied" principle #5 intact.

### 2.4 The `workspace` top-level `nim.json` block (sibling to `harness`, `baseline`, `profile` —
    same pattern, not folded into any of them)

```ts
// src/config.ts — additive, following the exact resolveBaselineConfig() precedent
export interface WorkspaceConfig {
  stack?: string[];                    // e.g. ["typescript", "web3", "solidity"]
  offStackSignalTerms?: Record<string, string[]>;  // stack-name -> terms that indicate THAT other stack
  clusterWindow?: number;              // default 8 (matches BL-TASKSPECIFIC's window)
  clusterThreshold?: number;           // default 3 (matches BL-TASKSPECIFIC's threshold)
  existenceOverlapThresholds?: { extend: number; compose: number; iterate: number }; // default 50/80/20
  livenessFile?: string;               // e.g. "_brain/product-state.md"
  livenessCadence?: string;            // e.g. "Mon,Wed,Fri" (simple grammar, not a cron string)
  mode?: 'warn' | 'strict' | 'off';    // default 'warn' -- ONLY the BLOCK recommendation ever hard-blocks
                                        // in 'strict' mode; 'warn' surfaces every recommendation as
                                        // additionalContext without ever denying, mirroring nim-baseline's
                                        // own advisory-by-default precedent
}
```

**Never-loosen-on-absence, matching `nim-profile`'s explicit precedent**: absent `workspace` block ⇒
the primitive is not installed at all (invariant #4, standard no-op). But *within* an installed
`workspace` block, an absent `stack` declaration (the workspace never said what it is) resolves to
`mode:'warn'`-only behavior regardless of the configured `mode` — i.e. you cannot accidentally
strict-block writes in a workspace that never declared its own identity, because there is nothing to
check identity *against*. This is the one place `nim-workspace` deliberately softens rather than
hardens on missing signal, and it is the correct asymmetry: `nim-profile`'s "unknown model ⇒
strictest tier" makes sense because *any* model tier assumption is safer than none; here, "unknown
stack ⇒ warn-only" makes sense because a hard BLOCK decision requires a positive identity mismatch
to justify itself, and there is no such thing as a mismatch against an undeclared identity.

### 2.5 CLI surface (mirrors `baseline`/`index`/`profile`'s existing `nim-skill <primitive>
    <verb>` shape exactly)

```bash
nim-skill workspace check <path>      # one-shot check against a proposed file (for scripting/CI)
nim-skill workspace audit             # scan the whole workspace for existing existence-overlap pairs
nim-skill workspace hook --format claude-code   # emit a ready-to-paste PreToolUse hook entry
nim-skill workspace hook --format kiro-cli      # emit a ready-to-paste .kiro/agents/*.json hooks block
```

The `hook --format <X>` commands are the bridge to §4 (the dual adapter layer) — they generate the
exact JSON a consumer pastes into their own `.claude/settings.json` or `.kiro/agents/default.json`,
so the harness ships the adapter-generation logic once, in one place, rather than asking every
consumer workspace to hand-write dual-format hook JSON (which is exactly the kind of manual,
easy-to-drift step this whole design exists to eliminate).

## 3. `nim-lessons` — the auto-captured, queryable error/lesson log

### 3.1 What it is, precisely, and how it differs from `nim-memory`

`nim-memory` (`src/memory/index.ts`) answers: *"has this exact output (by content hash) already
been verified?"* — a cache keyed by output content, scoped to preventing redundant re-verification
of *unchanged* work.

`nim-lessons` answers a structurally different question: *"has a **similarly-shaped** action
previously failed, for a reason that generalizes beyond this one output's content?"* — a small,
append-only, human-and-machine-queryable log of `{trigger_shape, what_went_wrong, correct_pattern}`
entries, checked against on every future `PreToolUse` call whose shape matches a logged entry.

Concretely, for the Jul 17 incident: after the fact, an operator (or, going forward, `nim-workspace`
itself on a `BLOCK` event) appends one entry:

```json
{
  "id": "lesson-2026-07-17-cross-workspace-content",
  "capturedAt": "2026-07-17T23:14:00Z",
  "triggerShape": { "toolName": "Write", "pathGlob": "**/*.md", "contentSignal": "off-stack-cluster" },
  "whatWentWrong": "Wrote Java/Spring/Postgres analysis (belonging to a different client workspace) into a TypeScript/web3 research workspace.",
  "correctPattern": "Before writing analysis content, verify the content's tech-stack signal matches the current workspace's declared stack (see nim-workspace).",
  "severity": "critical",
  "source": "manual" 
}
```

Going forward, **every `nim-workspace` `BLOCK` event auto-appends a `source:"auto"` lesson entry** —
this is the reflexive loop closing (Gstack F6 in `03`): the harness doesn't just prevent the mistake
once, it remembers having prevented it, so the same shape of near-miss shows up in
`nim-skill lessons list` for the operator to review, and so a *future* `nim-lessons.query()` call
against a similar shape returns a hit even on a workspace where the original `nim-workspace` check
happens to be disabled or misconfigured — a second, independent layer of the same protection,
matching the "hardened setup runs multiple layers because each catches what the others let through"
principle stated explicitly in the hooks-guide source from `02`.

### 3.2 Implementation — new files

```
src/lessons/
  types.ts       # Lesson, TriggerShape interfaces
  store.ts        # append-only local JSONL store (mirrors src/memory/index.ts's file-backed pattern
                   # exactly -- same TTL/no-network/local-first shape, zero new architecture invented)
  match.ts        # shape-matching: does a proposed action's {toolName, pathGlob, contentSignal}
                   # match a logged lesson's triggerShape? Simple glob + literal-equality match,
                   # NOT a semantic/embedding search -- explicitly deterministic, per "measure don't
                   # guess" principle; a fuzzy semantic-match mode is named as an explicit v0.6+
                   # candidate, NOT built in this sprint (see 07's Elephants)
  index.ts        # createLessonsHelper(cfg) -- injected as ctx.lessons when harness.lessons is set,
                   # PLUS a standalone CLI path for workspace-level (non-runHarnessed) queries
```

### 3.3 Two invocation surfaces, deliberately

1. **Runtime `ctx` helper** (like `nim-memory`/`nim-cache`) — for skills that run *through*
   `runHarnessed()`, `ctx.lessons.check(shape)` returns matching lessons before `execute()` runs,
   and `ctx.lessons.capture(entry)` lets a skill author explicitly log a lesson from inside their
   own `execute()` on a caught failure.
2. **Hook-native path** (NEW pattern, shared with `nim-workspace`) — for the *far more common* case
   in a workspace like bd-team, where the risky action is a raw `Write`/`Edit` tool call that never
   goes through `runHarnessed()` at all (the agent is just editing files in a chat session, not
   calling a `SkillDef`). The hook adapter (§4) calls `nim-skill lessons check` as a CLI subprocess
   from inside the `PreToolUse` hook script, exactly the same pattern `nim-baseline`'s existing
   dogfood test already proves works (`node dist/cli.js baseline lint AGENTS.md`).

This two-surface design is the direct fix for the finding in `01`§1: the reason the newest 3
primitives (v0.4) never fire during a live session is that they only have surface #2's *predecessor*
(bare CLI, no hook wiring) — never surface #2 itself (a hook that calls the CLI automatically). Both
`nim-workspace` and `nim-lessons` ship with the hook wiring from day one, not as a deferred
follow-up.

### 3.4 `TraceRecord` extension (additive, optional — same precedent as `cache`/`disclosure`/
    `profileTier`)

```ts
// src/harness/types.ts — additive
export interface LessonsMatchTrace {
  matchedLessonIds: string[];
  severity: 'info' | 'warning' | 'critical' | null;
}
export interface TraceRecord {
  /* ...existing... */
  lessonsMatch?: LessonsMatchTrace;
}
```

Verified compatible against the exact precedent this workspace's own re-validation pass already
established for `cache?`/`disclosure?`/`profileTier?` (per `docs/prd/12-final-prd-v04.md` §0's own
re-validation table) — an additive-optional field, never required, following the shape `TraceRecord`
already enforces as a house convention.

## 4. The dual hook-adapter layer

### 4.1 Why "adapter," not "the primitive knows about Claude Code / Kiro directly"

`src/workspace/index.ts` and `src/lessons/index.ts` know nothing about Claude Code or Kiro CLI —
they expose plain functions returning plain JSON-serializable results (`CheckResult`-shaped, same
convention as every other primitive). The **adapters** are a separate, thin translation layer that
converts those results into each CLI's specific hook-response JSON shape:

```
src/hook-adapters/
  claude-code.ts   # translates a WorkspaceCheckResult into
                    # {"hookSpecificOutput": {"hookEventName": "PreToolUse", "permissionDecision": ...}}
  kiro-cli.ts       # translates the SAME result into Kiro's exit-code / matcher-scoped shape
  cli.ts            # nim-skill workspace hook --format <X> -- reads the adapter, prints the
                     # ready-to-paste settings.json / agents.json fragment
```

This separation matters for exactly one reason surfaced by `02`§1's anti-pattern warning: **the two
CLIs use different JSON shapes for the same decision**, and a bug here is invisible until it's
tested against a real hook invocation (a malformed shape "silently does nothing" per the guide's own
words). Isolating the shape-translation into two small, independently-testable adapter files means a
mistake in one CLI's shape cannot corrupt the other's, and each gets its own acceptance test that
feeds a realistic hook-input JSON on stdin and asserts the exact output shape (see `06`).

### 4.2 What actually gets pasted into each consumer workspace

For Claude Code (`.claude/settings.json`, extending — not replacing — bd-team's existing 6 hooks):

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Write|Edit",
        "hooks": [
          {
            "type": "command",
            "command": "npx nim-skill workspace hook --format claude-code --stdin",
            "timeout": 15
          }
        ]
      }
    ]
  }
}
```

For Kiro CLI (`.kiro/agents/default.json`, NEW — bd-team has none today):

```json
{
  "hooks": {
    "preToolUse": [
      {
        "matcher": "write",
        "command": "npx nim-skill workspace hook --format kiro-cli --stdin"
      }
    ]
  }
}
```

Both invoke the *exact same* underlying `createWorkspaceGuard()` logic through the CLI, with only
the output-shaping adapter differing. This is the concrete artifact Track B (bd-team wiring, `05`
Sub-PRD D) actually ships.

## 5. What this design explicitly does NOT do (scope discipline, per effort-sizing.md's XL-hard-
   block rule)

- **No LLM call inside the hook path.** Every check in `nim-workspace` and every lesson-match in
  `nim-lessons` is deterministic (glob/grep/regex/mtime), matching `nim-index`'s "measure, don't
  guess" precedent. An LLM-judged fuzzy-match mode is a named v0.6+ candidate, not built here.
- **No auto-rewrite of a user's memory file or auto-deletion of a duplicate.** Both new primitives
  only ever recommend, warn, or block — never silently modify content, matching `nim-baseline`'s own
  "the linter is a check, not a rewrite" discipline.
- **No new network dependency.** Fully local-first, same as everything else in nim-skill.
- **No changes to `runHarnessed()`'s 5-step pipeline shape.** `nim-workspace` and `nim-lessons` are
  hook-native primitives that run *outside* and *before* `runHarnessed()` is even invoked (they gate
  the raw tool call, not a `SkillDef.execute()`), exactly mirroring `nim-profile`'s own "composes
  around, never adds a 6th pipeline step" precedent — just applied to the CLI/hook boundary instead
  of the `resolveConfig()` boundary.
