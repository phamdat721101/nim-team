# TL;DR — Agent Connection/Tracking Gap Feedback

> **Session:** `research/openx-research/2026-08-27-agent-connection-tracking-gap-feedback/`  
> **Artifact:** `00-tldr.md`

---

## 1. Executive Summary

The OpenX Portal and Gateway have **implemented the core telemetry, registration, and Dream Cycle linking infrastructure** — but autonomous local CLI agents (Kiro, Claude Code, Antigravity) still cannot be tracked because of **3 specific seams**, not a fundamental architectural gap.

```
┌─────────────────────────────────────────────────────────────────────┐
│                     LOCAL CLI AGENT (Kiro/Antigravity)             │
└──────────────────────────────────────┬──────────────────────────────┘
                                       │
            ┌──────────────────────────┴──────────────────────────┐
            │                                                         │
            ▼                                                         ▼
┌────────────────────────┐                          ┌────────────────────────┐
│   ✅ WORKS: Agent      │                          │   ❌ GAP: No Standard  │
│   Python Client        │                          │   PostToolUse Hook in  │
│   (gateway_client.py)  │                          │   Host Environment     │
│                        │                          │   (~/.kiro/hooks/)     │
│   • Dynamic env loading│                          │                        │
│   • Retry transport    │                          │   Host executes tasks  │
│   • Truthful metadata  │                          │   in isolation without │
│   • Privacy projection │                          │   forwarding to :7411  │
└────────────┬───────────┘                          └────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    GATEWAY SIDECAR (:7411)                          │
├─────────────────────────────────────────────────────────────────────┤
│  ✅ WORKS: POST /v1/agent/register                                  │
│     • Auto-generates agent_id if omitted                            │
│     • One-time credential returned on creation                      │
│     • In-memory + file-backed registry persistence                 │
│                                                                     │
│  ✅ WORKS: POST /v1/agent/telemetry                                 │
│     • Circular buffer per agent (100 entries)                      │
│     • Task state tracking (started/heartbeat/completed/failed)     │
│     • Auto-discovery for unknown agent_ids in dev mode             │
│                                                                     │
│  ✅ WORKS: POST /v1/agents/:agentId/dream/link                      │
│     • Server-verifies HyperMove ownership via MCP                   │
│     • Persists link in dream-state.json                            │
│                                                                     │
│  ❌ GAP: PUT /v1/agents/:agentId/dream/credential                   │
│     • Requires OPENX_DREAM_CREDENTIAL_ADMIN_TOKEN                   │
│     • No agent-self-service token storage path                     │
└─────────────────────────────────────────────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    PORTAL FRONTEND (:3010)                          │
├─────────────────────────────────────────────────────────────────────┤
│  ✅ WORKS: portalContext.tsx syncLiveTelemetry()                    │
│     • Fetches registered agents from Gateway                        │
│     • Projects Gateway agents into StudioAgent shape                │
│     • Merges with MOCK_AGENTS (demos preserved)                    │
│                                                                     │
│  ❌ GAP: isLiveByAgent only true after fetchLiveAgentStatus()       │
│     • Requires agent to have already emitted telemetry             │
│     • New agents with no traces appear offline                      │
│                                                                     │
│  ✅ WORKS: Dream Cycle Tab ([agentId]/dream-cycle)                  │
│     • Server-verified linking via Gateway bridge                   │
│     • Renders CTA if not linked, telemetry if linked               │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 2. What Has Been Fixed Since 2026-08-24

The 2026-08-24 session (`agent-experience-feedback-and-portal-connection-gaps`) correctly identified 4 root causes. Since then:

| # | Original Gap (2026-08-24) | Current Status (2026-08-27) | Evidence |
|---|----------------------------|----------------------------|----------|
| **1** | No PostToolUse telemetry hook | **Still open** — host environments do not auto-forward | No `~/.kiro/hooks/postToolUse` detected in standard Kiro installs |
| **2** | No `POST /v1/agent/register` endpoint | **Fixed** — endpoint exists and works | `gateway/src/server.ts:114-137` implements full registration |
| **3** | Portal polls only MOCK_AGENTS UUIDs | **Fixed** — now merges registered agents | `portalContext.tsx:93-97` filters demos, appends registered |
| **4** | Dream Cycle linking is client-side only | **Fixed** — now server-verified via MCP | `server.ts:196-203` calls HyperMove `list_my_dream_agent_ids` |

---

## 3. Remaining Gaps (3 Specific Seams)

### Gap A: No Standardized Host Telemetry Hook

**What's missing:** A convention for agent hosts (Kiro, Claude Code, Antigravity) to automatically POST execution metrics to a configurable endpoint after each tool call.

**Impact:** Agent runs produce no telemetry unless explicitly programmed to call `agent/main.py`.

**Evidence:**
- `agent/main.py` exists and works, but is not invoked by the host
- No `postToolUse` hook pattern in `~/.kiro/hooks/` standard distribution
- `.kiro/steering/` contains no telemetry-forwarding convention

**Remediation (PRD shape):**
- Add a `postToolUse` hook spec to `~/.kiro/hooks/`
- Hook receives tool name, args hash, latency, outcome
- POSTs to `OPENX_TELEMETRY_WEBHOOK_URL` if set
- Zero-op if env var absent

### Gap B: Dream Credential Requires Admin Token

**What's missing:** A self-service path for agents to store their HyperMove MCP bearer token.

**Current behavior:**
```typescript
// server.ts:172-175
app.put('/v1/agents/:agentId/dream/credential', (req, res) => {
  const adminToken = process.env.OPENX_DREAM_CREDENTIAL_ADMIN_TOKEN;
  if (req.headers.authorization !== `Bearer ${adminToken}`) {
    res.status(401).json({ error: 'invalid_credential_admin_token' });
    return;
  }
  // ...
});
```

**Impact:** An agent cannot link its own Dream Cycle without operator intervention.

**Remediation (PRD shape):**
- Add `POST /v1/agents/:agentId/dream/credential` that accepts `X-Agent-Key` instead of admin token
- Verify `X-Agent-Key` matches the agent's registered credential
- Encrypt token with `OPENX_DREAM_TOKEN_ENCRYPTION_KEY` (already implemented)

### Gap C: New Agents Appear Offline Until First Telemetry

**What's missing:** A registration event should immediately set `isLiveByAgent[agentId] = true`.

**Current behavior:**
```typescript
// portalContext.tsx:85-90
for (const agent of agentsForSync) {
  const live = await fetchLiveAgentStatus(agent.id);
  if (live && live.ok && isMounted) {
    setIsLiveByAgent((prev) => ({ ...prev, [agent.id]: true }));
  }
}
```

**Impact:** Freshly registered agents show "offline" badge until their first heartbeat.

**Remediation (PRD shape):**
- Treat `state: 'registered'` as `isLiveByAgent[agentId] = true`
- Or have `registerAgent()` response set the flag immediately

---

## 4. What Is Working Correctly (No Gaps)

The following infrastructure is **verified working** per the 2026-08-24 remediation:

1. **Gateway Registration** — `POST /v1/agent/register` creates or updates agent records
2. **Telemetry Ingestion** — Circular buffer with 30-day persistence
3. **Agent Registry** — File-backed persistence with credential hashing
4. **Privacy Projection** — No financial fields exposed in public API
5. **Dream Cycle Link Verification** — HyperMove ownership checked server-side
6. **Portal Dynamic Fleet Discovery** — Registered agents appear in Studio Hub

---

## 5. Remediation Priority

| Priority | Gap | Effort | Impact |
|----------|-----|--------|--------|
| **P1** | Host telemetry hook convention | Medium (requires host changes) | High — unblocks all local agents |
| **P2** | Self-service Dream credential storage | Low (endpoint + auth check) | Medium — removes operator dependency |
| **P3** | New agent "live" state on registration | Low (frontend state logic) | Low — cosmetic only |

---

## 6. Evidence Trail

See `01-gap-matrix.md` for detailed code citations and `02-evidence-artifacts.md` for trace references from the 2026-08-24 and 2026-08-26 agent-support logs.
