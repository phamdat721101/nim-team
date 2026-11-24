# 00 — TL;DR: Cross-Project `nim-skill` Working Performance & Learning Audit

> **Topic:** `cross-product`  
> **Date:** 2026-08-24  
> **Author:** Antigravity (`nim-skill` v0.10.0: `errorHandler` + strict `enforcer` + `memory` + `logCompact` + `workrule` + `workspace`)  
> **Scope:** Cross-project audit of all `.nim/` logs, memory stores, traces, and lessons across 5 connected workspaces (`bd-team`, `hypermove-app`, `openx-deep-research-analyst`, `fhe-ai-context`, `overguild_page`).

---

## 1. High-Level Executive Findings

```
┌───────────────────────────────────────────────────────────────────────────────────────────────┐
│                        Cross-Project .nim Telemetry & Performance Dashboard                   │
├─────────────────────────┬───────────────────────────────┬─────────────────────────────────────┤
│ Dimension               │ Total Measured                │ Health / Reliability State          │
├─────────────────────────┼───────────────────────────────┼─────────────────────────────────────┤
│ 1. Support Log Entries  │ 125 logged runs               │ 🟢 100% disciplined WR-01..07 trail │
│ 2. Context Tokens Saved │ 806,365 tokens saved          │ 🟢 60%–97% shell/output reduction   │
│ 3. Harness Traces       │ 267 total executions          │ 🟢 90.3% pass rate (241 passed)     │
│ 4. Structured Lessons   │ 26 post-mortem records        │ 🟡 6 Critical, 14 Warning, 6 Other  │
│ 5. Connected Workspaces │ 5 active repositories         │ 🟢 Full coverage across monorepos   │
└─────────────────────────┴───────────────────────────────┴─────────────────────────────────────┘
```

1. **Massive Context & Cost Reduction via `nim-logcompact` & `nim-memory`:**
   - **806,365 tokens saved** across 125 logged agentic tasks.
   - `nim-logcompact` routinely reduces 15k+ character shell dumps down to ~500 characters (97% reduction) while preserving crucial error signatures.
   - `nim-memory` verify caching eliminates redundant full-file reads on stable reference documents.

2. **High Execution Reliability Under Strict Harness Gates:**
   - Across **267 harnessed traces**, **241 passed on first attempt or bounded self-heal (90.3% pass rate)**.
   - 26 execution errors (9.7%) were strictly intercepted and recorded by `nim-enforcer`, preventing invalid payloads, malformed JSON, and false "done" claims from landing.

3. **Top 5 Systemic Root Causes Codified Across Projects:**
   - **A. ESM/CJS Transitive Dependency Mismatch:** 4 separate crashes in `hypermove-app` (`@noble/hashes`, `@scure/base`, `@noble/curves`, `@scure/bip39`) resolved via pnpm patches.
   - **B. Premature "Done" Declarations:** Multi-day debugging loops caused by declaring features working based on code inspection rather than live on-chain or API execution.
   - **C. Telemetry Seam Breaks:** CLI hosts (Kiro/AGY) failing to appear in Web UIs due to hardcoded mock polling loops in frontend context (`portalContext.tsx`) and missing postToolUse telemetry forwarding.
   - **D. Cognitive Extraction Lossiness:** HyperMove REM pipeline dropping 20%–50% of clusters due to unhandled upstream LLM 504 timeouts and unescaped markdown JSON fences (`parse_error`).
   - **E. Static Constraint Scoring:** All extracted constraints staying flat at `0.50 / 0.50` without Bayesian reinforcement or decay over time.

---

## 2. Quantitative Workspace Matrix

| Workspace | Path | Log Entries | Tokens Saved | Lessons Captured | Harness Traces | Primary Focus |
|---|---|:---:|:---:|:---:|:---:|---|
| **`bd-team`** | `/Users/phamdat/biz-team/bd-team` | 76 | **750,787** | 6 | 61 | Master BD research, PRD synthesis, RLUSD fund tracking, SOP-03 delivery protocols |
| **`hypermove-app`** | `/Users/phamdat/hypermove/hypermove-app` | 37 | **41,778** | 12 | 203 | WebMCP 26-tool gateway, RFC-8628 headless auth, x402 payment binding, REM pipeline |
| **`openx-analyst`** | `/Users/phamdat/openx/openx-deep-research-analyst` | 10 | **13,800** | 6 | 3 | Studio Hub 4-tab UI, Gateway sidecar (:7411), dynamic agent registration, Python ADK |
| **`fhe-ai-context`** | `/Users/phamdat/openx/fhe-ai-context` | 0 (24 docs) | ~20,000 | 0 | 0 | FHE encryption, Bedrock Converse migration, XRPL credit rails, UI action plans |
| **`overguild-page`** | `/Users/phamdat/overguild/overguild_page` | 2 | 0 | 2 | 0 | Ecosystem community portal, Next.js build fixes, showcase integration |
| **TOTAL** | **5 Workspaces** | **125** | **806,365** | **26** | **267** | **Consolidated Agent Ecosystem** |

---

## 3. Core Recommendations to Maximize Performance

1. **Deploy Global Lessons Synchronizer (`nim-skill lessons sync`):** Automatically cross-pollinate `lessons.jsonl` across all connected projects so an ESM/CJS or telemetry fix in `hypermove-app` immediately protects `openx` and `bd-team`.
2. **Standardize Post-Tool Telemetry Hook:** Provide a single-command CLI hook installer (`nim-skill hook install --host [kiro|claude|gemini]`) to eliminate the recurring agent registration friction seam.
3. **Mandate SOP-03 Live Execution Pre-Delivery Contract:** Enforce WR-07 live verification (independent on-chain tx or API check) before any deliverable is marked complete.
4. **Upgrade Extraction Pipeline with `jsonrepair` & Multi-Model Fallback:** Eliminate the 20%–50% cluster drop rate in HyperMove Dream Cycle by routing upstream errors across Gemini, Claude, and OpenAI.
5. **Implement Bayesian Dynamic Confidence Scoring:** Transition `wake.ts` from flat `0.50/0.50` scores to frequency-reinforced ($+0.15$) and time-decayed ($-0.05$) confidence metrics.

---

## 4. Locked Sentence

*"Across 5 connected workspaces, `nim-skill`'s unbypassable enforcement, memory caching, and log-compaction disciplines delivered 806,365 context tokens saved and a 90.3% harness pass rate across 267 executions; resolving the remaining cross-repo lessons—specifically automated multi-provider extraction fallbacks, global lesson synchronization, and standardized CLI telemetry hooks—will permanently eliminate the 5 recurring friction classes and unlock autonomous, zero-drop agent operations."*
