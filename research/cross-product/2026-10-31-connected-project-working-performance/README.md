# Connected-project working performance audit

**Date:** 2026-10-31 · **Topic:** [Cross-product](../README.md) · **Method:** read-only local inventory, nim-memory snapshot validation, query → hydrate, identifier-aware BM25, strict harness verification.

## Takeaways

- Reviewed 4,332 files across 56 nim-bearing locations in 11 independent parent roots; nested worktrees are separate inventory rows.
- Historical traces contain 747 successes and 101 errors across 848 distinct IDs. These measure harness invocations, not shipped business outcomes.
- The strongest measured efficiency result is 70.0% weighted character reduction on 348 log-compaction traces. Provider cache savings remain unmeasured.
- Four populated knowledge stores validate successfully. Two malformed legacy lesson records and explicit repeat mistakes show that storage integrity and effective recall need separate measures.
- Prioritize outcome evidence, trigger-based lesson reuse, deployment dependency checks, and bounded output. Proposed procedures remain subject to owner approval.

## Files

| File | Purpose |
|---|---|
| [00-tldr.md](./00-tldr.md) | Main judgment and highest-priority actions |
| [01-scope-and-evidence.md](./01-scope-and-evidence.md) | Boundary, method, every discovered location, evidence quality |
| [02-performance-evaluation.md](./02-performance-evaluation.md) | Metrics, project comparison, concrete failure cases |
| [03-improvement-plan.md](./03-improvement-plan.md) | Prioritized implementation proposals and measurable acceptance criteria |
| [04-learning-and-handoff.md](./04-learning-and-handoff.md) | Provisional reusable learning, current-task lessons, changed state |
| [evidence/project-metrics.json](./evidence/project-metrics.json) | Per-location historical metrics |
| [evidence/source-manifest.json](./evidence/source-manifest.json) | Original paths, SHA-256 digests, sizes and timestamps |
| [evidence/file-analysis.json](./evidence/file-analysis.json) | Per-file classification and bounded content analysis |
| [evidence/memory-snapshots.json](./evidence/memory-snapshots.json) | Validated current records and bounded query/hydrate results |
| [evidence/identifier-bm25-recall.json](./evidence/identifier-bm25-recall.json) | Identifier-aware recall packets across available legacy logs |
| [evidence/evidence-samples.json](./evidence/evidence-samples.json) | Selected source lines and lesson excerpts |
| [evidence/read-errors.json](./evidence/read-errors.json) | Visible malformed-record exceptions |

## Cross-references

- [August 24 audit](../2026-08-24-cross-project-nim-working-performance-and-learning-audit/README.md): earlier five-workspace baseline; its savings claims are historical claims, not current measurements.
- [August 25 audit](../2026-08-25-nim-working-performance-and-learning-audit/README.md): prior performance recommendations.
- [October 29 operational audit](../2026-10-29-flashloan-evidence-and-next-round-sheet/README.md): concrete distinction between research and realized execution.

**Locked sentence:** Improve verified outcomes per unit of work by connecting lesson recall to actual actions and retaining evidence for every delivery claim.
