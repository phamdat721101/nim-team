# LangChain Memory Abstractions & LangGraph Store

**Session**: `2026-09-02-langchain-chroma-agent-memory-architecture`  
**Focus**: Deep dive into LangChain's memory classes, LangGraph `BaseStore`, checkpointers, and state management  

---

## 1. LangChain Memory Evolution: From Chains to State Graphs

LangChain provides several levels of memory abstractions:

| Memory Class | Mechanism | Best Used For |
| :--- | :--- | :--- |
| **`ChatMessageHistory`** | In-memory / Redis / SQL append-only list of `HumanMessage` and `AIMessage`. | Raw conversation buffer for short sessions. |
| **`ConversationSummaryBufferMemory`** | Retains recent $N$ tokens verbatim; summarizes older history into a rolling narrative. | Budget-gated working memory (Tier 1). |
| **`VectorStoreRetrieverMemory`** | Writes turns to a vector store; retrieves top-$k$ semantic matches on every input. | Associative episodic recall (Tier 2). |
| **`LangGraph Store (BaseStore)`** | Cross-thread, hierarchical key-value store with namespace partitioning (`[agent_id, "facts"]`). | Long-term core entity memory (Tier 4). |

```mermaid
flowchart TD
    subgraph LangGraph_Memory_Architecture ["LangGraph Memory Architecture"]
        ThreadState["Thread Checkpointer (Short-term)\nMemorySaver / PostgresSaver\nStores execution state within 1 thread"]
        
        GlobalStore["Cross-Thread Store (Long-term)\nBaseStore (InMemory / Postgres / Chroma)\nStores memory across ALL threads & sessions"]

        ThreadState -->|Scoped to Thread ID| SingleSession["Active Task Execution"]
        GlobalStore -->|Scoped to Namespace: [agentId, memoryType]| MultiSession["Cross-Session Intelligence"]
    end
```

---

## 2. LangGraph `BaseStore` Hierarchical Namespaces

In LangGraph, cross-thread persistent memory is managed through `BaseStore`. Namespaces are structured as tuples:

- `(agent_id, "user_preferences")`: Stores style, language, and coding guidelines.
- `(agent_id, "constraints")`: Stores negative rules, error mitigations, and SOPs.
- `(agent_id, "facts")`: Stores static endpoints, chain IDs, and contract addresses.

### TypeScript Usage with LangGraph Store:
```ts
import { InMemoryStore } from '@langchain/langgraph';

const store = new InMemoryStore();

// 1. Write an active constraint to the agent's namespace
await store.put(
  ['agent-62526b14', 'constraints'],
  'rule-x402-xrpl',
  {
    content: 'Always sign XRPL x402 payment challenges locally with x402/nonce memo.',
    importance: 0.95,
    createdAt: new Date().toISOString(),
  }
);

// 2. Query all constraints for the agent
const constraints = await store.search(['agent-62526b14', 'constraints']);
console.log('Active constraints count:', constraints.length);
```

---

## 3. Integrating `VectorStoreRetrieverMemory` with LangChain

`VectorStoreRetrieverMemory` intercepts user inputs, executes a vector search over the underlying vector database, and formats relevant memory snippets into the prompt prefix:

```ts
import { VectorStoreRetrieverMemory } from 'langchain/memory';
import { Chroma } from '@langchain/community/vectorstores/chroma';
import { OpenAIEmbeddings } from '@langchain/openai';

const vectorStore = new Chroma(new OpenAIEmbeddings(), {
  collectionName: 'agent_episodic_memory',
  url: 'http://localhost:8000',
});

const memory = new VectorStoreRetrieverMemory({
  vectorStoreRetriever: vectorStore.asRetriever({
    k: 5,
    filter: { agent_id: 'bd-team-nim-dreamcycle' },
  }),
  memoryKey: 'relevant_memories',
  inputKey: 'input',
});
```
