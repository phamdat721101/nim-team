# 01 — Deep Solution Analysis: AS-SCP Retrieval Architecture & Effective Data Schemas

> **Session:** 2026-09-19 · **Topic:** In-Depth Architectural Dissection, Input/Output Tool Contracts, and Data Schemas  
> **Source Document:** [`research/idea-note/search-agent.json`](../../idea-note/search-agent.json)  
> **Target Subsystem:** `nim-skill/src/search/` (Engineered for `nim-skill` v0.19.0)

---

## 1. The Core Dilemma: The Failure of Legacy Retrieval

### 1.1 The Pitfalls of `grep` and `cat` in Agentic Workflows

Traditional agent architectures rely heavily on executing bash-level `grep -rn <pattern>` followed by `cat <file>`. In real-world software engineering environments, this approach triggers three catastrophic failure modes:

1. **Context Window Rot & Unbounded Token Inflation**:
   - Running `grep` on common terms (e.g. `execute`, `handler`, `config`) regularly outputs 500 to 5,000 lines of text.
   - When an agent pipes this output or reads target files via `cat`, it injects 15,000 to 45,000 tokens into the prompt context.
   - This single action exhausts 30% to 50% of the active context window, causing prompt caching eviction and triggering "attention dilution" where the LLM loses track of system instructions and earlier constraints.
2. **Lexical Blindness & AST Ignorance**:
   - `grep` is completely blind to AST hierarchy, multi-line declarations, symbol scoping, and barrel re-exports (`export * from './service'`).
   - If a function declaration spans three lines or a type interface is defined across imports, `grep` retrieves disconnected fragments, prompting the agent to guess or hallucinate variable parameters.
3. **Caveman Query Degradation**:
   - Developers and agents default to keyword-stuffing ("caveman queries" like `auth error token`), bypassing architectural relationships, commit histories, and system invariants.

### 1.2 The Failure of Naive Single-Vector RAG

In response to `grep` bloat, many systems turned to vector databases (Chroma, Pinecone, pgvector). However, naive vector RAG creates a different, equally lethal set of problems for codebases:

1. **Information Compression Loss (The Embedding Pooling Bottleneck)**:
   - Chunking a 300-line file and encoding it into a single 1536-dimensional embedding compresses dozens of distinct interfaces, error cases, and dependencies into a lossy average vector.
2. **Failure on Precise Identifiers**:
   - Vector models excel at fuzzy semantic concepts ("user authentication logic") but fail catastrophically on exact symbols, error codes, SKUs, and configuration flags (e.g., `ERR_AUTH_EXPIRED_JWT_401`, `linea_estimateGas`, `k1=1.2`).
   - The vector search retrieves "semantically similar" documentation rather than the exact source of truth.
3. **The "Oracle Gap"**:
   - The Oracle Gap measures the performance difference between an agent given ground-truth files by an oracle versus an agent retrieving files via semantic search. On technical workspaces, naive vector RAG suffers an Oracle Gap of 9.8 to 14.5 points because semantic search retrieves distractor files that look relevant but lack the authoritative code seam.

---

## 2. The 5 Architectural Foundations of AS-SCP

The **Agentic Search Skill & Spec Compilation Pipeline (AS-SCP)** outlined in `search-agent.json` solves this by synthesizing five industry-proven patterns:

```
+---------------------------------------------------------------------------------------------------+
| THE 5 FOUNDATIONAL PILLARS OF AS-SCP                                                              |
+---------------------------------------------------------------------------------------------------+
|                                                                                                   |
|  1. Hornet Dev / Waterloo Dynamic Workspace Expansion                                            |
|     - Replaces chat-based payload dumping with Virtual File System (VFS) SERP mounting.           |
|     - Results are written to .nim/search_serp/{query_hash}/ and navigated via lightweight tools.  |
|                                                                                                   |
|  2. Mixbread 4-Tier Knowledge Harness & Late-Interaction Retrieval                                |
|     - Token-to-token similarity matrix computation (ColBERTv2 MaxSim) preserving fine tokens.     |
|     - Bridges the semantic gap without compressing documents into lossy single vectors.          |
|                                                                                                   |
|  3. Exa Token-Efficient Extraction Sub-200ms                                                      |
|     - Bounded micro-payloads: <= 40 tokens per candidate overview, <= 150 tokens per hydration.  |
|     - Deterministic sub-200ms execution prevents agent execution blocking.                        |
|                                                                                                   |
|  4. Glean / Monday.com Multi-Entity Enterprise Context Graph                                      |
|     - Ingests AST Symbols, Physical CodeFiles, Git PRs, and Tasks into a relational graph.        |
|     - Explores semantic connections via IMPLEMENTS, CALLS, DEPENDS_ON, and SUPERSEDES.            |
|                                                                                                   |
|  5. Intent Layers & Karpathy Markdown Repositories                                                |
|     - Translates raw requirements into structured, verifiable declarative intent statements.       |
|     - Compiles evidence into formal Spec Envelope contracts with zero hallucination.              |
|                                                                                                   |
+---------------------------------------------------------------------------------------------------+
```

---

## 3. The 4-Stage Retrieval & Compilation Pipeline

### Stage 1: Hybrid Ingestion & Relational Graph Construction
The repository is indexed across three parallel engines:
1. **Optimized BM25 Engine (Hornet Pattern)**:
   - Configured with Okapi parameters $k_1 = 1.2$, $b = 0.75$.
   - Dedicated tokenization indexing symbol identifiers, function signatures, error names, and file paths.
   - Provides deterministic, $O(1)$ lookup for exact tokens and symbols.
2. **Late-Interaction ColBERTv2 Engine (Mixbread Pattern)**:
   - Evaluates token-level embeddings between query tokens $Q = \{q_1, \dots, q_m\}$ and document tokens $D = \{d_1, \dots, d_n\}$.
   - Computes relevance via late-interaction MaxSim:
     $$\text{Score}(Q, D) = \sum_{i=1}^{m} \max_{j=1}^{n} (E(q_i) \cdot E(d_j)^T)$$
   - Retains granular word-level semantics without single-vector loss, resolving synonyms and user intent.
3. **Workspace Entity Graph Engine (Glean/Monday Pattern)**:
   - Builds an in-memory directed property graph where nodes represent entities (`CodeFile`, `Symbol`, `PR`, `JiraIssue`, `SlackDiscussion`, `Author`).
   - Edges represent verified structural relationships (`IMPLEMENTS`, `CALLS`, `DISCUSSED_IN`, `DEPRECATED_BY`, `OWNED_BY`).

### Stage 2: The Progressive 4-Tier Retrieval Loop

Rather than fetching everything in one shot, AS-SCP enforces a 4-tier progressive discovery funnel:

```
[ Tier 1: Overview Scan (search_overview) ]
  - Input: Declarative intent sentence + scope
  - Payload: <= 40 tokens/candidate (Title, ID, 1-line gist, URI)
  - Budget: 30 candidates * 40 tokens = 1,200 tokens total
       |
       v
[ Tier 2: Facet & Graph Filtering (traverse_context_graph) ]
  - In-memory traversal of IMPLEMENTS, CALLS, DEPENDS_ON edges
  - Prunes 30 candidates down to top 5-10 authoritative nodes
  - Budget: 0 prompt context tokens (in-memory execution)
       |
       v
[ Tier 3: Targeted Hydration (hydrate_spec_context) ]
  - Materializes AST signatures, interfaces, and bounded blocks
  - Payload: <= 150 tokens/candidate
  - Budget: 10 nodes * 150 tokens = 1,500 tokens total
       |
       v
[ Tier 4: Exact Coordinate Verification (verify_coordinate) ]
  - Bounded 20-line window read around exact line offsets
  - Validates local variable scopes before spec synthesis
```

**Total context footprint across the entire search cycle:**
$$\text{Total Tokens} = 1,200 \text{ (Tier 1)} + 0 \text{ (Tier 2)} + 1,500 \text{ (Tier 3)} + 500 \text{ (Tier 4)} = \mathbf{3,200 \text{ tokens}}$$
*(Compared to 25,000–45,000 tokens for traditional grep/cat dumps — an **87.2% context savings**).*

### Stage 3: Dynamic Workspace Mounting (Virtual File System SERP)

To completely protect the agent's prompt history from token pollution, AS-SCP introduces **VFS SERP**:
- When `search_overview` or `hydrate_spec_context` executes, search results are mounted as virtual files on disk under `.nim/search_serp/{query_hash}/`:
  ```
  .nim/search_serp/q_9a8f2e/
  ├── manifest.json            <-- Query metadata, timestamp, candidates count
  ├── candidates.tsv           <-- Ranked tabular overview (ID, score, path, gist)
  ├── graph_neighbors.json     <-- Traversed relational edges
  └── hydrated/                <-- Hydrated AST snippets
      ├── node_src_engine_ts.ts
      └── node_auth_verifier_ts.ts
  ```
- The agent explores results using standard file inspection tools (`ls`, `head -n 20`, `jq`) reading only the exact snippets required.

### Stage 4: Spec Compiler & Enforcer Gate

Once evidence nodes are hydrated and verified:
- The agent calls `compile_specification_artifact`.
- The compiler aggregates the structured evidence into a formal technical specification conforming to the **Spec Envelope Schema**.
- `nim-enforcer` intercepts the compilation, executing an AST visitor to verify that 100% of referenced symbols, function names, and file paths exist in the workspace codebase (0.00% symbol hallucination).

---

## 4. Agent Skill Tool Specifications: Inputs & Outputs

The upgraded `nim-search` agent skill exposes four focused primitives:

### Tool 1: `search_overview`
*Run wide hybrid retrieval across code and enterprise context. Returns top candidate summaries without full text.*

- **Input Parameters (`SearchOverviewInput`)**:
  ```typescript
  export interface SearchOverviewInput {
    /** A single concise declarative sentence describing the evidence needed (avoid caveman keywords). */
    declarative_intent: string;
    /** Search domain scope. */
    scope: 'codebase' | 'specs' | 'discussions' | 'all';
    /** Maximum number of candidate summaries to return (default: 30, max: 50). */
    top_k?: number;
    /** Minimum hybrid score threshold (0.0 to 1.0). */
    min_score?: number;
  }
  ```
- **Output Return (`SearchOverviewOutput`)**:
  ```typescript
  export interface SearchOverviewOutput {
    query_hash: string;
    total_candidates: number;
    vfs_serp_path: string;
    candidates: Array<{
      entity_id: string;
      entity_type: 'CodeFile' | 'Symbol' | 'PR' | 'JiraIssue' | 'Doc';
      title: string;
      uri: string;
      gist: string; // Exactly <= 40 tokens
      score: number;
      token_cost: number;
    }>;
  }
  ```

### Tool 2: `traverse_context_graph`
*Traverse relational connections between code symbols, specifications, tickets, and owners.*

- **Input Parameters (`TraverseContextGraphInput`)**:
  ```typescript
  export interface TraverseContextGraphInput {
    /** Origin node identifier obtained from search_overview. */
    origin_node_id: string;
    /** Type of relationship edge to traverse. */
    relationship_type: 'IMPLEMENTS' | 'CALLS' | 'DEPENDS_ON' | 'SUPERSEDES' | 'DISCUSSED_IN' | 'OWNED_BY';
    /** Traversal depth (default: 1, max: 3). */
    max_depth?: number;
  }
  ```
- **Output Return (`TraverseContextGraphOutput`)**:
  ```typescript
  export interface TraverseContextGraphOutput {
    origin_node_id: string;
    traversed_edges: Array<{
      target_node_id: string;
      target_type: string;
      target_uri: string;
      relationship: string;
      summary: string;
      confidence_weight: number;
    }>;
  }
  ```

### Tool 3: `hydrate_spec_context`
*Materialize bounded snippets and type definitions for filtered node IDs directly into the workspace VFS.*

- **Input Parameters (`HydrateSpecContextInput`)**:
  ```typescript
  export interface HydrateSpecContextInput {
    /** Array of filtered candidate node IDs to hydrate (max 10). */
    node_ids: string[];
    /** Granularity of snippet extraction. */
    extraction_granularity: 'signatures_only' | 'full_block' | 'dependencies_table';
  }
  ```
- **Output Return (`HydrateSpecContextOutput`)**:
  ```typescript
  export interface HydrateSpecContextOutput {
    vfs_hydrated_dir: string;
    hydrated_nodes: Array<{
      node_id: string;
      uri: string;
      symbol_name?: string;
      line_start: number;
      line_end: number;
      vfs_file_path: string;
      snippet: string; // Exactly <= 150 tokens
      token_count: number;
    }>;
    total_tokens_consumed: number;
  }
  ```

### Tool 4: `compile_specification_artifact`
*Compile verified evidence into a final structured specification file conforming to Spec Envelope Schema.*

- **Input Parameters (`CompileSpecificationArtifactInput`)**:
  ```typescript
  export interface CompileSpecificationArtifactInput {
    spec_title: string;
    structured_content: SpecEnvelope;
  }
  ```
- **Output Return (`CompileSpecificationArtifactOutput`)**:
  ```typescript
  export interface CompileSpecificationArtifactOutput {
    spec_id: string;
    markdown_path: string;
    json_path: string;
    verification_status: 'PASS' | 'HEALED' | 'FAILED';
    verified_symbol_count: number;
    hallucinated_symbols: string[];
  }
  ```

---

## 5. Formal Data Schemas

### 5.1 Relational Graph Entity & Edge Schemas

```typescript
export interface GraphNode {
  id: string; // e.g., "sym::src/search/bm25.ts::scoreBm25" or "file::src/search/bm25.ts"
  type: 'CodeFile' | 'Symbol' | 'PR' | 'JiraIssue' | 'SlackDiscussion' | 'Author';
  name: string;
  uri: string;
  ast_metadata?: {
    kind: 'class' | 'interface' | 'function' | 'type' | 'variable';
    line_start: number;
    line_end: number;
    is_exported: boolean;
    cyclomatic_complexity?: number;
  };
  digest_sha256: string;
  last_modified: string;
}

export interface GraphEdge {
  source_id: string;
  target_id: string;
  relationship: 'IMPLEMENTS' | 'CALLS' | 'DEPENDS_ON' | 'SUPERSEDES' | 'DISCUSSED_IN' | 'OWNED_BY';
  metadata?: {
    confidence: number;
    created_at: string;
    git_commit?: string;
  };
}
```

### 5.2 The Spec Envelope Schema (JSON Schema Draft 2020-12)

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "SpecEnvelope",
  "type": "object",
  "required": [
    "spec_id",
    "feature_name",
    "dependencies",
    "architecture",
    "data_contracts",
    "test_criteria"
  ],
  "properties": {
    "spec_id": {
      "type": "string",
      "pattern": "^SPEC-[0-9]{4}-[0-9]{4,6}$",
      "example": "SPEC-2026-0919"
    },
    "feature_name": {
      "type": "string",
      "minLength": 5
    },
    "source_evidence": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["source_uri", "entity_id", "hash"],
        "properties": {
          "source_uri": { "type": "string" },
          "entity_id": { "type": "string" },
          "hash": { "type": "string" }
        }
      }
    },
    "dependencies": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["package_or_module", "symbol", "file_location"],
        "properties": {
          "package_or_module": { "type": "string" },
          "symbol": { "type": "string" },
          "file_location": { "type": "string" }
        }
      }
    },
    "architecture": {
      "type": "object",
      "required": ["pattern", "isolation_boundaries", "execution_flow"],
      "properties": {
        "pattern": { "type": "string" },
        "isolation_boundaries": { "type": "string" },
        "execution_flow": {
          "type": "array",
          "items": { "type": "string" }
        }
      }
    },
    "data_contracts": {
      "type": "object",
      "required": ["inputs", "outputs", "error_states"],
      "properties": {
        "inputs": { "type": "object" },
        "outputs": { "type": "object" },
        "error_states": {
          "type": "array",
          "items": { "type": "string" }
        }
      }
    },
    "test_criteria": {
      "type": "array",
      "minItems": 1,
      "items": { "type": "string" }
    }
  }
}
```

---

## 6. How this Directly Upgrades `nim-skill`'s Current `src/search/`

The current implementation in `nim-skill/src/search/` consists of:
- `bm25.ts`: In-memory BM25 tokenizer and corpus stats.
- `chunk.ts`: Markdown header and table row chunker (`MemoryChunk`).
- `index.ts`: On-the-fly chunking and scoring via `createSearchHelper()`.
- `types.ts`: Basic search interfaces.

**The AS-SCP upgrade elevates this architecture:**
1. **From Transient In-Memory to Persistent AST Index**:
   - Instead of re-parsing and re-tokenizing files on every invocation of `searchFiles()`, an incremental indexer maintains `.nim/index/search_index.json` with pre-computed BM25 frequencies and AST symbol boundaries.
2. **From Flat Text Chunk Dumps to Bounded VFS SERP**:
   - Instead of returning full chunk bodies (`chunkText` with up to 450 tokens each) directly in the CLI/helper payload, search queries write structured SERP artifacts to `.nim/search_serp/{hash}/` and return lightweight 40-token candidate summaries.
3. **From Keyword Matcher to Relational Grounding**:
   - Connects `nim-search` with `nim-workspace`'s symbol discovery and `nim-architect`'s AST depth visitor, ensuring that search queries can traverse call graphs and dependency seams.
4. **Zero-Network Invariant Preserved**:
   - The BM25 indexer, AST graph builder, VFS mounting engine, and Spec Envelope validator run 100% locally with zero external network or hosted API requirements.
