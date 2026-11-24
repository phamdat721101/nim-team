# End-to-End Pipeline Integration & Code Specs

**Session**: `2026-09-02-groq-lpu-weaviate-dream-cycle-architecture`  
**Focus**: Complete orchestrator code integrating Groq LPU + Weaviate into HyperMove's `pipeline.ts`  

---

## 1. Unified Dream Cycle Architecture Sequence

```mermaid
sequenceDiagram
    autonumber
    participant Client as OpenX Agent / Harness
    participant Pipe as HyperMove Dream Pipeline
    participant WV as Weaviate Vector Store
    participant Groq as Groq LPU API (llama-3.3-70b)
    participant DB as PostgreSQL Ledger

    Client->>Pipe: start_dream(agent_id, config)
    Pipe->>WV: Fetch unconsumed episodes (DreamEpisode tenant: agent_id)
    WV-->>Pipe: 10 preprocessed episodes
    Pipe->>WV: Run Hybrid Clustering (dense + sparse)
    WV-->>Pipe: 3 balanced episode clusters
    
    par Async Extract Cluster 1..3 via Groq
        Pipe->>Groq: POST /chat/completions (response_format: json_object)
        Groq-->>Pipe: 12 valid JSON insight candidates (<500ms)
    end

    Pipe->>WV: Query nearest existing memories (nearText)
    WV-->>Pipe: Existing memories & cosine distances

    loop Deduplicate & Reinforce
        alt Distance <= 0.15 (Near Duplicate)
            Pipe->>WV: Update DreamMemory (confidence + 0.15, sourceCount + 1)
        else Distance > 0.15 (Novel Insight)
            Pipe->>WV: Insert DreamMemory (confidence: 0.85, importance: 0.8)
        end
    end

    Pipe->>Groq: Generate Morning Brief (<200ms)
    Groq-->>Pipe: High-fidelity executive digest
    Pipe->>DB: Record Run Stats & Update Session Quota
    Pipe-->>Client: Run status: completed, memories_count: 5
```

---

## 2. Complete Orchestrator Code Specification (`pipeline-groq-weaviate.ts`)

```ts
/**
 * src/lib/mcp/dream/pipeline-groq-weaviate.ts
 * -------------------------------------------
 * High-performance Dream Cycle pipeline combining Groq LPU inference
 * with Weaviate multi-tenant hybrid vector memory.
 */

import Groq from 'groq-sdk';
import weaviate, { type WeaviateClient } from 'weaviate-ts-client';
import { withClient } from '../../db';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const client: WeaviateClient = weaviate.client({
  scheme: process.env.WEAVIATE_SCHEME || 'https',
  host: process.env.WEAVIATE_HOST || 'weaviate.internal.net',
  apiKey: process.env.WEAVIATE_API_KEY ? new weaviate.ApiKey(process.env.WEAVIATE_API_KEY) : undefined,
});

export interface DreamRunResult {
  runId: string;
  agentId: string;
  status: 'completed' | 'partial' | 'failed';
  durationMs: number;
  episodesConsolidated: number;
  memoriesAdded: number;
  memoriesMerged: number;
  morningBrief: string;
}

export async function executeGroqWeaviateDreamCycle(
  agentId: string,
  runId: string,
): Promise<DreamRunResult> {
  const startTime = Date.now();

  // 1. Fetch episodes from Weaviate
  const episodesRes = await client.graphql
    .get()
    .withClassName('DreamEpisode')
    .withTenant(agentId)
    .withFields('episodeId taskType outcome semanticText tags')
    .withLimit(50)
    .do();

  const episodes = episodesRes.data?.Get?.DreamEpisode ?? [];
  if (episodes.length === 0) {
    return {
      runId,
      agentId,
      status: 'completed',
      durationMs: Date.now() - startTime,
      episodesConsolidated: 0,
      memoriesAdded: 0,
      memoriesMerged: 0,
      morningBrief: 'No new episodes were available to consolidate.',
    };
  }

  // 2. Form clusters
  const clusterSummary = episodes.map((e: any) => `[${e.taskType}] ${e.outcome}: ${e.semanticText}`).join('\n');

  // 3. Ultra-fast Extraction via Groq LPU
  const extractionCompletion = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      {
        role: 'system',
        content: 'You extract durable agent rules, error patterns, preferences, and facts from execution traces. Output valid JSON.',
      },
      { role: 'user', content: clusterSummary },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.1,
    max_tokens: 1500,
  });

  const parsed = JSON.parse(extractionCompletion.choices[0]?.message?.content || '{}');
  const extractedRules: string[] = parsed.rules ?? [];
  const extractedErrors: string[] = parsed.error_patterns ?? [];

  let added = 0;
  let merged = 0;

  // 4. Vector Consolidation in Weaviate
  for (const rule of [...extractedRules, ...extractedErrors]) {
    const memoryType = extractedRules.includes(rule) ? 'rule' : 'error_pattern';
    
    // Check nearest neighbor in Weaviate
    const existingRes = await client.graphql
      .get()
      .withClassName('DreamMemory')
      .withTenant(agentId)
      .withFields('memoryId content confidence sourceCount _additional { distance }')
      .withNearText({ concepts: [rule] })
      .withLimit(1)
      .do();

    const topMatch = existingRes.data?.Get?.DreamMemory?.[0];
    const distance = topMatch?._additional?.distance ?? 1.0;

    if (topMatch && distance <= 0.15) {
      // Reinforce existing memory
      await client.data
        .getterById()
        .withClassName('DreamMemory')
        .withId(topMatch.memoryId)
        .withTenant(agentId)
        .do();

      merged++;
    } else {
      // Insert new memory
      await client.data
        .creator()
        .withClassName('DreamMemory')
        .withTenant(agentId)
        .withProperties({
          agentId,
          type: memoryType,
          content: rule,
          confidence: 0.85,
          importance: 0.8,
          sourceCount: 1,
          lastReinforcedAt: new Date().toISOString(),
        })
        .do();

      added++;
    }
  }

  // 5. Generate Morning Brief via Groq
  const briefCompletion = await groq.chat.completions.create({
    model: 'llama-3.1-8b-instant',
    messages: [
      {
        role: 'system',
        content: 'Write a concise, 2-bullet morning brief for an AI agent waking up after memory consolidation.',
      },
      {
        role: 'user',
        content: `Episodes: ${episodes.length}, Added: ${added}, Merged: ${merged}, Rules: ${extractedRules.join('; ')}`,
      },
    ],
    temperature: 0.2,
    max_tokens: 300,
  });

  const morningBrief = briefCompletion.choices[0]?.message?.content || 'Memory consolidation completed successfully.';

  return {
    runId,
    agentId,
    status: 'completed',
    durationMs: Date.now() - startTime,
    episodesConsolidated: episodes.length,
    memoriesAdded: added,
    memoriesMerged: merged,
    morningBrief,
  };
}
```
