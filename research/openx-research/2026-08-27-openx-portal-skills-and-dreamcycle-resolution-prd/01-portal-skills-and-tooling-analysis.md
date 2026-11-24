# 01 — Portal Skills & Tooling Visibility Analysis

> **Session:** `research/openx-research/2026-08-27-openx-portal-skills-and-dreamcycle-resolution-prd/`  
> **Artifact:** `01-portal-skills-and-tooling-analysis.md`  
> **Status:** Gstack Verified  
> **Date:** 2026-08-27

---

## 1. Context & Observed Problem

When connecting an autonomous research agent (such as the Antigravity Research Agent or Kiro CLI worker) to the OpenX ecosystem, the agent registers itself via `POST /v1/agent/register` and synchronizes capabilities via `POST /v1/agent/sync`.

However, when an operator opens the agent's detail view in the OpenX Portal at `http://localhost:3010/[agentId]/skills`, the page displays:
- **"Attach your first execution tool" (Zero Skills Checklist)**
- An empty table with *"No skills attached to this agent yet."*
- No indication of the tools actively used during task execution (e.g., `google-workspace-cli.sheets.read` or `nim-skill`).

This creates the false impression that agent registration or synchronization failed.

---

## 2. Root Cause Breakdown

### 2.1. Portal In-Memory Mock Data Isolation

In `portal/src/lib/portalContext.tsx`:
```typescript
// portalContext.tsx L79-L80, L289-L291
const [skillsData, setSkillsData] = useState<Record<string, SkillItem[]>>(MOCK_SKILLS_DATA);

const getSkills = (agentId: string): SkillItem[] => {
  return skillsData[agentId] || [];
};
```
- `MOCK_SKILLS_DATA` (defined in `mockData.ts`) only contains entries for hardcoded demo agent IDs (`f8b2d1c9...`, `c4e91a72...`, `b1178c43...`).
- When a new agent registers with a dynamic UUID (e.g. `0c82648b-bda7-4b8c-910a-64aca09b6435`), `skillsData[agentId]` evaluates to `undefined`, which defaults to `[]`.
- There was no effect or subscription in `portalContext.tsx` to query or synthesize skills for dynamically discovered agents.

---

### 2.2. Schema Mismatch: Capability String vs. Rich SkillItem

There is a data representation gap between what agent hosts emit and what the Portal table expects:

```
[Agent Sync Payload]                  [Portal SkillsTable Expectation]
string[]                              SkillItem {
• "nim-skill"                   ─►      id: string;
• "google-workspace-cli..."             name: string;
• "web-search"                          slug: string;
                                        description: string;
                                        status: 'active' | 'deprecated' | 'in_audit';
                                        version: string;
                                        trigger_patterns: string[];
                                        audit_score: number;
                                        audit_last_run: string | null;
                                        author: string;
                                        source: 'local' | 'marketplace_fork' | 'hypermove_promoted';
                                      }
```

The Gateway stores `capabilities: string[]` in `agentRegistry`, but the Portal UI requires full metadata to render the table columns (Audit Score, Status badge, Triggers, Source). Without an automated projection layer, the UI cannot render raw strings.

---

### 2.3. Missing Gateway Endpoint `GET /v1/agents/:agentId/skills`

While the Gateway provides `GET /v1/agent/status` (which contains `model.packages`), it lacks a dedicated `GET /v1/agents/:agentId/skills` endpoint to serve:
1. Candidate skills submitted via `POST /v1/agent/skills/candidate`.
2. Stored agent capabilities auto-projected into `SkillItem` format.
3. Live execution statistics (invocation count, average latency, error rate) aggregated from `usage_events`.

---

### 2.4. Privacy-by-Design Boundary for Tool Callings

Operators sometimes ask: *"Why can't I see the full tool parameters, SQL queries, or scraped file content in the Portal?"*

This is **intentional and mandatory** under OpenX Rule #6:
> *"Do not send prompts, tool arguments, credentials, private keys, or model output."*

The ingestion layer strictly censors payload content:
- **What is permitted:** `tool_id`, `task_id`, `model`, `status`, `latency_ms`, `tokens_consumed`, `task_state`, `phase`, `progress_pct`.
- **What is prohibited:** Tool input arguments, API keys, database rows, customer PII, raw LLM prompt text.

The fix is not to expose raw arguments, but to **surface the observed execution metadata** (frequency, latency, success rate) clearly in the UI.

---

## 3. Gstack Proposed Solution

```mermaid
flowchart TD
    A[Agent Host / CLI] -->|POST /v1/agent/sync\nPOST /v1/agent/skills/candidate| B(Gateway Sidecar :7411)
    B -->|Persist SQLite| C[(gateway_state\nopenx-gateway.db)]
    C -->|GET /v1/agents/:id/skills| D[Gateway Skills Composer]
    D -->|Synthesized SkillItem[]| E[Portal Context :3010]
    E -->|Render| F[SkillsTable Component]
    E -->|Render| G[Live Tool Activity Drawer]
```

### 3.1. Gateway API Extension: `GET /v1/agents/:agentId/skills`

Implement a projection service on the Gateway that:
1. Fetches explicit candidate skills submitted by the agent.
2. For any capability string in `agent.capabilities` without a candidate record, synthesizes a clean `SkillItem` with defaults:
   - `name`: Humanized title (e.g. `google-workspace-cli.sheets.read` $\rightarrow$ `Google Workspace Sheets Read`)
   - `slug`: kebab-case tool identifier
   - `status`: `'active'`
   - `version`: `'v1.0.0'`
   - `trigger_patterns`: `[capability_id]`
   - `audit_score`: `100.0` (Local Host Verified)
   - `source`: `'local'`
3. Attaches observed telemetry metrics (`total_calls`, `avg_latency_ms`, `last_called_at`) from the `usage_events` table.

### 3.2. Portal UI Enhancement

1. **`portalContext.tsx`**: Update `syncLiveTelemetry()` to fetch from `/v1/agents/:agentId/skills` for all registered agents and merge into `skillsData[agentId]`.
2. **`SkillsTable.tsx`**: Add an "Execution Telemetry" column showing call count and average latency.
3. **`LiveToolDrawer.tsx`**: Add a collapsable activity drawer in `/[agentId]/skills` showing the stream of recent tool executions in real-time.
