# Session — WebMCP Deep Dive & Project Implementation PRD

**Date:** 2026-09-01 (Tuesday)  
**Topic:** [WebMCP (Web Model Context Protocol)](../README.md)  
**Owner:** PhamDat (@nxNim9) & BD Intelligence Team  
**Methodology:** Live Standards Ingestion + Specification Reverse-Engineering + Architecture Blueprinting + nim-skill Harness Verification  

---

## Source

- **Original Standards & Documentation:**
  - W3C WebML CG WebMCP Draft Specification: <https://webmachinelearning.github.io/webmcp/>
  - OpenAI ChatGPT Site Tools Guide: <https://learn.chatgpt.com/docs/webmcp>
  - OpenAI Developers Showcase: <https://developers.openai.com/showcase?view=webmcp-apps>
  - Netlify WebMCP Challenge Hub & Starters: <https://webmcpchallenge.netlify.app/resources>
  - Chrome AI Developer Documentation: <https://developer.chrome.com/docs/ai/webmcp>

---

## Files in this session

| # | File | What it covers | Read time |
|---|------|----------------|-----------|
| 1 | [`00-tldr.md`](./00-tldr.md) | Executive summary, core concepts, spec comparison matrix, and transformation map. | 3 min |
| 2 | [`01-webmcp-core-standard-and-runtime-architecture.md`](./01-webmcp-core-standard-and-runtime-architecture.md) | Deep analysis of W3C WebML CG spec, Web IDL definitions, task scheduling, lifecycle, annotations, and security model. | 8 min |
| 3 | [`02-connected-project-inventory-and-architecture-mapping.md`](./02-connected-project-inventory-and-architecture-mapping.md) | Inventory of our connected workspace and BD dashboard, mapping 5 high-leverage WebMCP tools without duplicate APIs. | 6 min |
| 4 | [`03-step-by-step-implementation-and-upgrade-guide.md`](./03-step-by-step-implementation-and-upgrade-guide.md) | Complete copy-paste-ready `webmcp.js`, `index.html` integration, live DOM event listeners, and `netlify.toml` headers. | 7 min |
| 5 | [`04-testing-debugging-and-verification-playbook.md`](./04-testing-debugging-and-verification-playbook.md) | Testing matrix across Chrome 149+ flags, Inspector extension, ChatGPT Desktop, and automated smoke test scripts. | 5 min |
| 6 | [`05-openai-publishing-and-distribution-prd.md`](./05-openai-publishing-and-distribution-prd.md) | Full PRD for OpenAI Showcase submission, WebMCP Challenge hackathon, "Open in ChatGPT" deep links, and judge evaluator guides. | 6 min |

**Recommended reading order:** Start with `00-tldr.md` for the executive briefing, then read `01-webmcp-core-standard-and-runtime-architecture.md` for the technical foundation, followed by `03-step-by-step-implementation-and-upgrade-guide.md` and `05-openai-publishing-and-distribution-prd.md` for concrete execution.

---

## Headline takeaways

1. **Client-Side MCP Parity:** WebMCP brings the power of Model Context Protocol directly into the browser tab via `document.modelContext`, letting AI agents invoke JavaScript tools inside the user's active authenticated session with zero server infrastructure.
2. **Current API Contract:** All previous methods (`provideContext`, `clearContext`, `unregisterTool`, `navigator.modelContext`) have been replaced or deprecated; tool registration is strictly performed via `await document.modelContext.registerTool(tool, { signal })` with lifecycle bound to `AbortController`.
3. **OpenAI ChatGPT Baseline:** OpenAI implements WebMCP as "Site Tools" in the ChatGPT desktop browser (GPT-5.6 Sol / Terra); ChatGPT currently requires top-level imperative JavaScript registrations and ignores declarative form syntax or iframe registrations.
4. **Single Source of Truth Rule:** Tools must wrap existing application logic and shared data models (`research-data.js`), ensuring humans and AI agents always interact with identical state.
5. **Real-Time Co-Browsing:** WebMCP enables two-way collaboration where tool execution triggers decoupled DOM CustomEvents (`webmcp:view-change`), updating the visible screen in real time while the user watches.
6. **OpenAI Showcase & Challenge Readiness:** With `webmcp.js`, `/.well-known/webmcp.json`, `Origin-Agent-Cluster: ?1` headers, and "Open in ChatGPT" action links, our connected project is 100% ready for public release on the OpenAI Developers Showcase and WebMCP Challenge.

---

## Open follow-ups

- Deploy the upgraded `index.html` + `webmcp.js` to public Netlify/Vercel edge hosting.
- Capture a 2-minute demo video showing ChatGPT Desktop invoking `search_research_database` and dynamically updating the live dashboard view.
- Submit entry to `webmcp.devpost.com` and `developers.openai.com/showcase`.

---

## Cross-references

- **Cross-Product Standards** — Web3 and honest agent protocols. See [`../../cross-product/`](../../cross-product/).
- **OpenX Research** — Autonomous agent discovery and marketplace models. See [`../../openx-research/`](../../openx-research/).
- **HyperMove MCP** — Server-side streamable HTTP MCP gateway comparison. See [`../../hypermove/`](../../hypermove/).

---

## Locked sentence

WebMCP establishes the native client-side tool execution standard for the agentic web, enabling our connected BD research dashboard to transform from a static reader into an interactive, co-browsing application discoverable by ChatGPT and publishable directly to the OpenAI Showcase.
