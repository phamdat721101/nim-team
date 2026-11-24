# 02 — Lesson Taxonomy & Recurring Failure Modes

> **Topic:** `cross-product`  
> **Date:** 2026-08-24  
> **Author:** Antigravity (`nim-skill` v0.10.0: `errorHandler` + strict `enforcer` + `memory` + `logCompact` + `workrule` + `workspace`)  
> **Scope:** Synthesis of 26 post-mortem lesson records across 5 monorepo workspaces.

---

## 1. Lesson Distribution & Severity Taxonomy

Across all connected `.nim/lessons.jsonl` files, 26 distinct incident lessons have been auto-captured and classified:

```mermaid
pie title Captured Lessons by Severity (Total: 26 Lessons)
    "Critical (Systemic Outage / Data Loss)" : 6
    "Warning (Subsystem Seam / Friction)" : 14
    "High (Severe Feature Blocker)" : 3
    "Medium (Workflow Inconvenience)" : 1
    "Info (Advisory Pattern)" : 2
```

---

## 2. Deep Dive: Top 5 Recurring Failure Modes

### Mode 1: ESM/CJS Transitive Dependency Crashes (Critical · 4 Incidents)
- **Manifestation:** In `hypermove-app`, the XRPL settlement path crashed 4 separate times across 6 days:
  1. `@noble/hashes` (via `@xrplf/isomorphic`)
  2. `@scure/base` (via `xrpl`)
  3. `@noble/curves` (via `xrpl`)
  4. `@scure/bip39` (via `xrpl`'s `Wallet` module)
- **Root Cause:** In Node.js monorepos using `pnpm`, transitive dependencies that publish `type: module` with no CommonJS build crash when required by upstream CJS bundles. Each instance was discovered sequentially as new code paths were executed.
- **Permanent Fix & Lesson:** Do not fix ESM/CJS crashes one package at a time. Run a dependency-tree audit grepping for `"type": "module"` across all reachable transitive packages, and apply `pnpm.patchedDependencies` in a single unified pass.

---

### Mode 2: Declaring "Fixed" Without Live Verification (Critical · 3 Incidents)
- **Manifestation:** In `hypermove-app` (`start_dream` payment gate), multiple redeploys were shipped with commit messages like "resolve payment check" or "fix pnpm error", yet live execution continued to return byte-identical `-32402` payment errors. Real money (0.05 RLUSD) was wasted on a payment proof that the backend never actually verified.
- **Root Cause:** Operators and agents reasoned about source code diffs in isolation rather than running an end-to-end smoke test against the live endpoint before calling a task complete.
- **Permanent Fix & Lesson (WR-07 & SOP-03):** Never accept a commit message or build log as proof of completion. Mandate a live on-chain transaction or end-to-end API roundtrip before declaring any deliverable complete.

---

### Mode 3: Dynamic Telemetry & Agent Ingestion Seams (Warning · 6 Incidents)
- **Manifestation:** Local CLI agents (Kiro, Claude Code, AGY) executed hundreds of research and coding tasks, but the OpenX Portal dashboard rendered zero live metrics or registered agents.
- **Root Cause:**
  1. `portalContext.tsx` polled only 3 hardcoded `MOCK_AGENTS` UUIDs, ignoring dynamically created agents.
  2. The Gateway backend lacked a dynamic `POST /v1/agent/register` endpoint.
  3. Client host settings lacked automated `postToolUse` webhook forwarders.
- **Permanent Fix & Lesson:** Implement dynamic fleet discovery (PRD 002 Fix B) in the frontend context, circular telemetry buffering in the gateway, and a standardized CLI hook installer.

---

### Mode 4: Cognitive Extraction Lossiness & LLM Schema Breaks (Critical · 5 Incidents)
- **Manifestation:** In HyperMove Dream Cycle runs, 20% to 50% of episode clusters failed during extraction (`clusters_failed: 2` of 5 clusters on August 18).
- **Root Cause:**
  1. `upstream_error`: Downstream inference providers timed out or threw HTTP 504 gateway timeouts.
  2. `parse_error`: Downstream LLMs wrapped JSON in unescaped markdown fences (````json ... ````) or emitted trailing commas.
- **Permanent Fix & Lesson:** Wrap extraction LLM calls with multi-provider fallback (Gemini $\to$ Claude $\to$ OpenAI) and sanitize raw string outputs with `jsonrepair` before calling `JSON.parse()`.

---

### Mode 5: Flat / Static Constraint Scoring (Warning · 4 Incidents)
- **Manifestation:** `get_wake_context` queries returned the exact same constraints with flat `importance: 0.50` and `confidence: 0.50` for weeks.
- **Root Cause:** Extraction pipelines generated candidate rules with default unweighted metrics, and no background worker executed reinforcement updates or temporal decay.
- **Permanent Fix & Lesson:** Implement dynamic Bayesian scoring (+0.15 per reinforcement, -0.05 per 14-day inactivity) to enable agents to prioritize critical safety rules over mild stylistic preferences.

---

## 3. Locked Summary

*The 26 captured lessons demonstrate that runtime bugs are not random—they fall into 5 distinct, highly repeatable structural patterns; by codifying these patterns into unbypassable `nim-skill` verify gates and pre-delivery contracts (WR-01..WR-07), the workspace systematically prevents historical regressions from recurring.*
