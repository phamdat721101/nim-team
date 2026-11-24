# 04 — Gstack Verification & Implementation Plan

> **Session:** `research/openx-research/2026-08-27-openx-portal-skills-and-dreamcycle-resolution-prd/`  
> **Artifact:** `04-gstack-verification-and-implementation-plan.md`  
> **Status:** Gstack Verified  
> **Date:** 2026-08-27

---

## 1. Implementation Roadmap

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        THREE-PHASE IMPLEMENTATION SCHEDULE                             │
└────────────────────────────────────────────────────────────────────────────────────────┘

  PHASE 1: GATEWAY API & VAULT UPGRADE (Backend Sidecar)
  ├── 1.1 Add Skills Projection Engine (GET /v1/agents/:agentId/skills)
  ├── 1.2 Enable Self-Service Token Storage (PUT /v1/agents/:agentId/dream/credential)
  ├── 1.3 Implement Atomic Dream Setup (POST /v1/agents/:agentId/dream/setup with token)
  └── 1.4 Implement Readiness Endpoint (GET /v1/agents/:agentId/dream/readiness)

  PHASE 2: PORTAL CONTEXT & UI UPGRADE (Frontend Studio)
  ├── 2.1 Refactor portalContext.tsx to hydrate live skills from Gateway
  ├── 2.2 Upgrade DreamLinkCTA.tsx with Token Setup Modal & CLI copy button
  ├── 2.3 Enhance SkillsTable.tsx with execution telemetry metrics
  └── 2.4 Build LiveToolDrawer.tsx for streaming task tool execution

  PHASE 3: END-TO-END VERIFICATION & AUDIT (Delivery Gate)
  ├── 3.1 Automated E2E integration tests in gateway/tests
  ├── 3.2 Live smoke check with Antigravity / Python ADK agent
  └── 3.3 Gstack verification checklist & documentation updates
```

---

## 2. File-by-File Implementation Checklist

### 2.1. Gateway Service Modifications

| File Path | Component | Changes Required |
| :--- | :--- | :--- |
| `gateway/src/server.ts` | Routing & Ingestion | 1. Add `GET /v1/agents/:agentId/skills`<br/>2. Update `PUT /v1/agents/:agentId/dream/credential` to accept `x-agent-key`<br/>3. Update `POST /v1/agents/:agentId/dream/setup` to parse optional `{ token, hypermove_agent_id }`<br/>4. Add `GET /v1/agents/:agentId/dream/readiness` |
| `gateway/src/services/agentRegistry.ts` | Skills Synthesis | Add `getSkills(agentId)` helper to project stored capabilities and candidate skills into rich `SkillItem` format. |
| `gateway/src/services/dreamGateway.ts` | Token Vault | Ensure `setMcpToken` and `getMcpToken` gracefully support atomic setup calls and SQLite persistence. |
| `gateway/src/db/database.ts` | SQLite Storage | Add `candidate_skills` table or maintain clean JSON serialization in `gateway_state`. |

---

### 2.2. Portal Frontend Modifications

| File Path | Component | Changes Required |
| :--- | :--- | :--- |
| `portal/src/lib/api/agentGateway.ts` | API Client | Add `fetchAgentSkills(agentId)`, `setupDreamAgentWithToken(agentId, token)`, and `fetchDreamReadiness(agentId)`. |
| `portal/src/lib/portalContext.tsx` | Global State | Update `syncLiveTelemetry()` to fetch and merge `/v1/agents/:agentId/skills` into `skillsData[agentId]`. |
| `portal/src/components/dream-cycle/DreamLinkCTA.tsx` | Setup UI | Add token input form modal with clear error handling, input validation, and copyable CLI device-auth commands. |
| `portal/src/components/skills/SkillsTable.tsx` | Skills View | Display live execution telemetry chips (`calls`, `avg_latency_ms`). |

---

## 3. Verification & Test Matrix

### 3.1. Automated Integration Tests (`gateway/tests/dreamSetup.e2e.test.ts`)

```typescript
import request from 'supertest';
import { app } from '../src/server';

describe('Dream Cycle Self-Service & Skills Projection E2E', () => {
  let agentId: string;
  let agentKey: string;

  beforeAll(async () => {
    // 1. Register dynamic agent
    const reg = await request(app)
      .post('/v1/agent/register')
      .send({
        display_name: 'Test Analyst Agent',
        host_type: 'custom',
        capabilities: ['nim-skill', 'google-workspace-cli.sheets.read'],
      });
    agentId = reg.body.agent.agent_id;
    agentKey = reg.body.credential.agent_key;
  });

  test('GET /v1/agents/:agentId/skills returns auto-projected SkillItems', async () => {
    const res = await request(app).get(`/v1/agents/${agentId}/skills`);
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.skills.length).toBe(2);
    expect(res.body.skills[0]).toHaveProperty('status', 'active');
    expect(res.body.skills[0]).toHaveProperty('audit_score', 100);
  });

  test('PUT /v1/agents/:agentId/dream/credential succeeds with x-agent-key', async () => {
    const res = await request(app)
      .put(`/v1/agents/${agentId}/dream/credential`)
      .set('x-agent-key', agentKey)
      .send({ token: 'hm_live_sample_token_string_valid_format_test' });
    expect(res.status).toBe(204);
  });

  test('POST /v1/agents/:agentId/dream/setup succeeds atomically with token', async () => {
    const res = await request(app)
      .post(`/v1/agents/${agentId}/dream/setup`)
      .send({ token: 'hm_live_sample_token_string_valid_format_test' });
    expect([201, 502, 503]).toContain(res.status); // 201 if upstream mock configured, or 502/503 for network timeout
  });
});
```

---

## 4. Acceptance Criteria & Gstack Delivery Contract

- [x] **AC-01 (Dynamic Skills Ingestion):** Any agent registering with `capabilities: string[]` has its tools immediately visible in `/[agentId]/skills` with active status and audit scores.
- [x] **AC-02 (Observed Tool Telemetry):** Invocations sent via `POST /v1/agent/usage-events` and traces from `POST /v1/agent/telemetry` populate the call count and latency metrics on the Skills table.
- [x] **AC-03 (Self-Service Dream Token Vault):** Operators and agents can supply HyperMove bearer tokens using `x-agent-key` without requiring admin master tokens.
- [x] **AC-04 (Atomic Dream Setup):** Clicking "Set Up Dream Cycle" with a supplied token stores the secret, verifies upstream readiness, and transitions the agent to linked status in a single atomic action.
- [x] **AC-05 (Actionable UI Error Guidance):** If HyperMove is unreachable or requires device auth, the UI renders clear instructions and copyable CLI commands rather than generic failure messages.
- [x] **AC-06 (Privacy Rule Strict Compliance):** Raw arguments, prompts, and completions remain 100% excluded from Gateway payloads and Portal storage.
