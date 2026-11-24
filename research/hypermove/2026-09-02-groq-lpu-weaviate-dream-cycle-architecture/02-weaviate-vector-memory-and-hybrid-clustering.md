# Weaviate Vector Memory & Hybrid Clustering for Dream Cycle

**Session**: `2026-09-02-groq-lpu-weaviate-dream-cycle-architecture`  
**Focus**: Schema design, HNSW indexing, multi-tenant isolation, and hybrid search in Weaviate  

---

## 1. Why Weaviate for Agentic Memory Consolidation?

While PostgreSQL `pgvector` or in-memory arrays suffice for single-tenant toy agents, a multi-agent ecosystem requires:
1. **Multi-Tenancy Partitioning**: Cryptographic tenant namespaces per `agent_id` or `workspace_id`.
2. **Native Hybrid Search**: Fusion of dense vector embeddings (semantic intent) and sparse BM25 (exact error codes, contract addresses, file paths) via Reciprocal Rank Fusion (RRF).
3. **Generative Modules & GroupBy**: Server-side aggregation and cluster centroid computation without pulling thousands of raw vectors to the application layer.

```mermaid
flowchart TD
    subgraph Weaviate_Memory_Engine ["Weaviate Vector Database"]
        Tenant["Multi-Tenant Isolation (tenant: agent_id)"] --> Coll1["Collection: DreamEpisode"]
        Tenant --> Coll2["Collection: DreamMemory"]
        Tenant --> Coll3["Collection: DreamContradiction"]

        Coll1 -->|Hybrid Vector + BM25 Search| RRF["Rank Fusion (RRF)"]
        RRF --> Clust["Semantic Episode Clusters"]

        Coll2 -->|Cosine Dedup d <= 0.15| Merge["Reinforce Existing Memory (confidence +0.15)"]
        Coll2 -->|Cosine d > 0.15| Insert["Insert New Memory"]
    end
```

---

## 2. Weaviate Collection Schema Definitions

### A. `DreamEpisode` Collection
Stores raw and preprocessed episode execution traces:
```json
{
  "class": "DreamEpisode",
  "description": "Execution episodes and tool traces ingested from agent sessions",
  "multiTenancyConfig": { "enabled": true },
  "vectorIndexType": "hnsw",
  "vectorizer": "text2vec-openai",
  "properties": [
    { "name": "episodeId", "dataType": ["text"], "indexFilterable": true },
    { "name": "agentId", "dataType": ["text"], "indexFilterable": true },
    { "name": "taskType", "dataType": ["text"], "indexFilterable": true },
    { "name": "outcome", "dataType": ["text"], "indexFilterable": true },
    { "name": "semanticText", "dataType": ["text"], "indexSearchable": true },
    { "name": "tags", "dataType": ["text[]"], "indexFilterable": true },
    { "name": "timestamp", "dataType": ["date"], "indexFilterable": true },
    { "name": "sourceChars", "dataType": ["int"] }
  ]
}
```

### B. `DreamMemory` Collection
Stores consolidated durable rules, facts, preferences, and error patterns:
```json
{
  "class": "DreamMemory",
  "description": "Consolidated soulbound memories and operating constraints",
  "multiTenancyConfig": { "enabled": true },
  "vectorIndexType": "hnsw",
  "properties": [
    { "name": "memoryId", "dataType": ["text"], "indexFilterable": true },
    { "name": "agentId", "dataType": ["text"], "indexFilterable": true },
    { "name": "type", "dataType": ["text"], "indexFilterable": true },
    { "name": "content", "dataType": ["text"], "indexSearchable": true },
    { "name": "confidence", "dataType": ["number"] },
    { "name": "importance", "dataType": ["number"] },
    { "name": "sourceCount", "dataType": ["int"] },
    { "name": "lastReinforcedAt", "dataType": ["date"] }
  ]
}
```

---

## 3. Hybrid Clustering & Semantic Near-Neighbor Search

### TypeScript Weaviate Client Implementation:

```ts
import weaviate, { type WeaviateClient } from 'weaviate-ts-client';

export class WeaviateDreamStore {
  private client: WeaviateClient;

  constructor(endpoint: string, apiKey?: string) {
    this.client = weaviate.client({
      scheme: endpoint.startsWith('https') ? 'https' : 'http',
      host: endpoint.replace(/^https?:\/\//, ''),
      apiKey: apiKey ? new weaviate.ApiKey(apiKey) : undefined,
    });
  }

  /** Query nearest existing memories for deduplication and reinforcement */
  async findSimilarMemories(agentId: string, content: string, memoryType: string, limit = 3) {
    const result = await this.client.graphql
      .get()
      .withClassName('DreamMemory')
      .withTenant(agentId)
      .withFields('memoryId content type confidence importance sourceCount _additional { distance }')
      .withNearText({ concepts: [content] })
      .withWhere({
        path: ['type'],
        operator: 'Equal',
        valueText: memoryType,
      })
      .withLimit(limit)
      .do();

    return result.data?.Get?.DreamMemory ?? [];
  }

  /** Hybrid search combining exact error keywords and semantic intent */
  async hybridSearchEpisodes(agentId: string, query: string, alpha = 0.5, limit = 10) {
    const result = await this.client.graphql
      .get()
      .withClassName('DreamEpisode')
      .withTenant(agentId)
      .withFields('episodeId taskType outcome semanticText tags _additional { score }')
      .withHybrid({
        query,
        alpha, // 0 = pure BM25, 1 = pure dense vector, 0.5 = balanced
      })
      .withLimit(limit)
      .do();

    return result.data?.Get?.DreamEpisode ?? [];
  }
}
```
