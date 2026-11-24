# Cross-Product Deep Learning: nim-skill Working Performance & Liventy Workspace Analysis

Comprehensive cross-project telemetry analysis, failure mode taxonomy, and performance optimization playbook synthesized across all 5 connected local workspaces (`bd-team`, `hypermove-app`, `liventy`, `openx/fhe-ai-context`, `pqd/nim-skill`).

---

## Takeaways

1. **250+ KB of Structured Telemetry & Lessons**: The 5 connected workspaces contain 300+ execution traces, 175+ verify memory entries, and 20+ architectural lessons detailing real-world bugs prevented.
2. **The Liventy Disconnection Root Cause**: `~/.claude.json` only registered `claude.workspace.engineer` and `licus-slack-bot`, omitting the root `/Users/phamdat/liventy`, the isolated `/Users/phamdat/liventy/licus-claim-backend`, and individual microservices (`licus-admin-backend`, `tools-banking-service`, `licus-admin-frontend`).
3. **The 5 Core Disciplines in Action**:
   - `nim-enforcer`: Shifted verification from isolated component units to end-to-end journey smoke gates.
   - `nim-memory` / `nim-lessons`: Enforced deterministic `(toolName, pathGlob, contentSignal)` matching to prevent cross-repo regressions (e.g., shared DB column encryption fractures).
   - `nim-logcompact`: Delivered 60%–96% token reduction on raw logs/diffs, saving ~6.5M tokens in multi-agent chat ingestion.
   - `nim-workrule` (WR-01..WR-06): Enforced SOLID refactoring, cross-module grep discipline, and local tracked memory (`.nim/agent-support-log.md`).
   - `nim-workspace`: Preserved tech-stack integrity (`typescript`/`web3` vs `java`/`spring`) with off-stack signal gating and liveness cadence monitoring.

---

## File Table

| File | Description |
|---|---|
| [`00-tldr.md`](./00-tldr.md) | Executive summary, metrics dashboard, and high-level findings. |
| [`01-cross-project-telemetry-and-primitives.md`](./01-cross-project-telemetry-and-primitives.md) | Deep breakdown of the 5 nim-skill primitives across all 5 repositories. |
| [`02-liventy-workspace-gap-and-architecture.md`](./02-liventy-workspace-gap-and-architecture.md) | Architectural analysis of the Liventy multi-repo suite and Claude workspace disconnection. |
| [`03-anti-pattern-taxonomy-and-performance-playbook.md`](./03-anti-pattern-taxonomy-and-performance-playbook.md) | The 6 systemic failure modes, quantitative benchmarks, and actionable performance playbook. |

---

## Cross-References

- Raw Telemetry: [`../../.nim/agent-support-log.md`](../../.nim/agent-support-log.md)
- HyperMove Lessons: [`/Users/phamdat/hypermove/hypermove-app/.nim/lessons.jsonl`](file:///Users/phamdat/hypermove/hypermove-app/.nim/lessons.jsonl)
- Liventy Lessons & Support Log: [`/Users/phamdat/liventy/claude.workspace.engineer/.nim/agent-support-log.md`](file:///Users/phamdat/liventy/claude.workspace.engineer/.nim/agent-support-log.md)
- OpenX Enforcement Log: [`/Users/phamdat/openx/fhe-ai-context/.nim/nim-enforcement.md`](file:///Users/phamdat/openx/fhe-ai-context/.nim/nim-enforcement.md)
- Core Runtime PRDs: [`/Users/phamdat/pqd/nim-skill/docs/prd/`](file:///Users/phamdat/pqd/nim-skill/docs/prd/)

---

## Locked Sentence

*Harnessing agents across multi-repo environments requires shifting from isolated unit-level mocks to unbypassable journey-level enforcer gates, deterministic cross-repo lesson checks before shared-schema mutations, and compacting tool output to eliminate context tax while preserving real error signals.*
