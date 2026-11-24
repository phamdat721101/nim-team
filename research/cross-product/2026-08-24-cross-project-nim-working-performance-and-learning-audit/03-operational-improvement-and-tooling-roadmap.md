# 03 — Operational Improvement & Tooling Roadmap

> **Topic:** `cross-product`  
> **Date:** 2026-08-24  
> **Author:** Antigravity (`nim-skill` v0.10.0: `errorHandler` + strict `enforcer` + `memory` + `logCompact` + `workrule` + `workspace`)  
> **Scope:** Concrete engineering improvements, CLI tooling upgrades, and implementation milestones.

---

## 1. Top 5 Tooling & Process Improvements

```mermaid
graph TD
    A[Cross-Project Audit Insights] --> B[1. Global Lessons Sync]
    A --> C[2. CLI Hook Installer]
    A --> D[3. SOP-03 Live Test Gate]
    A --> E[4. Resilient Cognitive Extraction]
    A --> F[5. Autonomous Dream Scheduler]

    B --> G[Zero-Repeat Bugs Across Monorepos]
    C --> H[Instant Agent Telemetry Tracking]
    D --> I[Zero Premature 'Done' Claims]
    E --> J[Zero-Drop Extraction Pipelines]
    F --> K[Always-Fresh Wake Context]
```

### Improvement 1: Global Lessons Synchronizer (`nim-skill lessons sync`)
- **Objective:** Enable instant bi-directional propagation of lessons across all workspace `.nim/` directories.
- **Specification:** When an agent captures a lesson in `hypermove-app` (e.g. an ESM/CJS patch or regex parser bug), running `nim-skill lessons sync` aggregates unique `lessons.jsonl` entries into a root `.nim/global-lessons.jsonl` and mirrors relevant entries to `openx`, `bd-team`, and `payment`.

---

### Improvement 2: Single-Command Telemetry Hook Installer (`nim-skill hook install`)
- **Objective:** Eliminate manual `.env` pasting and custom JSON configuration for agent telemetry.
- **Specification:** Add a CLI subcommand to configure host hook forwarders:
  ```bash
  nim-skill hook install --host kiro --gateway http://localhost:7411
  nim-skill hook install --host claude --gateway http://localhost:7411
  nim-skill hook install --host gemini --gateway http://localhost:7411
  ```
  Automatically writes `.kiro/settings.json` or equivalent with a standardized `postToolUse` webhook forwarder.

---

### Improvement 3: Unbypassable SOP-03 Pre-Delivery Contract Gate (`nim-delivery`)
- **Objective:** Prevent any feature or PRD from being marked "done" without verifiable execution evidence.
- **Specification:** Integrated into `nim-delivery` (WR-07):
  1. Mandates at least 1 live on-chain transaction hash or live API response object.
  2. Verifies secret bindings and TLS hostname policies.
  3. Formats delivery receipts into `docs/state/active_session.md`.

---

### Improvement 4: Multi-Model Fallback & `jsonrepair` in Cognitive Extraction
- **Objective:** Eliminate the 20%–50% cluster drop rate in HyperMove Dream Cycle and OpenX memory summarization.
- **Specification:** In `pipeline.ts`:
  1. Wrap upstream LLM calls in a 3-tier fallback chain: Google Gemini 1.5 Flash $\to$ Anthropic Claude 3.5 Haiku $\to$ OpenAI GPT-4o-mini.
  2. Sanitize raw LLM outputs through `jsonrepair` before attempting `JSON.parse()`.
  3. Re-queue transiently failed clusters for the next epoch rather than permanently discarding them.

---

### Improvement 5: Server-Side Autonomous Scheduler & Dynamic Scoring
- **Objective:** Prevent wake context from freezing on historical snapshots.
- **Specification:**
  1. Add a background cron worker in HyperMove evaluating `trigger_criteria` every hour.
  2. Implement Bayesian frequency reinforcement ($+0.15$ per run) and temporal decay ($-0.05$ per 14 days) in `wake.ts`.

---

## 2. Prioritized Implementation Timeline

```mermaid
gantt
    title Operational Upgrades & Tooling Roadmap
    dateFormat  YYYY-MM-DD
    section Phase 1: Tooling & Hooks
    CLI Hook Installer (nim-skill hook install)    :active, p1_1, 2026-08-25, 2d
    Global Lessons Sync Subcommand                :active, p1_2, 2026-08-26, 2d
    section Phase 2: Cognitive Resilience
    Multi-Provider LLM Fallback (Gemini/Claude)   :p2_1, 2026-08-27, 3d
    jsonrepair Integration in Dream Pipeline      :p2_2, 2026-08-28, 2d
    section Phase 3: Infrastructure & Scoring
    Background Cron Runner for Dream Criteria     :p3_1, 2026-08-30, 3d
    Dynamic Bayesian Scoring in wake.ts           :p3_2, 2026-09-01, 2d
```

---

## 3. Locked Summary

*Implementing these 5 targeted tooling and pipeline upgrades will bridge the remaining integration seams across the connected product monorepos, transforming `nim-skill` from a local error-prevention harness into an autonomous, self-healing cross-monorepo operating substrate.*
