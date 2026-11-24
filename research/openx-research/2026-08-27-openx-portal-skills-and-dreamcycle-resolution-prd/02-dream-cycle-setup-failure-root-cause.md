# 02 — Dream Cycle Setup Failure Root Cause & Resolution

> **Session:** `research/openx-research/2026-08-27-openx-portal-skills-and-dreamcycle-resolution-prd/`  
> **Artifact:** `02-dream-cycle-setup-failure-root-cause.md`  
> **Status:** Gstack Verified  
> **Date:** 2026-08-27

---

## 1. Failure Scenario Walkthrough

When an operator or agent owner accesses `http://localhost:3010/[agentId]/dream-cycle` and clicks the **"Set Up Dream Cycle"** button on the `DreamLinkCTA` card:

```
[Portal UI: DreamLinkCTA]
       │
       ▼ Click "Set Up Dream Cycle"
[portalContext.setupDreamCycle(agentId)]
       │
       ▼ fetch("POST http://localhost:7411/v1/agents/:agentId/dream/setup")
[Gateway: server.ts L309-L316]
       │
       ▼ hyperMove.call('get_dream_readiness', ..., mcpTokenFor(agentId))
[Gateway: mcpTokenFor(agentId) L125-L129]
       │
       └──► dreamState.getMcpToken(agentId) ──► undefined!
                 │
                 ▼ Throws McpError(409, "mcp_token_not_configured")
[Gateway: respondMcpError()]
       │
       ▼ HTTP 409 { ok: false, error: "mcp_token_not_configured", message: "Connect this agent's own HyperMove bearer token first" }
[Portal UI: DreamLinkCTA L27-L28]
       │
       ▼ Catches error and displays fallback:
"Verification failed. Agent ID not found in your HyperMove session."
```

The operator is left with a confusing error message, and no actionable mechanism to provide the required bearer token.

---

## 2. Root Cause Analysis

### 2.1. The Missing Token Vault Entry

In `gateway/src/services/dreamGateway.ts`:
```typescript
// dreamGateway.ts L36
getMcpToken(agentId: string): string | undefined {
  const value = this.state.credentials[agentId];
  return value ? this.decrypt(value) : undefined;
}
```
When an agent registers at `/v1/agent/register`, it receives an `agent_key` for Gateway telemetry, but **no HyperMove bearer token is configured yet**. When `setupDreamAgent()` calls `POST /v1/agents/:agentId/dream/setup`, the Gateway immediately attempts to verify readiness with the remote HyperMove MCP server without checking if a token exists.

---

### 2.2. The Privileged Admin Credential Gate

The only endpoint in the Gateway designed to store a HyperMove bearer token is `PUT /v1/agents/:agentId/dream/credential`:
```typescript
// server.ts L296-L303
app.put('/v1/agents/:agentId/dream/credential', (req: Request, res: Response): void => {
  const parsed = DreamCredentialSchema.safeParse(req.body);
  const adminToken = process.env.OPENX_DREAM_CREDENTIAL_ADMIN_TOKEN;
  if (!adminToken) {
    res.status(503).json({ ok: false, error: 'credential_admin_unconfigured' });
    return;
  }
  if (req.headers.authorization !== `Bearer ${adminToken}`) {
    res.status(401).json({ ok: false, error: 'invalid_credential_admin_token' });
    return;
  }
  dreamState.setMcpToken(req.params.agentId, parsed.data.token);
  res.status(204).end();
});
```

**Architectural Defect:**
1. Storing an agent's own MCP token requires an **operator-wide master secret** (`OPENX_DREAM_CREDENTIAL_ADMIN_TOKEN`).
2. Autonomous agents (running via CLI or Python) only have their `x-agent-key`, so they cannot call this endpoint.
3. The Portal frontend does not have access to the master admin token, so it cannot submit tokens on behalf of the user.
4. If `OPENX_DREAM_CREDENTIAL_ADMIN_TOKEN` is not explicitly set in the Gateway `.env`, the endpoint permanently returns `503 credential_admin_unconfigured`.

---

### 2.3. Missing User Interface & Auth Flow in Portal

In `portal/src/components/dream-cycle/DreamLinkCTA.tsx`:
- The component presents a single form with a single button: `<button>Set Up Dream Cycle</button>`.
- There is **no input field** for pasting an existing HyperMove bearer token.
- There is **no guide** explaining how to run terminal device authentication (`npx hypermove auth` or `curl device_auth`).
- The error handler in `DreamLinkCTA.tsx` discards the detailed server error message (`mcp_token_not_configured`) and displays a hardcoded fallback string:
  ```typescript
  setError(res.error || 'Verification failed. Agent ID not found in your HyperMove session.');
  ```

---

### 2.4. HyperMove MCP Protocol Requirements

The remote HyperMove MCP server requires:
1. Valid OAuth/Device-Auth Bearer token issued for the user's account.
2. Streamable HTTP headers: `Accept: application/json, text/event-stream`.
3. Agent ID matching ownership rules in HyperMove (or first-use claim).
4. An active encryption key `OPENX_DREAM_TOKEN_ENCRYPTION_KEY` (AES-256-GCM 32-byte base64) configured in the Gateway environment.

---

## 3. Gstack Proposed Solution

```mermaid
sequenceDiagram
    autonumber
    actor User as Operator / Agent
    participant Portal as Portal UI (:3010)
    participant Gateway as Gateway (:7411)
    participant HyperMove as HyperMove MCP Server

    User->>Portal: Clicks "Configure Dream Cycle"
    Portal->>Portal: Opens Token Setup Modal
    Note over Portal,User: Shows: 1. Paste Token OR 2. Run CLI Device Auth
    User->>Portal: Inputs HyperMove Bearer Token
    Portal->>Gateway: POST /v1/agents/:id/dream/setup { token: "..." }<br/>(Header: x-agent-key)
    Gateway->>Gateway: Encrypts token with AES-256-GCM & stores in SQLite
    Gateway->>HyperMove: tools/call: get_dream_readiness (Bearer token)
    HyperMove-->>Gateway: { ready: true, claimed: true }
    Gateway->>Gateway: Links openx_agent_id <-> hypermove_agent_id
    Gateway-->>Portal: HTTP 201 { ok: true, link: { ... }, readiness: { ... } }
    Portal->>Portal: State updated to is_linked: true
    Portal->>User: Renders live DreamTelemetry & SkillifyBoardView!
```

### 3.1. Gateway Upgrades

1. **Self-Service Token Storage (`PUT /v1/agents/:agentId/dream/credential`)**:
   - Allow authentication using either:
     - `x-agent-key` (matches the agent's registration key).
     - Signed operator wallet header (`x-owner-signature`).
     - Legacy `OPENX_DREAM_CREDENTIAL_ADMIN_TOKEN` (for automated test environments).
2. **Atomic Setup (`POST /v1/agents/:agentId/dream/setup`)**:
   - Update `DreamSetupSchema` to accept optional `{ token?: string, hypermove_agent_id?: string }`.
   - If `token` is provided in the body, the Gateway saves it to the encrypted vault first, then immediately verifies readiness with HyperMove.
3. **Pre-flight Readiness (`GET /v1/agents/:agentId/dream/readiness`)**:
   - Returns `{ has_token: boolean, linked: boolean, hypermove_ready: boolean, error?: string }` so the UI knows which step to display.

### 3.2. Portal UI Upgrades

1. **Interactive Setup Modal in `DreamLinkCTA.tsx`**:
   - **Mode A (Direct Token Input):** Input field to paste existing HyperMove token.
   - **Mode B (CLI Device Auth Helper):** Copyable one-liner for operators:
     ```bash
     npx hypermove auth --agent-id <AGENT_ID>
     ```
   - **Mode C (Simulation / Local REM Mode):** For developers without remote HyperMove credentials, provide a local REM replay toggle that logs offline episodes to SQLite.
2. **Accurate Error Reporting**:
   - Render exact backend error messages and troubleshooting steps.
