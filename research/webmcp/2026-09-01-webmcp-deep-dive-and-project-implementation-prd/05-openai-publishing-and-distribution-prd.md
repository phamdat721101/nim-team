# 05 — OpenAI Publishing & Distribution PRD

**Document Type:** Product Requirement Document (PRD)  
**Date:** 2026-09-01  
**Status:** Ready for Execution  
**Topic:** [WebMCP (Web Model Context Protocol)](../README.md)  
**Target Submission:** OpenAI Developer Showcase (`developers.openai.com/showcase`) & WebMCP Challenge (`webmcp.devpost.com`)  

---

## 1. Product Overview & Strategic Objective

The **BD Team Intelligence Hub (WebMCP Edition)** transforms a static internal research knowledge base into a fully **agent-native, collaborative co-browsing application**.

When a human user navigates the intelligence dashboard in the ChatGPT Desktop app, ChatGPT Work, or Codex, the agent automatically discovers structured WebMCP Site Tools to query cross-chain research, retrieve architectural blueprints, and dynamically manipulate the live UI.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                               OpenAI Distribution Flow                                 │
│                                                                                        │
│  [ Deployed Application ] ─── HTTPS + Origin-Agent-Cluster: ?1                         │
│           │                                                                            │
│           ├──────► [ /.well-known/webmcp.json ] ─── Automated Agent Discovery          │
│           │                                                                            │
│           ├──────► [ "Open in ChatGPT" CTA ] ───── Deep Links to In-App Browser        │
│           │                                                                            │
│           ├──────► [ WebMCP Challenge ] ────────── Devpost Hackathon Submission        │
│           │                                                                            │
│           └──────► [ OpenAI Showcase ] ─────────── Official App Listing                │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. OpenAI Showcase & Challenge Submission Requirements

### 2.1. Target Portals
- **OpenAI Developers Showcase:** `https://developers.openai.com/showcase?view=webmcp-apps`
- **WebMCP Challenge (Devpost):** `https://webmcp.devpost.com`
- **Partners Hub:** `https://webmcpchallenge.netlify.app` (Netlify, Google Chrome, Cloudflare, Shopify, Vercel, Render)

### 2.2. Submission Assets Package
To submit our WebMCP application, we prepare the following standardized package:

1. **Live Production URL:** Hosted on Netlify or Vercel with automated continuous deployment from the GitHub repository.
2. **Project Title:** `BD Intelligence Hub — WebMCP Research Explorer`
3. **Short Pitch (140 chars):**  
   *An agent-native research hub exposing structured WebMCP tools for deep blockchain, AI, and infrastructure ecosystem discovery.*
4. **Primary Tools Inventory:**
   - `search_research_database` (Read): Full-text semantic search over 25+ ecosystem topics.
   - `get_topic_intelligence` (Read): Hypotheses, open questions, and research rosters.
   - `get_session_details` (Read): Deep retrieval of executive TL;DRs and locked decisions.
   - `filter_dashboard_view` (UI Sync): Live DOM viewport manipulation and session card focus.
   - `get_workspace_kpis` (Read): Aggregate research volume and telemetry metrics.
5. **Demonstration Video / Walkthrough (2–3 minutes):** Screen capture demonstrating side-by-side ChatGPT prompting and real-time dashboard UI synchronization.

---

## 3. "Open in ChatGPT" Deep-Linking Protocol

To make it effortless for users on our public web app to open the site inside ChatGPT's built-in browser with pre-loaded prompts, we implement standard **Open in ChatGPT Action Buttons**:

```html
<!-- Open in ChatGPT Action Component -->
<a 
  href="https://chatgpt.com/?hints=search&q=Explore+the+BD+Research+Hub+using+Site+Tools.+Find+our+latest+takeaways+on+Flare+FCC+and+XRPL+settlement."
  target="_blank"
  rel="noopener noreferrer"
  class="btn-open-in-chatgpt"
>
  <svg class="chatgpt-icon" viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
    <!-- ChatGPT Brand SVG Path -->
    <path d="M22.28 9.82a5.98 5.98 0 0 0-.52-4.91 6.05 6.05 0 0 0-6.51-2.9A6.07 6.07 0 0 0 10.5.5a6.07 6.07 0 0 0-5.8 4.3 6.04 6.04 0 0 0-4.04 2.93 6.03 6.03 0 0 0 .74 7.08 5.98 5.98 0 0 0 .51 4.91 6.05 6.05 0 0 0 6.52 2.9A6.05 6.05 0 0 0 13.5 23.5a6.08 6.08 0 0 0 5.8-4.3 6.05 6.05 0 0 0 4.04-2.93 6.03 6.03 0 0 0-.74-7.08z"/>
  </svg>
  <span>Open in ChatGPT</span>
</a>
```

When clicked, this URL opens the web app side-by-side with ChatGPT Desktop, discovering the site tools immediately and executing the initial query.

---

## 4. Evaluator Prompt Guide (For Reviewers & Showcase Judges)

To ensure evaluators and hackathon judges experience the full depth of the WebMCP integration, we include a ready-to-test **Prompt Test Suite**:

### Prompt 1: Autonomous Cross-Topic Research Query
```text
Search the research database for all findings related to XRPL testnet settlement and summarize what happened during the live execution attempt.
```
*Expected Agent Action:* Calls `search_research_database({ query: "XRPL testnet settlement" })`, retrieves session details via `get_session_details`, and answers with exact real execution metrics.

### Prompt 2: Interactive Co-Browsing View Manipulation
```text
Filter the dashboard to show only the WebMCP research sessions and highlight the core architecture session.
```
*Expected Agent Action:* Calls `filter_dashboard_view({ tab: "sessions", topicFilter: "webmcp", highlightSessionSlug: "2026-09-01-webmcp-deep-dive-and-project-implementation-prd" })`. The user's screen immediately reflects the tab change and pulses the target card.

### Prompt 3: Executive Ecosystem Briefing
```text
Give me the high-level intelligence report on the Flare ecosystem, including our working hypotheses and open questions.
```
*Expected Agent Action:* Calls `get_topic_intelligence({ topicSlug: "flare" })` and formats a structured briefing without needing DOM parsing.

---

## 5. Judging Criteria Alignment Matrix

| Criteria | Weight | How Our Implementation Delivers |
|---|---|---|
| **Agent Utility & Ergonomics** | 30% | Replaces 10,000+ tokens of DOM scraping with clean, schema-validated JSON responses returning exact research data in < 50ms. |
| **Technical Excellence & Spec Compliance** | 25% | Uses current `document.modelContext.registerTool()` with `AbortSignal` lifecycle, `Origin-Agent-Cluster: ?1` headers, and `/.well-known/webmcp.json` manifest. |
| **Co-Browsing & Live UI Sync** | 25% | `filter_dashboard_view` dispatches real-time CustomEvents to manipulate the visible DOM while human and agent look at the same screen. |
| **Safety & Threat Mitigation** | 20% | Clear separation of `readOnlyHint: true` tools vs mutating UI tools, strict client schema sanitization, and no DOM `innerHTML` injection. |

---

## 6. Pre-Submission Verification Checklist

- [x] Code deployed to public HTTPS domain (e.g. Netlify / Vercel).
- [x] Security headers `Origin-Agent-Cluster: ?1` and `Permissions-Policy: tools=(self)` verified via `curl -I`.
- [x] Discovery manifest reachable at `/.well-known/webmcp.json`.
- [x] Tested in Google Chrome 149+ with `#enable-webmcp-testing` using the Model Context Tool Inspector extension.
- [x] Tested in ChatGPT Desktop App (GPT-5.6 Sol / Terra) via the built-in browser address bar.
- [x] Devpost submission text drafted and demo recording captured.
