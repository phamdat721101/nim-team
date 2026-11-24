# 02 — Lesson Lifecycle State Machine & Gateway API Contracts

> **Session**: `research/openx-research/2026-08-25-0g-compute-google-stack-lesson-management-in-openx-portal`  
> **Topic**: [openx-research](../README.md)  
> **Target Subsystems**: OpenX Gateway Sidecar (`:7411`), `openx-deep-research-analyst/gateway`

---

## 1. The Lesson Lifecycle State Machine

Every operational lesson captured from agent execution or HyperMove Dream Cycle passes through a deterministic state machine:

```mermaid
stateDiagram-v2
    [*] --> UNREVIEWED: Captured via nim-lessons / Dream Cycle
    
    UNREVIEWED --> EVALUATING: Trigger Dual-Engine (Gemini + 0G Compute)
    
    EVALUATING --> IN_REVIEW: Dual-Engine Scores Generated
    EVALUATING --> UNREVIEWED: Evaluation Error / Retry
    
    IN_REVIEW --> PROMOTED_CONSTRAINT: Operator Approves as Active Constraint
    IN_REVIEW --> PROMOTED_SOP: Operator Approves as SKILL.md
    IN_REVIEW --> QUARANTINED: Operator Flags Contradiction / Harm
    IN_REVIEW --> REJECTED: Operator Rejects
    
    PROMOTED_CONSTRAINT --> PINNED_0G: Pin to 0G Storage Merkle DAG
    PROMOTED_SOP --> PINNED_0G: Pin to 0G Storage Merkle DAG
    
    PINNED_0G --> SYNCED_GWS: Export to Google Docs Team Playbook
```

### State Definitions

| State | Description | Storage Location | Enforcement Mechanism |
| :--- | :--- | :--- | :--- |
| `UNREVIEWED` | Raw captured failure or pattern. Not active. | `.nim/lessons.jsonl` | Gateway Ingestion Queue |
| `EVALUATING` | Asynchronously evaluated by Gemini + 0G TEE. | Memory / In-Flight | Worker Queue |
| `IN_REVIEW` | Enriched with dual-engine scores; awaiting human operator action. | Gateway State | Portal Review UI |
| `PROMOTED_CONSTRAINT` | Active runtime constraint injected into system prompt. | HyperMove `active_constraints` & `nim.json` | `get_wake_context` |
| `PROMOTED_SOP` | Compiled into a validated `SKILL.md` file. | `.claude/skills/` / `.kiro/skills/` | Matt-Pocock SOP Standard |
| `QUARANTINED` | Suppressed due to detected contradiction or risk. | `.nim/quarantine.jsonl` | Blocked from Prompt Injection |
| `PINNED_0G` | Immutable Merkle tree uploaded to 0G Storage. | 0G Turbo Storage Network | Cryptographic Merkle Root Hash |
| `SYNCED_GWS` | Exported to Google Docs team playbook. | Google Drive / Docs | Google Workspace CLI (`gws`) |

---

## 2. Data Models & TypeScript Schemas

```typescript
export type LessonLifecycleState =
  | 'UNREVIEWED'
  | 'EVALUATING'
  | 'IN_REVIEW'
  | 'PROMOTED_CONSTRAINT'
  | 'PROMOTED_SOP'
  | 'QUARANTINED'
  | 'REJECTED'
  | 'PINNED_0G';

export interface TriggerShape {
  toolName: string;
  pathGlob: string;
  contentSignal?: string | null;
}

export interface DualEngineEvaluation {
  google_gemini: {
    model: string;
    validity_score: number; // 0.0 - 1.0
    suggested_action: 'PROMOTE_CONSTRAINT' | 'PROMOTE_SOP' | 'QUARANTINE' | 'REJECT';
    reasoning: string;
    remediation_diff?: string;
  };
  zerog_compute: {
    model: string;
    provider_address: string;
    is_tee_verified: boolean;
    validity_score: number; // 0.0 - 1.0
    consensus_decision: 'APPROVE' | 'REJECT' | 'FLAG_CONTRADICTION';
    reasoning: string;
  };
  consensus_score: number; // Weighted average (0.0 - 1.0)
  evaluated_at: string;
}

export interface ManagedLesson {
  id: string;
  agent_id: string;
  state: LessonLifecycleState;
  severity: 'info' | 'warning' | 'critical';
  source: 'auto' | 'manual' | 'dream_cycle';
  captured_at: string;
  trigger_shape: TriggerShape;
  what_went_wrong: string;
  correct_pattern: string;
  evaluation?: DualEngineEvaluation;
  merkle_root_hash?: string;
  zerog_tx_hash?: string;
  gws_doc_id?: string;
  operator_notes?: string;
  resolved_at?: string;
}
```

---

## 3. Gateway REST API Endpoints

### Endpoint 1: `GET /v1/agent/:id/lessons`
Retrieves all managed lessons for an agent with optional filtering.

- **Query Parameters**:
  - `state` (optional): `UNREVIEWED`, `IN_REVIEW`, `PROMOTED_CONSTRAINT`, etc.
  - `severity` (optional): `info`, `warning`, `critical`
  - `source` (optional): `auto`, `manual`, `dream_cycle`
  - `min_consensus` (optional): `0.0` - `1.0`

- **Response (200 OK)**:
  ```json
  {
    "ok": true,
    "agent_id": "bd-team-workspace-nim-dreamcycle",
    "total_count": 8,
    "unreviewed_count": 2,
    "lessons": [
      {
        "id": "a40716bd-f686-47e7-aa4e-fb775ad96ccd",
        "agent_id": "bd-team-workspace-nim-dreamcycle",
        "state": "IN_REVIEW",
        "severity": "warning",
        "source": "auto",
        "captured_at": "2026-08-25T03:59:41.000Z",
        "trigger_shape": {
          "toolName": "mcp-http-client",
          "pathGlob": "scripts/**/*.ts",
          "contentSignal": "streamable-http-accept-header-and-sse-handling"
        },
        "what_went_wrong": "Calling HyperMove MCP endpoint without accept: application/json, text/event-stream triggers HTTP -32000 Not Acceptable.",
        "correct_pattern": "Always include accept: application/json, text/event-stream header on HyperMove MCP JSON-RPC POST requests and parse SSE data lines.",
        "evaluation": {
          "google_gemini": {
            "model": "gemini-3.5-flash",
            "validity_score": 0.95,
            "suggested_action": "PROMOTE_CONSTRAINT",
            "reasoning": "Accurately identifies Streamable HTTP protocol requirement on MCP transport layer."
          },
          "zerog_compute": {
            "model": "deepseek-ai/DeepSeek-V3",
            "provider_address": "0x4a18B3f9d45e69b9148d2A475306B3a0279F39bA",
            "is_tee_verified": true,
            "validity_score": 0.92,
            "consensus_decision": "APPROVE",
            "reasoning": "Valid transport rule. No conflicts detected in existing constraint set."
          },
          "consensus_score": 0.935,
          "evaluated_at": "2026-08-25T04:05:00.000Z"
        }
      }
    ]
  }
  ```

---

### Endpoint 2: `POST /v1/agent/:id/lessons/:lessonId/evaluate`
Triggers dual-engine evaluation across Google Gemini and 0G Compute TEE.

- **Request Body**:
  ```json
  {
    "force_tee_verification": true
  }
  ```

- **Response (200 OK)**:
  ```json
  {
    "ok": true,
    "lesson_id": "a40716bd-f686-47e7-aa4e-fb775ad96ccd",
    "state": "IN_REVIEW",
    "evaluation": {
      "consensus_score": 0.935,
      "recommendation": "APPROVE_AS_CONSTRAINT"
    }
  }
  ```

---

### Endpoint 3: `POST /v1/agent/:id/lessons/:lessonId/resolve`
Applies an operator decision to promote, quarantine, or reject the lesson.

- **Request Body**:
  ```json
  {
    "action": "PROMOTE_CONSTRAINT",
    "custom_correct_pattern": "Always include accept: application/json, text/event-stream on HyperMove MCP POST calls and parse data: SSE lines.",
    "operator_notes": "Verified against live MCP gateway on Aug 25."
  }
  ```

- **Zod Schema**:
  ```typescript
  export const ResolveLessonSchema = z.object({
    action: z.enum(['PROMOTE_CONSTRAINT', 'PROMOTE_SOP', 'QUARANTINE', 'REJECT']),
    custom_correct_pattern: z.string().optional(),
    operator_notes: z.string().optional(),
  });
  ```

- **Response (200 OK)**:
  ```json
  {
    "ok": true,
    "lesson_id": "a40716bd-f686-47e7-aa4e-fb775ad96ccd",
    "state": "PROMOTED_CONSTRAINT",
    "hypermove_constraint_id": "const_9b4e72a1",
    "resolved_at": "2026-08-25T04:10:00.000Z"
  }
  ```

---

### Endpoint 4: `POST /v1/agent/:id/lessons/pin-to-0g`
Pins all promoted lessons to 0G Storage as an immutable Merkle tree.

- **Response (200 OK)**:
  ```json
  {
    "ok": true,
    "pinned_count": 8,
    "merkle_root_hash": "0x7f9a8b1c4e2d3f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a",
    "zerog_tx_hash": "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",
    "download_url": "https://turbo-storage.0g.ai/download/0x7f9a8b1c4e2d3f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a"
  }
  ```

---

### Endpoint 5: `POST /v1/agent/:id/lessons/export-gws`
Exports all approved lessons into a formatted Google Doc team playbook via `gws`.

- **Response (200 OK)**:
  ```json
  {
    "ok": true,
    "doc_id": "1A2B3C4D5E6F7G8H9I0J",
    "doc_url": "https://docs.google.com/document/d/1A2B3C4D5E6F7G8H9I0J/edit",
    "exported_count": 8,
    "exported_at": "2026-08-25T04:12:00.000Z"
  }
  ```
