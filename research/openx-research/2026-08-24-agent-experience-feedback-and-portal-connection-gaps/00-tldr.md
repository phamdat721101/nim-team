# TL;DR — Agent Experience Feedback & Portal Connection Breakdown

> **Session:** `research/openx-research/2026-08-24-agent-experience-feedback-and-portal-connection-gaps/`  
> **Artifact:** `00-tldr.md`

---

## 1. Executive Summary

When an autonomous AI agent (such as a local Kiro agent, Claude Code instance, or Antigravity subagent) attempts to connect, register, and be monitored within the **OpenX Agent Portal**, the integration currently breaks down across **4 distinct layers**:

```
┌───────────────────────────────┐
│     Local Kiro CLI Agent      │
└──────────────┬────────────────┘
               │ ❌ 1. No PostToolUse / telemetry webhook configured in ~/.kiro/settings.json
               ▼
┌───────────────────────────────┐
│  Gateway Sidecar (Port 7411)  │
└──────────────┬────────────────┘
               │ ❌ 2. No POST /v1/agent/register endpoint; upstream OpenX demands human wallet JWT
               ▼
┌───────────────────────────────┐
│  Portal Frontend (Port 3010)  │
└──────────────┬────────────────┘
               │ ❌ 3. portalContext.tsx strictly polls 3 hardcoded MOCK_AGENTS UUIDs
               │ ❌ 4. linkDreamCycle() is an unverified, unpersisted client-side string check
               ▼
┌───────────────────────────────┐
│  OpenX Studio Dashboard (/)   │  <-- Local agent is 100% INVISIBLE
└───────────────────────────────┘
```

---

## 2. The 4 Root Causes

| # | Seam / Layer | Observed Failure Mode | Impact on Autonomous Agent |
|---|---|---|---|
| **1** | **Host Integration**<br>(`~/.kiro/`, `.kiro/`) | Kiro host executes tasks in complete isolation without an OpenX telemetry hook or MCP forwarder. | Tool calls, token costs, latency, and status are never dispatched to the Gateway. |
| **2** | **Gateway Registration**<br>(`gateway/src/server.ts`) | No `POST /v1/agent/register` endpoint exists; upstream registration requires a human Privy wallet signature. | Autonomous agents cannot declare their identity, model type, capabilities, or owner address. |
| **3** | **Portal Visibility**<br>(`portalContext.tsx`) | `syncLiveTelemetry()` iterates strictly over `for (const agent of MOCK_AGENTS)`. | Dispatched telemetry from any dynamic or local `agent_id` is silently buffered in memory but ignored by the UI. |
| **4** | **Dream Cycle Bridge**<br>(`[agentId]/dream-cycle`) | Linking uses client-side `startsWith('hypermove_agent_')` in React state with zero server-side verification. | Local agent cannot genuinely link to its HyperMove Dream Cycle session or review synthesized skills. |

---

## 3. Four-Step Actionable Remediation Plan

1. **Phase 1 (Immediate Zero-Code Unblock):** Alias local agent telemetry to emit the primary mock UUID (`f8b2d1c9-724e-4f16-9562-581335b2df01`), immediately activating live telemetry visualization in the portal.
2. **Phase 2 (Dynamic Fleet Discovery in Portal UI):** Update `portalContext.tsx` to query `GET /v1/agent/telemetry`, discover all active `agent_id` strings, and dynamically instantiate live agent session cards.
3. **Phase 3 (Gateway In-Memory Auto-Registration):** Allow `gateway/src/services/agentIngestionStore.ts` to auto-register any unrecognized `agent_id` upon receiving its first telemetry heartbeat.
4. **Phase 4 (Standardized Kiro Telemetry Hook):** Add a lightweight `postToolUse` webhook or `nim-monitor` telemetry forwarder to `.kiro/hooks/` that automatically posts execution metrics to `http://localhost:7411/v1/agent/telemetry`.

---

## 4. Key Takeaway for Implementers

No architectural redesign of the OpenX data model is needed. The underlying telemetry shapes (`POST /v1/agent/telemetry`) and introspection schemas (`GET /v1/agent/status`) are already mature and fully conformant to PRD 001/002. The gap is purely in the **registration handshake**, the **portal's fixed-UUID filter**, and the **host's post-execution reporting hook**.
