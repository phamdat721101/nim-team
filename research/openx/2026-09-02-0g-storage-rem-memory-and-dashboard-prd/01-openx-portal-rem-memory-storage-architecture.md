# OpenX Portal REM Memory Storage Architecture

**Session**: `2026-09-02-0g-storage-rem-memory-and-dashboard-prd`  
**Focus**: Deep analysis of OpenX Portal's current memory storage, state machines, and wake prompt generation  

---

## 1. Current Storage Primitives in OpenX Gateway

Inside [`openx-portal/gateway/src/services/dreamGateway.ts`](file:///Users/phamdat/openx/openx-portal/gateway/src/services/dreamGateway.ts), agent memory after REM learning is managed by `DreamStateStore`:

```mermaid
classDiagram
    class DreamStateStore {
      -state: DreamState
      +link(openxAgentId, hypermoveAgentId)
      +createRun(openxAgentId, link, preset, budgetUsd)
      +importCompletedRun(openxAgentId, link, result, learningBrief, fingerprint)
      +addLesson(openxAgentId, content, source, runId)
      +resolveLesson(openxAgentId, lessonId, state)
      +cacheWakeContext(openxAgentId, upstream)
      +setMcpToken(agentId, token)
      +getMcpToken(agentId)
    }

    class ManagedLesson {
      +string id
      +string openx_agent_id
      +string run_id
      +LessonState state
      +string content
      +LessonSource source
      +string created_at
      +string resolved_at
    }

    class DreamRun {
      +string id
      +string openx_agent_id
      +string hypermove_agent_id
      +DreamRunStatus status
      +LearningBrief learning_brief
      +DreamSettlement settlement
    }

    DreamStateStore --> ManagedLesson
    DreamStateStore --> DreamRun
```

---

## 2. The Lesson Review & Promotion Lifecycle

Agent lessons enter the Gateway via two sources:
1. **Automated Extraction**: Extracted from HyperMove Dream runs (`persistDreamLessons()` in `server.ts:157`).
2. **Direct / Manual Submission**: Ingested via `POST /v1/agents/:id/lessons` by operators or agent harnesses.

### Lesson State Transitions:
- `UNREVIEWED`: Initial ingested state.
- `IN_REVIEW`: Assigned to OpenX Auditor for automated fact-checking and consistency scan.
- `PROMOTED_CONSTRAINT`: Validated and promoted into the agent's active system prompt.
- `QUARANTINED`: Flagged for contradiction or hallucination risk.
- `REJECTED`: Discarded.

---

## 3. How Memory is Injected at `/wake`

When an agent requests `GET /v1/agents/:id/wake`:
1. The Gateway reads cached or live wake intelligence from HyperMove (`get_wake_context`).
2. It queries local `DreamStateStore.listLessons(agentId)` filtering for `state === 'PROMOTED_CONSTRAINT'`.
3. It constructs the composite `effective_constraints` array, blending upstream Dream insights with local operator constraints.
4. It compiles the final `prompt_injection_snippet`:
   ```markdown
   # Dream Cycle Wake Intelligence (Run: 0c7296e6-5447-4c15-9142-d8230f7ae0ea)

   ## Active constraints
   - [openx_constraint] [Nim-Skill Token Thrift] Clamp verbose tool outputs...
   - [openx_constraint] [XRPL x402 Settlement] Always sign challenges locally...
   ```
