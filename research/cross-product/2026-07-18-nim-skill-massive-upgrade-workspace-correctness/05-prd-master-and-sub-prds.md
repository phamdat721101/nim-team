# 05 — PRD package: master + 4 sub-PRDs

## Master PRD — "nim-skill v0.5: workspace correctness + repeat-error prevention"

### Problem statement

nim-skill v0.4.0 makes an agent's *execution* reliable when a skill runs through
`runHarnessed()`. It does not make an agent's *workspace behavior* reliable — nothing in the
harness checks whether a write belongs in this repo, whether the content it's about to create
already exists, or whether a past mistake of this shape has been made before. This gap is not
theoretical: `_nim-memory/2026-07-17-root-cause-analysis-and-fix-plan.md` documents a real,
dated incident in which ~2,000 lines of a different client's content were written into this
workspace, a task was duplicated with contradicting numbers, and a duplicate skill was created
— with the harness that exists specifically to catch this never once invoked. Compounding this,
this session's own investigation found bd-team's safety-hook layer (`.claude/settings.json`) is
written in a format the CLI actually running this workspace (Kiro CLI) may not even evaluate,
because bd-team has no `.kiro/` directory at all.

### Goal

Ship two new nim-skill primitives (`nim-workspace`, `nim-lessons`) that are **hook-native by
design** — they run automatically on every matching tool call, in both Claude Code's and Kiro
CLI's native hook formats — and wire them into bd-team's actual runtime, closing the gap between
"the harness exists" and "the harness runs."

### Non-goals (explicit, per `04`§5)

No LLM-judged fuzzy matching in this sprint. No auto-rewrite/auto-delete of content. No new
network dependency. No change to `runHarnessed()`'s 5-step pipeline shape. No claim that this
solves MAST's "interagent misalignment" or "task verification" failure clusters — this ships
squarely inside MAST's "system design" cluster and says so explicitly rather than overclaiming.

### Success criteria (ship-gate, checked before calling this done)

1. `nim-skill workspace check <file>` runs against a synthetic off-stack fixture and returns
   `BLOCK` with a reason naming the specific mismatched signal terms.
2. `nim-skill workspace check <file>` run against an on-stack, non-duplicate fixture returns
   `PROCEED`.
3. `nim-skill lessons capture` + `nim-skill lessons check` round-trips a lesson entry and a
   matching-shape query returns it; a non-matching-shape query does not.
4. `nim-skill workspace hook --format claude-code` and `--format kiro-cli` both emit valid JSON
   that a hand-written test harness (feeding a realistic `PreToolUse` input on stdin, per `02`'s
   documented testing pattern) resolves to the correct block/allow/ask decision in the correct
   shape for that CLI.
5. bd-team ships a real `.kiro/agents/default.json` (new file — none exists today) with
   `preToolUse` wired to `nim-skill workspace hook --format kiro-cli`, and an extended
   `.claude/settings.json` with the equivalent Claude-Code-format entry.
6. The Kiro-vs-Claude-Code dead-config question from `01`§5 is resolved with **evidence**, not
   left as inference — see Sub-PRD D, Task D-1.
7. All new tests pass; `tsc --noEmit` clean in nim-skill; existing 173 tests unaffected
   (byte-identical rollback contract holds for every consumer that doesn't opt into the new
   `workspace`/`lessons` blocks).

---

## Sub-PRD A — `nim-workspace` core primitive

**Repo**: `/Users/phamdat/pqd/nim-skill`. **Owns**: the identity/existence/subject-matter/
staleness checks and the 5-way recommendation, as pure, deterministic, no-network functions.

### Scope

- `src/workspace/rules.ts` — `checkIdentity`, `checkLocationMatch`, `checkStaleness` (pure
  functions, `CheckResult`-shaped, same signature convention as `src/baseline/rules.ts`).
- `src/workspace/signal-scan.ts` — imports `checkTaskSpecific` from `src/baseline/rules.ts`
  directly (no duplication); adds the workspace-configurable off-stack signal-term list.
- `src/workspace/existence-scan.ts` — glob + grep based overlap search across a target directory;
  returns `{ path, overlapPct }[]`, no LLM call.
- `src/workspace/index.ts` — `createWorkspaceGuard(cfg)` factory; exposes `check(proposal)` →
  `{ recommendation: 'PROCEED'|'EXTEND'|'COMPOSE'|'ITERATE'|'BLOCK', reason, evidence }`.
- `src/config.ts` — additive `workspaceSchema` + `resolveWorkspaceConfig()`, sibling to
  `baselineSchema`/`profileSchema`, same no-throw-on-missing contract as `loadNimJson`.
- `schema/workspace-config.json` — JSON Schema export, same pattern as the other three v0.4
  schemas.
- `skills/nim-workspace/SKILL.md` + `PRIMITIVES` array update (`src/install.ts`).

### Out of scope for Sub-PRD A (belongs to B/C/D)

The CLI subcommands (`workspace check|audit|hook`) — Sub-PRD C. The hook-adapter shape
translation — Sub-PRD C. The bd-team wiring — Sub-PRD D.

### Acceptance

Per `06`'s task list (WS-01 through WS-08). Headline test: a fixture file containing 4+ clustered
Java/Spring-family terms (`@Transactional`, `AbstractRoutingDataSource`, `gradle`, `Spring Boot`)
inside an 8-line window, checked against a `workspace.stack: ["typescript","web3"]` config,
returns `BLOCK` with `evidence` naming the exact matched terms and their line range.

---

## Sub-PRD B — `nim-lessons` core primitive

**Repo**: `/Users/phamdat/pqd/nim-skill`. **Owns**: the append-only lesson store and shape-match
query, distinct from `nim-memory`'s content-hash verify-cache.

### Scope

- `src/lessons/types.ts` — `Lesson`, `TriggerShape` interfaces.
- `src/lessons/store.ts` — file-backed JSONL append-only store (mirrors `src/memory/index.ts`'s
  existing local-file pattern; same TTL-optional, zero-network shape — no new architecture).
- `src/lessons/match.ts` — deterministic glob + literal-equality shape matcher (explicitly NOT a
  semantic/embedding search this sprint — named as v0.6+ candidate in the pre-mortem).
- `src/lessons/index.ts` — `createLessonsHelper(cfg)`; exposes `check(shape)` and `capture(entry)`;
  injected as `ctx.lessons` when `harness.lessons` is set (mirrors `nim-memory`/`nim-cache`'s
  existing `ctx` injection pattern in `src/harness/runtime.ts`'s `buildRunCtx()`).
- `src/harness/types.ts` — additive `LessonsMatchTrace` + `TraceRecord.lessonsMatch?` (same
  additive-optional shape as `cache?`/`disclosure?`/`profileTier?`).
- `src/harness/runtime.ts` — **one small, additive change**: `buildRunCtx()`'s `enabled` check
  gains `|| cfg.lessons` (one line), and a `lessonsMatch` field is folded into the success trace
  when `cfg.lessons` is set. This is the *only* place this whole design touches
  `runHarnessed()`'s existing pipeline code, and it is purely additive per the same discipline
  `cache`/`context`/`memory` already established when they shipped.
- `src/config.ts` — additive `lessonsSchema`, sibling to `harnessSchema` (nested *inside*
  `harness`, unlike `workspace`/`baseline`/`profile` — because `nim-lessons` *does* have a runtime
  `ctx` helper and belongs to the same family as `memory`/`cache`, not the CLI-only family).
- `skills/nim-lessons/SKILL.md` + `PRIMITIVES` array update.

### Acceptance

Per `06`'s task list (LS-01 through LS-07). Headline test: capture a lesson with
`triggerShape:{toolName:'Write', pathGlob:'research/**/*.md', contentSignal:'off-stack-cluster'}`,
then query with a matching shape → returns the lesson; query with `toolName:'Read'` → returns
empty.

---

## Sub-PRD C — dual hook-adapter layer + CLI surface

**Repo**: `/Users/phamdat/pqd/nim-skill`. **Owns**: everything that turns Sub-PRD A/B's plain
results into a real, pasteable hook entry for each CLI, and the CLI subcommands that expose all
of it.

### Scope

- `src/hook-adapters/claude-code.ts` — `toClaudeCodeDecision(checkResult)` →
  `{"hookSpecificOutput": {"hookEventName": "PreToolUse", "permissionDecision": "deny"|"ask"|"allow", "permissionDecisionReason": "..."}}`.
  BLOCK → deny; EXTEND/COMPOSE/ITERATE → ask; PROCEED → allow (deferring to normal flow is also
  acceptable — see task acceptance in `06`).
- `src/hook-adapters/kiro-cli.ts` — `toKiroCliDecision(checkResult)` → exit-code + stdout shape
  per Kiro's documented `preToolUse` semantics.
- `src/cli.ts` — new subcommands: `nim-skill workspace check|audit|hook`, `nim-skill lessons
  capture|check|list`. Follows the exact `program.command(...)` pattern already used for
  `baseline`/`index`/`profile`.
- `src/hook-adapters/stdin-read.ts` — small shared helper reading the hook's JSON input from
  stdin (both adapters' `--stdin` mode need this; written once, imported by both, per principle
  #5 no-duplication).

### Acceptance

Per `06`'s task list (AD-01 through AD-06). Headline test: feed a realistic `PreToolUse` JSON
(matching the exact shape documented in `02` — `tool_name`, `tool_input.file_path`,
`tool_input.content`) on stdin to `nim-skill workspace hook --format claude-code --stdin` against
an off-stack fixture; assert the printed JSON exactly matches
`{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"deny", ...}}` — the
exact anti-pattern warning from `02` (wrong shape silently does nothing) becomes a concrete,
automated regression test here, not just a design-doc warning.

---

## Sub-PRD D — bd-team wiring + the Kiro-vs-Claude-Code verification

**Repo**: `/Users/phamdat/biz-team/bd-team`. **Owns**: making the harness actually run in this
workspace, plus resolving the dead-config question with evidence.

### Scope

- **D-1 (do this FIRST, before D-2/D-3 — see `07`)**: a small, safe, non-destructive runtime
  verification test to determine whether `.claude/settings.json`'s existing hooks actually fire
  under this workspace's real Kiro CLI sessions. Concretely: add one harmless, clearly-labeled
  `PostToolUse` hook (matcher `"Read"`, command `echo "CLAUDE_HOOK_FIRED" >>
  .claude/.hook-verification-log`) to a **copy** of `.claude/settings.json` tested in isolation
  (not the live file, to avoid corrupting the existing safety hooks while testing), trigger a
  `Read` tool call, and check whether `.hook-verification-log` gets written. If yes: `.claude/`
  hooks are live under this CLI and D-2 only needs the *addition* of the new `PreToolUse` entry
  from Sub-PRD C. If no: this confirms the dead-config hypothesis, and D-2 must prioritize the
  `.kiro/` path as primary, not supplementary.
- **D-2**: extend `.claude/settings.json`'s existing `PreToolUse` array with the new
  `Write|Edit`-matched entry from `04`§4.2, calling `npx nim-skill workspace hook --format
  claude-code --stdin` — additive, does not remove or modify any of the existing 6 hooks.
- **D-3**: create `.kiro/agents/default.json` — new file, none exists today (per `01`§5) — with
  the `preToolUse` hooks block from `04`§4.2 calling `npx nim-skill workspace hook --format
  kiro-cli --stdin`. This is the file that actually makes the harness run under the CLI this
  workspace uses today, independent of how D-1 resolves.
- **D-4**: add a `nim.json` at bd-team's root declaring `workspace.stack: ["typescript",
  "javascript", "solidity", "rust", "python"]` (the union of the tech stacks bd-team's own
  10-product roster in `CLAUDE.md` actually spans — verified against `_brain/product-state.md`'s
  per-product blurbs, not guessed) and `workspace.offStackSignalTerms` seeded with the exact
  Java/Spring/Postgres terms that caused the Jul 17 incident (`@Transactional`,
  `AbstractRoutingDataSource`, `gradle`, `Spring Boot`, `JDK 21`), plus
  `workspace.livenessFile: "_brain/product-state.md"` and `workspace.livenessCadence:
  "Mon,Wed,Fri"` matching the file's own documented cadence exactly.
- **D-5**: append a `_nim-memory/2026-07-18-nim-workspace-wired.md` entry to
  `nim-skill-effectiveness.md`'s pattern (or a new dated file, following the existing convention)
  documenting the D-1 verification result as evidence — this session's own ledger entry, closing
  the loop the Jul 17 report opened.
- **D-6**: update `CLAUDE.md`'s cross-references section to point at this session + note that the
  prior fix-plan paragraph (*"read before any multi-hour session"*) is now superseded by an
  enforced hook, not a reminder — the prose stays as a human-readable explanation, but it is no
  longer the *only* control.

### Acceptance

D-1 produces a written, dated result (yes/no + evidence) before D-2/D-3 proceed. D-2/D-3 both pass
a manual smoke test: attempt a `Write` to `research/cross-product/` with content clustering the
seeded off-stack terms from D-4 → the write is denied (or, in `mode:'warn'` if that's the
initially-shipped default per the pre-mortem's risk mitigation — see `07` — a clear warning is
surfaced) with a reason citing the exact matched terms.
