# Chroma Vector Engine & Hybrid Indexing for Agent Memory

**Session**: `2026-09-02-langchain-chroma-agent-memory-architecture`  
**Focus**: Chroma architecture, local embedding providers, collection schemas, metadata filtering, and performance  

---

## 1. Why Chroma for Local-First Agent Memory?

**Chroma** is an AI-native, open-source vector database built specifically for developer velocity, offline testing, and embedded agent workflows:
1. **Zero Infrastructure Burden**: Runs embedded in-process (`chromadb.PersistentClient(path="./.chroma")` or in-memory) without requiring Docker or cloud infrastructure.
2. **Deterministic Metadata Filtering**: Executes exact boolean metadata filtering (`$and`, `$or`, `$eq`, `$in`, `$gt`) alongside HNSW cosine / L2 vector queries.
3. **Pluggable Embedding Pipelines**: Supports local ONNX / FastEmbed models, HuggingFace embeddings, or remote API providers (OpenAI, Voyage, Groq embeddings).

```mermaid
flowchart TD
    subgraph Chroma_Engine ["Chroma Local-First Architecture"]
        Client["Chroma Client (Persistent / In-Memory)"]
        
        Client --> Coll1["Collection: 'agent_episodes'\n(Execution logs, tool traces, outcomes)"]
        Client --> Coll2["Collection: 'agent_constraints'\n(Promoted rules, negative guidelines)"]
        Client --> Coll3["Collection: 'agent_facts'\n(Domain constants, endpoints, contracts)"]

        Coll1 & Coll2 & Coll3 --> HNSW["HNSW Vector Index (Cosine Distance)"]
        Coll1 & Coll2 & Coll3 --> Meta["SQLite / DuckDB Metadata Store ($where)"]
    end
```

---

## 2. Chroma Collection Schemas for Agent Memory

### Collection: `agent_episodes` (Episodic Memory)
- **ID**: `ep_{timestamp}_{hash}`
- **Document Text**: Serialized semantic execution summary (`"Task: settle_xrpl_payment | Steps: intercept_402, sign_tx, call_settle | Outcome: success"`)
- **Metadata**:
  - `agent_id` (string)
  - `task_type` (string)
  - `outcome` (`"success"` | `"failure"`)
  - `timestamp` (ISO timestamp)
  - `tokens_saved` (number)
  - `importance` (float between 0 and 1)

### Collection: `agent_constraints` (Semantic / Procedural Memory)
- **ID**: `rule_{hash}`
- **Document Text**: The actual rule or constraint statement (`"Always use linea_estimateGas with from address on Status Network."`)
- **Metadata**:
  - `agent_id` (string)
  - `rule_type` (`"negative_constraint"` | `"positive_guideline"` | `"error_mitigation"`)
  - `confidence` (float between 0 and 1)
  - `source_episodes_count` (integer)
  - `last_reinforced_at` (ISO timestamp)

---

## 3. Chroma Querying with Complex Metadata Filters

```python
import chromadb
from chromadb.utils import embedding_functions

# Initialize persistent local store
client = chromadb.PersistentClient(path="./.nim/chroma_db")

# Setup collection with default or custom embedding function
ef = embedding_functions.DefaultEmbeddingFunction()
episodes_coll = client.get_or_create_collection(
    name="agent_episodes",
    embedding_function=ef,
    metadata={"hnsw:space": "cosine"}
)

# Insert an episodic execution trace
episodes_coll.add(
    ids=["ep_20260902_xrpl_001"],
    documents=["Intercepted -32402 RLUSD challenge and signed with x402/nonce memo achieving tesSUCCESS on XRPL testnet."],
    metadatas=[{
        "agent_id": "62526b14-9611-421a-bcea-80cb7f07a7e4",
        "task_type": "xrpl_payment",
        "outcome": "success",
        "importance": 0.9,
        "timestamp": 1788332700
    }]
)

# Query top-3 similar successful episodes for this agent
results = episodes_coll.query(
    query_texts=["How to settle payment challenge for micropayment tool?"],
    n_results=3,
    where={
        "$and": [
            {"agent_id": {"$eq": "62526b14-9611-421a-bcea-80cb7f07a7e4"}},
            {"outcome": {"$eq": "success"}}
        ]
    }
)
```
