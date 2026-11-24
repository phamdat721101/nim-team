# Connected Projects Solution Mapping

**Session**: `2026-09-02-hackathon-resources-integration-matrix`  
**Focus**: Precise mapping of hackathon resources to our 8 connected workspaces  

---

## 1. Multi-Project Architecture Matrix

| Connected Workspace | Current State & Bottlenecks | Hackathon Resource Applied | Concrete Solution Architecture |
| :--- | :--- | :--- | :--- |
| **`hypermove/hypermove-app`** | Dream Cycle extraction suffers `parse_error` and `truncated_no_match`; slow cluster extraction. | **Groq LPU API + Weaviate** | Replace extraction LLM with Groq's `llama-3.3-70b-versatile` with JSON schema enforcement. Use Weaviate for memory clustering and vector search. |
| **`openx/openx-deep-research-analyst`** | Single-script research generation; fragile web access; manual audit triggering. | **LangGraph + Tavily + Chainlit** | Structure research pipeline into a 5-node cyclic LangGraph with Tavily search, verified by OpenX Auditor, with Chainlit interactive UI. |
| **`pqd/nim-skill`** | Local memory search is purely sparse BM25 keyword matching (`nim-search`). | **Chroma Vector DB** | Build hybrid dense+sparse recall in `nim-skill search`, combining BM25 keyword ranking with local Chroma embeddings for `.nim/lessons.jsonl`. |
| **`biz-team/bd-team`** | Ingesting large PDF whitepapers (`_ingest/`) requires manual summarization. | **LlamaIndex / LlamaParse + Streamlit** | Use LlamaParse to convert PDF whitepapers into research sessions; build Streamlit dashboard for token ROI and XRPL balances. |
| **`liventy/claude.workspace.engineer`** | Parsing multi-tab Excel spreadsheets and claim documents into Strapi CMS. | **LlamaParse + LangChain** | Parse complex insurance/banking documents into structured JSON entities for direct Strapi and Spring Boot ingestion. |
| **`openx/fhe-ai-context`** | Managing studio wallet credit rails and token caching strategies. | **Railway Cloud Hosting** | Deploy containerized FHE context gateway and studio wallet services with private PostgreSQL on Railway. |

---

## 2. Deep-Dive Solution Blueprints

### Blueprint 1: Fixing HyperMove MCP Dream Extraction via Groq
```mermaid
flowchart TD
    A["Raw Cluster Summary (<=200 tokens)"] --> B["Groq API Endpoint (llama-3.3-70b)"]
    B -->|Enforce response_format: json_object| C["Structured Insights JSON (<500ms)"]
    C --> D["extract.ts: parse validation passes (genuine: true)"]
    D --> E["candidates_extracted > 0 -> Memories Promoted"]
    E --> F["get_dream_stats: status = completed, memories_count > 0"]
```

#### Code Implementation in `hypermove-app/src/lib/mcp/dream/extract.ts`:
```ts
import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

async function extractClusterWithGroq(summary: string) {
  const completion = await groq.chat.completions.create({
    messages: [
      {
        role: 'system',
        content: 'You extract actionable insights from agent cluster summaries. Emit valid JSON matching the schema.',
      },
      { role: 'user', content: summary },
    ],
    model: 'llama-3.3-70b-versatile',
    response_format: { type: 'json_object' },
    temperature: 0.1,
    max_tokens: 1024,
  });
  return JSON.parse(completion.choices[0].message.content || '{}');
}
```

---

### Blueprint 2: LangGraph Cyclic Research Workflow for OpenX Analyst
```mermaid
stateDiagram-v2
    [*] --> QueryPlanner
    QueryPlanner --> WebRetriever: Generated Queries
    WebRetriever --> EvidenceSynthesizer: Tavily Markdown Results
    EvidenceSynthesizer --> AuditorGate: Draft Findings & Citations
    AuditorGate --> WebRetriever: Verification Gap / Missing Proof
    AuditorGate --> ReportCompiler: All Claims Audited (Score >= 0.85)
    ReportCompiler --> [*]: Markdown Deliverable
```

#### Node Structure in `openx/openx-deep-research-analyst/src/graph.ts`:
- **`QueryPlanner`**: Breaks research objective into 3–5 search queries.
- **`WebRetriever`**: Executes parallel searches via `tavily.search({ query, search_depth: "advanced" })`.
- **`EvidenceSynthesizer`**: Extracts citations, key facts, and conflicting claims.
- **`AuditorGate`**: Evaluates claim provenance against OpenX Gateway Auditor rules. If confidence < 85%, routes back to `WebRetriever` with targeted query deltas.
- **`ReportCompiler`**: Formats the final deliverable with executive takeaways and file tables.

---

### Blueprint 3: Hybrid Search in `nim-skill` (BM25 + Chroma)
- **Current `nim-skill search`**: Tokenized BM25 ranking (`src/search/bm25.ts`).
- **Enhanced Hybrid Search**:
  $$\text{Score}_{\text{hybrid}} = \alpha \cdot \text{Score}_{\text{BM25}} + (1 - \alpha) \cdot \text{Score}_{\text{Chroma}}$$
- **Benefit**: Retains exact error string matching (e.g. `ERR_PNPM_LOCKFILE_CONFIG_MISMATCH`) while adding semantic concept recall (e.g. "database connection leaking credentials").
