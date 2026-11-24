# TL;DR — OpenX Portal Skills Visibility & Dream Cycle Setup Resolution PRD

> **Session:** `research/openx-research/2026-08-27-openx-portal-skills-and-dreamcycle-resolution-prd/`  
> **Artifact:** `00-tldr.md`  
> **Status:** Gstack Verified / Implementation Ready  
> **Date:** 2026-08-27

---

## 1. Executive Summary

Following live agent integration testing of the Antigravity Research Agent (`0c82648b-bda7-4b8c-910a-64aca09b6435`) against the OpenX Gateway sidecar (`:7411`) and OpenX Portal (`:3010`), **two major functional friction points** were identified:

1. **Missing Skills & Tool-Callings in Portal UI:** While the agent successfully registered capabilities (`nim-skill`, `google-workspace-cli.sheets.read`, `web-search`) and emitted telemetry, the Portal's **Skills Catalog** (`/[agentId]/skills`) displayed an empty state (`Zero Skills Checklist`), and tool execution metrics lacked a dedicated operational history view.
2. **Dream Cycle Setup Button Failure:** Clicking **"Set Up Dream Cycle"** in the Portal UI failed immediately with a misleading error (*"Verification failed. Agent ID not found in your HyperMove session."*). The root cause is a tight coupling to a missing HyperMove bearer token, compounded by an admin-only credential gate that blocked self-service token configuration.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                   CURRENT GAPS VS. GSTACK RESOLUTION ARCHITECTURE                       │
└────────────────────────────────────────────────────────────────────────────────────────┘

 [CURRENT STATE — BREAKDOWN]
 ┌─────────────────────────┐          POST /v1/agent/sync (capabilities: [...])
 │   Agent / CLI Worker    │ ─────────────────────────────────────────────┐
 └─────────────────────────┘                                             │
                                                                         ▼
 ┌─────────────────────────┐   GET /v1/agent/status    ┌──────────────────────────────────┐
 │   Portal UI (:3010)     │ ◄──────────────────────── │      Gateway Sidecar (:7411)     │
 │  • skillsData[agentId]  │                           │  • agent.capabilities: string[]  │
 │    reads MOCK only!     │   POST .../dream/setup    │  • no GET /skills endpoint       │
 │  • Setup Dream Button   │ ────────────────────────► │  • mcpTokenFor() throws 409!     │
 │    FAILS (409 No Token) │ ◄──────────────────────── │  • PUT credential requires ADMIN │
 └─────────────────────────┘      409 No Token Error   └──────────────────────────────────┘

 [RESOLVED STATE — GSTACK UNIFIED ARCHITECTURE]
 ┌─────────────────────────┐          1. POST /v1/agent/sync + POST /skills/candidate
 │   Agent / CLI Worker    │ ─────────────────────────────────────────────┐
 └─────────────────────────┘                                             │
                                                                         ▼
 ┌─────────────────────────┐   2. GET /v1/agents/:id/skills   ┌───────────────────────────┐
 │   Portal UI (:3010)     │ ◄─────────────────────────────── │  Gateway Sidecar (:7411)  │
 │  • Live Skills Table    │                                  │  • Auto-projects caps to  │
 │    hydrates dynamically │   3. Self-Service Token Modal    │    rich SkillItem format  │
 │  • Dream Token Modal    │ ───────────────────────────────► │  • Self-service PUT /cred │
 │    with Device Auth     │      PUT /credential (x-key)     │    using x-agent-key auth │
 │  • Atomic Setup Flow    │   4. POST .../dream/setup {tok}  │  • Atomic setup with token│
 │    verifies & links     │ ───────────────────────────────► │  • Validates HyperMove MCP│
 └─────────────────────────┘ ◄─────────────────────────────── └───────────────────────────┘
```

---

## 2. Root Cause Summary Matrix

| Domain | Issue Description | Root Cause | Impact | Gstack Resolution |
| :--- | :--- | :--- | :--- | :--- |
| **Skills Catalog** | `/[agentId]/skills` shows empty zero-skills checklist for dynamic agents. | `portalContext.tsx` retrieves skills strictly from static `MOCK_SKILLS_DATA[agentId]`. Gateway stores `capabilities: string[]` but exposes no `GET /v1/agents/:agentId/skills` projection route. | Operator cannot see or manage tools attached to newly registered agents. | Implement Gateway `GET /v1/agents/:agentId/skills` and auto-project capabilities into `SkillItem` schema in `portalContext.tsx`. |
| **Tool Tracking** | Tool call telemetry is recorded in traces & ledger but hidden from skills view. | Tool metrics are stored in `telemetry_events` and `usage_events`, but the Skills Table does not render live invocation stats or recent call latencies. | Lack of visibility into real-time tool performance and frequency. | Add Live Tool Activity Drawer and embed invocation counts into `SkillsTable.tsx`. |
| **Dream Cycle Setup** | Clicking "Set Up Dream Cycle" button fails instantly. | `POST /v1/agents/:agentId/dream/setup` calls `mcpTokenFor()`, which throws `409 mcp_token_not_configured` because the agent has no HyperMove bearer token in the vault. | Dream Cycle cannot be activated from the Portal UI. | Add self-service token input modal in `DreamLinkCTA.tsx` and allow atomic token transmission in `POST /setup`. |
| **Dream Credential Gate** | Agent cannot configure its own HyperMove token. | `PUT /v1/agents/:agentId/dream/credential` is gated behind an operator secret `OPENX_DREAM_CREDENTIAL_ADMIN_TOKEN` (`Bearer`). | Autonomous agents and self-serve operators cannot provide their own token. | Update endpoint to accept either `x-agent-key` (agent-owned) or operator wallet signature, deprecating admin requirement for self-owned agents. |
| **Error Feedback** | Portal displays generic "Agent ID not found in HyperMove session". | `DreamLinkCTA.tsx` masks HTTP 409/503 errors behind a hardcoded fallback string. | Operator has no guidance on how to fix the error (e.g. need to run terminal device auth). | Provide structured error banners with copyable CLI auth commands (`npx hypermove auth`). |

---

## 3. High-Level Architectural Changes

1. **Gateway Ingestion & Skills Projection (`gateway/src/server.ts`, `services/agentRegistry.ts`)**:
   - Add `GET /v1/agents/:agentId/skills` to return unified array of candidate skills + projected capabilities.
   - Upgrade `PUT /v1/agents/:agentId/dream/credential` to allow authentication via `x-agent-key`.
   - Update `POST /v1/agents/:agentId/dream/setup` to optionally accept `{ token?: string }` directly in the payload for one-step setup.
   - Add `GET /v1/agents/:agentId/dream/readiness` endpoint for pre-flight status checks.

2. **Portal Client & UI Layer (`portal/src/lib/portalContext.tsx`, `components/`)**:
   - Refactor `getSkills(agentId)` in `portalContext.tsx` to fetch from Gateway API and fall back gracefully to local state.
   - Upgrade `DreamLinkCTA.tsx` with an interactive Token Provisioning Modal featuring copyable device-auth CLI instructions and token paste input.
   - Enhance `SkillsTable.tsx` to display real-time execution statistics (invocations, average latency, last used timestamp) derived from `telemetryEvents` and `usageSummaries`.

3. **Storage & Persistence (`gateway/src/services/dreamGateway.ts`, `database.ts`)**:
   - Persist candidate skills submitted via `POST /v1/agent/skills/candidate` into SQLite `gateway_state`.
   - Ensure encrypted token vault stores credentials safely with AES-256-GCM.

---

## 4. Navigation Guide

- [`01-portal-skills-and-tooling-analysis.md`](file:///Users/phamdat/biz-team/bd-team/research/openx-research/2026-08-27-openx-portal-skills-and-dreamcycle-resolution-prd/01-portal-skills-and-tooling-analysis.md): In-depth analysis of the Skills catalog and tool-calling telemetry pipeline.
- [`02-dream-cycle-setup-failure-root-cause.md`](file:///Users/phamdat/biz-team/bd-team/research/openx-research/2026-08-27-openx-portal-skills-and-dreamcycle-resolution-prd/02-dream-cycle-setup-failure-root-cause.md): Complete failure trace of the Dream Cycle setup button and token vault mechanics.
- [`03-gstack-system-architecture-spec.md`](file:///Users/phamdat/biz-team/bd-team/research/openx-research/2026-08-27-openx-portal-skills-and-dreamcycle-resolution-prd/03-gstack-system-architecture-spec.md): Technical specification of API schemas, database schemas, and component architecture.
- [`04-gstack-verification-and-implementation-plan.md`](file:///Users/phamdat/biz-team/bd-team/research/openx-research/2026-08-27-openx-portal-skills-and-dreamcycle-resolution-prd/04-gstack-verification-and-implementation-plan.md): Step-by-step phased roadmap, acceptance tests, and delivery contract.
