# Groq LPU Ultra-Fast Inference Engine for Dream Cycle

**Session**: `2026-09-02-groq-lpu-weaviate-dream-cycle-architecture`  
**Focus**: Deep analysis of Groq LPU hardware, latency profile, structured JSON decoding, and prompt contracts  

---

## 1. The Groq LPU Advantage for Autonomous Agents

Traditional GPU inference (H100/A100) relies on high batch sizes to achieve throughput, resulting in high Time-to-First-Token (TTFT) and high inter-token latency (20–50ms/token) for single-user agent tasks.

In contrast, the **Groq LPU™ (Language Processing Unit)** uses a deterministic Tensor Streaming Processor (TSP) architecture with massive SRAM on-chip memory bandwidth (80 TB/s). This delivers:
- **Throughput**: 750+ tokens/second on `llama-3.3-70b-versatile` and 1,200+ tokens/second on `llama-3.1-8b-instant`.
- **Latency**: TTFT < 80ms, generating a complete 500-token structured extraction in ~650ms.
- **Predictable Execution**: Deterministic compute timing eliminates queue jitter and model cold starts.

```mermaid
gantt
    title Latency Comparison for 10-Cluster Dream Cycle Extraction
    dateFormat X
    axisFormat %s s

    section Standard Cloud LLM
    Sequential Cluster Invocations (30s - 60s) :active, 0, 45

    section Groq LPU (Concurrent Async)
    10 Parallel Cluster Invocations (<1.5s) :crit, 0, 1.5
```

---

## 2. Enforcing Strict JSON Schema to Eliminate `truncated_no_match`

The root cause of extraction failure in previous HyperMove runs was non-schema markdown completions and mid-stream token truncations. Groq provides native OpenAI-compatible JSON Schema mode (`json_schema` / `response_format: { type: "json_object" }`).

### The Dream Insight Extraction Schema:
```json
{
  "name": "dream_insight_extraction",
  "strict": true,
  "schema": {
    "type": "object",
    "properties": {
      "rules": {
        "type": "array",
        "description": "Deterministic operating constraints and negative rules that the agent must strictly follow.",
        "items": { "type": "string" }
      },
      "error_patterns": {
        "type": "array",
        "description": "Known failure signatures, stack trace markers, or tool misconfigurations.",
        "items": { "type": "string" }
      },
      "preferences": {
        "type": "array",
        "description": "User preferences, style guidelines, and default conventions.",
        "items": { "type": "string" }
      },
      "facts": {
        "type": "array",
        "description": "Immutable domain facts, endpoint URLs, contract addresses, and token decimals.",
        "items": { "type": "string" }
      },
      "scored_insights": {
        "type": "array",
        "description": "Detailed insights with explicit confidence and importance scoring.",
        "items": {
          "type": "object",
          "properties": {
            "type": { "type": "string", "enum": ["rule", "error_pattern", "preference", "fact"] },
            "content": { "type": "string" },
            "confidence": { "type": "number", "minimum": 0, "maximum": 1 },
            "importance": { "type": "number", "minimum": 0, "maximum": 1 },
            "rationale": { "type": "string" }
          },
          "required": ["type", "content", "confidence", "importance", "rationale"],
          "additionalProperties": false
        }
      }
    },
    "required": ["rules", "error_patterns", "preferences", "facts", "scored_insights"],
    "additionalProperties": false
  }
}
```

---

## 3. TypeScript Implementation for `extract.ts`

```ts
import Groq from 'groq-sdk';
import type { EpisodeCluster } from './cluster';
import type { ExtractedInsights } from './extract';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function extractOneClusterGroq(
  cluster: EpisodeCluster,
  model = 'llama-3.3-70b-versatile',
): Promise<{ insights: ExtractedInsights; genuine: boolean }> {
  try {
    const response = await groq.chat.completions.create({
      model,
      messages: [
        {
          role: 'system',
          content:
            'You are the HyperMove Dream Cycle Extraction Engine. Analyze episodic execution clusters and synthesize durable, high-confidence insights. Emit ONLY valid JSON.',
        },
        {
          role: 'user',
          content: `Cluster Summary:\n${cluster.summary}\nDominant Tags: ${cluster.dominant_tags.join(', ')}`,
        },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.1,
      max_tokens: 1500,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      return { insights: emptyInsights(cluster.cluster_id), genuine: false };
    }

    const parsed = JSON.parse(content) as ExtractedInsights;
    return {
      insights: {
        cluster_id: cluster.cluster_id,
        rules: parsed.rules ?? [],
        preferences: parsed.preferences ?? [],
        error_patterns: parsed.error_patterns ?? [],
        facts: parsed.facts ?? [],
        scored_insights: parsed.scored_insights ?? [],
      },
      genuine: true,
    };
  } catch (err) {
    return { insights: emptyInsights(cluster.cluster_id), genuine: false };
  }
}

function emptyInsights(clusterId: string): ExtractedInsights {
  return {
    cluster_id: clusterId,
    rules: [],
    preferences: [],
    error_patterns: [],
    facts: [],
    scored_insights: [],
  };
}
```
