# HyperMove MCP & Dream Cycle — Current State, Verified Settlement & Upstream Extraction Gaps

> **Session:** `research/cross-product/2026-08-22-nim-performance-and-dreamcycle-portal-delivery/`  
> **Artifact:** `02-hypermove-mcp-dreamcycle-status-and-gaps.md`

---

## 1. Architecture & Confirmed Working Settlement

`hypermove-app` implements a production-grade MCP server exposing 26 tools over standard MCP JSON-RPC transport.

```mermaid
graph TD
    A[Client / Runner: dream-cycle-daily-loop.ts] -->|Device Auth Bearer Token| B[HyperMove MCP Gateway]
    B -->|X-Payment-Quote-Id + Nonce Memo| C[XRPL Testnet RLUSD Settlement: VERIFIED WORKING]
    B --> D[Cognitive Brain & Episode Ingestion]
    D --> E[Dream Cycle Engine]
    
    subgraph Dream Cycle Engine
        E1[1. Preprocess Episodes: OK] --> E2[2. Cluster Episodes: OK]
        E2 --> E3[3. Extract Insights: ⚠️ UPSTREAM_ERROR & PARSE_ERROR]
        E3 --> E4[4. Promote Memories: Blocked on 3]
        E4 --> E5[5. Prune Stale Items]
    end
```

### ✅ Settlement is Already Proven & Working Live
Earlier August 12 reports of `payment_rail_not_live` were historically resolved. As verified by direct on-chain transactions across multiple live sessions:
- **Aug 18, 2026:** First confirmed end-to-end paid run with nonce-bound RLUSD payment (tx `CBC5346F...` and `A9478008...`, `tesSUCCESS`).
- **Aug 19, 2026 (06:49 UTC):** Settled `0.05 RLUSD` with quote nonce memo (tx `7595492EE7F363D34A66699395A74C1AD092FBF1958E103C498DD556AF1F4E8B`, `tesSUCCESS`), 2 memories promoted.
- **Aug 19, 2026 (13:58 UTC):** Settled `0.05 RLUSD` via T54 facilitator from wallet `rsKXtyeX...` to `rpoGVrMJ...` (tx `1E8E4FA2578ADE180B9DE94FF69CAC4B41A14059143E7367401BF928055AD434`, `tesSUCCESS`), payee balance verified 2.43 $\to$ 2.48 RLUSD.
- **Aug 20, 2026 (09:52 UTC):** Settled `0.05 RLUSD` (tx `FD3E0DF854918D75DE22001046C741A64D32E6621D275030544B5D3B0CBF82E8`, `tesSUCCESS`), payee balance 2.48 $\to$ 2.53 RLUSD.

---

## 2. The Real Active Problem: Upstream Extraction Reliability

While the auth, device-code, on-chain settlement, and episode ingestion pipelines are functioning end-to-end, **the Dream Cycle learning engine suffers from severe upstream inference and extraction fragility:**

```
Pipeline Flow & Failure Point:
[Episodes Ingested (e.g. 35/35)] ──> [Preprocessed & Clustered] ──> [LLM Cluster Extraction] ──❌ FAIL
                                                                            │
                                                     ┌──────────────────────┴──────────────────────┐
                                                     ▼                                             ▼
                                            `upstream_error` (timeout/500/rate)           `parse_error` (malformed JSON)
```

### Empirical Failure Evidence from Live Logs
1. **Aug 19 Run (10 Clusters):**
   - **7 of 10 extraction clusters failed** (4 `parse_error`, 3 `upstream_error`).
   - Only 2 memories were promoted despite 10 rich cross-project episodes.
2. **Aug 20 Run (35 Ingested Episodes):**
   - Ingested 35 full working-log episodes under agent `bd-team-workspace-full-history`.
   - On-chain payment confirmed (`0.05 RLUSD`).
   - **2 of 2 extraction clusters failed with `upstream_error`** $\to$ **0 memories promoted** despite 35 real episodes consumed.
3. **Aug 18 Product Retro Finding:**
   - Observability was added (`last_upstream_error_detail`, `failure_reasons`), but the underlying extraction call was never made resilient.
   - Confidence scoring remains hardcoded to flat `0.5 / 0.5` without semantic validation.

---

## 3. Root Cause Analysis of Upstream & Parse Failures

| Failure Class | Root Cause | Impact | Fix Required |
|---|---|---|---|
| **`upstream_error`** | Backend calls single LLM provider without timeout hedging, fallback provider routing, or exponential backoff retry. | Cluster extraction aborts, dropping all episodes in that cluster. | Implement multi-provider fallback (e.g. Gemini 3.5 $\to$ Claude 3.5 Sonnet $\to$ OpenAI) with bounded exponential retries. |
| **`parse_error`** | LLM produces markdown codeblocks or unescaped characters violating JSON schema, or hits token output limits. | Extracted insight JSON fails Zod validation and is rejected. | Add schema-repair layer (e.g. jsonrepair / dirtyjson) and structured JSON schema output mode (`response_schema`). |
| **Flat Confidence (0.5)** | Extraction prompt lacks rubric for assessing confidence and utility. | Memories cannot be ranked, filtered, or pruned effectively. | Implement multi-factor confidence scoring (frequency, contradiction check, evidence depth). |
| **Episode Consumption on Failure** | When a cluster fails upstream extraction, episodes are marked consumed with zero insight yield. | Valuable agent learning history is lost without creating memories. | Implement retry queue for un-extracted episode clusters (re-queue on `upstream_error`). |

---

## 4. Next-Week Implementation Plan for Dream Cycle Extraction

1. **Extraction Fallback Routing:** Update `dream/pipeline.ts` to retry failed cluster prompts against a secondary provider before declaring `upstream_error`.
2. **Structured Output Enforcement:** Configure provider parameters with strict JSON mode or Zod schema enforcement to eliminate `parse_error`.
3. **Cluster Re-Queueing:** Modify episode ledger to only mark episodes `processed: true` if cluster extraction successfully passes verification.
4. **Validation Test Suite:** Run end-to-end smoke test verifying 10/10 clusters successfully extract and promote memories without a single `upstream_error`.
