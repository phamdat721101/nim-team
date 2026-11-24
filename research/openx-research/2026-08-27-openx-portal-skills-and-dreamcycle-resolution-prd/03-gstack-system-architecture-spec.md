# 03 — Gstack System Architecture Specification

> **Session:** `research/openx-research/2026-08-27-openx-portal-skills-and-dreamcycle-resolution-prd/`  
> **Artifact:** `03-gstack-system-architecture-spec.md`  
> **Status:** Gstack Verified  
> **Date:** 2026-08-27

---

## 1. System Architecture Overview

This specification establishes a robust, zero-configuration architecture bridging autonomous agent hosts, the Gateway sidecar (`:7411`), and the OpenX Portal (`:3010`).

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                     OPENX UNIFIED COMPONENT & INGESTION TOPOLOGY                       │
└────────────────────────────────────────────────────────────────────────────────────────┘

 [AGENT HOST LAYER]
   ┌──────────────────────────┐          ┌──────────────────────────┐
   │    Python / ADK Agent    │          │  CLI Agent (Kiro/Claude) │
   │  • TaskReporter Manager  │          │  • PostToolUse Hook      │
   │  • sync_agent.py (5m)    │          │  • Local .env Key Store  │
   └────────────┬─────────────┘          └────────────┬─────────────┘
                │                                     │
                └──────────────────┬──────────────────┘
                                   │ HTTP REST (x-agent-key)
                                   ▼
 [GATEWAY SIDECAR LAYER — PORT 7411]
   ┌─────────────────────────────────────────────────────────────────┐
   │  API ROUTING & AUTH                                             │
   │  • POST /v1/agent/register      • POST /v1/agent/sync           │
   │  • GET  /v1/agents/:id/skills   • PUT  /v1/agents/:id/dream/cred│
   │  • POST /v1/agents/:id/dream/setup (Atomic with token)          │
   ├─────────────────────────────────────────────────────────────────┤
   │  SERVICES & PROJECTIONS                                         │
   │  • SkillsComposer: Transforms capabilities -> SkillItem[]       │
   │  • DreamGateway: AES-256-GCM Vault & HyperMove MCP Client       │
   │  • UsageLedger: Metadata telemetry & call aggregation           │
   ├─────────────────────────────────────────────────────────────────┤
   │  PERSISTENCE BOUNDARY (.openx/openx-gateway.db)                 │
   │  • SQLite WAL Mode (Zero S3, Local Disk Persistent Volume)      │
   │  • Tables: gateway_state, audit_runs, audit_findings            │
   └───────────────────────────────┬─────────────────────────────────┘
                                   │ HTTP / SSE Stream
                                   ▼
 [PORTAL CLIENT LAYER — PORT 3010]
   ┌─────────────────────────────────────────────────────────────────┐
   │  portalContext.tsx                                              │
   │  • Periodic sync (5s) hydrating agents, skills, and activity   │
   │  • Auto-projection fallback for legacy mock agents              │
   ├─────────────────────────────────────────────────────────────────┤
   │  UI VIEWS & COMPONENTS                                          │
   │  • Studio Hub (`/`): Fleet activity & live tool chips           │
   │  • Skills View (`/[id]/skills`): SkillsTable + Live Tool Drawer │
   │  • Dream View (`/[id]/dream-cycle`): Token Modal & REM Telemetry│
   └─────────────────────────────────────────────────────────────────┘
```

---

## 2. API Endpoints Specification

### 2.1. Skills & Capabilities Projection

#### `GET /v1/agents/:agentId/skills`
Retrieves all registered and synthesized skills for the given agent.

* **Headers:** `Accept: application/json`
* **Response (200 OK):**
```json
{
  "ok": true,
  "agent_id": "0c82648b-bda7-4b8c-910a-64aca09b6435",
  "count": 3,
  "skills": [
    {
      "id": "skill_nim_skill",
      "name": "Nim Agent Harness & Reliability Skill",
      "slug": "nim-skill",
      "description": "Local-first agent harness providing output enforcement, error recovery, and context caching.",
      "status": "active",
      "version": "v0.15.0",
      "trigger_patterns": ["nim-skill", "enforcer", "error-recovery"],
      "audit_score": 100.0,
      "audit_last_run": "2026-08-27T13:29:07.450Z",
      "author": "Local Host",
      "source": "local",
      "telemetry": {
        "total_calls": 12,
        "avg_latency_ms": 14.5,
        "last_called_at": "2026-08-27T13:29:07.450Z"
      }
    }
  ]
}
```

#### `POST /v1/agents/:agentId/skills/:skillId/status`
Allows toggling skill activation state from the Portal UI.

* **Headers:**
  * `Content-Type: application/json`
  * `x-agent-key: <agent_key>` (Optional in dev, required in prod)
* **Payload:**
```json
{
  "status": "active"
}
```
* **Response (200 OK):**
```json
{
  "ok": true,
  "skill_id": "skill_nim_skill",
  "status": "active",
  "updated_at": "2026-08-27T13:35:00.000Z"
}
```

---

### 2.2. Self-Service Dream Cycle & Token Vault

#### `PUT /v1/agents/:agentId/dream/credential`
Stores an encrypted HyperMove bearer token in the agent's vault.

* **Headers:**
  * `Content-Type: application/json`
  * `x-agent-key: <agent_key>` OR `Authorization: Bearer <admin_token>`
* **Payload:**
```json
{
  "token": "hm_live_eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```
* **Response (204 No Content)**

#### `POST /v1/agents/:agentId/dream/setup`
Atomic setup and verification endpoint.

* **Headers:** `Content-Type: application/json`
* **Payload:**
```json
{
  "token": "hm_live_eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "hypermove_agent_id": "0c82648b-bda7-4b8c-910a-64aca09b6435"
}
```
* **Response (201 Created):**
```json
{
  "ok": true,
  "link": {
    "openx_agent_id": "0c82648b-bda7-4b8c-910a-64aca09b6435",
    "hypermove_agent_id": "0c82648b-bda7-4b8c-910a-64aca09b6435",
    "linked_at": "2026-08-27T13:36:00.000Z"
  },
  "readiness": {
    "ready": true,
    "claimed": true
  }
}
```

#### `GET /v1/agents/:agentId/dream/readiness`
Pre-flight check to query token presence and connection status.

* **Response (200 OK):**
```json
{
  "ok": true,
  "agent_id": "0c82648b-bda7-4b8c-910a-64aca09b6435",
  "has_token": true,
  "is_linked": true,
  "hypermove_mcp_configured": true
}
```

---

## 3. Data Model & Types

```typescript
// Shared Types for Portal and Gateway
export type SkillStatus = 'active' | 'deprecated' | 'in_audit';
export type SkillSource = 'local' | 'marketplace_fork' | 'hypermove_promoted';

export interface SkillTelemetryMetrics {
  total_calls: number;
  avg_latency_ms: number;
  last_called_at: string | null;
}

export interface SkillItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  status: SkillStatus;
  version: string;
  trigger_patterns: string[];
  audit_score: number;
  audit_last_run: string | null;
  created_at: string;
  author: string;
  source: SkillSource;
  telemetry?: SkillTelemetryMetrics;
}

export interface CandidateSkill {
  agent_id: string;
  skill_slug: string;
  display_name: string;
  capability_ids: string[];
  code_template?: string;
  submitted_at: string;
}

export interface DreamSetupPayload {
  token?: string;
  hypermove_agent_id?: string;
}
```

---

## 4. UI Component Architecture

### 4.1. `DreamLinkCTA.tsx` Dual-Mode Setup Component
The upgraded component includes an interactive state machine:
1. **Initial State (Unlinked & No Token):** Renders CTA with two action pathways:
   - **"Connect HyperMove Token" (Opens Modal)**
   - **"Run Terminal Device Auth" (Copies `npx hypermove auth` command)**
2. **Modal View:**
   - Input for Bearer Token with validation (`token.startsWith('hm_')` or JWT format).
   - "Verify & Connect" button calling atomic `POST /v1/agents/:id/dream/setup`.
3. **Linked State:** Automatically collapses and transitions to `DreamTelemetry` & `SkillifyBoardView`.

### 4.2. `SkillsTable.tsx` Live Ingestion View
- Columns:
  1. **Skill Name & Version:** Shows title, author badge, and source (`local` / `hypermove_promoted`).
  2. **Status:** Interactive dropdown pill (`active` / `deprecated`).
  3. **Trigger Patterns:** Monospace tags.
  4. **Execution Telemetry:** Live call count and average latency in ms.
  5. **Security & Audit:** Cryptographic verification score.
  6. **Actions:** Audit / Toggle button.
