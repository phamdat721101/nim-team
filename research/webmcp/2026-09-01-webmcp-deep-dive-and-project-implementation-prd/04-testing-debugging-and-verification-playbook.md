# 04 — Testing, Debugging & Verification Playbook

**Date:** 2026-09-01  
**Topic:** [WebMCP (Web Model Context Protocol)](../README.md)  
**Target:** Rigorous Quality Assurance, Debugging Tooling, and Verification Scenarios  

---

## 1. Test Environments & Tooling Setup

Because WebMCP is an emerging standard in active origin trial, it must be verified across three distinct testing surfaces:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                               WebMCP Testing Surfaces                                  │
├───────────────────────────────┬───────────────────────────────┬────────────────────────┤
│ 1. Chrome Flag & Extension    │ 2. ChatGPT Desktop Browser    │ 3. Automated CDP Test  │
├───────────────────────────────┼───────────────────────────────┼────────────────────────┤
│ • Chrome 149+                 │ • ChatGPT Desktop App         │ • Node.js + Puppeteer  │
│ • #enable-webmcp-testing      │ • GPT-5.6 Sol or Terra        │ • Injects mock context │
│ • Model Context Tool Inspector│ • In-app browser address bar  │ • Headless CI verify   │
│ • DevTools WebMCP Tab         │ • Live Site Tools menu        │ • Schema Zod linter    │
└───────────────────────────────┴───────────────────────────────┴────────────────────────┘
```

### 1.1. Chrome 149+ Flag Setup
1. Open Google Chrome (v149.0 or newer).
2. Navigate to `chrome://flags/#enable-webmcp-testing`.
3. Select **Enabled** from the dropdown.
4. Click **Relaunch** at the bottom of the screen.
5. Install the official Chrome extension: **Model Context Tool Inspector** (Chrome Web Store ID: `gbpdfapgefenggkahomfgkhfehlcenpd`).

### 1.2. ChatGPT Desktop App Setup
1. Launch the latest version of the ChatGPT Desktop application (macOS / Windows).
2. Select **GPT-5.6 Sol** or **GPT-5.6 Terra** (avoid GPT-5.6 Luna as WebMCP is currently disabled on Luna).
3. Ensure **Enable site tools** is checked under **Settings > Browser > Permissions**.

---

## 2. Test Execution Matrix

| Test ID | Scenario | Tool Under Test | Expected Behavior | Pass Criteria |
|---|---|---|---|---|
| **TC-01** | Feature Detection & Registration | `initWebMCP()` | Detects `document.modelContext`, registers 5 tools without throwing. | Badge turns green: "⚡ WebMCP Live (5 tools registered)". |
| **TC-02** | Tool Discovery & Schema Validation | `getTools()` | All 5 tools listed with valid JSON Schemas and descriptions. | Inspector extension displays complete parameter list. |
| **TC-03** | Read Execution — Database Search | `search_research_database` | Query `"RLUSD settlement"` returns ranked session matches. | Returns `{ query, totalMatches, results }` with status 200. |
| **TC-04** | Read Execution — Topic Intelligence | `get_topic_intelligence` | Query `topicSlug: "xrpl"` returns hypotheses and session roster. | Returns non-empty hypotheses and full session list. |
| **TC-05** | Error Gracefulness | `get_topic_intelligence` | Query `topicSlug: "nonexistent"` throws actionable error. | Throws message quoting available valid topic slugs. |
| **TC-06** | UI Synchronization & Co-Browsing | `filter_dashboard_view` | Call `tab: "sessions"`, `searchQuery: "flare"` updates live DOM. | `webmcp:view-change` event fires, DOM switches tab and updates input. |
| **TC-07** | Lifecycle & Signal Abort | `controller.abort()` | Calling `abort()` removes tools from `modelContext`. | `getTools()` returns empty array; `toolchange` event fires. |

---

## 3. Step-by-Step Manual Verification in ChatGPT Desktop

When testing with ChatGPT Work / Codex in the built-in browser:

1. **Open the Site:** Enter the deployed URL (e.g. `https://your-domain.netlify.app`) into ChatGPT's built-in browser.
2. **Inspect Address Bar:** Click **Site tools** in the browser address bar. Confirm the dropdown lists **5 available site tools**.
3. **Run Interactive Prompt 1 (Search & Synthesize):**
   ```text
   Search the research database for our latest findings on Flare FCC confidential mode and summarize the key takeaways.
   ```
   *Verification:* ChatGPT calls `search_research_database({ query: "Flare FCC confidential" })`, receives the structured session data, and answers accurately without scraping.
4. **Run Interactive Prompt 2 (Co-Browsing View Manipulation):**
   ```text
   Switch the dashboard to the sessions tab and filter by XRPL.
   ```
   *Verification:* ChatGPT calls `filter_dashboard_view({ tab: "sessions", topicFilter: "xrpl" })`. The browser viewport visibly switches tabs and filters cards in real time while the user watches.

---

## 4. Automated CI Smoke Verification Script (`smoke-webmcp.ts`)

To ensure no regression in CI or during local builds, we provide a standalone TypeScript verification harness:

```typescript
import { ALL_TOOLS } from './webmcp.js';

interface ValidationResult {
  tool: string;
  schemaValid: boolean;
  errors: string[];
}

export function validateWebMCPTools(): ValidationResult[] {
  const results: ValidationResult[] = [];
  const validNameRegex = /^[a-zA-Z0-9_\-\.]{1,128}$/;

  for (const tool of ALL_TOOLS) {
    const errors: string[] = [];

    // 1. Name Check
    if (!tool.name || !validNameRegex.test(tool.name)) {
      errors.push(`Invalid tool name: "${tool.name}". Must match ^[a-zA-Z0-9_\\-\\.]+$ (1-128 chars).`);
    }

    // 2. Description Check
    if (!tool.description || tool.description.length < 10) {
      errors.push('Description is missing or too short (< 10 chars).');
    }

    // 3. Schema Check
    if (!tool.inputSchema || tool.inputSchema.type !== 'object') {
      errors.push('inputSchema must be an object with type: "object".');
    }

    // 4. Execution Function Check
    if (typeof tool.execute !== 'function') {
      errors.push('execute handler must be a function.');
    }

    results.push({
      tool: tool.name,
      schemaValid: errors.length === 0,
      errors,
    });
  }

  return results;
}

// Self-test execution
const report = validateWebMCPTools();
const failed = report.filter((r) => !r.schemaValid);

if (failed.length > 0) {
  console.error('❌ WebMCP Schema Validation Failed:', JSON.stringify(failed, null, 2));
  process.exit(1);
} else {
  console.log(`✅ All ${report.length} WebMCP tool schemas passed validation.`);
}
```

---

## 5. Lighthouse "Agentic Browsing" Audit Checklist

When auditing your WebMCP deployment with Lighthouse or automated crawler tests:

- [x] **Secure Context (HTTPS):** WebMCP APIs are strictly restricted to `[SecureContext]`.
- [x] **Origin Isolation Header:** `Origin-Agent-Cluster: ?1` present in HTTP response.
- [x] **Permissions Policy Header:** `Permissions-Policy: tools=(self)` present.
- [x] **Zero DOM Leaks:** Executing tools does not inject untrusted strings directly via `innerHTML`.
- [x] **Top-Level Discovery:** Tools registered on top-level document, not inside cross-origin iframes.
- [x] **Self-Contained Discovery:** Manifest reachable at `/.well-known/webmcp.json`.
