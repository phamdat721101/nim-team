# TL;DR — OpenX Portal Header, Token Telemetry, Privy Auth & Brand Refactor PRD

## Executive Summary

This Master Product Requirements Document (PRD) synthesizes the end-to-end design, technical architecture, and implementation tasks for the **OpenX Agent Portal UI/UX & Infrastructure Refactor**, grounded in visual analysis of `/Users/phamdat/Desktop/header.png`, `/Users/phamdat/Desktop/quota.png`, and `/Users/phamdat/Desktop/footer.png`, verified against `CONSTITUTION.md` and evaluated under the **Gstack 15-Frame Review**.

```
====================================================================================================
OpenX Portal Refactor Roadmap
----------------------------------------------------------------------------------------------------
1. Header Modernization & Center Nav:
   - Remove hardcoded "XRPL Testnet · x402 Micropayment Rail Active" badge from top nav.
   - Center navigation menu (Studio Hub, Docs, Live Telemetry) with responsive flex-balance.
   - Replace mock wallet state with real @privy-io/react-auth embedded & injected EVM wallet auth.

2. Credit & Mode Tab Token Telemetry (Quota Deep-Dive):
   - Expand Service Access & Operating Rules with comprehensive Token Consumption & Cost Telemetry.
   - Track live Input Tokens, Output Tokens, Cached Prompt Tokens (with cache-hit ratio), and Reasoning Tokens.
   - Quantify Gross vs Net Incurred Model Cost ($/USDC) and per-query margin economics.
   - Render nim-skill cost-reduction breakdown:
     * nim-cache: 45–80% prompt caching cost cut via stable system prefixes.
     * nim-search: 91.4% reduction in MCP tool disclosure tax via deterministic BM25 filtering.
     * nim-logcompact: 78.5% diagnostic log bloat compression in errors-only mode.
     * nim-enforcer: 100% token savings on unchanged verified verify-cache hits.

3. Footer Refactoring & Clean Ecosystem Routing:
   - Remove legacy "XRPL Testnet" and "Google ADK" links from footer.
   - Attach official HyperMove ecosystem anchor: https://www.hypermove.xyz/ (target="_blank").
   - Retain clean developer links: Docs (/docs), llms.txt (/llms.txt), and HyperMove MCP.

4. OpenX Favicon Upgrade:
   - Upgrade favicon.ico and icon.svg with official OpenX cyan layered hexagon vector icon.

5. Agent Catalog Purge:
   - Remove mock "Arbitrage Flow Sentinel" across mockData.ts, types, and portal context.
   - Display only verified production agents (DeFi Deep Research Analyst + live Gateway agents).
====================================================================================================
```

---

## 5-Pillar Architecture Ledger

| Pillar | Focus | Target File(s) | Key Transformation | Gstack Score |
|---|---|---|---|---|
| **P1 Header & Privy** | Nav & Auth | `src/app/layout.tsx`<br>`src/app/HeaderWallet.tsx`<br>`src/app/providers.tsx` | Center nav links; strip XRPL badge; integrate real Privy embedded/injected auth; eliminate mock address | **15/15** |
| **P2 Token Telemetry** | Quota & Cost | `src/app/[agentId]/credit-model/page.tsx`<br>`src/components/credit-model/OperatingRulesCard.tsx`<br>`src/components/credit-model/TokenConsumptionCard.tsx` | Show Input/Output/Cached/Reasoning tokens, gross/net API spend, and real-time `nim-skill` token savings meter | **15/15** |
| **P3 Footer Refactor** | Ecosystem Links | `src/app/layout.tsx` | Remove XRPL Testnet & Google ADK; attach `https://www.hypermove.xyz/`; clean mono layout | **15/15** |
| **P4 Favicon Upgrade** | Brand Identity | `src/app/layout.tsx`<br>`public/icon.svg`<br>`public/favicon.ico` | Replace Next.js default with OpenX Cyan layered shield vector SVG | **15/15** |
| **P5 Catalog Curation** | Data Hygiene | `src/lib/mockData.ts`<br>`src/lib/portalContext.tsx`<br>`src/app/page.tsx` | Delete `Arbitrage Flow Sentinel` from mock stores; prevent stale demo cards on Studio Hub | **15/15** |

---

## Locked Sentence

**"Sat Aug 29: The OpenX Agent Portal refactor unifies brand presentation and real Web3 execution by centering navigation, stripping legacy testnet badges, embedding production Privy EVM wallet authentication, adding granular token-consumption and nim-skill cost-reduction telemetry to the Credit Model tab, linking official HyperMove infrastructure, upgrading to the OpenX layered vector favicon, and purging mock Sentinel agent cards."**
