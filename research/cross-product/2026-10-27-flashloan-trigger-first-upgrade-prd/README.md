# Flashloan trigger-first execution upgrade — PRD, prompt v4 and review (2026-10-27)

## Takeaways

- One Markdown PRD (addendum to the Oct 26 v5 spec) specifies R17–R22: trigger-first entry with thin-pool watch, per-leg hop/split attribution, a pre-save integrity gate, recall enforcement, readiness and typed daily-report projection, with a strict v5.1 schema, tests T43–T73 and milestone M4.
- Every issue from all rounds (I01–I17) is traced to an owning requirement; 17/17 target dependencies verified against the real AST.
- Gstack `/plan-eng-review` with a codex outside voice: 13 decisions approved, 0 unresolved. The biggest change: no continuous watcher exists, so M4c0 measures post-trigger window survival before any band machinery is built.
- Prompt upgraded to version 4 (readiness first, liquidity pattern, ranked trigger band, back-run only, leg attribution, lineage-derived evidence class, recall applied before save).
- nim-deliver specification gate passed pre and post; export is byte-identical. Runtime remains unimplemented; System Map stays Draft.

## File table

| File | Purpose |
|---|---|
| [00-tldr.md](./00-tldr.md) | 4-state summary |
| [01-PRD-flashloan-trigger-first-execution-upgrade-2026-10-27.md](./01-PRD-flashloan-trigger-first-execution-upgrade-2026-10-27.md) | The PRD (identical to the export), incl. decision ledger and gstack report |
| [02-review-lessons-and-handoff.md](./02-review-lessons-and-handoff.md) | Cited lessons and changed-state handoff |
| [evidence/](./evidence/) | Spec compile, schema + fixtures, verifier, delivery pre/post, export check, memory commit/retrieval |

## Cross-references

- [Oct 26 v5 remediation PRD](../2026-10-26-flashloan-skill-remediation-prd/README.md)
- [Oct 27 daily report (L2 analysis feeding R17/R18)](../../../openx-flashloan/daily-reports/2026-10-27/README.md)
- [Oct 27 L2 trigger-band session](../2026-10-27-flashloan-l2-trigger-band-and-recall-enforcement/README.md)
- [Topic index](../README.md)

## Locked sentence

*"Measure whether a trigger window survives before building the machinery to catch it, and let nothing reach memory or the report that its own lineage cannot prove."*
