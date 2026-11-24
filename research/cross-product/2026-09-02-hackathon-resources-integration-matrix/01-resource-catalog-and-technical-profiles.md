# Resource Catalog & Technical Profiles

**Session**: `2026-09-02-hackathon-resources-integration-matrix`  
**Source**: [`/Users/phamdat/Downloads/Hackathon-Resources.md`](file:///Users/phamdat/Downloads/Hackathon-Resources.md)  

---

## 1. Resource Categorization

The hackathon resources cover the 7 foundational pillars of autonomous agent development:

```mermaid
mindmap
  root((Agentic AI Toolkit))
    Models & Inference
      Groq LPU Hardware
      Ultra-low Latency
      Structured JSON Mode
    Agentic Orchestration
      LangChain
      LangGraph State Machines
      Human-in-the-Loop
    Memory & Vector Stores
      Chroma Local-first
      Weaviate Hybrid Search
      Pinecone Serverless
    Web Access & Ingestion
      Tavily AI Search
      LlamaIndex & LlamaParse
    Frontend & Prototyping
      Streamlit Dashboards
      Chainlit Step Traces
    Deployment & Cloud
      Vercel Edge Functions
      Railway Container Hosting
```

---

## 2. Technical Profile Breakdown

### A. Groq (Models & Inference)
- **Core Strengths**: Custom LPU (Language Processing Unit) architecture delivering 200–800+ tokens/sec, time-to-first-token (TTFT) < 100ms.
- **Model Support**: Llama 3.3 70B, Llama 3.1 8B, DeepSeek, Whisper v3, Llama 3.2 Vision.
- **Key Capability for Us**: Fast structured JSON schema completion (`response_format: { type: "json_object" }`), eliminating prompt truncation and parse errors in batch extraction jobs.

### B. LangGraph (Multi-Agent State Graph)
- **Core Strengths**: Stateful, cyclic graph orchestration supporting cycles, checkpoints, conditional branching, time-travel debugging, and multi-agent roles.
- **Key Capability for Us**: Transforms linear single-turn agent prompts into iterative research-audit-refine loops with explicit termination boundaries.

### C. Chroma / Weaviate / Pinecone (Memory & Vector Stores)
- **Chroma**: Embedded, local-first in-memory / SQLite vector database with zero server management. Ideal for local agent harness memory and test runs.
- **Weaviate**: Open-source vector engine supporting native hybrid search (combining BM25 keyword matching with dense HNSW vector similarity).
- **Pinecone**: Production-grade managed serverless vector store with metadata filtering and namespaces.

### D. Tavily (Agent-Native Search Engine)
- **Core Strengths**: Built specifically for LLMs and autonomous agents. Returns clean markdown/text content stripped of ads, cookie banners, and bot-blockers, with ranked relevance scores and source provenance.
- **Key Capability for Us**: Replaces fragile HTML scrapers and generic search APIs with direct structured research context.

### E. LlamaIndex & LlamaParse (Document Ingestion)
- **Core Strengths**: State-of-the-art multimodal parsing for complex PDFs, financial sheets, multi-column research papers, and tables into markdown.
- **Key Capability for Us**: Converts raw ingest whitepapers into structured markdown chunks preserving tables and headers.

### F. Chainlit & Streamlit (Frontend & Rapid Prototyping)
- **Chainlit**: Python UI with native support for step-by-step agent traces, intermediate tool-call visualization, prompt inspection, and user feedback buttons.
- **Streamlit**: Fast Python UI for interactive metric dashboards, spend monitors, and dataset exploration.

### G. Railway & Vercel (Deployment & Hosting)
- **Vercel**: Serverless edge deployment for Next.js web applications with automatic previews and global CDN.
- **Railway**: Developer-friendly cloud platform for Docker containers, long-running Node/Python services, managed PostgreSQL/Redis databases, and private networking.
