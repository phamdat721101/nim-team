# Agent Memory Foundations & Cognitive Taxonomy

**Session**: `2026-09-02-langchain-chroma-agent-memory-architecture`  
**Focus**: Structural cognitive memory classification, memory lifecycle, decay equations, and token economy  

---

## 1. The Context Window Tax Problem

In naive agent implementations, the entire history of interactions, tool calls, and error traces is appended into the prompt context. This produces three critical failures:
1. **Context Window Exhaustion**: Long-running agents hit token limits ($128\text{k} - 2\text{M}$ tokens), leading to catastrophic forgetting or context truncation.
2. **Context Tax & Linear Cost Inflation**: Re-sending 100k+ tokens on every turn multiplies LLM inference bills and introduces massive TTFT latency.
3. **Context Poisoning & Hallucination**: Large, unfiltered histories dilute attention, causing models to repeat past errors or lose focus on the primary objective.

---

## 2. The 4-Tier Cognitive Memory Hierarchy

Inspired by cognitive psychology and human memory systems, agent memory is structured into four distinct tiers:

```mermaid
flowchart TD
    subgraph Memory_Hierarchy ["4-Tier Agent Memory System"]
        T1["Tier 1: Working Memory\n(Sliding window, in-flight scratchpad)\nDuration: Single Turn / Session\nLatency: 0ms"]
        T2["Tier 2: Episodic Memory\n(Raw execution traces, tool I/O, error logs)\nDuration: Days to Weeks\nLatency: 5-15ms (Chroma)"]
        T3["Tier 3: Semantic / Procedural Memory\n(Consolidated rules, SOPs, heuristics)\nDuration: Persistent / Soulbound\nLatency: 5-10ms (Chroma / SQLite)"]
        T4["Tier 4: Core Entity Memory\n(User profile, agent persona, facts)\nDuration: Permanent\nLatency: 1-5ms (LangGraph Store)"]
    end

    T1 -->|Extraction / Consolidation| T2
    T2 -->|Dream Cycle / Pruning| T3
    T3 -->|Profile Distillation| T4
```

---

## 3. Mathematical Retrieval Scoring: Similarity, Importance & Recency

When querying memory, simple semantic similarity ($cosine$) is insufficient because it ignores **importance** (critical security bug vs trivial log) and **recency** (yesterday's fix vs last year's deprecated API).

We define the unified retrieval scoring function:

$$\text{Score}(m, q) = w_s \cdot \text{CosineSimilarity}(\vec{e}_q, \vec{e}_m) + w_i \cdot I(m) + w_r \cdot \exp\left(-\lambda \frac{t_{\text{now}} - t_m}{\tau}\right)$$

Where:
- $\vec{e}_q, \vec{e}_m$: Vector embeddings of the query $q$ and memory record $m$.
- $I(m) \in [0, 1]$: Intrinsic importance score ($I_{\text{rule}} = 0.9$, $I_{\text{error}} = 0.85$, $I_{\text{fact}} = 0.6$, $I_{\text{preference}} = 0.5$).
- $\lambda$: Decay coefficient ($\lambda \approx 0.05$).
- $\tau$: Time decay scale (e.g. 86,400 seconds = 1 day).
- $w_s, w_i, w_r$: Weights normalized such that $w_s + w_i + w_r = 1.0$ (typically $0.5, 0.3, 0.2$).
