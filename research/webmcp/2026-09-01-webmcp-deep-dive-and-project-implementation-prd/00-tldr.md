# Executive Summary & Architectural TL;DR — WebMCP

**Date:** 2026-09-01  
**Topic:** [WebMCP (Web Model Context Protocol)](../README.md)  
**Target:** Deep Technical Synthesis, Connected Project Transformation, and OpenAI Publishing Blueprint  

---

## 1. What is WebMCP?

**WebMCP (Web Model Context Protocol)** is an open web standard initiated by the W3C Web Machine Learning Community Group (co-authored by Google and Microsoft) that allows web applications to expose client-side JavaScript functions as structured, schema-validated tools directly to AI agents via the browser's native `document.modelContext` API.

OpenAI has implemented this standard in ChatGPT under the developer-facing name **Site Tools** (available in the ChatGPT Desktop built-in browser for GPT-5.6 Sol and GPT-5.6 Terra models). 

Instead of agents relying on fragile computer vision or heuristic DOM scraping:
1. The webpage imperatively registers tools via `await document.modelContext.registerTool(definition, { signal })`.
2. When a user opens the webpage in an agent-enabled browser (ChatGPT Desktop app or Chrome 149+ with `#enable-webmcp-testing`), the browser/agent discovers the tools in the address bar / site tools menu.
3. The agent invokes the tool with strongly-typed JSON Schema arguments.
4. The JavaScript function runs locally in the page's event loop with the user's active session, cookies, state, and permissions.
5. The tool updates the DOM in real-time (e.g. updating filters, rendering data), allowing human and agent to collaborate on the exact same live canvas.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                 Agentic Browser Session                                │
│                                                                                        │
│  ┌─────────────────────────┐                        ┌────────────────────────────────┐  │
│  │   AI Agent (ChatGPT/    │                        │          Web Page Tab          │  │
│  │   Codex / Chrome Agent) │                        │ (https://your-app.domain.com)  │  │
│  └───────────┬─────────────┘                        └────────────────┬───────────────┘  │
│              │                                                       │                  │
│              │ 1. Discover Tools via address bar / Site Tools menu   │                  │
│              │<──────────────────────────────────────────────────────┤                  │
│              │    (reads document.modelContext registered tools)     │                  │
│              │                                                       │                  │
│              │ 2. Tool Call: executeTool("search_records", { query })│                  │
│              ├──────────────────────────────────────────────────────>│                  │
│              │                                                       │ 3. Local JS run  │
│              │                                                       │    (DOM update + │
│              │                                                       │     API fetch)   │
│              │ 4. Structured JSON Response ({ count, results })      │                  │
│              │<──────────────────────────────────────────────────────┤                  │
│              │                                                       │                  │
│  ┌───────────┴─────────────┐                        ┌────────────────┴───────────────┐  │
│  │ User reviews reasoning  │                        │ User watches DOM update live   │  │
│  └─────────────────────────┘                        └────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Key Technical Tenets & Spec Nuances

| Concept | Modern WebMCP Spec (2026) | Deprecated / Outdated Patterns (Avoid) |
|---|---|---|
| **Root Object** | `document.modelContext` | `navigator.modelContext` (deprecated in Chrome 150) |
| **Tool Registration** | `await document.modelContext.registerTool(definition, { signal })` | `provideContext()`, `register()`, `navigator.modelContext.add()` |
| **Tool Removal** | `controller.abort()` (via `AbortSignal`) | `unregisterTool()`, `clearContext()` (removed from spec) |
| **Declarative HTML** | `<form toolname="..." tooldescription="...">` (Chrome-only) | Not yet supported in ChatGPT built-in browser (top-level JS required) |
| **Iframe Support** | Spec defines `tools=(self)` permission policy | ChatGPT built-in browser ignores iframe registrations (top-level only) |
| **Side Effect Hint** | `annotations: { readOnlyHint: true }` | Omitting `readOnlyHint` marks tool as stateful / write requiring confirmation |
| **Security Headers** | `Origin-Agent-Cluster: ?1`, `Permissions-Policy: tools=(self)` | Unisolated origins or multi-origin documents risk context isolation failures |

---

## 3. Connected Project Transformation Map

Our repository contains the **BD Intelligence Dashboard & Research Reader** (`index.html`, `research-data.js`, `tools/build-research-data.py`, `_brain/`, `research/`). 

By embedding `webmcp.js`, we turn the static dashboard into an **Agent-Native WebMCP Hub** exposing:
1. `search_research_topics` (keyword search across all 25+ ecosystems).
2. `get_topic_summary` (retrieves synthesized takeaways, locked sentences, and hypotheses).
3. `get_session_details` (reads specific session artifacts, Markdown analyses, and files).
4. `filter_dashboard_view` (interactively updates dashboard DOM view, switches tab, highlights cards live for the watching user).
5. `get_workspace_metrics` (computes live dataset KPIs, research velocity, token-thrift efficiency).

---

## 4. OpenAI Publishing & Showcase Roadmap

To submit and publish our WebMCP-enabled application to OpenAI:
1. **Host Live:** Deploy to a fast, HTTPS edge host (Netlify / Vercel) with required security headers (`Origin-Agent-Cluster: ?1`).
2. **Discovery Manifest:** Expose `/.well-known/webmcp.json` and `<link rel="model-context" href="/assets/webmcp.json">`.
3. **Open in ChatGPT Action:** Provide one-click launch button using the standard `https://chatgpt.com/?hints=search&q=...` URL protocol.
4. **Submit to Showcase:** Register at `https://developers.openai.com/showcase?view=webmcp-apps` and the **WebMCP Challenge** (`webmcp.devpost.com`).
5. **Human-in-the-Loop Safeguards:** Ensure write actions trigger visible DOM confirmation dialogues and omit `readOnlyHint`.
