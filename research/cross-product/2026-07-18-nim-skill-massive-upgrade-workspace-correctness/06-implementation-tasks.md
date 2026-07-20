# 06 — Implementation tasks (bite-sized, with signatures + acceptance tests)

Task IDs follow the Sub-PRD letters from `05` (WS = Sub-PRD A, LS = Sub-PRD B, AD = Sub-PRD C,
D = Sub-PRD D). Each task lists: repo, estimate, exact signature(s), and a runnable-style vitest
acceptance snippet — same format `docs/prd/12-final-prd-v04.md` already established for the
`baseline`/`index`/`profile` tasks, reused verbatim for consistency across nim-skill's own PRD
history.

**Total estimate: ~52h nim-skill core (WS+LS+AD) + ~10h bd-team wiring (D) = ~62h.** Fits inside
a 7-day sprint at ~9h/day, or spread across 2 weeks at ~4.5h/day per this workspace's own
effort-sizing discipline (this whole session itself was sized L→XL and decomposed per
`effort-sizing.md`'s hard rule — the PRD's *execution* is what actually needs the multi-day spread,
not this design session).

---

## Sub-PRD A — `nim-workspace` (WS-01 → WS-08), ~20h

**WS-01** — `src/workspace/rules.ts`: `checkLocationMatch` + `checkStaleness` (4h)

```ts
export function checkLocationMatch(
  filePath: string,
  contentSignalCluster: string[] | null,
  offStackByPath: Record<string, RegExp>, // e.g. { "research/": /^(typescript|web3|solidity)$/ }
): CheckResult;

export function checkStaleness(
  livenessFileMtimeMs: number,
  nowMs: number,
  cadenceDays: readonly string[], // e.g. ["Mon","Wed","Fri"]
): CheckResult; // 'WS-STALE', pass:false with reason when nowMs's weekday is a cadence day
                 // AND livenessFileMtimeMs is from a prior calendar day
```

Acceptance:

```ts
import { checkStaleness } from '../src/workspace/rules.js';

it('flags staleness when today is a cadence day and the liveness file is from yesterday', () => {
  const friday = new Date('2026-07-17T10:00:00Z').getTime(); // a Friday
  const yesterdayMtime = new Date('2026-07-16T09:04:00Z').getTime();
  const result = checkStaleness(yesterdayMtime, friday, ['Mon', 'Wed', 'Fri']);
  expect(result.pass).toBe(false);
  expect(result.strategy).toBe('WS-STALE');
});

it('does not flag staleness when the liveness file was refreshed today', () => {
  const friday = new Date('2026-07-17T10:00:00Z').getTime();
  const sameDayMtime = new Date('2026-07-17T08:00:00Z').getTime();
  expect(checkStaleness(sameDayMtime, friday, ['Mon', 'Wed', 'Fri']).pass).toBe(true);
});
```

**WS-02** — `src/workspace/signal-scan.ts` (3h)

```ts
import { checkTaskSpecific } from '../baseline/rules.js'; // REUSED, not reimplemented

export interface StackSignalConfig { [stackName: string]: readonly string[] }

export function scanOffStackSignal(
  text: string,
  declaredStack: readonly string[],
  offStackSignalTerms: StackSignalConfig,
  windowLines?: number, // default 8, matches BL-TASKSPECIFIC
  threshold?: number,   // default 3
): { matchedStack: string; evidence: CheckResult } | null;
```

Acceptance:

```ts
import { scanOffStackSignal } from '../src/workspace/signal-scan.js';

it('detects a Java/Spring cluster against a declared typescript+web3 stack', () => {
  const fixture = `
## Root cause
Spring @Transactional ThreadLocal context loss occurs when AbstractRoutingDataSource
switches tenants mid-request. Run gradle compileJava to verify the JDK 21 build.
`;
  const result = scanOffStackSignal(
    fixture,
    ['typescript', 'web3'],
    { java: ['@Transactional', 'AbstractRoutingDataSource', 'gradle', 'JDK 21'] },
  );
  expect(result?.matchedStack).toBe('java');
  expect(result?.evidence.pass).toBe(false);
});

it('returns null for content with no off-stack cluster', () => {
  const clean = 'This module exports fetchWithPayment(url) via the n-payment SDK.';
  expect(scanOffStackSignal(clean, ['typescript', 'web3'], { java: ['@Transactional'] })).toBeNull();
});
```

**WS-03** — `src/workspace/existence-scan.ts` (5h)

```ts
export interface ExistingArtifact { path: string; declaredPurpose: string }

export function scanExistenceOverlap(
  proposedPurpose: string,
  candidates: ExistingArtifact[],
  thresholds: { extend: number; compose: number; iterate: number }, // default 50/80/20
): { overlaps: Array<{ path: string; overlapPct: number }>; recommendation: 'PROCEED'|'EXTEND'|'COMPOSE'|'ITERATE' };

export function readWorkspaceArtifacts(rootDir: string, globPattern: string): ExistingArtifact[];
```

Acceptance:

```ts
import { scanExistenceOverlap } from '../src/workspace/existence-scan.js';

it('recommends EXTEND at >=50% overlap with exactly one candidate', () => {
  const result = scanExistenceOverlap(
    'daily research briefing router for any topic',
    [{ path: '.claude/skills/daily-research/SKILL.md', declaredPurpose: 'daily research briefing for a specific topic' }],
    { extend: 50, compose: 80, iterate: 20 },
  );
  expect(result.recommendation).toBe('EXTEND');
  expect(result.overlaps[0].path).toContain('daily-research');
});

it('recommends PROCEED below the iterate threshold', () => {
  const result = scanExistenceOverlap(
    'compute a Fibonacci sequence',
    [{ path: 'unrelated.md', declaredPurpose: 'daily research briefing' }],
    { extend: 50, compose: 80, iterate: 20 },
  );
  expect(result.recommendation).toBe('PROCEED');
});
```

**WS-04** — `src/workspace/index.ts`: `createWorkspaceGuard` (4h)

```ts
export interface WorkspaceProposal {
  filePath: string;
  content: string;
  declaredPurpose?: string;
}
export interface WorkspaceCheckResult {
  recommendation: 'PROCEED' | 'EXTEND' | 'COMPOSE' | 'ITERATE' | 'BLOCK';
  reason: string;
  evidence: CheckResult[];
  staleWarning?: string; // present independent of recommendation, per 04 §2.1
}
export function createWorkspaceGuard(cfg: ResolvedWorkspaceConfig): {
  check(proposal: WorkspaceProposal): WorkspaceCheckResult;
  audit(rootDir: string): Array<{ pathA: string; pathB: string; overlapPct: number }>;
};
```

Acceptance:

```ts
import { createWorkspaceGuard } from '../src/workspace/index.js';

it('BLOCK takes precedence over an existence recommendation when both fire', () => {
  const guard = createWorkspaceGuard({
    stack: ['typescript'], offStackSignalTerms: { java: ['@Transactional'] },
    clusterWindow: 8, clusterThreshold: 1, existenceOverlapThresholds: { extend: 50, compose: 80, iterate: 20 },
    livenessFile: '', livenessCadence: [], mode: 'strict',
  });
  const result = guard.check({ filePath: 'research/x.md', content: '@Transactional here', declaredPurpose: 'x' });
  expect(result.recommendation).toBe('BLOCK');
});
```

**WS-05** — `src/config.ts`: `workspaceSchema` + `resolveWorkspaceConfig` + `loadWorkspaceJson` (2h)

```ts
export const workspaceSchema: z.ZodType<WorkspaceConfig>;
export function resolveWorkspaceConfig(input?: unknown): ResolvedWorkspaceConfig;
export function loadWorkspaceJson(cwd?: string): unknown; // sibling to loadBaselineJson/loadProfileJson
```

Acceptance: same shape as the existing `baselineSchema`/`profileSchema` acceptance test in
`docs/prd/12-final-prd-v04.md` P4-04 — asserts adding a `workspace` block does not change
`resolveConfig()`'s existing (unrelated) output.

**WS-06** — `schema/workspace-config.json` (1h). Acceptance: JSON-parses and validates the exact
example object from WS-05's config doc comment, same pattern as P4-18.

**WS-07** — `skills/nim-workspace/SKILL.md` + `PRIMITIVES` array (1h)

```ts
export const PRIMITIVES = [/* existing 9 */, 'nim-workspace'] as const;
```

**WS-08** — dogfood + coverage gate (3h). Acceptance: `node dist/cli.js workspace check
AGENTS.md` (nim-skill's own orientation file, checked against nim-skill's *own* declared stack —
`typescript`) returns `PROCEED`; `vitest run --coverage` reports ≥85% on `src/workspace/`.

---

## Sub-PRD B — `nim-lessons` (LS-01 → LS-07), ~15h

**LS-01** — `src/lessons/types.ts` (1h)

```ts
export interface TriggerShape { toolName: string; pathGlob: string; contentSignal: string | null }
export interface Lesson {
  id: string; capturedAt: string; triggerShape: TriggerShape;
  whatWentWrong: string; correctPattern: string;
  severity: 'info' | 'warning' | 'critical'; source: 'manual' | 'auto';
}
```

**LS-02** — `src/lessons/store.ts` (4h)

```ts
export interface LessonsStore {
  append(lesson: Lesson): void;
  readAll(): Lesson[];
}
export function createLessonsStore(cfg: { store: string; ttlMs: number }): LessonsStore;
```

Acceptance:

```ts
import { createLessonsStore } from '../src/lessons/store.js';
import { unlinkSync, existsSync } from 'node:fs';

it('appends and reads back a lesson from a fresh store file', () => {
  const path = '.nim/test-lessons.jsonl';
  if (existsSync(path)) unlinkSync(path);
  const store = createLessonsStore({ store: path, ttlMs: 86_400_000 });
  store.append({ id: 'l1', capturedAt: new Date().toISOString(), triggerShape: { toolName: 'Write', pathGlob: '**/*.md', contentSignal: null }, whatWentWrong: 'x', correctPattern: 'y', severity: 'info', source: 'manual' });
  expect(store.readAll()).toHaveLength(1);
  unlinkSync(path);
});

it('expires lessons past ttlMs on read', () => {
  const path = '.nim/test-lessons-ttl.jsonl';
  if (existsSync(path)) unlinkSync(path);
  const store = createLessonsStore({ store: path, ttlMs: 1 });
  store.append({ id: 'l2', capturedAt: new Date(Date.now() - 10_000).toISOString(), triggerShape: { toolName: 'Write', pathGlob: '*', contentSignal: null }, whatWentWrong: 'x', correctPattern: 'y', severity: 'info', source: 'manual' });
  expect(store.readAll()).toHaveLength(0);
  unlinkSync(path);
});
```

**LS-03** — `src/lessons/match.ts` (3h)

```ts
export function matchesShape(candidate: TriggerShape, logged: TriggerShape): boolean;
// deterministic: toolName exact match (or logged.toolName === '*'); pathGlob via minimatch-style
// glob test; contentSignal exact match (or either side null = wildcard)
```

Acceptance:

```ts
import { matchesShape } from '../src/lessons/match.js';

it('matches on exact toolName + glob pathGlob + matching contentSignal', () => {
  const logged = { toolName: 'Write', pathGlob: 'research/**/*.md', contentSignal: 'off-stack-cluster' };
  const candidate = { toolName: 'Write', pathGlob: 'research/cross-product/foo.md', contentSignal: 'off-stack-cluster' };
  // NOTE: candidate.pathGlob here represents an actual resolved path being checked against
  // logged.pathGlob's pattern -- match() tests candidate path against logged's glob.
  expect(matchesShape(candidate, logged)).toBe(true);
});

it('does not match a different toolName', () => {
  const logged = { toolName: 'Write', pathGlob: '*', contentSignal: null };
  const candidate = { toolName: 'Read', pathGlob: 'anything.md', contentSignal: null };
  expect(matchesShape(candidate, logged)).toBe(false);
});
```

**LS-04** — `src/lessons/index.ts`: `createLessonsHelper` (3h)

```ts
export interface LessonsHelper {
  check(shape: TriggerShape): Lesson[];
  capture(entry: Omit<Lesson, 'id' | 'capturedAt'>): Lesson;
}
export function createLessonsHelper(cfg: ResolvedLessonsConfig): LessonsHelper;
```

**LS-05** — `src/harness/types.ts` + `src/harness/runtime.ts` — additive wiring (2h)

```ts
// types.ts, additive
export interface LessonsMatchTrace { matchedLessonIds: string[]; severity: 'info'|'warning'|'critical'|null }
export interface TraceRecord { /* ...existing... */ lessonsMatch?: LessonsMatchTrace }
export interface LessonsConfig { store?: string; ttlMs?: number }
export interface HarnessConfig { /* ...existing... */ lessons?: LessonsConfig | false }
export interface SkillContext { /* ...existing... */ lessons?: LessonsHelper }
```

Acceptance (the byte-identical-rollback regression test — the single most important test in this
whole sprint):

```ts
import { runHarnessed } from '../src/harness/runtime.js';

it('a run with lessons unset produces a trace with NO lessonsMatch field (rollback contract)', async () => {
  const skill = { name: 'x', version: '1', harness: {}, execute: async () => ({ ok: true }) };
  const { trace } = await runHarnessed(skill, {}, { agentId: 'a' });
  expect(trace).not.toHaveProperty('lessonsMatch');
  expect((trace as any).lessonsMatch).toBeUndefined();
});

it('a run with lessons set injects ctx.lessons and records a match', async () => {
  const skill = {
    name: 'y', version: '1',
    harness: { lessons: { store: '.nim/rt-test-lessons.jsonl' } },
    execute: async (_: unknown, ctx: any) => { ctx.lessons.capture({ triggerShape: { toolName:'Write', pathGlob:'*', contentSignal:null }, whatWentWrong:'x', correctPattern:'y', severity:'info', source:'auto' }); return { ok: true }; },
  };
  const { trace } = await runHarnessed(skill, {}, { agentId: 'a' });
  expect(trace).toBeDefined(); // capture path exercised without throwing; full assertion in LS-06
});
```

**LS-06** — `src/config.ts`: `lessonsSchema` inside `harnessSchema` (nested, unlike `workspace`) (1h)

**LS-07** — `skills/nim-lessons/SKILL.md` + `PRIMITIVES` array + dogfood (1h). Acceptance:
`node dist/cli.js lessons capture ...` then `nim-skill lessons check ...` round-trips against
nim-skill's own `.nim/agent-learnings.md`-adjacent store.

---

## Sub-PRD C — dual hook adapters + CLI (AD-01 → AD-06), ~17h

**AD-01** — `src/hook-adapters/stdin-read.ts` (1h)

```ts
export function readHookInputFromStdin(): Promise<Record<string, unknown>>;
```

**AD-02** — `src/hook-adapters/claude-code.ts` (4h)

```ts
export function toClaudeCodeDecision(result: WorkspaceCheckResult): {
  hookSpecificOutput: {
    hookEventName: 'PreToolUse';
    permissionDecision: 'allow' | 'deny' | 'ask';
    permissionDecisionReason: string;
    additionalContext?: string;
  };
};
```

Acceptance:

```ts
import { toClaudeCodeDecision } from '../src/hook-adapters/claude-code.js';

it('BLOCK maps to permissionDecision deny with the reason surfaced', () => {
  const out = toClaudeCodeDecision({ recommendation: 'BLOCK', reason: 'off-stack java cluster', evidence: [] });
  expect(out.hookSpecificOutput.permissionDecision).toBe('deny');
  expect(out.hookSpecificOutput.permissionDecisionReason).toContain('off-stack java cluster');
});

it.each(['EXTEND', 'COMPOSE', 'ITERATE'] as const)('%s maps to ask', (rec) => {
  const out = toClaudeCodeDecision({ recommendation: rec, reason: 'r', evidence: [] });
  expect(out.hookSpecificOutput.permissionDecision).toBe('ask');
});

it('PROCEED maps to allow', () => {
  const out = toClaudeCodeDecision({ recommendation: 'PROCEED', reason: 'r', evidence: [] });
  expect(out.hookSpecificOutput.permissionDecision).toBe('allow');
});
```

**AD-03** — `src/hook-adapters/kiro-cli.ts` (4h)

```ts
export function toKiroCliDecision(result: WorkspaceCheckResult): { exitCode: number; stdout: string; stderr: string };
// per Kiro's documented exit-code semantics for preToolUse: non-zero + stderr reason = block
```

Acceptance: same 4-case matrix as AD-02, asserting Kiro's exit-code shape instead of Claude Code's
JSON shape — the deliberate belt-and-suspenders test that the two adapters produce *different*
correct outputs for the *same* input, catching exactly the "wrong shape silently does nothing"
class of bug named in `02`.

**AD-04** — `src/cli.ts`: `workspace check|audit|hook` subcommands (4h)

```ts
program.command('workspace check <path>').option('--json');
program.command('workspace audit [dir]');
program.command('workspace hook').requiredOption('--format <claude-code|kiro-cli>').option('--stdin');
```

**AD-05** — `src/cli.ts`: `lessons capture|check|list` subcommands (3h)

```ts
program.command('lessons capture').requiredOption('--tool-name <n>').requiredOption('--path-glob <g>').option('--content-signal <s>').requiredOption('--what <text>').requiredOption('--fix <text>');
program.command('lessons check').requiredOption('--tool-name <n>').requiredOption('--path <p>').option('--content-signal <s>');
program.command('lessons list');
```

**AD-06** — end-to-end adapter smoke test (1h)

```ts
import { execSync } from 'node:child_process';

it('workspace hook --format claude-code --stdin round-trips a realistic PreToolUse input', () => {
  const input = JSON.stringify({ tool_name: 'Write', tool_input: { file_path: 'research/x.md', content: '@Transactional AbstractRoutingDataSource gradle JDK 21' } });
  const out = execSync('node dist/cli.js workspace hook --format claude-code --stdin', { input }).toString();
  const parsed = JSON.parse(out);
  expect(parsed.hookSpecificOutput.permissionDecision).toBe('deny');
});
```

---

## Sub-PRD D — bd-team wiring (D-1 → D-6), ~10h

**D-1** — Kiro-vs-Claude-Code runtime verification (2h, DO THIS FIRST)

Not a code task — a controlled, documented experiment. Steps:
1. Copy `.claude/settings.json` to `.claude/settings.json.verification-copy` (never touch the
   live file for this test).
2. Add one harmless `PostToolUse` hook (matcher `"Read"`) to the copy that appends a timestamp
   to `.claude/.hook-verification-log`.
3. Temporarily point at the copy (or use whatever mechanism the running CLI honors for
   settings-file override — check `kiro-cli settings` docs for a workspace-scoped override path
   first, per `.kiro/settings/cli.json` documented in `02`'s Kiro findings), trigger a `Read` tool
   call, inspect whether the log file appears.
4. **Delete the verification copy and log file after the test** — leave zero residue.
5. Write the result (yes/no + exact evidence) into `_nim-memory/2026-07-18-hook-format-verification.md`.

Acceptance: a dated file exists with an unambiguous yes/no answer and the exact command sequence
used, so a future session can re-verify or challenge the finding rather than re-trusting an
un-sourced claim.

**D-2** — extend `.claude/settings.json` (1h). Add the new `PreToolUse` entry from `04`§4.2 to the
existing `hooks.PreToolUse` array (append, do not replace). Acceptance: `jq . .claude/settings.json`
still parses; a diff shows only an addition, zero removals from the existing 6 hooks.

**D-3** — create `.kiro/agents/default.json` (2h). New file. Acceptance: `kiro-cli agent validate
--path .kiro/agents/default.json` (per the Agent Configuration doc's own validate command) passes
schema validation.

**D-4** — create `nim.json` at bd-team root (2h). Acceptance: `nim-skill workspace audit` (run from
bd-team's root, against the `nim.json` this task creates) completes without throwing, and reports
zero existence-overlap pairs above the `compose` threshold among bd-team's *own* existing skill
files (a sanity check that the tool doesn't immediately flag bd-team's own legitimate structure as
a false positive).

**D-5** — ledger entry (1h). Append to `_nim-memory/nim-skill-effectiveness.md` following its
existing session-log format exactly (see `01`§1's citation of the file's own conventions).

**D-6** — `CLAUDE.md` cross-reference update (2h). Add this session's path to the "See also"
section; amend the Jul 17 fix-plan paragraph to note it is now backed by an enforced hook (D-2/D-3),
not solely a reminder — cite D-1's verification result explicitly so the note doesn't silently
overclaim "hooks now enforce this" if D-1 found the Claude-Code hooks were never firing at all
(in that case, D-6's language should say "Kiro CLI hooks now enforce this," precisely, not a vague
"hooks now enforce this" that glosses over which CLI's hooks actually do).

---

## Rollback

Every task above is additive per nim-skill's own invariant: an existing `nim.json` with no
`workspace` or `lessons` block, and a `harness` block with no `lessons` key, behaves byte-identically
to pre-this-sprint nim-skill. bd-team's D-2/D-3 changes are pure additions to hook arrays/new files
— removing them (delete `.kiro/agents/default.json`, revert the `.claude/settings.json` diff)
restores the exact pre-sprint state with no other side effects, satisfying this workspace's own
`git-workflow.md` review discipline for any change touching `.claude/`.
