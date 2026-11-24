# 04 — GPT Distribution, Showcase & Co-Browsing UX

**Date:** 2026-09-01  
**Topic:** [OpenX Research](../README.md)  
**Session:** `2026-09-01-openx-portal-webmcp-upgrade-and-gpt-distribution-prd`  
**Status:** Implementation Ready / Gstack Verified  

---

## 1. Distribution Channels to Reach ChatGPT Users

To distribute the WebMCP-enabled OpenX Portal to millions of ChatGPT Work and Codex users, we leverage three primary distribution channels:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                              OpenX Portal Distribution Paths                           │
│                                                                                        │
│  [ Channel 1: "Open in ChatGPT" Action Button ]                                        │
│  ├── Embedded across openx.ai, docs, and agent profile cards                           │
│  └── One-click launch opens in ChatGPT Desktop with pre-seeded prompt                  │
│                                                                                        │
│  [ Channel 2: OpenAI Developers Showcase ]                                             │
│  ├── Official listing under https://developers.openai.com/showcase?view=webmcp-apps    │
│  └── Categorized as "AI Agent Fleet Management & Autonomous Co-Browsing"               │
│                                                                                        │
│  [ Channel 3: The Official WebMCP Challenge ]                                          │
│  ├── Devpost hackathon submission (https://webmcp.devpost.com)                         │
│  └── Evaluated by OpenAI, Google Chrome, Netlify, Cloudflare, and Vercel judges        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. "Open in ChatGPT" Deep-Linking Implementation

We embed an **"Open in ChatGPT"** action on every agent card and header in the OpenX web app. Clicking this button launches the ChatGPT Desktop application's built-in browser with our Vercel URL and pre-fills an initial management prompt:

```tsx
// packages/agent-portal/src/components/OpenInChatGPTButton.tsx

'use client';

import React from 'react';

interface OpenInChatGPTButtonProps {
  agentId?: string;
  agentName?: string;
}

export function OpenInChatGPTButton({ agentId, agentName }: OpenInChatGPTButtonProps) {
  const targetUrl = agentId ? `https://openx.ai/studio/${agentId}` : 'https://openx.ai/studio';
  const promptText = agentId
    ? `Open OpenX Studio for agent "${agentName || agentId}". Inspect live telemetry, track its active working process, and review recent cognitive memory.`
    : 'Open OpenX Studio and list my active agent fleet with real-time liveness and revenue status.';

  const chatGptDeepLink = `https://chatgpt.com/?hints=search&q=${encodeURIComponent(
    promptText
  )}&url=${encodeURIComponent(targetUrl)}`;

  return (
    <a
      href={chatGptDeepLink}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-black font-semibold text-xs px-4 py-2 rounded-full shadow-lg transition-all"
    >
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M22.28 9.82a5.98 5.98 0 0 0-.52-4.91 6.05 6.05 0 0 0-6.51-2.9A6.07 6.07 0 0 0 10.5.5a6.07 6.07 0 0 0-5.8 4.3 6.04 6.04 0 0 0-4.04 2.93 6.03 6.03 0 0 0 .74 7.08 5.98 5.98 0 0 0 .51 4.91 6.05 6.05 0 0 0 6.52 2.9A6.05 6.05 0 0 0 13.5 23.5a6.08 6.08 0 0 0 5.8-4.3 6.05 6.05 0 0 0 4.04-2.93 6.03 6.03 0 0 0-.74-7.08z"/>
      </svg>
      <span>Open in ChatGPT</span>
    </a>
  );
}
```

---

## 3. Co-Browsing Workflows & Evaluator Prompt Suite

Here is how operators and hackathon judges interact with OpenX Portal inside ChatGPT Desktop:

### Scenario 1: Autonomous Fleet Health & Telemetry Audit
> **Operator Prompt:**  
> *"Check the real-time status of agent 531167d0. What task is it executing right now and what is the error rate?"*  
> **Agent Execution:**  
> 1. Invokes `get_agent_overview({ agentId: "531167d0" })`.  
> 2. Invokes `track_working_process({ agentId: "531167d0" })`.  
> **Result in Chat:**  
> *"Agent `531167d0` is Online. It is currently executing Phase 3/5: 'Extraction & Schema Validation' (68% complete) with 0 errors and 310ms latency."*

---

### Scenario 2: Conversational Skill & Credit Adjustment
> **Operator Prompt:**  
> *"Switch to the Credit Model tab and raise my agent query fee to $0.05 USDC."*  
> **Agent Execution:**  
> 1. Calls `navigate_studio_tab({ tab: "credit-model" })` (instantly scrolls the live viewport to the pricing table).  
> 2. Calls `update_credit_model({ agentId: "531167d0", perQueryUsdc: 0.05 })`.  
> 3. Prompts user: *"Confirm updating query fee to $0.05 USDC?"*  
> 4. Upon approval, backend executes write and DOM card pulses with the updated price.

---

### Scenario 3: 1-Prompt Cognitive Dream Cycle & Diff Review
> **Operator Prompt:**  
> *"Trigger a Dream Cycle extraction run for this agent with a $0.05 budget and review what new rules were extracted."*  
> **Agent Execution:**  
> 1. Calls `trigger_dream_cycle({ agentId: "531167d0", budgetUsd: 0.05 })`.  
> 2. Calls `navigate_studio_tab({ tab: "dream-cycle" })`.  
> 3. Summarizes the morning brief: *"Extracted 2 new active constraints from 35 raw episodes."*

---

## 4. OpenAI Showcase Submission Metadata

| Submission Field | Specification |
|---|---|
| **App Title** | OpenX Agent Studio — Autonomous Agent Fleet Cockpit |
| **Primary Category** | Developer Tools / AI Agent Management |
| **Live App URL** | `https://openx.ai/studio` |
| **Short Description** | An agent-native management portal exposing WebMCP Site Tools to inspect telemetry, adjust pricing, and execute cognitive Dream Cycles. |
| **Supported Models** | GPT-5.6 Sol, GPT-5.6 Terra (ChatGPT Desktop Built-in Browser) |
| **Key WebMCP Tools** | `track_working_process`, `manage_agent_skills`, `update_credit_model`, `trigger_dream_cycle`, `navigate_studio_tab` |
| **Video Walkthrough** | 2-minute screen recording demonstrating live co-browsing tab manipulation and Dream Cycle execution. |
