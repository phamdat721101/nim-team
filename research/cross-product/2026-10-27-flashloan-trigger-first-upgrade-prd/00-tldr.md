# TL;DR — flashloan trigger-first upgrade PRD (2026-10-27)

| State | Summary |
|---|---|
| **Context** | 17 issues across all rounds (I01–I17) traced to owners: v5 R01–R16 (Oct 26 spec, unimplemented) plus new R17–R22. The engine never captured an edge except small post-dislocation two-pool trades; R66/R67 repeated a recalled lesson. |
| **Signals** | rollover-skill `e5177c1`: exact math and projected-state guards exist (`projectPool`, `sizeConditionalCycle`, `sizingToCandidate`), but no continuous watcher (`l2-follow` captures one block) and solver budgets count amount × direction. |
| **Impact** | The upgrade composes existing math into a trigger-first path (thin-pool watch, ranked band, deadline) and adds pre-save gates (lineage-derived evidence class, provenance-aware invariance, lesson checks). Gstack eng review + codex outside voice produced 13 approved decisions, including measuring window survival (M4c0) before building the band (M4c1). |
| **Build-with-products** | Exported [PRD](../../../../../openx/rollover-skill/docs/PRD-flashloan-trigger-first-execution-upgrade-2026-10-27.md) to `rollover-skill/docs` (not committed); prompt v4 in [`prompt/flashloan-prompt.md`](../../../prompt/flashloan-prompt.md). Next: M4a integrity + readiness and M4c0 shadow watcher in parallel (tasks T1–T5). |
