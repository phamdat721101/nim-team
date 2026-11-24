# Implementation Blueprints & Delivery Contract

**Session**: `2026-09-02-hackathon-resources-integration-matrix`  
**Focus**: Step-by-step implementation recipes, environment bindings, and delivery contract  

---

## 1. Step-by-Step Implementation Recipes

### Recipe 1: Groq Fast Extraction in `hypermove-app`
1. Install SDK: `pnpm add groq-sdk` in `hypermove-app`.
2. Configure `.env`: `GROQ_API_KEY=gsk_...`.
3. Update `src/lib/mcp/dream/extract.ts` to call Groq with `response_format: { type: "json_object" }`.
4. Run validation: `pnpm test tests/mcp-dream-cycle.test.ts`.

### Recipe 2: Tavily + LangGraph in `openx-deep-research-analyst`
1. Install SDKs: `npm install @langchain/langgraph @langchain/core @tavily/core` in `openx-deep-research-analyst`.
2. Set `.env`: `TAVILY_API_KEY=tvly-...`.
3. Create `src/services/tavilySearch.ts` returning structured search chunks.
4. Implement `src/research/stateGraph.ts` connecting `QueryPlanner` -> `WebRetriever` -> `AuditorGate`.

### Recipe 3: Local Chroma Vector Memory in `pqd/nim-skill`
1. Install: `npm install chromadb` as an optional dependency in `nim-skill`.
2. Implement `src/search/hybrid.ts` wrapping local Chroma collection for `.nim/lessons.jsonl` and `.nim/agent-support-log.md`.
3. Expose via CLI: `nim-skill search --hybrid "memory leakage in database"`.

### Recipe 4: LlamaParse Ingest Pipeline in `bd-team`
1. Install: `pip3 install llama-parse llama-index-core` in python tools.
2. Create `tools/parse-ingest.py` to parse whitepapers in `_ingest/` into clean numbered research markdown files under `research/`.

---

## 2. Nim-Deliver Contract Specification

Saved in `.nim/deliver/hackathon-resources-integration-contract.json`:

```json
{
  "contract_version": "1.0.0",
  "name": "hackathon-resources-integration",
  "description": "Cross-project integration contract mapping Groq, LangGraph, Chroma, Tavily, and LlamaIndex to our 8 workspaces",
  "secrets": [
    { "key": "GROQ_API_KEY", "binding": "Groq LPU high-speed inference API key" },
    { "key": "TAVILY_API_KEY", "binding": "Tavily AI-native search API key" },
    { "key": "LLAMA_CLOUD_API_KEY", "binding": "LlamaParse multimodal document parsing key" }
  ],
  "tls": [
    { "host": "api.groq.com", "ssl": true, "verification": "provider-endpoint" },
    { "host": "api.tavily.com", "ssl": true, "verification": "provider-endpoint" },
    { "host": "api.cloud.llamaindex.ai", "ssl": true, "verification": "provider-endpoint" }
  ],
  "evidence": [
    {
      "type": "resource_catalog",
      "source_file": "/Users/phamdat/Downloads/Hackathon-Resources.md",
      "total_resources": 11,
      "categories": 7
    },
    {
      "type": "mapped_workspaces",
      "count": 8,
      "workspaces": [
        "bd-team",
        "openx-deep-research-analyst",
        "hypermove-app",
        "nim-skill",
        "liventy",
        "fhe-ai-context",
        "overguild_page",
        "a-plus"
      ]
    }
  ]
}
```
