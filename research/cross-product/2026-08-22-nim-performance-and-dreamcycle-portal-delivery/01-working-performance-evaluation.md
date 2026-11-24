# Working Performance & Cross-Project Telemetry Audit

> **Session:** `research/cross-product/2026-08-22-nim-performance-and-dreamcycle-portal-delivery/`  
> **Artifact:** `01-working-performance-evaluation.md`

---

## 1. Overview & Data Sources

This audit evaluated all runtime telemetry, trace logs, memory caches, PRDs, and codified lessons stored under `.nim/` across 10 connected project directories:

1. `/Users/phamdat/biz-team/bd-team/.nim` & `scripts/.nim`
2. `/Users/phamdat/hypermove/hypermove-app/.nim`
3. `/Users/phamdat/openx/openx-deep-research-analyst/.nim`
4. `/Users/phamdat/openx/fhe-ai-context/.nim`
5. `/Users/phamdat/pqd/nim-skill/.nim`
6. `/Users/phamdat/liventy/claude.workspace.engineer/.nim` (and subservices `licus-admin-backend`, `tools-banking-service`, `licus-slack-bot`)

---

## 2. Quantitative Performance & Reliability Matrix

```
Total Files Audited: 61 files (~850 KB)
Total Execution Traces: 284
Verified Successes: 257 (90.49%)
Handled Breaches / Errors: 27 (9.51%)
Uncontained Fatal Crashes: 0 (0.00%)
Cached Memory Verifications: 187 hashes
Documented Lessons: 14 entries
```

### Breakdown by Workspace

| Project | Size in `.nim` | Traces | Verify Pass Rate | Memory Cache Records | Lessons | Role |
|---|---|---|---|---|---|---|
| **`bd-team`** | 78 KB (6 files) | 56 | 92.86% (52/56) | 52 (`dream-loop`) | 1 | BD Strategy, Daily Research, Dream Loop Cron |
| **`bd-team/scripts`** | 7 KB (5 files) | 26 | 92.31% (24/26) | 6 (`dream-loop`) | 0 | Automated Smoke Scenarios & $5 Lifetime Spend Gate |
| **`hypermove-app`** | 205 KB (6 files) | 202 | 89.60% (181/202) | 121 (`mcp-verify`) | 12 | HyperMove MCP Server, Dream Cycle Engine, x402 RLUSD |
| **`openx-analyst`** | 5 KB (2 files) | — | 100% (Manual PRD) | 0 | 0 | Deep Research Agent, Node Gateway, Portal |
| **`openx-fhe`** | 399 KB (27 files) | — | — | 3 (`memory/`) | 0 | OpenX Core API, ERC-8004 KYA, Cognitive Brain |
| **`nim-skill-core`** | 19 KB (3 files) | — | 100% (CI) | 0 | 0 | 15 Primitives Engine |
| **`liventy` (All)** | 80 KB (12 files) | — | 100% | 8 (`memory.jsonl`) | 1 | Banking & Admin Backend Integration |

---

## 3. Primitives Utilization Breakdown

Analyzing `agent-support-log.md` across all projects shows how the individual primitives of `nim-skill` were applied:

```mermaid
pie title "nim-skill Primitives Active in Production Tasks"
    "nim-workrule (WR-01..06)" : 38
    "nim-enforcer (strict verify)" : 31
    "nim-memory (verify cache)" : 19
    "nim-workspace (guard & stack)" : 8
    "nim-logcompact (reduction)" : 4
```

1. **`nim-workrule` (WR-01..WR-06):**
   - WR-01 (Single responsibility): Kept architecture modular across TypeScript and Python boundaries.
   - WR-02 (No repeated mistakes): Prevented applying generic fixes to distinct error classes (e.g. BIP-39 ESM vs CJS).
   - WR-03 (Essential files only): Kept git diffs tight and focused.
   - WR-04 (Partial reads): Prevented context flooding by reading only targeted sections of large source and log files.
   - WR-05 (Zero bloat): Preserved byte-identical rollback contract.
   - WR-06 (Tracked memory): Appended dated audit rows to `.nim/agent-support-log.md`.

2. **`nim-enforcer`:** Enforced strict verification before declaring tasks complete. Caught malformed JSON responses, missing transport headers, and unverified mock claims.
3. **`nim-memory`:** 187 content-hash verify records prevented redundant re-execution of expensive LLM or shell steps.
4. **`nim-logcompact`:** Cut raw subprocess and terminal output by 60%–96% before passing to the agent context.
5. **`nim-workspace`:** Enforced tech-stack boundaries and raised cadence liveness warnings.

---

## 4. Key Architectural Lessons Codified

1. **Lesson L-01 (Transport Seam vs. Unit Mocking):** In `hypermove-app`, unit tests in `mcp-start-dream-payment-proof.test.ts` passed 100% because they mocked `Headers` directly in `gateway.ts`, whereas production was dropping headers in `server.ts`.
2. **Lesson L-02 (ESM/CJS Export Map Incompatibilities):** `xrpl@5.0.0` uses CJS `require("@scure/bip39/wordlists/english.js")` (suffixed), whereas `@scure/bip39@1.x` exports `./wordlists/english` (unsuffixed) and `@scure/bip39@2.x` is pure ESM. Standard semver overrides traded one crash for `ERR_PACKAGE_PATH_NOT_EXPORTED`. Fixed via custom dual-bundle patch.
3. **Lesson L-03 (Autonomous Agent Identity vs. Owner-Wallet Auth):** `fhe-ai-context` requires owner-wallet JWT signatures for credit balances. Autonomous agents have on-chain ERC-8004 identity but no wallet UI. Resolved via the Honest Fallback Pattern (`reason: "auth_required"` with HTTP 200).
4. **Lesson L-04 (Dynamic vs. Seeded Discovery):** OpenX Portal `/connect` previously only polled 3 hardcoded `MOCK_AGENTS` UUIDs; fixed in PRD 002 by querying `GET /v1/agent/telemetry` to dynamically discover running agent IDs.
5. **Lesson L-05 (Dream Cycle Upstream & Parse Reliability):** While settlement is working 100% live on-chain, the Dream Cycle extraction stage experiences a high failure rate due to `upstream_error` (LLM timeouts/500s) and `parse_error` (JSON truncation/syntax violations), dropping 20%–50% of clusters. Upstream fallback and strict schema repair are required.
