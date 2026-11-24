# Root-Cause Failure Analysis: HyperMove MCP vs. OpenX Portal

**Session**: `2026-09-02-dream-cycle-openx-portal-live-feedback`  
**Focus**: Structural failure mode decomposition between HyperMove MCP and OpenX Gateway  

---

## 1. Failure Vector Matrix

| Dimension | HyperMove MCP Component | OpenX Portal / Gateway Component | Root Fault Location |
| :--- | :--- | :--- | :--- |
| **Episode Ingestion** | `ownership.ts:82` (`claimOrCheckOwnership`) | `agentIngestionStore.getTelemetry()` | **HyperMove MCP** (Session lockout) |
| **Cluster LLM Extraction** | `extract.ts:181` (`extractOneCluster`) | N/A (Relies on upstream extraction) | **HyperMove MCP / LLM Service** (`parse_error`) |
| **Constraint Promotion** | `consolidate.ts` & `prune.ts` | `dreamState.addLesson()` / `resolveLesson()` | **HyperMove MCP** (0 candidates generated) |
| **State Reporting** | `pipeline.ts` stage summaries | `server.ts:157` (`persistDreamLessons`) | **Truthful Passthrough** (Accurate relay) |
| **Wake Intelligence** | `wake.ts:32` (`buildWakeContext`) | `server.ts:858` (`GET /v1/agents/:id/wake`) | **HyperMove MCP** (No active constraints generated) |

---

## 2. In-Depth Root Cause 1: Session Claim Affinity (`ownership.ts`)

In `hypermove-app/src/lib/mcp/dream/ownership.ts`:
```ts
export async function claimOrCheckOwnership(agentId: string, userId: string): Promise<OwnershipResult> {
  const result = await withClient(async (client) => {
    await client.query(
      `INSERT INTO mcp_agent_ownership (agent_id, owner_user_id) VALUES ($1, $2)
       ON CONFLICT (agent_id) DO NOTHING`,
      [agentId, userId],
    );
    const { rows } = await client.query<{ owner_user_id: string }>(
      `SELECT owner_user_id FROM mcp_agent_ownership WHERE agent_id = $1 LIMIT 1`,
      [agentId],
    );
    return rows[0]?.owner_user_id ?? null;
  });

  if (result === null || result === userId) return { ok: true };
  return {
    ok: false,
    reason: `agent_id "${agentId}" is already claimed by a different session...`,
  };
}
```

### The Architectural Flaw:
- `owner_user_id` is derived from individual RFC-8628 bearer tokens (`device:<random_hash>`).
- When a developer runs a local testing harness while an agent is simultaneously linked to OpenX Gateway on a VPS, the local harness is locked out with a hard failure.
- Reclaiming device ownership via `reclaim_agent_ownership` requires a `recovery_secret`, which is not exposed across multi-tenant gateway architectures.

---

## 3. In-Depth Root Cause 2: LLM Extraction `parse_error` (`extract.ts`)

In `hypermove-app/src/lib/mcp/dream/extract.ts`:
```ts
if (!res.ok) {
  const detail = await res.json().then(...);
  return emptyAttempt(cluster.cluster_id, 'upstream_error', detail?.slice(0, 200));
}
const body = (await res.json()) as Partial<ExtractedInsights> & { extraction_failure_reason?: string };
if (body.extraction_failure_reason !== undefined) {
  return { insights, genuine: false, failureReason: 'parse_error' };
}
```

### The Failure Chain:
1. `services/llm/server.ts` calls the underlying foundation model (AWS Bedrock / local model) without enforcing a strict JSON schema.
2. If the model outputs markdown backticks (e.g. ````json ... ````) or extra conversational text, the parser fails and sets `extraction_failure_reason`.
3. `extractInsights()` marks the attempt as `genuine: false`, skips inserting into `extracted[]`, and reports `failure_reasons: { parse_error: 1 }`.
4. `candidates_extracted` drops to `0`.
5. Downstream `pruneInsights()` receives an empty array and outputs `memories_count: 0`.

---

## 4. Verification that OpenX Portal is Not at Fault

In `openx-deep-research-analyst/gateway/src/server.ts`:
- `reconcileDreamRun()` accurately calls `hyperMove.call('get_dream_stats')`.
- When HyperMove returns `memories_count: 0`, OpenX Gateway updates its database with the authentic upstream status.
- OpenX Gateway does not crash, hang, or forge fake data.
- When manual lessons are posted via `POST /v1/agents/:id/lessons` and promoted, OpenX immediately merges them into `effective_constraints` on `GET /v1/agents/:id/wake`.
