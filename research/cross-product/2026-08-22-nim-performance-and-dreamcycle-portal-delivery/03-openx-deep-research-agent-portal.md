# OpenX Deep Research Analyst as Agent Portal — Current State & Gaps

> **Session:** `research/cross-product/2026-08-22-nim-performance-and-dreamcycle-portal-delivery/`  
> **Artifact:** `03-openx-deep-research-agent-portal.md`

---

## 1. Architecture & Dual-Language Separation

`openx-deep-research-analyst` is split strictly across two languages:

```mermaid
graph TD
    subgraph Python Agent: agent/
        A[main.py Orchestrator] -->|Google ADK / Gemini 3.5| B[GWS Search & Research Tools]
        A -->|urllib HTTP Client| C[gateway_client.py]
    end

    subgraph Node.js Sidecar: gateway/ (:7411)
        C -->|POST /v1/agent/telemetry| D[server.ts Express Gateway]
        C -->|GET /v1/agent/status| D
        D --> E[agentStatusComposer.ts]
        D --> F[agentIngestionStore.ts (Memory Store)]
        E -->|Read-only HTTP| G[OpenX Core: fhe-ai-context :3010]
    end

    subgraph Next.js Portal UI: portal/ (:3000)
        H[ConnectPage / Ingestion Console] -->|Poll GET /v1/agent/telemetry| D
        I[DreamCyclePage] -->|Read Aggregated Telemetry| D
        J[WalletPage / SkillsPage] -->|Mock & Live Fallback| D
    end
```

---

## 2. Implemented PRD Specifications

### PRD 001: `GET /v1/agent/status` (Agent Self-Introspection)
Returns a composed 5-section response:
1. **`info`**: Agent identity, slug, owner address, and on-chain ERC-8004 verification state.
2. **`status`**: Live reachability, error messages (truncated to 200 chars), rate-limit flags.
3. **`model`**: Configured model (`gemini-3.5`, `gpt-4o-mini`) and registered capability packages.
4. **`credits`**: USDC token balances, MTD consumed, or honest `reason: "auth_required"`.
5. **`memory`**: Episode count, fact count, skills count, 14-day activity array, and last query timestamp.

### PRD 002: Real-Time Ingestion & Telemetry
- `POST /v1/agent/telemetry`: Ingests model name, tokens used, latency, and tool invocation counts.
- `POST /v1/agent/memory/episode`: Ingests real-time episodic memories into the sidecar store.
- `GET /v1/agent/telemetry`: Portal-facing feed exposing all live agent streams.

---

## 3. Remaining Production Gaps

| Gap ID | Description | Root Cause | Resolution Action |
|---|---|---|---|
| **GAP-04** | Portal `/connect` ignores dynamic agent sessions | `portalContext.tsx` only polls 3 hardcoded `MOCK_AGENTS` UUIDs. | Implement PRD 002 Fix B: query `GET /v1/agent/telemetry` to discover all active IDs and render "Live Session" cards. |
| **GAP-05** | Autonomous agent credit balance returns `auth_required` | OpenX backend requires human wallet JWT for `GET /v3/credits/me`. | Retain honest fallback in v1; implement agent bearer token in OpenX Phase 3. |
| **GAP-06** | Dream Cycle metrics not forwarded to Portal Gateway | Local runner writes to `.nim/` but doesn't dispatch HTTP telemetry to `:7411`. | Add lightweight HTTP POST to `scripts/dream-cycle-daily-loop.ts` to push dream outcomes to the sidecar. |
