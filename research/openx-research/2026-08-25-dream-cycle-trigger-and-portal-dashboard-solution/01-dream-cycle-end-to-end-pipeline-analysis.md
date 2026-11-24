# 01 — Dream Cycle End-to-End Pipeline Analysis: From `start_dream` to `get_wake_context`

> **Session**: `research/openx-research/2026-08-25-dream-cycle-trigger-and-portal-dashboard-solution`  
> **Topic**: [openx-research](../README.md)  
> **Source Ground Truth**: [`hypermove-app/src/lib/mcp/tools.ts`](file:///Users/phamdat/hypermove/hypermove-app/src/lib/mcp/tools.ts), [`dream/pipeline.ts`](file:///Users/phamdat/hypermove/hypermove-app/src/lib/mcp/dream/pipeline.ts), [`dream/wake.ts`](file:///Users/phamdat/hypermove/hypermove-app/src/lib/mcp/dream/wake.ts)

---

## 1. Executive Pipeline Architecture

HyperMove Dream Cycle is an autonomous cognitive consolidation engine that transforms raw, unindexed agent execution traces into structured, persistent long-term memory, operational constraints, and executable SOP skills (`SKILL.md`).

```mermaid
flowchart TD
    subgraph Ingestion["0. Episode Ingestion"]
        EP["Agent Traces"] --> SEL["submit_episode_log"]
        SEL --> CS["Cold Storage (PostgreSQL JSONB)"]
    end

    subgraph Trigger["1. Trigger & x402 Settlement"]
        SD["start_dream(agent_id, preset, budget)"]
        SD --> CHK{"Paid Session Active?"}
        CHK -- No --> Q402["-32402 Challenge (0.05 RLUSD, Nonce)"]
        Q402 --> XRPL["XRPL Payment (Memo = Nonce)"]
        XRPL --> SD2["start_dream (Proof Headers)"]
        CHK -- Yes --> RUN["Run Pipeline"]
        SD2 --> RUN
    end

    subgraph Pipeline["2. Seven Consolidation Stages"]
        RUN --> ST1["1. Preprocessing (Dedupe & Sanitize)"]
        ST1 --> ST2["2. Clustering (Semantic Grouping)"]
        ST2 --> ST3["3. Extraction (LLM Rules, Facts, Errors)"]
        ST3 --> ST4["4. Consolidation (Graph Integration)"]
        ST4 --> ST5["5. Pruning (Quality & Novelty Gate)"]
        ST5 --> ST6["6. Skillification (Matt-Pocock SOP Synthesis)"]
        ST6 --> ST7["7. Morning Brief (Narrative Digest Generation)"]
    end

    subgraph Wake["3. Wake Intelligence & Retrieval"]
        ST7 --> GWC["get_wake_context (Active Constraints)"]
        ST7 --> QD["query_dream (Vector Long-Term Recall)"]
        ST6 --> GDS["get_dream_skills (SOP Candidate Review)"]
    end
```

---

## 2. Deep Stage-by-Stage Breakdown

### Stage 0: Episode Ingestion (`submit_episode_log`)
- **Transport**: JSON-RPC over Streamable HTTP (`accept: application/json, text/event-stream`).
- **Input Schema**:
  ```json
  {
    "agent_id": "bd-team-workspace-nim-dreamcycle",
    "episodes": [
      {
        "episode_id": "ep_1724558400_001",
        "agent_id": "bd-team-workspace-nim-dreamcycle",
        "timestamp": "2026-08-25T03:00:00.000Z",
        "task_type": "research_synthesis",
        "steps": [
          { "tool": "fetch", "input": { "url": "..." }, "output": { "status": 200 }, "status": "success" }
        ],
        "outcome": { "success": true, "summary": "Extracted 4 protocol metrics" },
        "tags": ["xrpl", "rlusd", "defi"]
      }
    ]
  }
  ```
- **Guarantees**: Idempotent on `episode_id`. Ingests directly into cold storage with zero LLM inference cost.

---

### Stage 1: Preprocessing & Episode Filtering
- **Function**: Sanitizes steps, drops corrupt structures, and checks live unconsumed counts.
- **Metrics Tracked**:
  - `episodes_in`: Number of raw episodes ingested since last dream run.
  - `episodes_discarded`: Number of episodes failing structural validation.
  - `discard_reasons`: Map of failure categories (`missing_outcome`, `zero_steps`, `duplicate_hash`).
  - `semantic_source_chars`: Raw character volume queued for clustering.

---

### Stage 2: Semantic Clustering
- **Function**: Generates embeddings across episode summaries and action sequences using dense vector models, partitioning them into cohesive thematic task clusters.
- **Metrics Tracked**:
  - `clusters_total`: Count of isolated thematic clusters created.
  - `clusters_skipped`: Clusters deemed trivial or below semantic density threshold.

---

### Stage 3: Knowledge & Pattern Extraction
- **Function**: Dispatches bounded LLM extraction prompts across each cluster to isolate four core semantic primitives:
  1. `fact`: Verified empirical assertions about external protocols, APIs, or tools.
  2. `rule`: Hard behavioral directives ("instruct subagents to flag empty sections rather than fabricate").
  3. `preference`: Ergonomic heuristics ("prefer compact extraction of deal-relevant lines only").
  4. `error_pattern`: Documented failure root causes ("redeploys that change commit hashes may not fix the actual issue if root cause lies in unchecked preconditions").
- **Reliability Mitigations**:
  - Catches `upstream_error` (LLM timeouts) and `parse_error` (JSON syntax breaks).
  - Employs multi-provider fallback routing (Gemini 3.5 / Claude Opus / OpenAI) and `jsonrepair` schema healing.

---

### Stage 4: Long-Term Memory Graph Consolidation
- **Function**: Integrates newly extracted memory candidates into the agent's persistent vector graph.
- **Metrics Tracked**:
  - `memories_added`: Count of novel memory nodes persisted.
  - `contradictions_resolved`: Conflicting claims identified and updated via chronological state reconciliation.
  - `total_graph_nodes`: Cumulative long-term memory size.

---

### Stage 5: Quality Gate & Pruning
- **Function**: Applies a strict quality and novelty filter before final promotion.
- **Metrics Tracked**:
  - `candidates_promoted`: Memories passing importance and confidence thresholds (`>= 0.50`).
  - `candidates_removed`: Redundant or trivial candidates pruned.
  - `top_rejection_reason`: Dominant rejection cause (e.g. `duplicate_concept`, `low_importance`).

---

### Stage 6: SOP Skillification (`get_dream_skills`)
- **Function**: Compiles recurring, high-confidence consolidated patterns into Matt-Pocock compliant `SKILL.md` documents.
- **Artifact Security**:
  - Generates a SHA-256 `artifact_hash` for each candidate skill.
  - Leaves candidate in `pending_human_review` status until explicitly promoted via `resolve_dream_skill_proposal`.

---

### Stage 7: Morning Brief & Wake Context Generation
- **Function**: Synthesizes the daily narrative summary and produces the complete wake intelligence package.
- **Endpoint Payload (`get_wake_context`)**:
  ```json
  {
    "agent_id": "bd-team-workspace-nim-dreamcycle",
    "generated_at": "2026-08-25T04:00:51.176Z",
    "daily_digest": {
      "last_run_id": "8252e860-c222-47ff-8242-7e228c574646",
      "duration_ms": 14319,
      "memories_added": 9,
      "memories_pruned": 0,
      "summary_narrative": "Latest Dream Cycle consolidated 9 memories and pruned 0."
    },
    "active_constraints": [
      {
        "type": "error_pattern",
        "content": "redeploys that change commit hashes may not fix the actual issue if the root cause lies in unchecked preconditions",
        "importance": 0.5,
        "confidence": 0.5
      },
      {
        "type": "rule",
        "content": "always check memory for prior hits before starting extraction to confirm genuinely new signals",
        "importance": 0.5,
        "confidence": 0.5
      }
    ],
    "prompt_injection_snippet": "# Dream Cycle Wake Intelligence...\n\n## Active constraints\n..."
  }
  ```

---

## 3. The x402 Micropayment Negotiation Protocol

HyperMove MCP implements an on-chain x402 paywall for confidential Dream runs:

```mermaid
sequenceDiagram
    autonumber
    participant Agent as OpenX Portal / Gateway
    participant MCP as HyperMove MCP Gateway
    participant XRPL as XRPL Testnet Ledger
    participant Payee as HyperMove Merchant Wallet

    Agent->>MCP: POST /api/mcp tools/call start_dream
    MCP-->>Agent: JSON-RPC Error -32402 (payment_required)<br/>{quoteId, amount: "0.05", currency: "RLUSD", nonce, merchant}
    
    Note over Agent: Gateway resolves quote & signs XRPL Tx<br/>MemoType: "x402/nonce"<br/>MemoData: hex(nonce)
    
    Agent->>XRPL: Submit Payment (0.05 RLUSD -> Payee)
    XRPL-->>Agent: txHash (tesSUCCESS, validated=true)
    
    Agent->>MCP: POST /api/mcp tools/call start_dream<br/>Headers: X-Payment: txHash, X-Payment-Quote-Id: quoteId
    MCP->>XRPL: Verify Tx, Memo Nonce, Amount & Payee
    XRPL-->>MCP: Validated Proof Confirmed
    MCP-->>Agent: { status: "started", run_id: "8252e860-..." }
```

### Critical Payment Rules
1. **Quote Binding**: The payment transaction must include an XRPL `Memo` where `MemoType` is hex-encoded `x402/nonce` and `MemoData` is the hex-encoded `nonce` from the challenge.
2. **Replay Resistance**: Each quote has a unique UUID and cryptographic nonce; reusing a prior transaction hash is rejected server-side.
3. **Session Reuse**: Once settled, the active paid session remains valid for subsequent calls within the epoch, eliminating redundant per-call fees.
