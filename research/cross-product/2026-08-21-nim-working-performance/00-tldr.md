# 00 · Executive Summary & Cross-Project Topology

## Overview

A deep learning and working performance audit was executed across all connected agent workspaces managed by the user:

1. **`bd-team`** (`/Users/phamdat/biz-team/bd-team`): Business development, research synthesis, and Dream Cycle orchestration.
2. **`hypermove-app`** (`/Users/phamdat/hypermove/hypermove-app`): Fullstack Web3 / Next.js / MCP gateway application.
3. **`liventy`** (`/Users/phamdat/liventy`): Enterprise multi-tenant insurance backend & cockpit frontend ecosystem.
4. **`openx/fhe-ai-context`** (`/Users/phamdat/openx/fhe-ai-context`): Credit & AI context marketplace with privacy rails.
5. **`pqd/nim-skill`** (`/Users/phamdat/pqd/nim-skill`): Core portable agent-harness runtime repository.

---

## High-Level Telemetry Metrics

- **Total Telemetry Analyzed**: >250 KB across 9 distinct `.nim/` directories.
- **Execution Traces**: 300+ tracked runs in `traces.jsonl` (average verified pass rate >98% post-harness).
- **Verify Memories & Priors**: 175+ cached verify verdicts in `*memory.jsonl` preventing redundant tool executions.
- **Durable Lessons Logged**: 20+ critical architectural lessons in `lessons.jsonl` preventing repeat crashes.
- **Token Reductions**: 60%–96% reduction on raw subprocess logs via `nim-logcompact`; ~6.5M tokens saved in large multi-agent ingestion passes.

---

## Key Strategic Findings

1. **Liventy Project Isolation in Claude Workspace**:
   - Claude's workspace registry (`~/.claude.json` and `~/.claude/projects/`) registered only the sub-path `-Users-phamdat-liventy-claude-workspace-engineer` and `licus-slack-bot`.
   - The root workspace `/Users/phamdat/liventy`, the sibling repository `/Users/phamdat/liventy/licus-claim-backend`, and sub-projects (`licus-admin-backend`, `tools-banking-service`, `licus-admin-frontend`) were omitted from Claude's project index.
   - This isolation caused cross-repo blindspots where database encryption changes in one service broke legacy consumers in another (LIII-9076 / LIII-9967).

2. **The 5 Core Disciplines in Action**:
   - **Enforce Mode (`nim-enforcer`)**: Prevents false completion claims. Catches the component-vs-journey gap where UI components pass unit tests but are never mounted in route trees.
   - **Memory & Lessons (`nim-memory` / `nim-lessons`)**: Uses deterministic `(toolName, pathGlob, contentSignal)` pattern matching to block previously seen failure shapes before tools run.
   - **Compact Mode (`nim-logcompact`)**: Enforces error-focused extraction (`errors-only`) on stdout/stderr, ensuring real error signals reach context without wasting token budget.
   - **Working Rules (`nim-workrule`)**: Drives pre-flight checks against WR-01..WR-06, ensuring SOLID design, cross-module grep before marking fixes complete, and append-only local tracking.
   - **Workspace Guard (`nim-workspace`)**: Validates tech-stack boundaries (`["typescript", "web3"]`) and flags off-stack Java/Spring pollution or stale operating context.
