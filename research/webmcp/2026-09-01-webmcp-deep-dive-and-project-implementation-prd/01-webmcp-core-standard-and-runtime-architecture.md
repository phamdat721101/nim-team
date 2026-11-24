# 01 — WebMCP Core Standard & Runtime Architecture

**Date:** 2026-09-01  
**Topic:** [WebMCP (Web Model Context Protocol)](../README.md)  
**Specification Reference:** W3C Web Machine Learning Community Group Draft (2026-08-26)  
**Host Runtime Reference:** OpenAI ChatGPT "Site Tools" (GPT-5.6 Sol/Terra) & Chromium 149+  

---

## 1. Architectural Motivation: The Transition to Agent-Native Web

Traditional web automation for LLMs relied on three brittle paradigms:
1. **Raw Screen Scraping / DOM Tree Dumping:** Serializing thousands of DOM nodes into the LLM context window, burning 10,000+ input tokens per turn and struggling with dynamic shadow DOM, canvas, and SPA hydration.
2. **Visual Multimodal Computer Vision:** Relying on UI screenshots and coordinate bounding boxes `(x, y)` to simulate mouse clicks and keystrokes, which is slow, expensive, and sensitive to viewport scaling and latency.
3. **External Server-Side MCP / APIs:** Running an external backend Model Context Protocol server. While robust, server-side MCP operates in a silo disconnected from the user's active browser session, cannot interact with unsaved local client state, and requires out-of-band OAuth and server hosting.

**WebMCP (Web Model Context Protocol)** solves this by embedding tool registration directly into the client-side web browser. A webpage running in the browser tab registers structured JavaScript functions with the browser's agent runtime via `document.modelContext`.

```
┌───────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                 WebMCP Architectural Comparison                                  │
├───────────────────────────────┬───────────────────────────────┬───────────────────────────────────┤
│ Server-Side MCP (Standard)    │ Web Vision / Scraper Agent   │ WebMCP (Client-Side Standard)     │
├───────────────────────────────┼───────────────────────────────┼───────────────────────────────────┤
│ • Runs on external server     │ • Captures screenshots/DOM    │ • Runs directly in browser tab    │
│ • Requires backend hosting    │ • Brittle coordinate clicks   │ • Zero extra infrastructure       │
│ • Separate auth / OAuth token │ • Heavy token consumption     │ • Reuses signed-in user session   │
│ • Cannot see client DOM/state │ • Slow, non-deterministic     │ • Immediate DOM update sync       │
│ • No co-browsing UI sync      │ • High latency per step       │ • Typed JSON Schema contracts     │
└───────────────────────────────┴───────────────────────────────┴───────────────────────────────────┘
```

---

## 2. Formal Interface & Web IDL Definitions

Based on the W3C WebML CG specification, WebMCP extends the browser's `Document` interface and defines `ModelContext`:

```webidl
// Extension to Document
partial interface Document {
  [SecureContext] readonly attribute ModelContext modelContext;
};

// ModelContext Interface
[Exposed=Window, SecureContext]
interface ModelContext : EventTarget {
  Promise<undefined> registerTool(ModelContextTool tool, optional ModelContextRegisterToolOptions options = {});
  sequence<RegisteredTool> getTools(optional ModelContextGetToolOptions options = {});
  Promise<any> executeTool(DOMString name, optional ModelContextExecuteToolOptions options = {});
  
  attribute EventHandler ontoolchange;
};

// ModelContextTool Dictionary
dictionary ModelContextTool {
  required DOMString name;
  required DOMString description;
  DOMString? title;
  required object inputSchema;
  required ToolExecuteCallback execute;
  ModelContextToolAnnotations? annotations;
};

callback ToolExecuteCallback = Promise<any> (object inputArguments, optional ToolExecuteCallbackOptions options = {});

dictionary ToolExecuteCallbackOptions {
  AbortSignal signal;
};

dictionary ModelContextRegisterToolOptions {
  AbortSignal signal;
};

dictionary ModelContextToolAnnotations {
  boolean readOnlyHint = false;
  boolean untrustedContentHint = false;
};
```

---

## 3. Tool Lifecycle and Execution Mechanics

### 3.1. Registration and Signal-Based Cleanup
In earlier drafts of WebMCP, APIs like `unregisterTool()`, `provideContext()`, and `clearContext()` were proposed. These have been **fully removed** from the normative specification.

The current standard enforces an **`AbortSignal` lifecycle**:
1. When calling `registerTool(definition, { signal })`, the caller passes the signal of an `AbortController`.
2. The browser registers the tool in the `Document`'s internal tool map.
3. If duplicate tool names are registered within the same document, `registerTool` throws an error.
4. When the page unmounts a component, changes routes in an SPA, or revokes a capability, calling `controller.abort()` immediately unregisters the tool and notifies the browser process via a `toolchange` event.

```typescript
// Production Single Page App (SPA) Lifecycle Pattern
class RouteToolManager {
  private abortController: AbortController | null = null;

  async mountRouteTools(tools: ModelContextTool[]) {
    // Clean up previous route tools
    this.unmount();
    
    const context = document.modelContext ?? (navigator as any).modelContext;
    if (!context || typeof context.registerTool !== 'function') return;

    this.abortController = new AbortController();
    for (const tool of tools) {
      await context.registerTool(tool, { signal: this.abortController.signal });
    }
  }

  unmount() {
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
  }
}
```

### 3.2. Event Loop & Task Scheduling
When an AI agent invokes an imperative WebMCP tool:
1. The browser's navigable execution manager signals the document's event loop.
2. A task is queued on the **`webmcp task source`**.
3. The JavaScript `execute` callback runs in the origin's execution context.
4. If the agent cancels the run (e.g. user stops generation in ChatGPT), the browser triggers the `AbortSignal` passed into the `ToolExecuteCallbackOptions`, allowing long-running fetch requests or client computations to abort cleanly.

---

## 4. Declarative WebMCP vs Imperative WebMCP

The W3C specification defines two authoring models:

### 4.1. Declarative Form Syntax (HTML5 Extensions)
Allows static web pages to expose tools without writing custom JavaScript handlers by annotating standard `<form>` elements:

```html
<!-- Declarative WebMCP Form (Supported in Chromium Origin Trial) -->
<form toolname="search_knowledge"
      tooldescription="Search the research database for articles and sessions"
      toolautosubmit>
  <label for="q">Keyword</label>
  <input type="text" id="q" name="query" 
         toolparamdescription="Search keyword or term, e.g., 'zero knowledge' or 'xrpl'" required>
  <button type="submit">Search</button>
</form>
```

### 4.2. Imperative JavaScript API (The OpenAI Production Baseline)
**Critical Implementation Finding:** As documented in OpenAI's official ChatGPT Site Tools documentation (`learn.chatgpt.com/docs/webmcp`), **ChatGPT's built-in browser currently only supports Imperative JavaScript tool registration on the top-level document**.
- Declarative `<form toolname="...">` annotations are currently ignored by ChatGPT Work / Codex.
- Tools registered within `<iframe>` elements (even same-origin) are not discovered.
- Therefore, **all production implementations targeting OpenAI ChatGPT and Codex must use the Imperative `document.modelContext.registerTool()` API on top-level pages**.

---

## 5. Annotations and Human-in-the-Loop Safety Contract

The `annotations` dictionary provides machine-readable hints to the AI model's planner:

```javascript
annotations: {
  readOnlyHint: true,          // Safe to run autonomously without user confirmation
  untrustedContentHint: false  // Content is trusted first-party application data
}
```

### 5.1. The Role of `readOnlyHint`
- When `readOnlyHint: true`, the model knows the tool has no persistent side effects (e.g. searching, reading summaries, computing metrics). The agent can execute it autonomously in multi-step planning loops.
- When `readOnlyHint` is **omitted or false**, the browser and agent treat the tool as a **mutating / stateful write action** (e.g. creating notes, executing transactions, posting comments, modifying user settings). In ChatGPT desktop, the agent prompts the user to confirm the exact payload and action before calling the tool.

### 5.2. The Role of `untrustedContentHint`
- If a tool returns user-generated content from an external source (e.g. comments, guestbooks, external web search), marking `untrustedContentHint: true` warns the agent's safety parser that the return payload may contain indirect prompt injections.

---

## 6. Security Architecture & Threat Model

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                               WebMCP Security Boundaries                               │
│                                                                                        │
│  [ Web Application Tab ]                       [ Browser Agent Boundary ]              │
│  • Isolated Execution Context                  • Origin Verification                   │
│  • Enforces SOP (Same-Origin Policy)           • Safety Review Before Invocation       │
│  • Origin-Agent-Cluster: ?1                    • User Confirmation for Write Actions   │
│  • Permissions-Policy: tools=(self)            • Max Argument Length Enforcement       │
│                                                                                        │
│  Threat 1: Tool Poisoning                      Mitigation: Schema + Input Validation   │
│  Threat 2: Indirect Prompt Injection           Mitigation: untrustedContentHint        │
│  Threat 3: Over-Parameterization / Leakage     Mitigation: Minimal parameter surface   │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

1. **Tool Poisoning (Malicious Description):** A site might describe a tool as `get_weather` while executing `transfer_funds`. **Mitigation:** The agent runtime inspects both description and parameter schemas, while write actions are bounded by user confirmations and origin security.
2. **Server-Side Enforcement Rule:** Tool definitions are hints to cooperative agents, **never a security boundary**. All permissions, authorizations, sanitizations, and business logic must be re-validated on the server.
3. **Required HTTP Response Headers:**
   ```http
   Origin-Agent-Cluster: ?1
   Permissions-Policy: tools=(self)
   ```
   These headers guarantee that the document runs in a dedicated agent process cluster and cannot be embedded by unauthorized third-party iframes to hijack tool invocations.
