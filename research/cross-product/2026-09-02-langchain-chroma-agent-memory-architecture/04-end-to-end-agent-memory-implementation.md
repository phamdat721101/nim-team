# End-to-End Agent Memory Implementation

**Session**: `2026-09-02-langchain-chroma-agent-memory-architecture`  
**Focus**: Production TypeScript/Python code implementing an autonomous agent with 4-tier LangChain + Chroma memory  

---

## 1. End-to-End Agent Memory Flow

```mermaid
sequenceDiagram
    autonumber
    participant User as Human / Trigger
    participant Agent as LangGraph Memory Agent
    participant Chroma as Chroma Vector Store
    participant LLM as LLM Inference (Groq / Anthropic)
    participant Tools as External Tools & MCP

    User->>Agent: "Deploy Status Network contract and check gas"
    Agent->>Chroma: Query agent_constraints (filter: agent_id, similarity)
    Chroma-->>Agent: Relevant Constraint: "ALWAYS use linea_estimateGas with from address"
    Agent->>Chroma: Query agent_episodes (filter: task_type="contract_deploy")
    Chroma-->>Agent: Past Episode: "Deployed StatusTestnet.sol with chainId 49986"
    
    Agent->>LLM: Assemble Prompt (Working Memory + Retrieved Constraints + Past Episode)
    LLM-->>Agent: Action: call linea_estimateGas({ from, to, data })
    
    Agent->>Tools: Execute Tool Call
    Tools-->>Agent: Tool Output: { baseFeePerGas: "0x0" } (Gasless!)
    
    Agent->>Chroma: Write Episode to agent_episodes (outcome: "success")
    Agent-->>User: "Contract deployed gaslessly with verified linea_estimateGas."
```

---

## 2. Production Code: `AgentMemoryManager` in TypeScript

```ts
/**
 * src/memory/AgentMemoryManager.ts
 * --------------------------------
 * Unified 4-tier cognitive memory manager using LangChain primitives and Chroma.
 */

import { Chroma } from '@langchain/community/vectorstores/chroma';
import { OpenAIEmbeddings } from '@langchain/openai';
import { Document } from '@langchain/core/documents';

export interface MemoryRecord {
  id: string;
  agentId: string;
  type: 'rule' | 'error_pattern' | 'fact' | 'episode';
  content: string;
  importance: number;
  metadata?: Record<string, any>;
}

export class AgentMemoryManager {
  private episodesStore: Chroma;
  private constraintsStore: Chroma;

  constructor(chromaUrl = 'http://localhost:8000') {
    const embeddings = new OpenAIEmbeddings({ modelName: 'text-embedding-3-small' });
    
    this.episodesStore = new Chroma(embeddings, {
      collectionName: 'agent_episodes',
      url: chromaUrl,
    });

    this.constraintsStore = new Chroma(embeddings, {
      collectionName: 'agent_constraints',
      url: chromaUrl,
    });
  }

  /** Ingest an execution episode */
  async recordEpisode(
    agentId: string,
    taskType: string,
    outcome: 'success' | 'failure',
    summary: string,
    importance = 0.7,
  ): Promise<void> {
    const doc = new Document({
      pageContent: summary,
      metadata: {
        agentId,
        taskType,
        outcome,
        importance,
        timestamp: Date.now(),
      },
    });

    await this.episodesStore.addDocuments([doc]);
  }

  /** Retrieve top constraints & relevant past episodes for prompt injection */
  async retrieveContext(agentId: string, currentTask: string, limit = 3): Promise<string> {
    // 1. Search high-confidence constraints
    const constraintDocs = await this.constraintsStore.similaritySearch(currentTask, limit, {
      agentId,
    });

    // 2. Search relevant successful past episodes
    const episodeDocs = await this.episodesStore.similaritySearch(currentTask, limit, {
      agentId,
      outcome: 'success',
    });

    const formattedConstraints = constraintDocs.map((d, i) => `${i + 1}. [CONSTRAINT] ${d.pageContent}`).join('\n');
    const formattedEpisodes = episodeDocs.map((d, i) => `${i + 1}. [PRIOR EPISODE] ${d.pageContent}`).join('\n');

    return `
### Active Constraints & Operating Rules:
${formattedConstraints || 'No specific constraints found.'}

### Relevant Past Experiences:
${formattedEpisodes || 'No relevant past experiences found.'}
    `.trim();
  }

  /** Upsert a validated constraint */
  async upsertConstraint(agentId: string, rule: string, importance = 0.9): Promise<void> {
    const doc = new Document({
      pageContent: rule,
      metadata: {
        agentId,
        importance,
        lastReinforcedAt: new Date().toISOString(),
      },
    });

    await this.constraintsStore.addDocuments([doc]);
  }
}
```
