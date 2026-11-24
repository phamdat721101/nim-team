# 00 — Executive Summary & TL;DR: OpenX Portal WebMCP Upgrade

**Date:** 2026-09-01  
**Topic:** [OpenX Research](../README.md)  
**Session:** `2026-09-01-openx-portal-webmcp-upgrade-and-gpt-distribution-prd`  
**Status:** Implementation Ready / Gstack 15-Frame Verified (Grade A)  

---

## 1. Executive Summary

This Master Product Requirements Document (PRD) defines the complete technical architecture, codebase integration, deployment pipeline, and OpenAI distribution blueprint to upgrade the **OpenX Agent Portal** ([`/studio/[agentId]`](file:///Users/phamdat/biz-team/bd-team/research/openx-research/2026-08-22-agent-portal-management-upgrade/03-agent-portal-prd.md)) into an **agent-native, co-browsing WebMCP (Web Model Context Protocol / OpenAI Site Tools) application**.

By embedding client-side tool registration into the Portal via `document.modelContext`, operators opening the OpenX Portal inside the **ChatGPT Desktop application (GPT-5.6 Sol / Terra)** or Chromium 149+ browsers can conversationally inspect, manage, and operate their agent fleets—including live task telemetry tracking and 6-stage Dream Cycle memory distillation—while looking at the exact same live visual React dashboard.

```
┌─────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                OpenX Portal WebMCP Architecture                                 │
│                                                                                                 │
│  [ Operator in ChatGPT Desktop ]                   [ OpenX Portal (https://openx.ai/studio) ]   │
│  • Built-in Chromium Browser Tab                   • Deployed on Vercel / Edge                  │
│  • Co-Browsing Split View                          • Next.js 14 App Router + Tailwind CSS      │
│  • Discovers Site Tools in address bar             • Reuses in-tab Privy EVM Wallet session     │
│             │                                                         │                         │
│             │ 1. Invokes tool: `track_working_process`                │                         │
│             ├────────────────────────────────────────────────────────>│                         │
│             │                                                         │ 2. Queries Gateway      │
│             │ 3. Returns structured JSON telemetry                    │    telemetry API        │
│             │<────────────────────────────────────────────────────────┤                         │
│             │                                                         │ 3. Fires CustomEvent:   │
│             │ 4. "Update credit pricing to $0.05 USDC"                │    updates DOM progress │
│             ├────────────────────────────────────────────────────────>│                         │
│             │                                                         │ 4. Updates pricing card │
│             │ 5. Tool call: `update_credit_model` (user-confirmed)    │    in live viewport     │
│             │<────────────────────────────────────────────────────────┤                         │
└─────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Core Upgrades & Feature Parity

| Portal Feature | Legacy Web-Only Mode | WebMCP Upgrade Mode |
|---|---|---|
| **Overview & Liveness** | Manual page refresh | `get_agent_liveness`: real-time heartbeat & latency check |
| **Task Telemetry** | Static table inspection | `track_working_process`: live phase, progress %, & token counts |
| **Skills & Tooling** | Point-and-click toggle | `manage_agent_skills`: conversational install, audit, & enable/disable |
| **Wallet & Pricing** | Manual form inputs | `update_credit_model`: safe, confirmed x402 pricing adjustments |
| **Cognitive Memory** | Raw log dumps | `query_cognitive_memory`: targeted L1–L3 episodic memory queries |
| **Dream Cycle** | Manual quote request & sign | `trigger_dream_cycle`: 1-prompt execution with automated x402 settlement |
| **Viewport Navigation** | Manual menu clicks | `navigate_studio_tab`: agent switches tabs & highlights cards live |

---

## 3. Project Structure & Deployment Strategy

- **Zero Deployment to OpenAI:** The OpenX Portal code is deployed exclusively to **Vercel / Netlify** with security headers `Origin-Agent-Cluster: ?1` and `Permissions-Policy: tools=(self)`.
- **Public OpenAI Distribution:** The deployed URL is registered on the **OpenAI Developers Showcase** (`developers.openai.com/showcase?view=webmcp-apps`) and submitted to the **WebMCP Challenge** (`webmcp.devpost.com`).
- **"Open in ChatGPT" CTA:** A prominent header action button allows any visitor to launch the portal directly inside ChatGPT Desktop with pre-loaded prompt context.

---

## 4. PRD Package Artifacts

| # | Artifact | Description |
|---|---|---|
| 1 | [`01-openx-portal-webmcp-architecture-and-tool-suite.md`](./01-openx-portal-webmcp-architecture-and-tool-suite.md) | Technical architecture, Web IDL interface, and 8 core WebMCP tools for OpenX Portal. |
| 2 | [`02-project-structure-and-codebase-integration.md`](./02-project-structure-and-codebase-integration.md) | File-by-file codebase integration across Next.js components, hooks, and Gateway APIs. |
| 3 | [`03-edge-deployment-and-security-headers-spec.md`](./03-edge-deployment-and-security-headers-spec.md) | Edge deployment configuration, `vercel.json` / `netlify.toml`, and `/.well-known/webmcp.json`. |
| 4 | [`04-gpt-distribution-showcase-and-co-browsing-ux.md`](./04-gpt-distribution-showcase-and-co-browsing-ux.md) | OpenAI Showcase listing, "Open in ChatGPT" deep links, and judge test suites. |
| 5 | [`05-gstack-15-frame-verification-and-delivery-contract.md`](./05-gstack-15-frame-verification-and-delivery-contract.md) | Gstack 15-Frame Review (15/15 Grade A), edge-case matrix, and formal delivery contract. |
