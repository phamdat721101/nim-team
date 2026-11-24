# 03 — Harness Engineering: Cross-Session Collaboration & Anti-Amnesia Architecture

## 🚀 Overview

The hardest problem in multi-agent engineering is **Context Rot & Cross-Session Amnesia**. When an agent finishes a task and a new agent (or session) begins, traditional systems either dump megabytes of noisy chat transcripts into context or start with zero memory, causing catastrophic repeated mistakes.

Modern agent harnesses solve this through structured state handoffs, deterministic failure pattern recall, and concurrency-controlled workspace governance.

---

## 📜 1. Immutable, Append-Only Working State Handoffs (`active_session.md`)

* 🛑 **The Failure Mode**:
  * An agent finishes an 8-hour task. The next agent starts in a fresh context, misinterprets the project status, undoes completed fixes, or re-attempts broken approaches.

* 🛠️ **The Harness Architecture**:
  * The harness maintains a durable, append-only file (`docs/state/active_session.md`).
  * At task completion, `nim-skill workspace handoff` appends a structured record containing:
    * `Goal`: Exact target of the completed session.
    * `Latest Output / Blocker`: Verified status, passing test metrics, or hard blocker details.
    * `Attempted Solutions`: Approaches tested and their concrete outcomes.
    * `Next Steps`: Unambiguous instructions for the next agent.
  * **Result**: The oncoming agent reads only the final snapshot (<500 tokens), instantly acquiring authoritative project ground truth.

---

## 🏷️ 2. Deterministic Failure-Pattern Lesson Stores (`.nim/lessons.jsonl`)

* 🛑 **The Failure Mode**:
  * An agent encounters an edge-case bug (e.g. malformed SSE header in Streamable HTTP, missing package override in `@scure/bip32`, or unmounted static mock data in admin UI).
  * The agent fixes it in session 1. In session 5, a different agent encounters a similar problem and writes the exact same broken code.

* 🛠️ **The Harness Architecture**:
  * When a failure is caught, the harness records an immutable entry in `.nim/lessons.jsonl`:
    ```json
    {
      "triggerShape": { "toolName": "Write", "pathGlob": "gateway/**/*.ts", "contentSignal": "sse-stream-parsing" },
      "whatWentWrong": "Parsed response directly as JSON when endpoint returned Streamable HTTP SSE.",
      "correctPattern": "Extract data: lines before calling JSON.parse.",
      "severity": "warning"
    }
    ```
  * Before any agent executes a tool, `nim-skill lessons check` evaluates the proposed action against historical trigger shapes using deterministic string/glob matching (**0 model tokens**).
  * If a match is found, the prior lesson is injected as an active constraint before the mistake can occur.

---

## 🔍 3. Local BM25 Deterministic Recall vs Vector Database Bloat

* 🛑 **The Failure Mode**:
  * External vector databases require embedding generation, network round-trips, and consume 15K–40K tokens per query to summarize semantic search hits.

* 🛠️ **The Harness Architecture**:
  * `nim-skill search` runs local, deterministic BM25 ranking across `.nim/agent-support-log.md` and `.nim/lessons.jsonl`.
  * Queries return relevant historical decisions, PRDs, and test verdicts in sub-milliseconds with **zero API cost and zero model token tax**.

---

## 🔒 4. Workspace Mutex & State Machine Governance (`WS-MUTEX`)

* 🛑 **The Failure Mode**:
  * In multi-agent or parallel subagent pipelines, two agents attempt to edit the same feature simultaneously, reopen closed goals, or create redundant duplicate files.

* 🛠️ **The Harness Architecture**:
  * **WS-MUTEX**: Enforces concurrency limits (`maxConcurrentActive: 1`), ensuring only one goal is marked active at a time.
  * **WS-NO-BACKTRACK**: Hard-blocks agents from reverting a `[Closed]` goal to `[Active]` unless an explicit `[Override: <reason>]` is provided.
  * **Existence Overlap Guard**: Analyzes proposed file paths against existing repository files, recommending `EXTEND` or `COMPOSE` over creating duplicate modules.

---

## 📊 5. Seam-Anchored Delivery Contracts (`deliver check`)

* 🛑 **The Failure Mode**:
  * Backend agent finishes an API and claims it works. Frontend agent takes over and finds missing CORS headers, incorrect JSON-RPC methods, or un-seeded database fixtures.

* 🛠️ **The Harness Architecture**:
  * `nim-skill deliver map` establishes a deterministic System Map of all seam boundaries.
  * `nim-skill deliver chaos` validates the 5 core edge threats (transport drops, schema mismatches, auth expiration, concurrent races, empty payloads) before the session ends.
  * `nim-skill deliver check` verifies pre-delivery contracts and records permanent cryptographic proof (tx hashes, SHA-256 container hashes, curl status codes) for the next agent.
