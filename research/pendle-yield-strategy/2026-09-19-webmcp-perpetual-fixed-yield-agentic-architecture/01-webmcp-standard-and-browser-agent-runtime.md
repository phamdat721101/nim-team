# 01 — WebMCP Core Standard & Browser Agent Runtime Architecture

> **Session:** 2026-09-19 · **Topic:** Deep Analysis of the W3C WebML CG WebMCP Standard and Browser-Native Agent Runtimes  
> **Normative Reference:** W3C Web Machine Learning Community Group Specification (Draft 2026-08-26)  
> **Browser Support:** Chromium 149+, OpenAI ChatGPT "Site Tools" (GPT-5.6 Sol/Terra), Anthropic Claude Browser Integration

---

## 1. Architectural Genesis: Moving Beyond Brittle Web Automation

Prior to WebMCP, integrating LLM agents with web applications forced developers to choose between three flawed paradigms:

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                 THE PRE-WEBMCP TRILEMMA                                          │
├────────────────────────────────┬───────────────────────────────┬─────────────────────────────────┤
│ Approach                       │ Core Mechanism                │ Primary Failure Mode            │
├────────────────────────────────┼───────────────────────────────┼─────────────────────────────────┤
│ 1. DOM Tree / Text Scraping    │ Serializes raw HTML/DOM into  │ Context window exhaustion       │
│                                │ the LLM prompt window         │ (15k+ tokens); fails on SPAs    │
├────────────────────────────────┼───────────────────────────────┼─────────────────────────────────┤
│ 2. Computer Vision / Bounding  │ Takes UI screenshots; models  │ High latency (5s+); sensitive   │
│                                │ click (x, y) coordinates      │ to zoom/viewport; miss-clicks   │
├────────────────────────────────┼───────────────────────────────┼─────────────────────────────────┤
│ 3. Server-Side MCP Servers     │ External backend JSON-RPC     │ Disconnected from browser state;│
│                                │ protocol server               │ requires out-of-band OAuth keys │
└────────────────────────────────┴───────────────────────────────┴─────────────────────────────────┘
```

### The WebMCP Breakthrough
**WebMCP (Web Model Context Protocol)** solves this trilemma by standardizing a native JavaScript bridge inside the web browser tab:

$$\text{Webpage DOM / React State} \stackrel{\text{document.modelContext}}{\longleftrightarrow} \text{Browser Agent Host (Chromium / ChatGPT / Claude)}$$

Instead of the LLM guessing where to click or parsing raw HTML, the webpage **actively registers typed tools** directly into the browser's agent context. When an agent calls a tool, the browser executes the registered client-side JavaScript function in the same origin and secure context as the webpage.

---

## 2. Formal Web IDL Specifications (W3C WebML CG Standard)

The normative standard defines `ModelContext` as a partial interface extending the standard browser `Document`:

```webidl
// Extension to standard Document interface
partial interface Document {
  [SecureContext] readonly attribute ModelContext modelContext;
};

// Core ModelContext Interface
[Exposed=Window, SecureContext]
interface ModelContext : EventTarget {
  Promise<undefined> registerTool(ModelContextTool tool, optional ModelContextRegisterToolOptions options = {});
  sequence<RegisteredTool> getTools(optional ModelContextGetToolOptions options = {});
  Promise<any> executeTool(DOMString name, optional ModelContextExecuteToolOptions options = {});
  
  attribute EventHandler ontoolchange;
};

// ModelContextTool Definition Dictionary
dictionary ModelContextTool {
  required DOMString name;
  required DOMString description;
  DOMString? title;
  required object inputSchema;
  required ToolExecuteCallback execute;
  ModelContextToolAnnotations? annotations;
};

// Execution Callback Type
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

## 3. Signal-Based Tool Lifecycle Management

A critical design requirement of the W3C WebML specification is **`AbortSignal` lifecycle management**:
- Older draft methods like `unregisterTool()` or `clearContext()` have been permanently deprecated.
- When an application mounts a component or navigates a route, it passes an `AbortSignal`:
  ```typescript
  const controller = new AbortController();
  await document.modelContext.registerTool(vaultTool, { signal: controller.signal });
  ```
- When the user navigates away or logs out, calling `controller.abort()` cleanly and immediately unregisters the tool, preventing memory leaks, stale callbacks, and unauthorized tool calls.
- The browser fires the `ontoolchange` event, notifying the agent runtime that available capabilities have updated.

---

## 4. Why WebMCP is the Ultimate Architecture for DeFi & Yield Vaults

For financial products like the **Perpetual Fixed-Yield Vault**, WebMCP provides four decisive advantages:

### 4.1 Non-Custodial Security Reusing Active Browser Sessions
- In server-side MCP, an agent must send its private key or custodial API secret to an external hosted server, creating an immense honey-pot risk.
- With WebMCP, the tool runs **client-side in the browser**. The agent calls `allocate_to_perpetual_vault()`, which triggers the local Web3 wallet (Rabby, MetaMask, or an embedded smart account session key). Private keys never leave the secure client enclave.

### 4.2 Sub-50ms Execution Latency
- Rather than waiting 5 seconds for a vision model to locate a "Deposit" button and simulate a click, WebMCP invokes the JavaScript execution callback in under $45\text{ms}$.

### 4.3 Deterministic Schema Verification
- Tools define strict JSON Schemas (using JSON Schema Draft 2020-12 or Zod). The browser runtime validates input types before calling `execute()`, eliminating syntax hallucinations.

### 4.4 Instant Co-Browsing Synchronization
- When an autonomous agent deposits $\$5,000$ via WebMCP, the underlying React/Svelte state updates immediately. A human user watching the Robinhood screen sees their balance refresh, their receipt appear, and their portfolio chart update in real time.

In [`02-perpetual-fixed-yield-webmcp-tool-suite-and-schemas.md`](./02-perpetual-fixed-yield-webmcp-tool-suite-and-schemas.md), we specify the complete 5-tool WebMCP suite engineered for the Perpetual Fixed-Yield Vault.
