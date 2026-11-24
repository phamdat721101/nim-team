# Architectural Gap Matrix — OpenX Agent Portal Integration

> **Session:** `research/openx-research/2026-08-24-agent-experience-feedback-and-portal-connection-gaps/`  
> **Artifact:** `02-architectural-gap-matrix.md`

---

## 1. Overview of Integration Seams

The disconnect between local autonomous agents (e.g. Kiro, Claude Code, Antigravity) and the OpenX Portal occurs across **4 specific architectural boundaries**:

```
[Agent Host Subsystem] ───(Seam 1: Telemetry Hook)───> [Gateway Sidecar :7411]
                                                             │
                                                   (Seam 2: Registry & Store)
                                                             │
                                                             ▼
[Upstream Auth / MCP]  <───(Seam 4: Identity/Dream)─── [Portal Frontend :3010]
                                                   (Seam 3: Fleet Projection)
```

---

## 2. Exhaustive Gap Matrix

| Gap ID | Subsystem / File | Current Implementation (As-Is) | Target Specification (To-Be) | Severity | Effort |
|---|---|---|---|---|---|
| **GAP-01** | **Portal UI**<br>[`portalContext.tsx`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/lib/portalContext.tsx#L123) | `syncLiveTelemetry()` iterates strictly over `for (const agent of MOCK_AGENTS)`. Non-mock agent IDs are never queried. | Portal queries `GET /v1/agent/telemetry`, dynamically discovers all active `agent_id`s, and appends synthetic "Live Session" cards to the Studio Fleet. | **CRITICAL** | Small (~25 LOC) |
| **GAP-02** | **Gateway API**<br>[`server.ts`](file:///Users/phamdat/openx/openx-deep-research-analyst/gateway/src/server.ts) | No agent registration endpoint exists. Gateway only accepts telemetry for pre-existing or anonymous IDs. | Gateway exposes `POST /v1/agent/register` accepting `{ agent_id, name, slug, model, capabilities, owner_address }` and auto-registers unknown IDs on first telemetry event. | **HIGH** | Small (~40 LOC) |
| **GAP-03** | **Host Integration**<br>[`~/.kiro/settings.json`](file:///Users/phamdat/.kiro/settings.json)<br>[`.kiro/agents/default.json`](file:///Users/phamdat/biz-team/bd-team/.kiro/agents/default.json) | Kiro only has HyperMove MCP configured; only `preToolUse` has workspace hook. No `postToolUse` or end-session telemetry dispatcher. | Standardized Kiro hook or `nim-monitor` telemetry forwarder dispatches token counts, latency, and tool execution to `http://localhost:7411/v1/agent/telemetry`. | **HIGH** | Small (~30 LOC) |
| **GAP-04** | **Dream Cycle Tab**<br>[`portalContext.tsx`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/lib/portalContext.tsx#L380)<br>[`[agentId]/dream-cycle`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/app/[agentId]/dream-cycle/page.tsx) | `linkDreamCycle()` only tests `startsWith('hypermove_agent_')` in React state. No persistence in Gateway, no verification against HyperMove. | Gateway verifies ownership via HyperMove's `list_my_dream_agent_ids` MCP tool, stores `hypermove_dream_agent_id` in registry, and streams live REM metrics. | **MEDIUM** | Medium (~80 LOC) |
| **GAP-05** | **Gateway Introspection**<br>[`agentStatusComposer.ts`](file:///Users/phamdat/openx/openx-deep-research-analyst/gateway/src/services/agentStatusComposer.ts#L70) | Unregistered agent IDs receive hardcoded mock fallback responses (DeFi Analyst data with $42.50 credits and 14 episodes). | Gateway returns honest unregistered state (`status: "unregistered"`, `credits: null`, `reason: "no_telemetry_recorded"`) when no data exists. | **MEDIUM** | Small (~20 LOC) |
| **GAP-06** | **Credit Balance Auth**<br>[`agentStatusComposer.ts`](file:///Users/phamdat/openx/openx-deep-research-analyst/gateway/src/services/agentStatusComposer.ts#L250) | Upstream OpenX `GET /v3/credits/me` requires human Privy wallet JWT; autonomous agent introspection returns `auth_required`. | Maintain honest fallback in Phase 1/2; introduce agent API bearer tokens (`x-agent-key`) in OpenX Core Phase 3. | **LOW** | Large (Core Auth Refactor) |

---

## 3. Dependency & Root Cause Correlation

```mermaid
graph TD
    A[GAP-03: Kiro Lacks Telemetry Hook] -->|No events sent| B(Gateway Receives 0 Traces)
    C[GAP-02: No Gateway Registration] -->|Agent not registered| D(Gateway Has No Metadata)
    E[GAP-01: Portal Hardcodes MOCK_AGENTS] -->|Ignores dynamic IDs| F(UI Shows 3 Seed Agents Only)
    G[GAP-04: Client-Only Dream Link] -->|No Server Verification| H(Dream Cycle Tab Disconnected)

    B --> X{Local Agent Remains Completely Untracked & Invisible}
    D --> X
    F --> X
    H --> X
```

---

## 4. Blast Radius Assessment

- **Blast Radius of Fixing GAP-01 & GAP-02:** **Near Zero.** Adding dynamic agent discovery in `portalContext.tsx` is completely additive. The existing 3 mock agents continue to render as defaults; dynamic agents simply appear alongside them.
- **Blast Radius of Fixing GAP-03:** **Zero.** Adding a local post-tool hook in `.kiro/hooks/` is isolated to the agent's reporting layer and does not alter tool execution or file generation behavior.
- **Blast Radius of Fixing GAP-04:** **Low.** Upgrades the placeholder linking flow to a real verified bridge without breaking existing mock preview modes.
