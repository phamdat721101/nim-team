# 01 — Source grounding (context + signals, per research-hygiene.md §5)

Everything in this file is read from actual source files, not summarized from a SKILL.md
description or asserted from memory. File paths and line-level facts are cited so the design in
`04` can be checked against them.

## 1. nim-skill architecture (verified by reading source, not the SKILL.md summary)

**Repo**: `/Users/phamdat/pqd/nim-skill`. v0.4.0 as of `package.json` + `SKILL.md` frontmatter
(both bumped together per `CHANGELOG.md`'s `[0.4.0] — 2026-07-16` entry). 173 tests pass
(`.nim/agent-learnings.md`'s Jul 16 entry: "was 121 → +52"), `tsc --noEmit` clean, MIT license.

### The pipeline (`src/harness/runtime.ts`, read in full)

`runHarnessed(skill, input, ctx)` is a 5-step pipeline:

```
① guard.validate(input)      Zod + agentjacking → throws GuardError
② guard.checkPolicy(ctx)     cost / rate / allowlist → throws GuardError
②b context.budget(est)       per-run token budget (U1) → may throw ContextBudgetError
③ errorHandler.run(          classify → retry/backoff/breaker/fallback/escalate
     skill.execute)          the author's logic (ctx carries cache/context/memory helpers)
④ enforcer.verifyOrHeal      block-before-ship + bounded self-heal (U4 verify-cache short-circuit)
⑤ monitor.capture(trace)     + token-ROI (U3) + cache-ROI (v0.3) → { output, verified, heals, checks, trace }
```

Each layer is **config-gated**: absent or `false` in `harness` ⇒ that layer resolves to `null` in
`resolveConfig()` (`src/config.ts`) ⇒ no-op passthrough. This produces the project's single hardest
invariant: **a fully-disabled harness is byte-identical to a bare skill run** (verified by
`tests/e2e/cache-dogfood.test.ts` per the Jul 14 `agent-learnings.md` entry: *"an all-new-layers-`false`
run has NO `netTokens` / `tokensSavedEstimate` / `cache` trace fields and an unchanged envelope"*).
Every design decision in this session's upgrade preserves this invariant — see §5.

### The 9 primitives and what each actually does (not what the SKILL.md summary implies)

| Primitive | File | What it does | Runtime or CLI-only? |
|---|---|---|---|
| `nim-guard` | `src/guard/guard.ts`, `policy.ts`, `injection.ts` | Zod input validation + prompt-injection regex scan + cost/rate/allowlist policy. Throws before `execute()` runs. | **Runtime** — step ①② of the pipeline |
| `nim-error-handler` | `src/error-handler/recover.ts`, `classify.ts`, `circuit-breaker.ts` | Classify transient/permanent/critical, retry with backoff, circuit-breaker. | **Runtime** — step ③ |
| `nim-monitor` | `src/monitor/capture.ts`, `wrap.ts`, `roi.ts`, `dashboard.ts` | Trace every run to console/file/Sentry; token-ROI accounting. | **Runtime** — step ⑤ |
| `nim-enforcer` | `src/enforcer/output-enforcer.ts` | Verify strategies (nonempty/json/schema/math/test/lint/command); bounded self-heal by feeding failure back and re-executing. | **Runtime** — step ④ |
| `nim-context` (U1, v0.2.0) | `src/context/index.ts` | Per-run token budget; `ctx.context.budget(est)` → `'ok'\|'warn'\|'compact'`; throws `ContextBudgetError` on `block`. | **Runtime** — injected `ctx` helper, checked at step ②b |
| `nim-memory` (U4, v0.2.1) | `src/memory/index.ts` | Content-hash verify-result cache (`ctx.memory.getVerify/setVerify`) + episodic priors (`getPrior/setPrior`). Local JSONL, TTL'd. | **Runtime** — injected `ctx` helper, short-circuits step ④ |
| `nim-cache` (v0.3.0) | `src/cache/index.ts`, `adapters.ts`, `roi.ts` | Provider-agnostic cache-aware prompt assembly (`ctx.cache.assemble`) + ROI meter (`ctx.cache.record`). Builds + measures; never hijacks the model call. | **Runtime** — injected `ctx` helper |
| `nim-baseline` (v0.4.0, NEW Jul 16) | `src/baseline/rules.ts`, `generic-phrases.ts`, `scaffold.ts`, `index.ts` | Lints a memory file (`AGENTS.md`/`CLAUDE.md`-family) against 6 rules (`BL-LEN`, `BL-BUDGET`, `BL-DERIVABLE`, `BL-LINTABLE`, `BL-TASKSPECIFIC`, `BL-PROGRESSIVE`/`BL-EMPTYFOLDER`). Advisory `mode:'warn'` by default; only `BL-LEN` can hard-block. | **CLI-only** — `nim-skill baseline lint\|scaffold\|audit`; no `ctx` injection |
| `nim-index` (v0.4.0, NEW Jul 16) | `src/index-meter/estimate.ts`, `adapters.ts`, `volatility.ts`, `index.ts` | Measures a project's MCP/skill tool-disclosure token cost + a cited accuracy-risk band (low-risk/watch/elevated-risk/high-risk); flags cache-fragile tool descriptions. | **CLI-only** — `nim-skill index measure\|trim`; no `ctx` injection |
| `nim-profile` (v0.4.0, NEW Jul 16) | `src/profile/tiers.ts`, `patterns.ts`, `index.ts` | Resolves a `HarnessConfig` stricter (never looser) per detected model tier (`frontier`/`open-weight-verified`/`open-weight-untested`). Called by the *project*, before `resolveConfig()` — not injected as a 6th pipeline step. | **Library-only** — `applyProfile()` is a pre-processing wrapper; no `ctx` injection, no runtime hook |

**The load-bearing gap, stated precisely**: 6 of 9 primitives are true runtime helpers wired into
`runHarnessed()`'s pipeline or `ctx`. The 3 newest (`baseline`, `index-meter`, `profile`) — shipped
two days ago, on exactly the theme this session's user is asking about ("consistency across the
workspace baseline") — are **deliberately excluded from the pipeline by design** (per
`docs/prd/12-final-prd-v04.md` §2: *"`applyProfile()` composes AROUND `runHarnessed()`, never adds a
6th pipeline step"*). This was the right call for what they solve (memory-file hygiene, tool-count
token tax, model-tier config resolution) — but it means **none of the three newest primitives can
ever fire *during* a live agent session inside a workspace**. A human (or an automation outside the
harness) has to remember to run `nim-skill baseline lint` before it does anything. This is the exact
same "optional-by-discipline" failure mode the Jul 17 incident already exposed at the workspace
layer — just one level down, inside the harness meant to fix it.

### `.nim/agent-learnings.md` — the harness's own reflexive-loop log

This file (gitignored, `.nim/` per `.gitignore`) is nim-skill's *own* effectiveness ledger — the
same pattern bd-team's `_nim-memory/nim-skill-effectiveness.md` uses, one repo down. Every entry
cites concrete evidence (test counts, dogfood command output, trace fields) rather than asserting
belief. Latest entry (Jul 16, same day as the v0.4 build): confirms `node dist/cli.js baseline lint
AGENTS.md` → 0 findings, `node dist/cli.js index measure --skills-dir skills` → `{toolCount: 9,
riskBand: 'low-risk'}`, `node dist/cli.js profile detect --model-hint glm-5.2` →
`open-weight-verified`. All three are dogfooded on nim-skill's *own* files — a good sign of the
project's internal discipline, and itself evidence that these CLI tools work correctly when
invoked. **The gap is invocation, not correctness.**

### `TRACKER.md` — the pqd workspace's own index

Confirms nim-skill is "the harness hub" for a small satellite of dormant projects (`goal-skill`,
`nim-blog`, `phamdat721101`) and explicitly states nim-skill's monetization plan is *indirect* — via
HyperMove hosting / nim-cloud, not direct SaaS revenue. This matters for the Gstack F1 score in `03`:
scoring F1 low/N/A here is honest, not a gap to inflate away.

## 2. The Jul 17 incident — forensic re-read

**File**: `_nim-memory/2026-07-17-root-cause-analysis-and-fix-plan.md` (bd-team, gitignored).

### What happened, verified via `git status` at the time (per the report, not re-verified here since
the files described as untracked are presumably long since cleaned up — this section describes what
the report documents, treated as a primary source for this design, not re-litigated)

Two independent failure classes stacked in one session:

1. **Cross-project contamination** (~2,000 lines, 6 files): `SCHEMA_PREVENTION_FRAMEWORK.md`,
   `IMPLEMENTATION_CHECKLIST.md`, `METRICS_TRACKING_DASHBOARD.md`, `TRAINING_GUIDE.md`,
   `SOLUTION_FRAMEWORK_SUMMARY.md`, and two `LIVENTY-*` files describing PostgreSQL 15 + JDK 21
   local test setup, Spring `@Transactional` ThreadLocal context loss, and a
   `.githooks/pre-commit` hook running `gradle compileJava` — all content that belongs to
   `/Users/phamdat/liventy/claude.workspace.engineer`, a **different client's Java/Spring banking
   platform**, written into bd-team's root (a TypeScript/web3 BD-research workspace with zero
   Java/Postgres/Spring anywhere in it).
2. **Same-session self-duplication**: `COST-OPTIMIZATION-PLAN.md` (root, 06:11, target "$20 →
   $8-10 per session") and `research/cross-product/2026-07-17-workspace-cost-optimization-plan.md`
   (~09:5x, target "$20 → $2-3 per 20 min") are the same task run twice, ~4 hours apart, with
   contradicting numbers and zero cross-reference between them. Plus a new
   `.claude/skills/research-skill/SKILL.md` created the same day that duplicates the purpose of the
   existing `.claude/skills/daily-research/SKILL.md` without merging, superseding, or even noting
   the collision.

### Root causes, as ranked by the report itself

| # | Root cause | Est. contribution |
|---|---|---|
| 1 | No workspace-identity check at session start (`_brain/product-state.md` was 1 day stale past its own Mon-Wed-Fri cadence, on a Friday, its own scheduled cadence day) | ~50% |
| 2 | No pre-write existence check (`research-skill` duplicates `daily-research`; root `COST-OPTIMIZATION-PLAN.md` duplicates the `research/cross-product/` version) | ~25% |
| 3 | No output-location gate tied to subject matter (nothing checks "does this content's tech stack — Postgres/Spring/Java — match this repo's actual stack") | ~15% |
| 4 | **nim-skill harness was not actually invoked for these tasks** — the report greps `_nim-memory/nim-skill-effectiveness.md` for `2026-07-17` and finds **zero session rows** | ~10% |

The report's own §3 states this precisely: *"the harness exists, is documented, is proven to work
(11 prior sessions logged with real ROI numbers) — it just wasn't invoked for tonight's
cost-optimization or Liventy-analysis tasks. That's not a nim-skill defect. That's a discipline gap:
the tool that would have prevented this was sitting right there, unused."*

### A second, independent regression the same day

`_nim-memory/2026-07-17-openx-ui-topup-regression.md`: a refactor moved a top-up modal to a new
route without checking that the existing entry point's 1-click-open behavior was preserved — the
button "does nothing" from the user's point of view even though every individual piece of code
compiles and runs. The report explicitly names this as "a second, independent instance of the same
underlying discipline gap... the same 'didn't check what already existed / what the change actually
does end-to-end' pattern, just at the UI level instead of the file-duplication level." This
corroborates root cause #2/#3 as a *pattern*, not a one-off.

### The fix plan the report proposes, and its current status

Five fixes proposed (mandatory re-grounding, existence check, output-location gate, actually invoke
the harness, immediate cleanup). **As of this session, none of the first four have been implemented
as enforced mechanisms.** They exist as a paragraph appended to `CLAUDE.md`: *"read before any
multi-hour research/analysis session; mandates re-grounding in `_brain/product-state.md` and an
existence-check before creating new top-level files or skills."* This is exactly the same class of
control the AutoResearch in `02` found is structurally insufficient — a `CLAUDE.md` instruction is
persuasion, not enforcement, and the Jul 17 incident is direct evidence that persuasion alone did not
hold under a real multi-hour session even *after* the instruction existed in principle (the fix-plan
paragraph was itself only added *after* this incident, so it hadn't even had a chance to fail yet at
the time of writing — but the pattern that produced the incident, per root cause #1-3, is exactly
"the instruction that would have prevented this already existed elsewhere in prose and wasn't
followed under session pressure").

## 3. bd-team's current `.claude/` configuration (read in full)

`/Users/phamdat/biz-team/bd-team/.claude/`:

- **`settings.json`** — a `permissions.deny` list (SSH keys, AWS creds, `.env` files, etc.) plus 5
  `PreToolUse` hooks, all `matcher: "Bash"` except one `matcher: "Edit|Write"`:
  1. Blocks `rm -(r|f|rf|fr) (/|~|$HOME)` via regex on the Bash command.
  2. Blocks `git push --force` / `git push ... --force`.
  3. Blocks pipe-to-shell (`curl ... | bash` etc.).
  4. Blocks exfiltration-flavored commands (`ngrok`, `burp`, `webhook.site`, etc.).
  5. Blocks `--dangerously-skip-permissions` / `--bypass-permissions`.
  6. (Edit/Write hook) Blocks any write whose path matches `/bd-team/_ingest/`.

  All 6 are `"type": "command"` hooks that pipe `tool_input` through `jq` and `grep`, matching the
  **Claude Code** hook JSON shape exactly (per the AutoResearch in `02`: `PreToolUse` hooks receive
  `tool_input.command` on stdin and communicate back via exit code 2 + stderr, or a JSON
  `hookSpecificOutput.permissionDecision`). This file is unambiguously written for Claude Code's
  hook system.

- **`rules/`** — 4 files: `research-hygiene.md` (folder structure, 4-state matrix, ship gate),
  `effort-sizing.md` (S/M/L/XL, XL hard-blocked, must decompose), `git-workflow.md` (commit
  convention, never-delete-session-folders), `communications.md` (external-write approval chain).
  All are prose — advisory, read into context, never enforced by a deterministic mechanism.

- **`skills/`** — 4 skills: `daily-research` (the flagship briefing workflow), `gstack-review`
  (single source of truth for the 15-frame scoring, used verbatim by this session — see `03`),
  `cash-gate` (Friday retro), `product-sync` (refreshes `_brain/product-state.md`, invoked at
  Phase -1 of `daily-research`). All are `SKILL.md` files with `disable-model-invocation: true`,
  meaning they're only reachable via an explicit slash command, not automatically triggered.

**None of these 4 skills, 4 rule files, or 6 hooks ever call `nim-skill`'s CLI or import its
library.** nim-skill and bd-team are two fully separate, disk-adjacent, functionally disconnected
projects. nim-skill is "used" by bd-team only in the sense that prior sessions have *read about it
and written prose describing it* — never executed it as an enforcement mechanism inside a bd-team
session. This is the same finding the Jul 17 report's root cause #4 already states, confirmed
independently by reading the actual `.claude/skills/*.md` files.

## 4. `_brain/product-state.md` — the workspace's own reflexive-loop attempt

This file is bd-team's analogue to `.nim/agent-learnings.md` — a live-polled snapshot of sibling
product repos (n-payment, HyperMove, OpenX, OpenX-S, Kinetic, brain-skill, openx-builder-skill,
payment-skill, agent-payment, test-payment), refreshed via `scripts/product-status.sh` and the
`product-sync` skill. Its own header states: **"Regen cadence: Mon-Wed-Fri primary + Sun weekly +
ad-hoc."** At the time of the Jul 17 incident (a Friday — an in-cadence day), the file's `Refreshed`
timestamp read `2026-07-16 09:04` — **one full day stale, on the exact day its own cadence rule says
it should have been fresh.** This is root cause #1 from the incident report, independently confirmed
by this session's own read of the file's current content (see §5 for the design implication).

The file also documents two products as ❌ MISSING on this box (`OpenX-S` at
`/Users/phamdat/openx/stellar-openx`, `openx-builder-skill` at
`/Users/phamdat/openx/openx-builder-skill`) — the sync mechanism *fails open* by design (per
`product-sync/SKILL.md`'s Phase 1: *"If any product returns ❌ MISSING or 🟡 no-git, print
`scripts/clone-products.sh` help text so user can fix, but do not block the session"*). This is a
reasonable design choice for availability, but it means a session can proceed confidently even while
two products' real state is unknown — worth noting as a tail risk, not a blocker (see `07`).

## 5. The Kiro-CLI-vs-Claude-Code hook-format discovery (verified via `glob` + `introspect`)

Direct filesystem check: `glob('.kiro/**/*', path='/Users/phamdat/biz-team/bd-team')` returns **zero
files**. bd-team has no `.kiro/agents/`, no `.kiro/steering/`, no `.kiro/hooks` anywhere. The only
Kiro-related configuration on this machine at all is global: `~/.kiro/agents/*` (23 files — generic
language-reviewer + build-resolver agents like `python-reviewer.json`, `rust-build-resolver.json`,
none scoped to bd-team or any of its 10 sibling products) and `~/.kiro/steering/*` (17 files — the
exact same generic files — `coding-style.md`, `security.md`, `lessons-learned.md`, `testing.md`,
etc. — injected as "CONTEXT ENTRY" blocks at the top of *every* session in this environment,
confirming they are global, not workspace-scoped).

Per the `introspect` tool's documentation lookup on Kiro CLI hooks/steering/agent-lifecycle: **Kiro
CLI's built-in default agent auto-loads steering ONLY from `.kiro/steering/` (workspace) +
`~/.kiro/steering/` (global) — and the documentation makes zero mention of Kiro CLI reading
`CLAUDE.md` or `.claude/settings.json` at all.** Kiro's own hook system lives in a completely
different place — `.kiro/agents/<name>.json`'s `hooks` field, with trigger names `agentSpawn`
(aliased `SessionStart`), `userPromptSubmit`, `preToolUse` (blocks via exit-code semantics on the
hook's own `action.command`), `postToolUse`, `stop`.

**The system-context evidence available this session is consistent with, but does not fully prove,
dead `.claude/` config.** What we *do* know for certain: (a) `CLAUDE.md`'s content *was* injected as
a context entry this session — so at minimum, whatever process assembled this session's context did
read `CLAUDE.md` as a file (which is a well-known cross-tool convention many agents check
regardless of native support, not necessarily proof Kiro *auto-loads* it). (b) There is no evidence
either way that the 6 `PreToolUse` bash hooks in `.claude/settings.json` are being evaluated as
deterministic hooks by the actual Kiro CLI runtime, because Kiro's documented hook-loading path is
`.kiro/agents/*.json`, and bd-team has no such file. **This must ship as a flagged-for-verification
finding, not an asserted fact** — see `07`'s explicit runtime-test recommendation. Regardless of how
that verification resolves, the *design* fix (Track B: actually create `.kiro/agents/default.json`
with real hooks) is correct either way, because even if `.claude/` config turns out to be read by
some compatibility layer, having the *native*-format hooks in place removes the ambiguity entirely
and costs nothing to add.

## 6. What this session does NOT need to re-research

Per this workspace's own "guard-premise-check" discipline (established in the Jul 15/16 memory-ledger
entries), the following are already source-grounded from prior sessions and are reused, not
re-derived: the `daily-research`/`gstack-review`/`product-sync`/`cash-gate` skill contracts (read in
full this session, §3 above); the 4-state research permutation matrix and locked-sentence convention
from `research-hygiene.md`; the Gstack 15-frame scoring rubric from `gstack-review/SKILL.md` (used
verbatim in `03`, not re-invented).
