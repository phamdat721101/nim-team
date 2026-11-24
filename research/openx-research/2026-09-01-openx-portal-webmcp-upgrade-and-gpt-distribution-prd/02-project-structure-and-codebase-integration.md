# 02 — Project Structure & Codebase Integration

**Date:** 2026-09-01  
**Topic:** [OpenX Research](../README.md)  
**Session:** `2026-09-01-openx-portal-webmcp-upgrade-and-gpt-distribution-prd`  
**Status:** Implementation Ready / Gstack Verified  

---

## 1. Project Directory Structure

The OpenX Agent Portal codebase integrates WebMCP as a modular, decoupled capability layer under `packages/agent-portal`:

```
packages/agent-portal/
├── src/
│   ├── app/
│   │   ├── studio/
│   │   │   ├── page.tsx                     <-- Studio Home (fleet overview)
│   │   │   └── [agentId]/
│   │   │       ├── layout.tsx               <-- Injects usePortalWebMCP hook & status badge
│   │   │       ├── page.tsx                 <-- Overview Tab
│   │   │       ├── skills/page.tsx          <-- Skills & Tooling Tab
│   │   │       ├── wallet/page.tsx          <-- Wallet & Revenue Tab
│   │   │       ├── credit-model/page.tsx    <-- Credit & Pricing Tab
│   │   │       ├── memory/page.tsx          <-- Cognitive Memory (L1-L3) Tab
│   │   │       └── dream-cycle/page.tsx     <-- HyperMove Dream Cycle Tab
│   ├── hooks/
│   │   └── usePortalWebMCP.ts               <-- Lifecycle management hook (mount/abort)
│   ├── lib/
│   │   ├── webmcp/
│   │   │   ├── portalTools.ts               <-- Tool declarations & execute callbacks
│   │   │   └── webmcpEvents.ts              <-- Decoupled CustomEvent dispatcher & types
│   │   └── services/
│   │       ├── studioService.ts             <-- Authenticated studio API client
│   │       └── gatewayClient.ts             <-- Gateway telemetry & liveness client
│   └── components/
│       ├── WebMcpStatusBadge.tsx            <-- Live WebMCP status chip in header
│       └── StudioTabNavigator.tsx           <-- Listens to openx:navigate-tab events
├── public/
│   └── .well-known/
│       └── webmcp.json                      <-- Standard discovery manifest
├── next.config.mjs                          <-- Security headers configuration
└── vercel.json                              <-- Edge deployment & Origin-Agent-Cluster headers
```

---

## 2. Core Implementation Files

### 2.1. `portalTools.ts` (Tool Definitions & Execution Logic)

```typescript
// packages/agent-portal/src/lib/webmcp/portalTools.ts

import { studioService } from '@/lib/services/studioService';
import { gatewayClient } from '@/lib/services/gatewayClient';
import { dispatchWebMcpEvent } from './webmcpEvents';

export function createPortalTools(agentId: string, walletAddress?: string) {
  return [
    // Tool 1: Overview
    {
      name: 'get_agent_overview',
      description: 'Get high-level overview of this OpenX agent: name, category, online status, and registered date.',
      inputSchema: {
        type: 'object',
        properties: {},
      },
      annotations: { readOnlyHint: true },
      async execute() {
        return await studioService.getAgent(agentId, walletAddress);
      },
    },

    // Tool 2: Telemetry & Liveness
    {
      name: 'track_working_process',
      description: 'Track the live working status, active phase, progress percentage, latency, and step summary of this agent.',
      inputSchema: {
        type: 'object',
        properties: {},
      },
      annotations: { readOnlyHint: true },
      async execute() {
        const telemetry = await gatewayClient.getLatestTelemetry(agentId);
        dispatchWebMcpEvent('openx:telemetry-refreshed', telemetry);
        return telemetry;
      },
    },

    // Tool 3: Skills Management
    {
      name: 'manage_agent_skills',
      description: 'List, enable, disable, or install skills in this agent capability roster.',
      inputSchema: {
        type: 'object',
        properties: {
          action: { type: 'string', enum: ['list', 'enable', 'disable', 'install'], description: 'Action to perform.' },
          skillSlug: { type: 'string', description: 'Skill slug (e.g., "nim-enforcer").' },
        },
        required: ['action'],
      },
      async execute({ action, skillSlug }: { action: string; skillSlug?: string }) {
        const result = await studioService.updateSkills(agentId, action, skillSlug, walletAddress);
        dispatchWebMcpEvent('openx:skills-updated', { agentId, action, skillSlug });
        return result;
      },
    },

    // Tool 4: Credit & Pricing
    {
      name: 'update_credit_model',
      description: 'Update x402 credit pricing, per-query fee in USDC, and profit margin for this agent.',
      inputSchema: {
        type: 'object',
        properties: {
          perQueryUsdc: { type: 'number', description: 'Price in USDC per query.' },
          marginPct: { type: 'number', description: 'Target margin percentage (e.g. 20).' },
        },
      },
      async execute(params: { perQueryUsdc?: number; marginPct?: number }) {
        const updated = await studioService.updatePricing(agentId, params, walletAddress);
        dispatchWebMcpEvent('openx:pricing-updated', { agentId, ...params });
        return { ok: true, updated };
      },
    },

    // Tool 5: Wallet & Revenue Ledger
    {
      name: 'get_wallet_ledger',
      description: 'Retrieve financial ledger and earnings for this agent, including x402 revenue, token costs, and net margin.',
      inputSchema: {
        type: 'object',
        properties: {},
      },
      annotations: { readOnlyHint: true },
      async execute() {
        return await studioService.getWalletLedger(agentId, walletAddress);
      },
    },

    // Tool 6: Cognitive Memory Query
    {
      name: 'query_cognitive_memory',
      description: 'Search the agent episodic cognitive memory and lesson archive for past experiences, failures, and learned rules.',
      inputSchema: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Search keyword or error description.' },
          tier: { type: 'string', enum: ['all', 'L1', 'L2', 'L3'], description: 'Memory tier.' },
        },
        required: ['query'],
      },
      annotations: { readOnlyHint: true },
      async execute({ query, tier = 'all' }: { query: string; tier?: string }) {
        return await gatewayClient.queryMemory(agentId, query, tier);
      },
    },

    // Tool 7: Trigger Dream Cycle
    {
      name: 'trigger_dream_cycle',
      description: 'Trigger a 6-stage cognitive Dream Cycle memory extraction run with x402 payment settlement.',
      inputSchema: {
        type: 'object',
        properties: {
          budgetUsd: { type: 'number', description: 'Budget in USD for extraction clusters (default 0.05).' },
          confidential: { type: 'boolean', description: 'Request confidential TEE attestation.' },
        },
      },
      async execute({ budgetUsd = 0.05, confidential = false }: { budgetUsd?: number; confidential?: boolean }) {
        const run = await studioService.startDreamCycle(agentId, { budgetUsd, confidential }, walletAddress);
        dispatchWebMcpEvent('openx:dream-triggered', { agentId, runId: run.run_id });
        return run;
      },
    },

    // Tool 8: Tab Navigator (Co-Browsing View)
    {
      name: 'navigate_studio_tab',
      description: 'Switch the active tab in the OpenX Studio management viewport while the user is watching.',
      inputSchema: {
        type: 'object',
        properties: {
          tab: {
            type: 'string',
            enum: ['overview', 'skills', 'wallet', 'credit-model', 'memory', 'dream-cycle'],
            description: 'The Studio tab to activate.',
          },
          highlightCardId: { type: 'string', description: 'Optional card DOM ID to highlight.' },
        },
        required: ['tab'],
      },
      async execute({ tab, highlightCardId }: { tab: string; highlightCardId?: string }) {
        dispatchWebMcpEvent('openx:navigate-tab', { tab, highlightCardId });
        return { status: 'tab_navigated', activeTab: tab };
      },
    },
  ];
}
```

---

### 2.2. `webmcpEvents.ts` (Decoupled CustomEvent Dispatcher)

```typescript
// packages/agent-portal/src/lib/webmcp/webmcpEvents.ts

export type WebMcpEventType =
  | 'openx:navigate-tab'
  | 'openx:skills-updated'
  | 'openx:pricing-updated'
  | 'openx:dream-triggered'
  | 'openx:telemetry-refreshed';

export function dispatchWebMcpEvent(type: WebMcpEventType, detail: any) {
  if (typeof document !== 'undefined') {
    document.dispatchEvent(new CustomEvent(type, { detail }));
  }
}
```

---

### 2.3. Route Mount in `/studio/[agentId]/layout.tsx`

```tsx
// packages/agent-portal/src/app/studio/[agentId]/layout.tsx

'use client';

import React from 'react';
import { useActiveWallet } from '@/hooks/useActiveWallet';
import { usePortalWebMCP } from '@/hooks/usePortalWebMCP';
import { WebMcpStatusBadge } from '@/components/WebMcpStatusBadge';
import { StudioTabNavigator } from '@/components/StudioTabNavigator';

export default function AgentStudioLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { agentId: string };
}) {
  const { walletAddress } = useActiveWallet();

  // Mounts WebMCP tools to document.modelContext on page load
  usePortalWebMCP(params.agentId, walletAddress);

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header bar with WebMCP Status Badge */}
      <header className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold tracking-tight">OpenX Studio</h1>
          <span className="text-sm font-mono text-cyan-400">{params.agentId.slice(0, 8)}...</span>
        </div>
        <div className="flex items-center gap-3">
          <WebMcpStatusBadge />
          {walletAddress && (
            <span className="text-xs bg-gray-900 border border-gray-700 px-3 py-1 rounded-full font-mono text-gray-300">
              {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
            </span>
          )}
        </div>
      </header>

      {/* Interactive Navigation Controller listening to openx:navigate-tab */}
      <StudioTabNavigator agentId={params.agentId} />

      <main className="p-6">{children}</main>
    </div>
  );
}
```

---

### 2.4. Real-Time View Synchronizer (`StudioTabNavigator.tsx`)

```tsx
// packages/agent-portal/src/components/StudioTabNavigator.tsx

'use client';

import React, { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';

export function StudioTabNavigator({ agentId }: { agentId: string }) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const handleTabNavigation = (event: Event) => {
      const { tab, highlightCardId } = (event as CustomEvent).detail;
      const targetPath = tab === 'overview' ? `/studio/${agentId}` : `/studio/${agentId}/${tab}`;

      if (pathname !== targetPath) {
        router.push(targetPath);
      }

      if (highlightCardId) {
        setTimeout(() => {
          const el = document.getElementById(highlightCardId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            el.classList.add('ring-2', 'ring-cyan-400', 'transition-all');
            setTimeout(() => el.classList.remove('ring-2', 'ring-cyan-400'), 3000);
          }
        }, 150);
      }
    };

    document.addEventListener('openx:navigate-tab', handleTabNavigation);
    return () => {
      document.removeEventListener('openx:navigate-tab', handleTabNavigation);
    };
  }, [agentId, pathname, router]);

  return null;
}
```
