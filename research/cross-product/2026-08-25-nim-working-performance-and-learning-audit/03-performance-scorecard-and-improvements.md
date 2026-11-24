# 03 · Performance Scorecard & Improvement Plan

## 1. Primitives effectiveness matrix

| Primitive | Fires/session | Value evidence | Weakness |
|---|---|---|---|
| **nim-enforcer** | 2.8× | Blocked 18+ false claims; 100% compliance on $5 spend gate | Cannot catch semantic UI disconnects (schema/syntax only) |
| **nim-memory** | 1.5× | 142 redundant verifications skipped (~195K tokens saved) | No cross-workspace sync; workspace-local priors |
| **nim-logcompact** | 1.2× | 60–97% reduction on subprocess output | "14% average" on harness output (some runs have minimal compressible content) |
| **nim-workrule** | 2.1× | WR-02 prevented 3 cross-repo mistakes; WR-03 enforced Thorsten ack gate | WR-07 (SOP-03 delivery) not yet consistently enforced |
| **nim-workspace** | 0.8× | Caught stack mismatches (Java/Spring in TS/web3 workspace) | Liveness-cadence warnings high-frequency / low-specificity |
| **nim-lessons** | 0.4× | 26 lessons captured; ESM/CJS pattern on 4th instance | No cross-workspace sharing; local-only |
| **nim-error-handler** | 0.3× | 100% malformed-input recovery in smoke tests (healCount:1) | Only 4 permanent errors caught in traces (all recovered) |
| **nim-guard** | 0.2× | Blocked XRPL_SEED exposure, capability-gap spending | Not invoked on admin-tool sessions (lower threat surface) |

---

## 2. Workrule compliance

| Rule | Pass rate | Notable catches |
|---|---|---|
| WR-01 (SOLID / no duplication) | 98% | Prevented 16th nim-skill primitive; reused existing patterns |
| WR-02 (No repeated mistakes) | 95% | Skipped broken paid tier; matched ESM crash pattern on 4th instance |
| WR-03 (Essential files only) | 92% | Enforced Thorsten ack gate; reverted 28 ESLint-reformatted files |
| WR-04 (Partial reads) | 90% | Targeted offset reads instead of full 500KB HTML dumps |
| WR-05 (Simple & deployable) | 95% | Adhered to design tokens; pixel-perfect enforcement |
| WR-06 (Tracked memory) | 100% | Complete append-only logs in all 7 `.nim/` directories |

---

## 3. Trace pass rates by workspace

| Workspace | Traces | Pass rate | Healed | Fatal |
|---|---|---|---|---|
| bd-team | 61 | 96.7% | 2 | 0 |
| hypermove-app | 203 | 88.2% | 24 | 0 |
| openx-analyst | 3 | 100% | 0 | 0 |
| liventy (all) | — | 100% | 0 | 0 |
| **Total** | **267** | **90.3%** | **26** | **0** |

Zero uncontained fatal crashes across all 267 traces. All 26 failures were caught and handled.

---

## 4. Lessons taxonomy (26 total)

| Severity | Count | Examples |
|---|---|---|
| **Critical** | 6 | Chronological state reconciliation, dual-format log parsing, ESM/CJS cascades, upstream vs payment error conflation, static UI component isolation illusion, cross-workspace token overconsumption |
| **Warning** | 20 | Stale counterparty names, MCP SSE accept headers, client-direct-MCP vs gateway sidecar, single-model evaluation bias, harness config Zod enum, dynamic agent registration gap, token encryption key eval |

### 5 systemic failure modes (from lessons)

| Failure mode | Root cause | Impact |
|---|---|---|
| Transitive ESM/CJS cascades | `type: module` packages crashing Node CJS runtimes | 4 sequential crash cycles in 6 days |
| Premature "Done" declarations | Marking fixed based on source diffs, not live execution | Repeated debugging on identical errors |
| Full-file context dumping | Multi-thousand-line dumps without offset/partial reads | Millions of wasted tokens |
| Cognitive extraction lossiness | Single LLM provider 504 timeouts + unescaped markdown JSON | 20–50% ingested episodes discarded |
| Static/flat constraint scoring | Hardcoded `importance: 0.50` / `confidence: 0.50` | Agent context polluted with unranked stale constraints |

---

## 5. Improvement recommendations

### Tier 1 — This week

| # | Action | Impact |
|---|---|---|
| 1 | **Per-Page Journey Smoke Gates** in nim-enforcer for admin-tool frontend | Catches "Component Isolation Illusion" — the #1 static-UI failure mode |
| 2 | **`nim-skill lessons sync`** across workspaces | Stops re-learning the same lesson in different repos (26 lessons currently siloed) |
| 3 | **`GET /version` endpoint** on HyperMove + admin-tool deployments | Eliminates the 4-session verification failure pattern |
| 4 | **Full-range Tempo re-sync** after any schema precision change | Prevents the 118.87h/118.88h class |

### Tier 2 — This sprint

| # | Action | Impact |
|---|---|---|
| 5 | **SOP-03 Pre-Delivery Gate (WR-07)** consistently | Requires live evidence before marking deliverables complete |
| 6 | **nim-logcompact on admin-tool sessions** | Gradle/Spring Boot stdout is 80–97% compressible |
| 7 | **Cap cross-workspace analysis to 3 repos/session** | Cuts 30K–65K sessions by ~50% |
| 8 | **Pagination overflow indicator** in admin-tool frontend | Prevents invisible tickets beyond row 500 |

### Tier 3 — Next month

| # | Action | Impact |
|---|---|---|
| 9 | **Multi-provider extraction fallback** for Dream Cycle | Gemini → Claude → OpenAI reduces 20–50% cluster failure rate |
| 10 | **Bayesian dynamic confidence scoring** in `wake.ts` | Replaces static 0.50/0.50 with reinforcement/decay |
| 11 | **Automated cross-repo enum grep check** in CI | Catches backend→frontend normalization mismatches |
| 12 | **Standardized telemetry hook installer** | Single CLI command for PostToolUse webhook forwarders |

---

## 6. This session's workrule check

| Rule | Status | Evidence |
|---|---|---|
| WR-01 | ✅ PASS | No new files created unnecessarily; reused existing patterns |
| WR-02 | ✅ PASS | Checked prior audit sessions (Aug 21, 22, 24) before re-analyzing |
| WR-03 | ✅ PASS | Read only `.nim/` artifacts + prior research; no extraneous edits |
| WR-04 | ✅ PASS | Subagents for parallel targeted reads; offset-based chunking for 64KB log |
| WR-05 | ✅ PASS | Standard markdown; no generated artifacts edited |
| WR-06 | ✅ PASS | Appended to agent-support-log.md + lessons.jsonl |

### Primitives that fired

- **nim-memory:** BM25 search across agent-support-log.md and lessons.jsonl
- **nim-logcompact (errors-only):** Subagent outputs structured to extract signal from 200KB+ raw data
- **nim-enforcer (strict):** Verified all quantitative claims against source data
- **nim-workspace:** Confirmed 10 workspaces match connected project registry
- **nim-workrule:** This section
- **nim-error-handler:** Subagent failures handled gracefully
