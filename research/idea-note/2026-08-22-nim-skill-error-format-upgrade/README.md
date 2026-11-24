# nim-skill error-format / working-log agent-skill upgrade — Gstack-reviewed PRD package

Analyzed `research/idea-note/error-format.md` (an external, fully-formed PRD proposing
3 agent skills: error interception/formatting, task-log/state-machine, and loop-breaking
circuit-breaker) against nim-skill's actual v0.9.0/v0.10.0 source (15 shipped primitives,
20 prior PRD documents). Applied nim-skill's own harness discipline (enforce mode, memory,
compact mode, workrule, workspace) to the analysis itself, then Gstack-reviewed the design
before finalizing PRDs.

## Takeaways

1. **All 3 skills in the idea note already exist in nim-skill, in more mature form.** Skill 3
   (circuit-breaker loop-breaking) needs zero new work — nim-skill's sliding-window breaker
   (`src/error-handler/circuit-breaker.ts`) is strictly more capable than the idea note's flat
   `MAX_RETRIES=3` counter. Skill 2 (`plan.md` state-machine) maps onto `nim-workspace`'s
   existing `CONSTITUTION.md` + `docs/features/<feature>.md` + `docs/state/active_session.md`
   handoff mechanism, which does the same job with a markdown-handoff style instead of a
   machine-enforced mutex. Skill 1 (error interception/formatting) is 90% `nim-error-handler`'s
   job already — but the idea note's `error_type` taxonomy, `action_required` remediation
   string, and `fatal_errors_only` truncation are a **real, genuinely missing gap** confirmed
   absent via `grep` across the entire `src/` tree.
2. **The real gap is remediation mapping, not error interception.** `ClassifiedError` already
   classifies into `transient|permanent|critical|timeout|ambiguous` and returns a structured
   `Result<T>`. What it does NOT do is tell the calling agent *what to do next* — the idea
   note's `action_required` field ("Stop guessing. Call `list_directory`...") is a genuinely
   new, valuable addition that closes the exact anti-pattern class documented in yesterday's
   (2026-08-21) cross-project audit: "Single-Search Absence Bias," "Transport Seam Blindspot."
3. **Precedent for this exact workflow already exists** — `docs/prd/18-master-prd-v12-pre-delivery-readiness.md`
   turned a real incident post-mortem into a new `envContract` enforcer strategy + workspace
   scan + workrule extension. This PRD package follows the identical shape.
4. **The finalized design adds one new field to an existing type (`ClassifiedError.errorType`
   + `.actionRequired`), one new optional strict mode to `nim-workspace` (mutex + no-backtrack
   state machine for `docs/state/active_session.md`), and zero new primitives** — the
   byte-identical-when-off discipline that every prior nim-skill PRD has followed is preserved.
5. **Gstack scoring is honestly modest for a pure dev-tool upgrade** (revenue-frame F1, cohort
   frame F4, and token-float frame F13 don't map cleanly onto an OSS harness primitive) — the
   design scores 33/42 (F13 N/A), workspace 3rd-tier. This is the correct, non-inflated
   score for infrastructure work with indirect monetization, consistent with nim-skill's own
   master PRD honestly scoring F1 at 2/3 for the same reason.
6. **nim-skill's own primitives were used live during this analysis**: `nim-skill workrule check`
   (CLI, confirmed 7 live questions vs. the 6 documented in `SKILL.md` — itself a small drift
   worth flagging), a WR-02 grep pass confirming the gap is real before designing around it,
   and a first-ever `.nim/lessons.jsonl` capture recording this session's finding (bd-team's
   own `nim.json` declared a lessons store that had zero entries until this session).

## File table

| File | Description |
|---|---|
| [`00-tldr.md`](./00-tldr.md) | 2-minute summary of the finding, the gap, and the locked design |
| [`01-idea-note-vs-nim-skill-mapping.md`](./01-idea-note-vs-nim-skill-mapping.md) | Skill-by-skill comparison: idea note's proposal vs. nim-skill's actual shipped code |
| [`02-locked-design.md`](./02-locked-design.md) | The finalized design: what changes, where, and why nothing new is invented |
| [`03-gstack-review.md`](./03-gstack-review.md) | 15-frame Gstack scoring + 5-Tigers/Paper-Tigers/Elephants pre-mortem |

The finalized PRD (following nim-skill's own `docs/prd/` template and numbering) ships
directly into the nim-skill repository, not this research folder:

- [`/Users/phamdat/pqd/nim-skill/docs/prd/19-master-prd-v13-remediation-and-strict-plan-mode.md`](file:///Users/phamdat/pqd/nim-skill/docs/prd/19-master-prd-v13-remediation-and-strict-plan-mode.md)
- [`/Users/phamdat/pqd/nim-skill/docs/product-context-for-agent.md`](file:///Users/phamdat/pqd/nim-skill/docs/product-context-for-agent.md)

## Cross-references

- Source idea note: [`research/idea-note/error-format.md`](../idea-note/error-format.md)
- Prior related session: [`research/cross-product/2026-08-21-nim-working-performance/`](../cross-product/2026-08-21-nim-working-performance/) — the anti-pattern taxonomy this PRD's action_required field directly addresses
- Prior nim-skill upgrade precedent: [`research/cross-product/2026-07-18-nim-skill-massive-upgrade-workspace-correctness/`](../cross-product/2026-07-18-nim-skill-massive-upgrade-workspace-correctness/)
- nim-skill source: [`/Users/phamdat/pqd/nim-skill/`](file:///Users/phamdat/pqd/nim-skill/)
- nim-skill's own precedent PRD: [`/Users/phamdat/pqd/nim-skill/docs/prd/18-master-prd-v12-pre-delivery-readiness.md`](file:///Users/phamdat/pqd/nim-skill/docs/prd/18-master-prd-v12-pre-delivery-readiness.md)

## Locked sentence

*The idea note's 3 proposed skills are not 3 gaps — they're 1 real gap (remediation mapping on `ClassifiedError`) and 2 already-shipped-in-superior-form primitives (`nim-workspace`'s handoff mechanism, `nim-error-handler`'s sliding-window circuit breaker); the finalized PRD adds `errorType` + `actionRequired` to the existing error contract and an opt-in strict mutex mode to `nim-workspace`'s handoff file, inventing zero new primitives.*
