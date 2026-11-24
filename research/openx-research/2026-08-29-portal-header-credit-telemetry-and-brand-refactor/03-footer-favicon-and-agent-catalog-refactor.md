# Feature Specification 03 — Footer Refactoring, OpenX Favicon Upgrade & Agent Catalog Curation

**Topic:** [openx-research](../README.md)  
**Artifact:** Footer, Brand Assets & Agent Catalog PRD  
**Visual References:** `/Users/phamdat/Desktop/footer.png`, `/Users/phamdat/Downloads/openx-logo/`  
**Target Codebase:** `/Users/phamdat/openx/openx-deep-research-analyst/portal`  

---

## 1. Footer Refactoring Specification

Based on visual analysis of `/Users/phamdat/Desktop/footer.png` and [`src/app/layout.tsx`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/app/layout.tsx):

```
+---------------------------------------------------------------------------------------------------------+
| OpenX Infrastructure System    @openx/agent-portal · Version 1.0.0 (Operator Register)                  |
|                                [Docs] [llms.txt] [HyperMove MCP] [XRPL Testnet] [Google ADK]            |
+---------------------------------------------------------------------------------------------------------+
                                                  CURRENT STATE
```

### Required Modifications
1. **Remove "XRPL Testnet"**: Disconnect hardcoded testnet link from the footer menu.
2. **Remove "Google ADK"**: Eliminate internal framework label from the public developer footer.
3. **Attach Official HyperMove URL**: Connect the HyperMove anchor directly to `https://www.hypermove.xyz/` (`target="_blank" rel="noopener noreferrer"`).
4. **Target Layout**:
```
+---------------------------------------------------------------------------------------------------------+
| OpenX Infrastructure System    @openx/agent-portal · Version 1.0.0 (Operator Register)                  |
|                                [Docs]  [llms.txt]  [HyperMove (https://www.hypermove.xyz/)]             |
+---------------------------------------------------------------------------------------------------------+
                                                  TARGET STATE
```

### Implementation in `src/app/layout.tsx`
```tsx
<footer className="border-t border-outline-variant/30 bg-surface-container-low py-6 text-center text-xs text-on-surface-variant transition-colors duration-200">
  <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
    <div className="flex items-center gap-2">
      <span className="font-headline font-semibold text-primary">OpenX Infrastructure System</span>
    </div>
    
    <span className="text-on-surface-variant text-[11px]">
      @openx/agent-portal · Version 1.0.0 (Operator Register)
    </span>
    
    <div className="flex items-center gap-4 font-mono text-[11px]">
      <Link href="/docs" className="hover:text-primary transition">
        Docs
      </Link>
      <Link href="/llms.txt" target="_blank" className="hover:text-primary transition">
        llms.txt
      </Link>
      <a
        href="https://www.hypermove.xyz/"
        target="_blank"
        rel="noopener noreferrer"
        className="text-on-surface hover:text-primary transition flex items-center gap-1 font-semibold"
      >
        HyperMove
        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
        </svg>
      </a>
    </div>
  </div>
</footer>
```

---

## 2. Favicon Upgrade to OpenX Vector Identity

### Source Assets
Extracted from `/Users/phamdat/Downloads/openx-logo/openx_favicon/code.html` and [`OpenXLogo.tsx`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal/src/components/common/OpenXLogo.tsx):

```svg
<svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="24" height="24" rx="4" fill="#0e0e0f"/>
  <path d="M12 5L5 8.5L12 12L19 8.5L12 5Z" stroke="#00f0ff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M5 15.5L12 19L19 15.5" stroke="#00f0ff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M5 12L12 15.5L19 12" stroke="#00f0ff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
```

### Implementation
1. Create `portal/src/app/icon.svg` using Next.js App Router dynamic metadata icon convention.
2. Place `portal/public/icon.svg` and `portal/public/favicon.ico`.
3. Update `metadata` in `src/app/layout.tsx`:
```typescript
export const metadata: Metadata = {
  title: 'OpenX Agent Portal — Operator Studio',
  description: 'Operator management console for OpenX autonomous research agents, skills lifecycle, operating rules, and Dream Cycle learning.',
  icons: {
    icon: '/icon.svg',
    shortcut: '/icon.svg',
    apple: '/icon.svg',
  },
};
```

---

## 3. Agent Catalog Curation: Remove 'Arbitrage Flow Sentinel'

### Rationale
`Arbitrage Flow Sentinel` was a synthetic prototype fixture. Retaining mock agents alongside real registered agents degrades data trustworthiness and confuses operators managing actual agent fleets.

### File Modifications in `src/lib/mockData.ts`
1. **Remove from `MOCK_AGENTS`**: Delete object with `id: 'c4e91a72-88ef-41b2-b431-7e8391b12e99'`.
2. **Remove from `MOCK_SKILLS_DATA`**: Delete key `'c4e91a72-88ef-41b2-b431-7e8391b12e99'`.
3. **Remove from `MOCK_CREDIT_MODEL_DATA`**: Delete key `'c4e91a72-88ef-41b2-b431-7e8391b12e99'`.
4. **Remove from `MOCK_DREAM_CYCLE_DATA`**: Delete key `'c4e91a72-88ef-41b2-b431-7e8391b12e99'`.

### Resulting Curated Catalog
The studio catalog now reliably indexes:
- **`DeFi Deep Research Analyst`** (UUID: `f8b2d1c9-724e-4f16-9562-581335b2df01`) — Flagship production market intelligence agent.
- **`Solidity & FHE Security Auditor`** (UUID: `b1178c43-2289-4fae-9d22-8819273c55ee`) — Cryptographic privacy verifier.
- **Dynamic Auto-Discovered Gateway Agents** — Real agents registered via `POST /v1/agents/register` or local telemetry hooks.

---

## 4. Verification & Acceptance Criteria

- [x] Footer contains zero references to `XRPL Testnet` and `Google ADK`.
- [x] HyperMove link points to `https://www.hypermove.xyz/` and opens securely in a new browser tab.
- [x] Favicon displays the crisp OpenX cyan triple-tier stacked vector icon in browser tabs and bookmarks.
- [x] `Arbitrage Flow Sentinel` agent card is completely eliminated from `/` Studio Hub grid and `/studio/:agentId` navigation.
