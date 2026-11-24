# 02 · Locked design

Three additive changes across two existing primitives. Zero new primitives, zero new
top-level CLI commands, zero new SKILL.md files. Every change follows nim-skill's own
byte-identical-when-off discipline: absent config, behavior and output shape are unchanged.

---

## Change 1 — `ClassifiedError.errorType` + `ClassifiedError.actionRequired`

**Where**: `src/harness/types.ts`, `schema/classified-error.json`, `src/error-handler/classify.ts`.

### Type change (additive, both optional)

```ts
// src/harness/types.ts
export interface ClassifiedError {
  class: ErrorClass;
  message: string;
  cause?: unknown;
  retryable: boolean;
  attempts: number;
  /** v0.13 nim-error-handler — human-readable failure category (e.g. 'file-not-found',
   *  'compilation-failed', 'tool-syntax-error'). Populated only when a REMEDIATION_MAP entry
   *  matches; undefined otherwise (byte-identical to pre-v0.13 shape). */
  errorType?: string;
  /** v0.13 nim-error-handler — imperative next-action directive for the calling agent.
   *  Populated only alongside errorType, from the same REMEDIATION_MAP lookup. Never invented
   *  when no pattern matches — an unmatched error stays exactly as terse as it was before this
   *  field existed. */
  actionRequired?: string;
}
```

`schema/classified-error.json` gains both fields as non-required, `additionalProperties: false`
stays as-is (both fields must be explicitly declared, which they now are).

### Remediation-mapping table (new, pure, zero I/O — same discipline as `logcompact/compact.ts`)

```ts
// src/error-handler/remediation.ts (new file — small enough to be its own module,
// same "one concern, one file" precedent as circuit-breaker.ts sitting beside classify.ts)

export interface RemediationRule {
  /** Matched against the classified message, same regex-test discipline as classify.ts's
   *  CRITICAL/TRANSIENT patterns. */
  pattern: RegExp;
  errorType: string;
  actionRequired: string;
}

/**
 * Default table — covers the 3 idea-note-cited cases plus the 2 anti-patterns from the
 * 2026-08-21 cross-project audit (Single-Search Absence Bias, Transport Seam Blindspot).
 * User-extensible via ErrorHandlerConfig.remediationRules (prepended, checked before the
 * defaults, so a user rule can override without needing to fork this file).
 */
export const DEFAULT_REMEDIATION_TABLE: readonly RemediationRule[] = [
  {
    pattern: /\b(enoent|no such file|file not found|cannot find)\b/i,
    errorType: 'file-not-found',
    actionRequired: 'Stop guessing the path. List the parent directory to verify the exact name before retrying.',
  },
  {
    pattern: /\b(compilation failed|compile error|syntax error|type error)\b/i,
    errorType: 'compilation-failed',
    actionRequired: 'Read only the first reported failure location. Do not modify files unrelated to that location.',
  },
  {
    pattern: /\b(invalid (arguments?|schema)|malformed (input|request)|unexpected (token|argument))\b/i,
    errorType: 'tool-syntax-error',
    actionRequired: 'The arguments did not match the tool schema. Re-check required fields and types before retrying — do not repeat the same call unchanged.',
  },
  {
    pattern: /\bno matches? found|zero results?|0 (files|results) found\b/i,
    errorType: 'search-zero-results',
    actionRequired: 'A single zero-result search is not proof of absence. Verify with a second, independent method (e.g. a direct filesystem check) before concluding the target does not exist.',
  },
];

/** Pure function — first matching rule wins; undefined if nothing matches (byte-identical fallback). */
export function lookupRemediation(
  message: string,
  extraRules?: readonly RemediationRule[],
): { errorType: string; actionRequired: string } | undefined {
  const table = extraRules ? [...extraRules, ...DEFAULT_REMEDIATION_TABLE] : DEFAULT_REMEDIATION_TABLE;
  for (const rule of table) {
    if (rule.pattern.test(message)) return { errorType: rule.errorType, actionRequired: rule.actionRequired };
  }
  return undefined;
}
```

### Wiring into `classify.ts` (one-line integration point, not a rewrite)

```ts
// src/error-handler/classify.ts
import { lookupRemediation } from './remediation.js';

export function classify(
  err: unknown,
  expectedErrorPatterns?: readonly RegExp[] | null,
  remediationRules?: readonly RemediationRule[], // new, optional 3rd param — additive, existing 2-arg callers unaffected
): { class: ErrorClass; message: string; errorType?: string; actionRequired?: string } {
  const message = messageOf(err);
  const remediation = lookupRemediation(message, remediationRules);
  // ... existing classification logic returns { class, message }, spread with remediation if present:
  return { ...existingResult, ...(remediation ?? {}) };
}
```

### Config surface (new optional field, additive to `ErrorHandlerConfig`)

```ts
// src/harness/types.ts — ErrorHandlerConfig
export interface ErrorHandlerConfig {
  retries?: number;
  backoff?: BackoffKind;
  baseDelayMs?: number;
  circuitBreaker?: CircuitBreakerConfig | false;
  expectedErrorPatterns?: string[];
  /** v0.13 — user-supplied remediation rules, checked BEFORE the built-in defaults so a
   *  project can override without forking remediation.ts. Absent ⇒ only defaults apply. */
  remediationRules?: RemediationRule[];
}
```

### Why this is the right shape (not a bigger rewrite)

- `errorType`/`actionRequired` are **derived**, not separately supplied by the caller — this
  keeps the single call site (`recover()`) unchanged; `classify()` already runs on every
  error, so remediation lookup piggybacks on work already happening.
- The table is a flat array of `{pattern, errorType, actionRequired}`, not a nested
  if/else tree — matches the existing `CRITICAL`/`TRANSIENT` regex-constant style in the same
  file, so a future contributor extending it follows a pattern they've already seen, not a new
  one.
- `fatal_errors_only` (the idea note's max-3-items array) is **deliberately not built** — it's
  a compiler/linter-output-specific concern (extracting the first N failure line numbers from a
  build tool's stderr), which is a different layer (`nim-logcompact`'s `filterErrors()` already
  does exactly this job — capping + windowing around error markers) rather than something
  `ClassifiedError` itself should carry. Recommending `logCompact.compact()` on the raw error
  text before classification, rather than inventing a second truncation mechanism inside
  `ClassifiedError`, avoids duplicating `nim-logcompact`'s job.

---

## Change 2 — `nim-workspace` strict plan mode

**Where**: `src/workspace/bootstrap.ts`, `src/workspace/rules.ts`, `nim.json`'s `workspace` block.

### Config (new optional block, sibling to `deliver`)

```jsonc
// nim.json → workspace
{
  "workspace": {
    "strictPlanMode": {
      "enabled": false,           // default false — byte-identical to today when absent
      "maxConcurrentActive": 1,   // idea note's "strict mutex"
      "requireOverrideOnReopen": true  // idea note's "no backtracking without human intervention"
    }
  }
}
```

### New pure check functions (same `(input, cfg) -> CheckResult` shape as every existing rule in `rules.ts`)

```ts
// src/workspace/rules.ts — appended, not restructured

/**
 * WS-MUTEX — does the current active_session.md have more than
 * cfg.maxConcurrentActive entries tagged [Active] with no matching [Closed]/[Blocked]?
 * Only runs when strictPlanMode.enabled is true (checked by the caller); a session file
 * with zero [Active]-tagged entries always passes (nothing to enforce a mutex over).
 */
export function checkPlanMutex(
  sessionText: string,
  maxConcurrentActive: number,
): CheckResult {
  const activeCount = (sessionText.match(/\[Active\]/g) ?? []).length
    - (sessionText.match(/\[Closed\]|\[Blocked\]/g) ?? []).length;
  if (activeCount <= maxConcurrentActive) return { strategy: 'WS-MUTEX', pass: true };
  return {
    strategy: 'WS-MUTEX',
    pass: false,
    reason: `${activeCount} concurrently [Active] goals exceed the configured maximum of ${maxConcurrentActive} — close or block the prior goal before starting a new one.`,
  };
}

/**
 * WS-NO-BACKTRACK — does a proposed handoff attempt to reopen ([Active]) a goal whose most
 * recent entry was [Closed], without an explicit "[Override: <reason>]" line present in the
 * proposed content? requireOverrideOnReopen gates whether this ever blocks (false ⇒ always pass).
 */
export function checkNoBacktrack(
  proposedGoalId: string,
  sessionText: string,
  proposedContent: string,
  requireOverrideOnReopen: boolean,
): CheckResult {
  if (!requireOverrideOnReopen) return { strategy: 'WS-NO-BACKTRACK', pass: true };
  const wasClosed = new RegExp(`${escapeRegExp(proposedGoalId)}[^\\n]*\\[Closed\\]`).test(sessionText);
  if (!wasClosed) return { strategy: 'WS-NO-BACKTRACK', pass: true };
  const hasOverride = /\[Override:\s*[^\]]+\]/.test(proposedContent);
  return {
    strategy: 'WS-NO-BACKTRACK',
    pass: hasOverride,
    reason: hasOverride ? undefined : `Goal '${proposedGoalId}' was already [Closed]. Reopening it requires an explicit "[Override: <reason>]" line — this is a deliberate human-in-the-loop friction point, not an accident.`,
  };
}
```

### Breaker-wiring completion (closes the Skill 3 narrow gap identified in `01-...mapping.md`)

```ts
// src/workspace/bootstrap.ts — appendHandoff() gains one new optional param

export interface HandoffInput {
  goal: string;
  output: string;
  next: string;
  blocker?: string;
  attempted?: string[];
  /** v0.13 — when the caller's error-handler breaker just opened for this goal's key,
   *  pass its state so the handoff is tagged [Blocked] instead of a bare narrative blocker
   *  string. Purely presentational — does not change breaker behavior, only how the workspace
   *  file records that the breaker tripped. */
  breakerOpen?: boolean;
}
```

When `breakerOpen: true`, `appendHandoff()`'s generated block gets a `[Blocked]` tag in its
heading (`## Session <ISO> [Blocked]`) instead of the current bare `## Session <ISO>` — a
one-line templating change in the existing `entry` string-builder, not new logic.

### Why this is scoped correctly

- Both new check functions are pure, same signature discipline as every existing function in
  `rules.ts` (`checkLocationMatch`, `checkStaleness`) — no new architecture, just two more
  functions in the file that already holds this class of check.
- The mutex and no-backtrack checks are **advisory by default** (`mode:'warn'` still governs
  whether a failing check blocks or warns, exactly like every other workspace check) — a
  project that enables `strictPlanMode.enabled: true` but leaves `workspace.mode: 'warn'` gets
  a warning, not a hard block. This matches `nim-workrule`'s own stated philosophy (WR-01
  through WR-05 are "deliberately advisory-only" because code-structure judgments carry higher
  false-positive risk than a cited threshold) applied to the analogous judgment call here:
  whether reopening a goal is actually a mistake or a legitimate correction is not something a
  regex can be certain about.
- The ephemeral-scratchpad requirement from the idea note is **not built**, as decided in
  `01-...mapping.md` — it is a real design tradeoff against nim-skill's audit-trail goal, not
  a gap.

---

## Change 3 — `nim-error-handler` SKILL.md documentation update

No code change — the SKILL.md's example block gains one line showing the new fields, and its
"Config" line documents `remediationRules`. This is the same kind of update the idea note's
existence made visible was overdue anyway: `nim-workrule`'s own SKILL.md currently under-reports
its rule count (6 documented vs. 7 live) — this PRD does not fix that drift (out of scope,
belongs to whichever PRD shipped WR-07), but explicitly names it in the finalized PRD's "Known
drift, not touched" section so it isn't silently conflated with in-scope work.

---

## Rollback contract (verified against every change above)

| Change | Absent config | Behavior |
|---|---|---|
| `errorType`/`actionRequired` | No `remediationRules` configured, no default-table match | Both fields `undefined`; `ClassifiedError` shape is otherwise unchanged; `additionalProperties:false` in the schema means a consumer using strict schema validation sees no new required fields |
| `strictPlanMode` | `workspace.strictPlanMode` absent or `enabled:false` | `checkPlanMutex`/`checkNoBacktrack` are never called; `appendHandoff()`'s `breakerOpen` param defaults to `undefined`/falsy, heading stays `## Session <ISO>` exactly as today |
| Breaker→workspace wiring | Caller never passes `breakerOpen: true` | Zero behavior change |

No new npm dependency. No new CLI top-level command (both `errorType`/`actionRequired` surface
through the existing `recover()`/`classify()` call path; `strictPlanMode` surfaces through the
existing `workspace check`/`workspace hook` commands, which already run `rules.ts` functions).
