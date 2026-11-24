# 03 — Step-by-Step Implementation & Upgrade Guide

**Date:** 2026-09-01  
**Topic:** [WebMCP (Web Model Context Protocol)](../README.md)  
**Target Codebase:** BD Intelligence Dashboard (`index.html` & `webmcp.js`)  

---

## 1. Upgrade Blueprint & File Layout

To upgrade our connected workspace dashboard into a production-grade WebMCP web application, we introduce one primary JavaScript module (`webmcp.js`), a discovery manifest (`.well-known/webmcp.json`), deployment configuration (`netlify.toml`), and minor enhancements to `index.html`:

```
bd-team/
├── index.html                    <-- Enhanced with WebMCP status badge & event listener
├── research-data.js              <-- Pre-compiled research data export
├── webmcp.js                     <-- Core WebMCP tool declarations & registration logic
├── netlify.toml                  <-- Origin-Agent-Cluster & Permissions-Policy headers
├── .well-known/
│   └── webmcp.json               <-- WebMCP agent discovery manifest
└── tools/
    └── build-research-data.py    <-- Rebuild pipeline
```

---

## 2. Core Implementation: `webmcp.js`

Here is the complete, zero-dependency, production-ready `webmcp.js` module. It features:
- Dynamic feature detection supporting `document.modelContext` (with `navigator.modelContext` fallback).
- Signal-based lifecycle management using `AbortController`.
- 5 tailored tools wrapping `window.RESEARCH_DATA`.
- Reactive DOM event dispatching via `CustomEvent`.

```javascript
/**
 * webmcp.js — WebMCP / OpenAI Site Tools Implementation
 * Exposes the BD Team Intelligence Dashboard to in-browser AI agents.
 */

//#region Feature Detection
export function getModelContext() {
  const context = document.modelContext ?? navigator.modelContext;
  return context && typeof context.registerTool === 'function' ? context : null;
}
//#endregion

//#region Helpers
function getResearchData() {
  if (typeof window !== 'undefined' && window.RESEARCH_DATA) {
    return window.RESEARCH_DATA;
  }
  return { topics: [], sessions: [], metrics: {} };
}
//#endregion

//#region Tool 1: search_research_database
const searchResearchDatabaseTool = {
  name: 'search_research_database',
  description:
    'Search the BD Team intelligence archive across all topics, sessions, and synthesized findings. ' +
    'Matches keyword queries against session takeaways, locked sentences, tags, and document contents. ' +
    'Call this tool first when looking for specific ecosystem insights or comparative research.',
  inputSchema: {
    type: 'object',
    properties: {
      query: {
        type: 'string',
        description: 'Keyword or search query (e.g., "x402", "RLUSD settlement", "FCC confidential", "WebMCP").',
      },
      topicSlug: {
        type: 'string',
        description: 'Optional topic slug to narrow results (e.g., "xrpl", "flare", "openx", "0g").',
      },
      limit: {
        type: 'integer',
        description: 'Max results to return (default 5, max 20).',
      },
    },
    required: ['query'],
  },
  async execute({ query, topicSlug, limit = 5 }) {
    const data = getResearchData();
    const q = query.toLowerCase().trim();
    const cappedLimit = Math.min(Math.max(1, limit), 20);

    let candidateSessions = data.sessions || [];
    if (topicSlug) {
      candidateSessions = candidateSessions.filter(
        (s) => s.topicSlug?.toLowerCase() === topicSlug.toLowerCase()
      );
    }

    const matches = [];
    for (const session of candidateSessions) {
      let score = 0;
      const titleMatch = session.title?.toLowerCase().includes(q);
      const slugMatch = session.slug?.toLowerCase().includes(q);
      const takeawaysMatch = session.takeaways?.some((t) => t.toLowerCase().includes(q));
      const lockedMatch = session.lockedSentence?.toLowerCase().includes(q);

      if (titleMatch) score += 10;
      if (slugMatch) score += 8;
      if (takeawaysMatch) score += 5;
      if (lockedMatch) score += 5;

      if (score > 0) {
        matches.push({
          score,
          slug: session.slug,
          topicSlug: session.topicSlug,
          title: session.title,
          date: session.date,
          takeawaysSummary: session.takeaways?.slice(0, 3) || [],
          lockedSentence: session.lockedSentence || null,
        });
      }
    }

    matches.sort((a, b) => b.score - a.score);
    const results = matches.slice(0, cappedLimit);

    return {
      query,
      topicFilter: topicSlug || 'all',
      totalMatches: matches.length,
      returnedCount: results.length,
      results,
    };
  },
  annotations: { readOnlyHint: true },
};
//#endregion

//#region Tool 2: get_topic_intelligence
const getTopicIntelligenceTool = {
  name: 'get_topic_intelligence',
  description:
    'Retrieve high-level strategic intelligence for a specific ecosystem or topic. ' +
    'Returns the topic summary, working hypotheses, open research questions, and full session roster.',
  inputSchema: {
    type: 'object',
    properties: {
      topicSlug: {
        type: 'string',
        description: 'The unique slug identifier of the topic (e.g., "flare", "xrpl", "openx", "webmcp", "fhenix").',
      },
    },
    required: ['topicSlug'],
  },
  async execute({ topicSlug }) {
    const data = getResearchData();
    const slug = topicSlug.toLowerCase().trim();
    const topic = (data.topics || []).find((t) => t.slug.toLowerCase() === slug);

    if (!topic) {
      const availableTopics = (data.topics || []).map((t) => t.slug);
      throw new Error(`Topic "${topicSlug}" not found. Available topics: ${availableTopics.join(', ')}`);
    }

    const topicSessions = (data.sessions || [])
      .filter((s) => s.topicSlug?.toLowerCase() === slug)
      .map((s) => ({
        slug: s.slug,
        title: s.title,
        date: s.date,
        lockedSentence: s.lockedSentence,
      }));

    return {
      slug: topic.slug,
      title: topic.title,
      description: topic.description,
      hypotheses: topic.hypotheses || [],
      openQuestions: topic.openQuestions || [],
      sessionCount: topicSessions.length,
      sessions: topicSessions,
    };
  },
  annotations: { readOnlyHint: true },
};
//#endregion

//#region Tool 3: get_session_details
const getSessionDetailsTool = {
  name: 'get_session_details',
  description:
    'Read full artifacts, takeaways, and documents from a specific research session. ' +
    'Use this to inspect architectural blueprints, PRDs, evaluation logs, or raw Markdown files.',
  inputSchema: {
    type: 'object',
    properties: {
      sessionSlug: {
        type: 'string',
        description: 'The exact session slug (e.g. "2026-08-20-dream-cycle-live-integration").',
      },
      fileName: {
        type: 'string',
        description: 'Optional file name (e.g. "00-tldr.md", "README.md"). If omitted, returns session overview and file table.',
      },
    },
    required: ['sessionSlug'],
  },
  async execute({ sessionSlug, fileName }) {
    const data = getResearchData();
    const slug = sessionSlug.toLowerCase().trim();
    const session = (data.sessions || []).find((s) => s.slug.toLowerCase() === slug);

    if (!session) {
      throw new Error(`Session "${sessionSlug}" not found in research database.`);
    }

    if (fileName) {
      const file = (session.files || []).find((f) => f.name.toLowerCase() === fileName.toLowerCase());
      if (!file) {
        const available = (session.files || []).map((f) => f.name);
        throw new Error(`File "${fileName}" not found in session "${sessionSlug}". Available files: ${available.join(', ')}`);
      }
      return {
        sessionSlug: session.slug,
        fileName: file.name,
        content: file.content,
      };
    }

    return {
      slug: session.slug,
      topicSlug: session.topicSlug,
      title: session.title,
      date: session.date,
      takeaways: session.takeaways || [],
      lockedSentence: session.lockedSentence || null,
      availableFiles: (session.files || []).map((f) => ({
        name: f.name,
        path: f.path,
        sizeBytes: f.content?.length || 0,
      })),
    };
  },
  annotations: { readOnlyHint: true },
};
//#endregion

//#region Tool 4: filter_dashboard_view
const filterDashboardViewTool = {
  name: 'filter_dashboard_view',
  description:
    'Interactively update the live dashboard view that the user is currently looking at. ' +
    'Switches tabs, applies search filters, and highlights specific session cards in the live DOM.',
  inputSchema: {
    type: 'object',
    properties: {
      tab: {
        type: 'string',
        enum: ['topics', 'sessions', 'graph', 'metrics'],
        description: 'The dashboard view tab to activate.',
      },
      searchQuery: {
        type: 'string',
        description: 'Text string to fill in the search input box.',
      },
      topicFilter: {
        type: 'string',
        description: 'Topic slug to filter the cards by.',
      },
      highlightSessionSlug: {
        type: 'string',
        description: 'Session card to scroll into view and highlight with an active border.',
      },
    },
  },
  async execute(params) {
    if (typeof document !== 'undefined') {
      document.dispatchEvent(
        new CustomEvent('webmcp:view-change', {
          detail: params,
        })
      );
    }
    return {
      status: 'view_updated',
      appliedParams: params,
      message: 'Dashboard UI updated successfully in the user viewport.',
    };
  },
  // Note: Omit readOnlyHint so agent informs user of active UI manipulation
};
//#endregion

//#region Tool 5: get_workspace_kpis
const getWorkspaceKpisTool = {
  name: 'get_workspace_kpis',
  description:
    'Retrieve aggregate repository KPIs: total topics, total sessions, file counts, and database freshness.',
  inputSchema: {
    type: 'object',
    properties: {},
  },
  async execute() {
    const data = getResearchData();
    const totalTopics = (data.topics || []).length;
    const totalSessions = (data.sessions || []).length;
    const totalFiles = (data.sessions || []).reduce((acc, s) => acc + (s.files?.length || 0), 0);

    return {
      totalTopics,
      totalSessions,
      totalFiles,
      lastUpdated: data.metrics?.lastUpdated || new Date().toISOString(),
      status: 'healthy',
    };
  },
  annotations: { readOnlyHint: true },
};
//#endregion

//#region Master Registration
export const ALL_TOOLS = [
  searchResearchDatabaseTool,
  getTopicIntelligenceTool,
  getSessionDetailsTool,
  filterDashboardViewTool,
  getWorkspaceKpisTool,
];

export async function initWebMCP() {
  const modelContext = getModelContext();
  if (!modelContext) {
    console.info('[WebMCP] document.modelContext not supported in this browser.');
    updateWebMcpBadge(false, 0);
    return { supported: false, registeredCount: 0 };
  }

  const controller = new AbortController();
  try {
    for (const tool of ALL_TOOLS) {
      await modelContext.registerTool(tool, { signal: controller.signal });
    }
    console.info(`[WebMCP] Successfully registered ${ALL_TOOLS.length} tools.`);
    updateWebMcpBadge(true, ALL_TOOLS.length);
    return { supported: true, registeredCount: ALL_TOOLS.length, controller };
  } catch (err) {
    console.error('[WebMCP] Registration failed:', err);
    updateWebMcpBadge(false, 0, err.message);
    return { supported: true, registeredCount: 0, error: err.message };
  }
}

function updateWebMcpBadge(supported, count, errorMsg) {
  if (typeof document === 'undefined') return;
  const badge = document.getElementById('webmcp-status-badge');
  if (!badge) return;

  if (supported) {
    badge.className = 'status-badge active';
    badge.innerHTML = `⚡ <strong>WebMCP Live</strong> (${count} tools registered)`;
    badge.title = 'AI Agents can interact directly with this dashboard via Site Tools.';
  } else if (errorMsg) {
    badge.className = 'status-badge error';
    badge.textContent = `⚠️ WebMCP Error: ${errorMsg}`;
  } else {
    badge.className = 'status-badge disabled';
    badge.textContent = '⚡ WebMCP: Inactive (Standard Browser)';
  }
}

// Auto-register on page load if running in browser
if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initWebMCP());
  } else {
    initWebMCP();
  }
}
//#endregion
```

---

## 3. UI Synchronization in `index.html`

In `index.html`, we add the script import, the status badge, and the `webmcp:view-change` event listener:

```html
<!-- In index.html header / top navigation -->
<div id="webmcp-status-badge" class="status-badge checking">
  ⚡ Checking WebMCP support...
</div>

<!-- In index.html script section -->
<script type="module" src="webmcp.js"></script>

<script>
  // Listen for agent-driven UI view adjustments
  document.addEventListener('webmcp:view-change', (event) => {
    const { tab, searchQuery, topicFilter, highlightSessionSlug } = event.detail;
    
    if (tab && typeof window.switchTab === 'function') {
      window.switchTab(tab);
    }
    
    if (searchQuery !== undefined) {
      const searchInput = document.getElementById('global-search');
      if (searchInput) {
        searchInput.value = searchQuery;
        searchInput.dispatchEvent(new Event('input'));
      }
    }

    if (highlightSessionSlug) {
      const card = document.querySelector(`[data-session-slug="${highlightSessionSlug}"]`);
      if (card) {
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        card.classList.add('agent-highlighted');
        setTimeout(() => card.classList.remove('agent-highlighted'), 4000);
      }
    }
  });
</script>
```

---

## 4. Production Security Headers Configuration (`netlify.toml`)

To guarantee strict process isolation and enforce browser agent compatibility, we configure `netlify.toml`:

```toml
[build]
  publish = "."

[[headers]]
  for = "/*"
  [headers.values]
    Origin-Agent-Cluster = "?1"
    Permissions-Policy = "tools=(self)"
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"
```

---

## 5. Agent Discovery Manifest: `/.well-known/webmcp.json`

To enable standardized automated discovery across crawlers and agent hosts, we provide `/.well-known/webmcp.json`:

```json
{
  "$schema": "https://webmachinelearning.github.io/webmcp/schema/manifest.v1.json",
  "name": "BD Team Research & Intelligence WebMCP Hub",
  "description": "Agent-native intelligence dashboard for researching blockchain, AI, and decentralized infrastructure ecosystems.",
  "version": "1.0.0",
  "entrypoint": "/index.html",
  "tools": [
    { "name": "search_research_database", "mode": "read" },
    { "name": "get_topic_intelligence", "mode": "read" },
    { "name": "get_session_details", "mode": "read" },
    { "name": "filter_dashboard_view", "mode": "write" },
    { "name": "get_workspace_kpis", "mode": "read" }
  ]
}
```
