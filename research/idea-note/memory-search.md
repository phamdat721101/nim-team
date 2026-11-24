# Product Requirements Document (PRD)

**System Name:** Universal Hierarchical Memory & Agent Team Orchestration Architecture (HyperMem)

**Target Audience:** Autonomous Coding Agents, Multi-Agent Swarms, Developer Tooling (MCP)

**Status:** Ready for Implementation

---

## 1. Problem Statement & System Architecture

### 1.1 Core Failure Modes Solved

* **Context Bloat & Attention Collapse:** Unstructured logs and conversation traces inflate context windows past 30k+ tokens, inducing "Lost in the Middle" attention degradation, slowing Time-to-First-Token (TTFT), and compounding inference costs.
* **Cross-Repository Memory Pollution:** Agents operating across multiple workspaces leak repo-specific configuration details (e.g., ports, frameworks, database schemas) into global configuration stores.
* **Multi-Model Behavioral Variance:** Mixing frontier models (GPT-4o, Claude 3.5 Sonnet) with small local models (3B–8B) or decentralized enclaves (0G Compute TEE) creates inconsistent JSON schemas, unhandled errors, and divergent execution qualities.

### 1.2 Unified System Topology

```
┌────────────────────────────────────────────────────────────────────────┐
│             GLOBAL BRAIN LAYER (~/.agent/global_memory.md)             │
│   • Developer Persona & Global Style    • Tool Execution Policies      │
│   • Global Orchestrator & Dispatcher    • Model Capability Adapters    │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ (Workspace Boundary Isolation)
┌───────────────────────────────────▼────────────────────────────────────┐
│              WORKSPACE MEMORY LAYER (<repo>/.agent/)                   │
│  ┌─────────────────────────┐           ┌────────────────────────────┐  │
│  │ MEMORY.md (L1 Cache)    │           │ ARCHIVE.md (L2 Store)      │  │
│  │ • Curated Invariants    │           │ • Task Changelogs          │  │
│  │ • Active Scratchpad     │           │ • Post-Mortems & PR Diffs  │  │
│  └────────────┬────────────┘           └─────────────┬──────────────┘  │
│               │ (Auto-Compactor Engine)              │                 │
│               └───────────────────┬──────────────────┘                 │
│                                   ▼                                    │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │ Embedded Local Vector & Artifact Store (.agent/memory.db)        │  │
│  │ • Header-Aware Chunk Index     • SQLite-vec / BM25 Hybrid        │  │
│  │ • Artifact Pointers (NVMe)     • Zero-External DB In-Process     │  │
│  └──────────────────────────────────────────────────────────────────┘  │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ (MCP / IPC Transport)
┌───────────────────────────────────▼────────────────────────────────────┐
│                    MULTI-MODEL EXECUTION RUNTIME                       │
│  ┌───────────────────────┐ ┌──────────────────────┐ ┌───────────────┐  │
│  │ Frontier APIs (Cloud) │ │ 0G Compute (TEE ML)  │ │ Local Models  │  │
│  │ Reasoning / Complex   │ │ Confidential Memory  │ │ 3B Small Task │  │
│  │ Architectural Shifts  │ │ Verification Relay   │ │ Fast Scratch  │  │
│  └───────────────────────┘ └──────────────────────┘ └───────────────┘  │
└────────────────────────────────────────────────────────────────────────┘

```

---

## 2. Component 1: Workspace Memory & Lesson File Specification

### 2.1 Workspace Directory Structure

Every repository workspace must maintain an isolated `.agent/` directory:

```
<repo-root>/
└── .agent/
    ├── MEMORY.md            # Primary L1 cache (Hard budget: ≤ 800 tokens, auto-loaded)
    ├── ARCHIVE.md           # L2 historical logs (Append-only, queried on demand)
    ├── rules/               # Modular deep-dive invariants (Loaded on-demand)
    │   ├── architecture.md  # System design, data flow, state machines
    │   ├── gotchas.md       # Known bug patterns, fragile dependencies, workarounds
    │   └── lessons.md       # Historical post-mortems and test edge cases
    ├── artifacts/           # Raw tool outputs, AST graphs, big text dumps
    │   └── .gitkeep
    └── memory.db            # Embedded SQLite-vec index (Ignored in .gitignore)

```

### 2.2 Memory File Formats & Token Budgets

#### `MEMORY.md` (System Prompt Injected)

```markdown
# Repository Memory Index

## Curated Invariants
<!-- Hard Rule: Maximum 10 items. Keep under 500 tokens. Always active. -->
- Core: Event-driven architecture with NATS JetStream and Go.
- Database: All ledger tables require UUIDv7 primary keys and idempotency tokens.
- Security: Never expose raw private keys; use KMS signing interfaces.
- Testing: Run integration suite via `make test-integration` (Docker required).

## Active Scratchpad
<!-- Ephemeral working state for the active task. Flushed on completion. -->
- Goal: Fix race condition during token rotation in `auth/service.go`.
- Current State: Identified mutex deadlock when token expires concurrently.
- Next Action: Implement distributed redlock pattern on session key.

## Topic Index
<!-- Pointer paths for on-demand tool loading -->
- Architecture: `.agent/rules/architecture.md`
- Gotchas: `.agent/rules/gotchas.md`
- Past Bugs: `.agent/rules/lessons.md`

```

### 2.3 Compaction Cycle State Machine (Pattern B)

```
[Agent Completes Subtask] ──► Write temporary observations to "Active Scratchpad"
                                           │
                                           ▼
[Compaction Trigger Check] ──► Token count > 800 OR Task status marked "[x] Done"
                                           │
                                           ▼
[Compactor Engine Execution]
   ├── 1. Distill Scratchpad: Extract permanent facts -> Append to "Curated Invariants"
   ├── 2. Invariant Pruning: Deduplicate & supersede outdated rules
   ├── 3. Historical Record: Write 3-line structured summary -> Append to ARCHIVE.md
   └── 4. Reset Scratchpad: Reinitialize blank "Active Scratchpad" template
                                           │
                                           ▼
[Atomic Write] ──────────────► Replaces MEMORY.md on disk safely

```

#### Compaction Engine JSON Schema

The background compactor model must output strict JSON matching this schema:

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "MemoryCompactionOutput",
  "type": "object",
  "properties": {
    "updated_invariants": {
      "type": "array",
      "items": { "type": "string" },
      "description": "Clean, deduplicated list of active project invariants (max 10)."
    },
    "archive_entry": {
      "type": "object",
      "properties": {
        "date": { "type": "string" },
        "task_name": { "type": "string" },
        "root_cause": { "type": "string" },
        "resolution": { "type": "string" },
        "modified_files": { "type": "array", "items": { "type": "string" } }
      },
      "required": ["date", "task_name", "root_cause", "resolution"]
    },
    "reset_scratchpad": {
      "type": "string",
      "description": "Initial state or next pending subtask description."
    }
  },
  "required": ["updated_invariants", "archive_entry", "reset_scratchpad"]
}

```

---

## 3. Component 2: Memory Indexing, Vector Search & Artifact Pointers

### 3.1 Pointer-Based Context Management (Handling Large Raw Text)

When an agent encounters large compiler logs, database dumps, or file diffs (>1,000 tokens), it must **never** pipe the raw payload directly into conversation context.

```
[Raw Tool Output (50,000 Tokens)]
                │
                ▼
[Write to Local NVMe Disk] ──────────► `.agent/artifacts/trace_run_492.log`
                │
                ▼
[Generate Semantic Summary Handle] ──► `artifact://trace_run_492` (Size: 120KB)
                │
                ▼
[Inject Pointer into Context (30 Tokens)]
"Command `cargo test` failed with 14 errors.
 Output saved to artifact://trace_run_492.
 Use `inspect_artifact` or `grep_artifact` to examine specific failure slices."

```

### 3.2 Header-Aware Markdown Semantic Chunker

To prevent breaking structured markdown and code blocks across arbitrary token cuts:

```
Chunk Boundary Detection Rules:
1. Primary Splitter: Split on Level 2 (`## `) and Level 3 (`### `) Markdown headers.
2. Context Retention: Prepend file path + parent header hierarchy to chunk payload.
   Format: `[Source: {file_path} > {H2_Title} > {H3_Title}]\n{Chunk_Body}`
3. Token Window: Min 80 tokens, Max 450 tokens. Chunks exceeding 450 tokens are split
   at paragraph boundaries (`\n\n`), retaining the parent header prefix.

```

### 3.3 Zero-External-DB Hybrid Retrieval Engine

* **Storage Engine:** Embedded `SQLite` utilizing the `sqlite-vec` extension and `FTS5` full-text search. Zero standalone daemons or external API dependencies.
* **Embedding Model:** Local CPU inference via `FastEmbed` / ONNX Runtime running `BAAI/bge-small-en-v1.5` (384 dimensions, ~15ms latency).

```
┌────────────────────────────────────────────────────────────────────────┐
│                        HYBRID SEARCH PIPELINE                          │
├────────────────────────────────────────────────────────────────────────┤
│ 1. Vector Search: Dense embedding cosine distance for semantic intent  │
│ 2. BM25 Search: Sparse keyword match on exact symbols/variable names   │
│ 3. Rank Merging: Reciprocal Rank Fusion (RRF)                          │
└────────────────────────────────────────────────────────────────────────┘

```

$$\text{RRF\_Score}(d) = \sum_{m \in \{\text{vector}, \text{bm25}\}} \frac{1}{60 + \text{Rank}_m(d)}$$

#### Model Context Protocol (MCP) Tool Specifications

```typescript
// MCP Tool 1: Semantic & Keyword Search over Workspace Knowledge
interface SearchRepoKnowledge {
  name: "search_repo_knowledge";
  description: "Search archived tasks, gotchas, architecture rules, and lessons.";
  parameters: {
    query: string; // The semantic concept, error string, or symbol name
    category?: "architecture" | "gotchas" | "lessons" | "archive";
    top_k?: number; // Default 3, max 10
  };
}

// MCP Tool 2: Targeted Inspection of Heavy Artifacts
interface InspectArtifactSlice {
  name: "inspect_artifact_slice";
  description: "Read specific line ranges or grep patterns from heavy stored logs.";
  parameters: {
    artifact_uri: string; // e.g., "artifact://trace_run_492"
    grep_pattern?: string; // Optional regex to filter output lines
    line_start?: number;  // Starting line offset
    line_limit?: number;  // Max lines to return (default 50)
  };
}

```

---

## 4. Component 3: Global Brain & Multi-Agent Team Orchestration

### 4.1 Global vs. Workspace Namespace Isolation

| Dimension | Global Brain (`~/.agent/global_memory.md`) | Workspace Layer (`<repo>/.agent/MEMORY.md`) |
| --- | --- | --- |
| **Scope** | Cross-workspace developer identity & conventions. | Single Git repository / workspace root. |
| **Allowed Data** | Code style, indentation, shell tool preferences, safety flags. | Framework versions, schemas, route signatures, task history. |
| **Forbidden Data** | Specific file paths, database ports, environment secrets. | User's personal preferences or unrelated workspace details. |
| **Isolation Barrier** | Read-only in sub-agent sessions; never modified by workspace tasks. | Read/Write per repository; strictly scoped to `git rev-parse`. |

```markdown
<!-- Structure of ~/.agent/global_memory.md -->
# Global Developer Identity & Policies

## Behavioral Constraints
- Communication: Direct, technical, and concise. No conversational boilerplate.
- File Modifications: Always generate unified diffs; never hallucinate imports.
- Default Stack Preferences: TypeScript (strict), Rust (2024 edition), Go (1.23+).

## Global Safety Rules
- Prohibit running `rm -rf` without explicit approval.
- Block unencrypted secret commits (.env, *.pem, id_rsa).

```

### 4.2 Multi-Model Behavioral Normalization

To ensure identical execution standards across frontier models, local 3B models, and 0G Compute TEE endpoints:

```
┌────────────────────────────────────────────────────────────────────────┐
│                   MULTI-MODEL ADAPTATION LAYER                         │
├────────────────────────────────┬───────────────────────────────────────┤
│ Tier 1: Frontier Models        │ Zero-Shot JSON Mode: Direct structured │
│ (Claude Sonnet / GPT-4o)       │ output with complex schema checks.    │
├────────────────────────────────┼───────────────────────────────────────┤
│ Tier 2: 0G Compute TEE Models  │ Hardware-Attested Execution: Output is │
│ (DeepSeek-R1 / Llama-3-70B)    │ signed in enclave with TeeTLS receipt.│
├────────────────────────────────┼───────────────────────────────────────┤
│ Tier 3: Local Small Models     │ GBNF / Outlines Grammar Constrained:   │
│ (3B–8B Local SLMs)             │ Enforces valid JSON tokens at logits   │
│                                │ level with mandatory few-shot context.│
└────────────────────────────────┴───────────────────────────────────────┘

```

```
[Agent Team Task Request]
           │
           ▼
[Global Orchestrator: Complexity Classifier]
   ├── Architectural Shift / Core Refactor ──► Frontier Model (Zero-Shot JSON)
   ├── Confidential Verification / Audit   ──► 0G Compute TEE (Hardware Proof)
   └── Sub-Task Extraction / Linting       ──► Local 3B + GBNF Grammar Engine

```

### 4.3 Swarm State Management: Shared Blackboard Pattern

For multi-agent teams (e.g., Planner $\to$ Coder $\to$ Reviewer), memory is managed via an in-memory transactional blackboard:

```json
{
  "swarm_session_id": "sw_98412",
  "workspace_root": "/home/dev/projects/payment-engine",
  "active_agent": "ReviewerAgent",
  "shared_state": {
    "task_goal": "Migrate auth token rotation to distributed locks",
    "status": "IN_REVIEW",
    "active_artifacts": {
      "code_diff": "artifact://diff_pr_104.patch",
      "test_trace": "artifact://test_run_991.log"
    }
  },
  "agent_scratchpads": {
    "PlannerAgent": { "status": "COMPLETED", "summary": "Identified deadlock in auth/service.go" },
    "CoderAgent": { "status": "COMPLETED", "summary": "Applied redlock pattern across lines 140-182" },
    "ReviewerAgent": { "status": "RUNNING", "summary": "Verifying edge cases on Redis timeout" }
  }
}

```

---

## 5. Implementation Roadmap & Verification Metrics

### 5.1 Phased Execution Timeline

```
┌────────────────────────────────────────────────────────────────────────┐
│ IMPLEMENTATION PHASES                                                  │
├────────────────────────────────────────────────────────────────────────┤
│ Phase 1: Workspace Standards & Compaction Engine (Weeks 1–2)           │
│ • Implement `.agent/` folder structure & Markdown parser.              │
│ • Build the Pattern B compaction script (Python / TypeScript CLI).     │
│ • Integrate pre-commit and post-task compaction hooks.                 │
├────────────────────────────────────────────────────────────────────────┤
│ Phase 2: Embedded Vector Index & MCP Tool Server (Weeks 3–4)           │
│ • Embed `sqlite-vec` + `FastEmbed` for local hybrid search.            │
│ • Implement artifact pointer storage (`artifact://`) on local NVMe.   │
│ • Publish MCP tools (`search_repo_knowledge`, `inspect_artifact_slice`)│
├────────────────────────────────────────────────────────────────────────┤
│ Phase 3: Global Brain & Multi-Model Normalization (Weeks 5–6)          │
│ • Setup `~/.agent/global_memory.md` namespace barrier.                 │
│ • Implement GBNF grammar constraints for local 3B extraction.          │
│ • Integrate 0G Compute TEE adapter for verifiable background auditing. │
└────────────────────────────────────────────────────────────────────────┘

```

### 5.2 Key Performance Indicators (Target Quality Benchmarks)

| Metric | Baseline (Raw Context) | Target Benchmark (HyperMem) | Verification Method |
| --- | --- | --- | --- |
| **System Prompt Token Load** | 12,000–45,000 tokens | **$\le$ 800 tokens** | Automated token counter on agent init. |
| **Cross-Repo Context Bleed** | ~18% cross-leakage | **0.0% (Strict zero bleed)** | Isolation unit test across 5 disjoint repos. |
| **Retrieval Latency (Local)** | 2,500ms (API vector search) | **< 35ms** | Benchmark test on 5,000 markdown chunks. |
| **Schema Invalidation Errors** | ~15% on small models | **< 0.5%** | GBNF-constrained JSON parser test. |
| **Context Compaction Ratio** | 1:1 (No compression) | **$\ge$ 15:1 compression** | Ratio of raw trace tokens to archive summaries. |