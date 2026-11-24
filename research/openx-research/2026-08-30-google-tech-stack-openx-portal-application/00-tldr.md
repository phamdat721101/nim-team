# 00 — TL;DR: Google Tech-Stack Architecture for Data Memory, Gemini Audit Agent & Dream Cycle in OpenX Portal

> **Session:** `research/openx-research/2026-08-30-google-tech-stack-openx-portal-application/`  
> **Artifact:** `00-tldr.md`  
> **Topic:** [openx-research](../README.md)  
> **Date:** 2026-08-30  

---

## 1. System Vision & The Three Google-Powered Pillars

OpenX Portal is the operator and execution hub for autonomous AI agents. By integrating Google's cutting-edge AI and enterprise stack with HyperMove Dream Cycle and XRPL x402 Web3 micropayments, OpenX delivers an end-to-end cognitive operating platform:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                   OPENX PORTAL UI (:3000)                              │
│  ┌─────────────────────────┐  ┌───────────────────────────┐  ┌───────────────────────┐ │
│  │   Agent Studio Console  │  │  Auditor Workspace (Chat) │  │  Dream Cycle Stepper  │ │
│  │ (Identity, Memory, Tool)│  │ (Gemini 3.5 Evidence-Bound│  │ (Consolidation Telemetry│
│  └───────────┬─────────────┘  └─────────────▲─────────────┘  └───────────▲───────────┘ │
└──────────────┼──────────────────────────────┼────────────────────────────┼─────────────┘
               │ HTTP / SSE                   │ SSE / Live Chat            │ GET /v1/wake
               ▼                              │                            │
┌─────────────────────────────────────────────┴────────────────────────────┴─────────────┐
│                              OPENX GATEWAY SIDECAR (:7411)                              │
│                                                                                        │
│  ┌────────────────────────┐  ┌────────────────────────────┐  ┌───────────────────────┐ │
│  │   AuditorService.ts    │  │   AgentIngestionStore.ts   │  │    DreamGateway.ts    │ │
│  │ • 4-Dimension Audit    │  │ • Epistemic Data Memory    │  │ • Dream Cycle Bridge  │ │
│  │ • Gemini Evidence Review│ │ • 14-day Activity Vectors  │  │ • x402 XRPL Settlement│ │
│  │ • Strict Zod Contracts │  │ • SQLite WAL Persistence   │  │ • Constraint Injector │ │
│  └───────────┬────────────┘  └──────────────┬─────────────┘  └───────────┬───────────┘ │
└──────────────┼──────────────────────────────┼────────────────────────────┼─────────────┘
               │                              │                            │
               ▼                              ▼                            ▼
┌──────────────────────────────┐┌──────────────────────────────┐┌─────────────────────────┐
│     GOOGLE TECH-STACK CORE   ││      GOOGLE WORKSPACE        ││     WEB3 ECONOMIC RAIL  │
│  • Google ADK (Python Engine)││  • Google Sheets (Targets)   ││ • XRPL Testnet RLUSD/USDC│
│  • Gemini 3.5 / 3.7 Flash    ││  • Google Docs (Dossiers)    ││ • x402 Autonomous Paywall│
│  • Google Cloud Run Deploy   ││  • CLI Integration (`gws`)   ││ • Memo-bound Nonce Proof │
└──────────────────────────────┘└──────────────────────────────┘└─────────────────────────┘
```

---

## 2. Pillar 1: Data Memory Architecture via Google ADK & Workspace

- **Episodic & Cognitive State Tracking:** The Gateway (`agentIngestionStore.ts` & `gatewayDatabase.ts`) continuously ingests execution traces, tool call frequencies, latency metrics, and episodic memories submitted by the Python Google ADK agent.
- **Enterprise Two-Way Data Loop:**
  - **Input:** The agent uses `@googleworkspace/cli` (`gws sheets values get`) to dynamically read target assets, watchlist parameters, and company briefs directly from Google Sheets.
  - **Output:** Upon completing multi-turn deep research, the Gemini model compiles the findings into structured Markdown and automatically creates/appends a collaborative Google Doc via `gws docs create` & `gws docs append`.

---

## 3. Pillar 2: Evidence-Bound Auditor Agent with Gemini Model

- **The Problem It Solves:** Prevents self-evaluation bias, ungrounded hallucination, and secret chain-of-thought leaks in AI agent governance.
- **4-Dimensional Audit Health Score:**
  1. `task_reliability`: Evaluates failure rates across observed task histories.
  2. `tool_reliability`: Audits itemized tool outcomes and latency anomalies.
  3. `skill_effectiveness`: Measures SOP execution frequency and validation rates.
  4. `lesson_quality`: Analyzes unreviewed lessons vs approved/promoted rules.
- **Interactive Auditor Workspace (`/[agentId]/auditor`):** Operators can interrogate the Auditor Agent (`Ask the Auditor`) via streaming Server-Sent Events. Gemini responds strictly from recorded execution logs and lesson records, citing exact IDs (`lesson:123`, `review:456`) with verified confidence levels (`high`, `medium`, `low`).

---

## 4. Pillar 3: Dream Cycle Lesson Analysis via Google Data Agent Kit

- **Offline Cognitive Consolidation:** When the agent is idle or completes an operating epoch, the Gateway triggers a 7-stage Dream Cycle consolidation (`preprocessing` $\to$ `clustering` $\to$ `extraction` $\to$ `consolidation` $\to$ `pruning` $\to$ `skillification` $\to$ `morning_brief`).
- **Semantic Root-Cause Extraction:** Gemini analyzes raw failure traces and unstructured logs, extracting:
  - `triggerShape`: `{ toolName, pathGlob, contentSignal }`
  - `whatWentWrong`: Precise diagnostic description of the failure.
  - `correctPattern`: Forward-looking engineering rule.
- **Dynamic System Prompt Injection:** Approved lessons transition to `PROMOTED_CONSTRAINT` and are served via `GET /v1/agents/:agentId/wake`, dynamically injecting active rules into the agent's system prompt to permanently prevent repeated errors.

---

## 5. Economic Rail & Token Optimization

- **Autonomous Micropayments (`n-payment` x402):** The agent autonomously bypasses financial data paywalls by signing memo-bound $0.05 RLUSD transactions on XRPL Testnet in milliseconds.
- **nim-skill Token-Thrift Engine:** Employs prompt prefix caching (`nim-cache`), BM25 schema filtering (`nim-search`), and diagnostic log compaction (`nim-logcompact`) to slash operational token consumption by 60%–91%.
