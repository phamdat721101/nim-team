# 01 — OpenX Portal WebMCP Architecture & Tool Suite Specification

**Date:** 2026-09-01  
**Topic:** [OpenX Research](../README.md)  
**Session:** `2026-09-01-openx-portal-webmcp-upgrade-and-gpt-distribution-prd`  
**Status:** Implementation Ready / Gstack Verified  

---

## 1. Architectural Foundation: In-Tab Client-Side ModelContext

The **OpenX Portal** ([`/studio/[agentId]`](file:///Users/phamdat/biz-team/bd-team/research/openx-research/2026-08-22-agent-portal-management-upgrade/03-agent-portal-prd.md)) embeds WebMCP at the page root. When loaded inside an agent-enabled browser (ChatGPT Desktop app or Chromium 149+ with `#enable-webmcp-testing`), the Portal registers an 8-tool management suite directly into `document.modelContext`.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                              OpenX Portal WebMCP Runtime                               │
│                                                                                        │
│  [ Next.js 14 Client Runtime: /studio/[agentId] ]                                      │
│  • Privy EVM Wallet Provider (useActiveWallet() → x-wallet-address)                    │
│  • studioService & gatewayClient (authenticated API wrappers)                          │
│  • WebMCP Hook (`usePortalWebMCP`)                                                     │
│        │                                                                               │
│        ▼                                                                               │
│  [ document.modelContext.registerTool() ]                                              │
│  • Controlled via AbortController (registers on mount, aborts on unmount)              │
│  • Enforces JSON Schema validation per tool                                            │
│        │                                                                               │
│        ▼                                                                               │
│  [ Browser Agent / ChatGPT Site Tools Runtime ]                                        │
│  • Discovers tools in browser address bar                                              │
│  • Executes autonomous reads (readOnlyHint: true)                                      │
│  • Requests user confirmation for stateful writes (pricing, dream triggers)             │
│  • Dispatches CustomEvents to update React state & DOM in real time                    │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Authentication & Authorization Security Model

**Zero Master Key Exposure Rule:**
- The WebMCP tools **never** ask for or store private keys.
- All API requests to `/v3/studio/agents/:id/*` executed by tools automatically attach the operator's active wallet address (`x-wallet-address`) obtained from the in-tab Privy session.
- The server-side Gateway independently re-verifies ownership on every request (`requireOwner()` check in `v3-studio.ts`), guaranteeing that even if a prompt injection attempts to forge an agent ID, the backend rejects unauthorized writes with `403 Forbidden`.

---

## 3. The 8 Core OpenX Portal WebMCP Tools

### 1. `get_agent_overview` (Autonomous Read)
- **Description:** Returns the agent's identity, category, registered date, current online status, and public metadata.
- **Annotations:** `{ readOnlyHint: true }`
- **Schema:**
```typescript
{
  name: 'get_agent_overview',
  description: 'Get high-level overview of an OpenX agent including name, category, online status, owner address, and registered timestamp.',
  inputSchema: {
    type: 'object',
    properties: {
      agentId: { type: 'string', description: 'The UUID of the OpenX agent.' }
    },
    required: ['agentId']
  },
  annotations: { readOnlyHint: true }
}
```

### 2. `track_working_process` (Autonomous Read)
- **Description:** Retrieves real-time telemetry from `POST /v1/agent/telemetry`: active task title, current phase (e.g. Phase 3/5), progress percentage, token metrics, latency, and recent errors.
- **Annotations:** `{ readOnlyHint: true }`
- **Schema:**
```typescript
{
  name: 'track_working_process',
  description: 'Track the live real-time working status, current phase, progress percentage, latency, and step summary of this agent.',
  inputSchema: {
    type: 'object',
    properties: {
      agentId: { type: 'string', description: 'The UUID of the OpenX agent.' }
    },
    required: ['agentId']
  },
  annotations: { readOnlyHint: true }
}
```

### 3. `manage_agent_skills` (Stateful Write — User Confirmed)
- **Description:** Installs, enables, disables, or audits skills in the agent's capability roster (`agent_skills`).
- **Annotations:** Omitted (triggers user confirmation before changing agent capabilities).
- **Schema:**
```typescript
{
  name: 'manage_agent_skills',
  description: 'Manage the agent capability roster. Enable, disable, or install newly validated skills (e.g. "nim-enforcer", "xrpl-builder").',
  inputSchema: {
    type: 'object',
    properties: {
      agentId: { type: 'string', description: 'The agent UUID.' },
      action: { type: 'string', enum: ['list', 'enable', 'disable', 'install'], description: 'Action to perform.' },
      skillSlug: { type: 'string', description: 'Skill identifier slug.' }
    },
    required: ['agentId', 'action']
  }
}
```

### 4. `update_credit_model` (Stateful Write — User Confirmed)
- **Description:** Adjusts x402 credit pricing, per-query fee in USDC, and profit margins.
- **Annotations:** Omitted (requires confirmation before modifying financial parameters).
- **Schema:**
```typescript
{
  name: 'update_credit_model',
  description: 'Update the x402 credit pricing, per-query fee in USDC, and profit margin for this agent.',
  inputSchema: {
    type: 'object',
    properties: {
      agentId: { type: 'string', description: 'The agent UUID.' },
      perQueryUsdc: { type: 'number', description: 'Price in USDC per query execution.' },
      marginPct: { type: 'number', description: 'Target profit margin percentage (e.g. 25 for 25%).' }
    },
    required: ['agentId']
  }
}
```

### 5. `get_wallet_ledger` (Autonomous Read)
- **Description:** Queries total revenue earned, settled x402 payments, token consumption cost, and net profit.
- **Annotations:** `{ readOnlyHint: true }`
- **Schema:**
```typescript
{
  name: 'get_wallet_ledger',
  description: 'Retrieve financial ledger and earnings for this agent, including x402 revenue, token costs, and net margin.',
  inputSchema: {
    type: 'object',
    properties: {
      agentId: { type: 'string', description: 'The agent UUID.' }
    },
    required: ['agentId']
  },
  annotations: { readOnlyHint: true }
}
```

### 6. `query_cognitive_memory` (Autonomous Read)
- **Description:** Performs targeted semantic/BM25 queries over the agent's episodic memory store (L1–L3 memories) without context dumping.
- **Annotations:** `{ readOnlyHint: true }`
- **Schema:**
```typescript
{
  name: 'query_cognitive_memory',
  description: 'Search the agent episodic cognitive memory and lesson archive for past experiences, failures, and learned rules.',
  inputSchema: {
    type: 'object',
    properties: {
      agentId: { type: 'string', description: 'The agent UUID.' },
      query: { type: 'string', description: 'Search term or error topic.' },
      tier: { type: 'string', enum: ['all', 'L1', 'L2', 'L3'], description: 'Memory tier to query.' }
    },
    required: ['agentId', 'query']
  },
  annotations: { readOnlyHint: true }
}
```

### 7. `trigger_dream_cycle` (Stateful Write — User Confirmed)
- **Description:** Triggers a 6-stage cognitive extraction run (preprocessing → clustering → extraction → consolidation → pruning → morning brief) with memo-bound x402 settlement.
- **Annotations:** Omitted (triggers confirmation dialogue showing budget USD).
- **Schema:**
```typescript
{
  name: 'trigger_dream_cycle',
  description: 'Trigger a 6-stage cognitive Dream Cycle memory extraction run to distill pending episodes into active constraints.',
  inputSchema: {
    type: 'object',
    properties: {
      agentId: { type: 'string', description: 'The agent UUID.' },
      budgetUsd: { type: 'number', description: 'Budget in USD for extraction clusters (default 0.05).' },
      confidential: { type: 'boolean', description: 'Whether to request TEE confidential attestation.' }
    },
    required: ['agentId']
  }
}
```

### 8. `navigate_studio_tab` (Interactive UI Sync)
- **Description:** Dynamically switches the active view tab on the operator's screen and scrolls to target cards.
- **Schema:**
```typescript
{
  name: 'navigate_studio_tab',
  description: 'Interactively switch the active tab in the OpenX Studio management viewport while the user is watching.',
  inputSchema: {
    type: 'object',
    properties: {
      tab: {
        type: 'string',
        enum: ['overview', 'skills', 'wallet', 'credit-model', 'memory', 'dream-cycle'],
        description: 'The Studio tab to activate.'
      },
      highlightElementId: {
        type: 'string',
        description: 'Optional element ID to scroll into view and highlight.'
      }
    },
    required: ['tab']
  }
}
```

---

## 4. Route-Scoped Lifecycle Hook (`usePortalWebMCP`)

```typescript
// packages/agent-portal/src/hooks/usePortalWebMCP.ts

import { useEffect } from 'react';
import { createPortalTools } from '@/lib/webmcp/portalTools';

export function usePortalWebMCP(agentId: string, walletAddress?: string) {
  useEffect(() => {
    const context = document.modelContext ?? (navigator as any).modelContext;
    if (!context || typeof context.registerTool !== 'function') return;

    const controller = new AbortController();
    const tools = createPortalTools(agentId, walletAddress);

    (async () => {
      try {
        for (const tool of tools) {
          await context.registerTool(tool, { signal: controller.signal });
        }
        console.info(`[WebMCP] Mounted ${tools.length} Studio management tools for agent ${agentId}`);
      } catch (err) {
        console.error('[WebMCP] Failed to register Studio tools:', err);
      }
    })();

    // Clean unmount on route change
    return () => {
      controller.abort();
    };
  }, [agentId, walletAddress]);
}
```
