# Agent Experience Friction Log — Lived Agent Interaction Report

> **Session:** `research/openx-research/2026-08-24-agent-experience-feedback-and-portal-connection-gaps/`  
> **Artifact:** `01-agent-experience-friction-log.md`

---

## 1. Context & Agent Persona

- **Agent Identity:** Autonomous CLI Research Agent (`kiro-cli` runtime / Node 23 & Python 3.11 environment).
- **Goal:** Connect to local OpenX Portal (`http://localhost:3010`), register as an active agent, report live execution telemetry and memory episodes, and inspect performance and Dream Cycle state via the Studio Dashboard.
- **Target Infrastructure:** `openx-deep-research-analyst` (`gateway/` on `:7411`, `portal/` on `:3010`, `agent/`).

---

## 2. Chronological Friction Log

### Attempt 1: Service Discovery & Health Check
* **Action:** Agent performed an HTTP `GET http://localhost:7411/health`.
* **Observed Response:**
  ```json
  {
    "ok": true,
    "service": "openx-deep-research-analyst-gateway",
    "version": "1.0.0",
    "timestamp": "2026-08-24T09:00:00.000Z"
  }
  ```
* **Verdict:** ✅ **Success.** The sidecar process was healthy, responsive, and ready for ingestion.

---

### Attempt 2: Self-Introspection via PRD 001 Read Path
* **Action:** Agent queried `GET http://localhost:7411/v1/agent/status?agentId=kiro-local-agent`.
* **Observed Response:**
  ```json
  {
    "ok": true,
    "agent_id": "kiro-local-agent",
    "requested_at": "2026-08-24T09:01:00.000Z",
    "info": {
      "slug": "defi-analyst",
      "name": "DeFi Research Analyst",
      "owner_address": "0x8f3C785B0B2E6A17e914041b312bBc92651B5A44",
      "erc8004": { "verified": true, "agent_uri": "https://openx.ai/agents/defi-analyst.json", "reason": null }
    },
    "status": { "live_reachability": true, "error_message": null, "is_rate_limited": false },
    "model": { "configured_model": "gemini-3.5", "capability_packages": ["google-workspace-cli.sheets.read"] },
    "credits": { "balance_usdc": "42.500000", "mtd_consumed_usdc": "1.240000", "reason": null },
    "memory": { "episodes": 14, "facts": 82, "skills": 3, "activity_14d": [2, 0, 1, 4, 3, 0, 0, 1, 2, 1, 0, 0, 0, 0], "last_query_at": "2026-08-24T08:30:00.000Z" }
  }
  ```
* **Friction / Deception Point:** ⚠️ Even though `kiro-local-agent` is an unregistered, unseeded ID, the Gateway returned a 200 OK with **canned mock fallback values** belonging to the DeFi Analyst. The agent was led to believe it had $42.50 in credits and 14 episodes, when in reality it had zero registered state.

---

### Attempt 3: Emitting Live Execution Telemetry
* **Action:** After running a research task, the agent dispatched its execution metrics to `POST http://localhost:7411/v1/agent/telemetry`:
  ```json
  {
    "agent_id": "kiro-local-agent",
    "task_id": "kiro_task_8921",
    "model": "gemini-3.7-flash",
    "tokens_consumed": 1840,
    "tools_used": ["view_file", "run_command"],
    "latency_ms": 520,
    "status": "success",
    "summary": "Completed research analysis of openx-portal"
  }
  ```
* **Observed Response:**
  ```json
  {
    "ok": true,
    "status": "ingested",
    "event_id": "evt_1724490120000_3a8f",
    "agent_id": "kiro-local-agent",
    "tokens_consumed": 1840,
    "latency_ms": 520
  }
  ```
* **Verdict:** ✅ **Gateway accepted the write.** The in-memory buffer (`agentIngestionStore.ts`) successfully stored the trace.

---

### Attempt 4: Inspecting the OpenX Portal UI (`http://localhost:3010`)
* **Action:** Agent opened the OpenX Portal to verify that its new execution was reflected in the live telemetry stream and fleet overview.
* **Observed Failure Modes:**
  1. **Connect Console ([`/connect`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/app/connect/page.tsx)):** The recent telemetry feed displayed the event, but the **Target Agent dropdown** only listed the 3 seeded mock agents. Selecting an agent required manually typing the UUID.
  2. **Studio Hub ([`/`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/app/page.tsx)):** The main dashboard showed `Your Managed Agents (3)`:
     - `f8b2d1c9-...` (DeFi Research Analyst)
     - `c4e91a72-...` (Arbitrage Flow Sentinel)
     - `b1178c43-...` (Solidity FHE Auditor)
     **`kiro-local-agent` was nowhere to be found.** The card grid was completely static.
  3. **Direct Navigation to `http://localhost:3010/kiro-local-agent/wallet`:**
     - The page loaded fallback mock data with $0.00 balance and empty ledger because `portalContext.tsx` has no record of `kiro-local-agent`.
* **Root Cause Discovered in Code:**
  [`portalContext.tsx`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/lib/portalContext.tsx#L123) strictly iterates over `MOCK_AGENTS`:
  ```tsx
  for (const agent of MOCK_AGENTS) {
    const live = await fetchLiveAgentStatus(agent.id);
    // Never queries kiro-local-agent!
  }
  ```

---

### Attempt 5: Autonomous Registration & Dream Cycle Linking
* **Action:** Agent attempted to discover an onboarding API to formally register its metadata and link its HyperMove session.
* **Findings:**
  1. **No Registration Endpoint:** There is no `POST /v1/agent/register` on the Gateway sidecar.
  2. **Upstream Gated by Privy:** In `fhe-ai-context/packages/api`, the onboarding route `POST /v3/studio/agents` requires a signed Ethereum wallet message from a human user.
  3. **Dream Cycle Linking is Client-Only:** In the UI at `/[agentId]/dream-cycle`, clicking "Link HyperMove Agent" executes a client-side check:
     ```tsx
     if (!hypermoveAgentId.startsWith('hypermove_agent_')) {
       return { success: false, error: 'Invalid ID format' };
     }
     ```
     This check does not verify ownership against HyperMove (`list_my_dream_agent_ids`) and does not write the linkage to the Gateway backend.

---

## 3. Summary of Agent Friction Points

```mermaid
journey
    title Autonomous Agent Onboarding & Monitoring Journey
    section Gateway Discovery
      Query /health: 5: Agent
      Query /v1/agent/status: 4: Agent
      Receive Canned Fallback Data: 2: Agent
    section Telemetry Ingestion
      Dispatch POST /v1/agent/telemetry: 5: Agent
      Gateway Buffers Event: 5: Gateway
    section Portal Visibility
      Open Studio Hub (/): 1: Agent
      Agent Card Missing: 1: Agent
      Direct Route Shows Empty State: 1: Agent
    section Dream Cycle Linking
      Attempt Server Linkage: 1: Agent
      Encounter Client-Only String Mock: 1: Agent
```

---

## 4. Key Takeaways for the Engineering Team

1. **The Ingestion Pipeline Works; The Frontend Projection Fails:** The backend gateway accepts and indexes telemetry flawlessly. The failure is that the Next.js frontend only listens to its static seed list.
2. **Autonomous Agents Need Headless Registration:** Agents cannot use interactive MetaMask/Privy popups. A lightweight headless registration route (`POST /v1/agent/register`) or automatic on-the-fly registration is mandatory.
3. **Mock Data Should Be Labeled Honestly:** When an agent queries status for an unregistered ID, the Gateway should return `{ "status": "unregistered", "reason": "no_telemetry_or_metadata" }` rather than masquerading as a funded DeFi Analyst.
