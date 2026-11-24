# WebMCP (Web Model Context Protocol) — Research Topic

This topic tracks the emerging **WebMCP (Web Model Context Protocol)** open standard authored by the W3C Web Machine Learning Community Group (Google, Microsoft) and its first-party deployment as **Site Tools** across OpenAI ChatGPT (GPT-5.6 Sol / Terra in the built-in desktop browser), Chrome 149+ origin trials, and edge platforms (Netlify, Vercel, Cloudflare, Shopify). WebMCP bridges web applications and AI agents by allowing client-side web pages to imperatively register structured, schema-validated JavaScript tools via `document.modelContext`. This eliminates brittle DOM screen-scraping and enables co-browsing and collaborative human-agent workflows within the user's live authenticated browser session.

## Sessions

| Date | Session | Folder | Notes |
|---|---|---|---|
| 2026-09-01 | WebMCP Deep Dive & Project Implementation PRD | [`2026-09-01-webmcp-deep-dive-and-project-implementation-prd/`](./2026-09-01-webmcp-deep-dive-and-project-implementation-prd/) | Complete specification analysis, connected project mapping, implementation guide, testing playbook, and OpenAI publishing PRD. |

## Working hypotheses (evolving)

- **Client-Side MCP Parity with Zero Infrastructure.** WebMCP allows web applications to expose structured tools directly to in-tab AI agents with zero backend server provisioning, running inside the user's active session and security context.
- **Single Source of Truth Rule.** WebMCP tools must be thin wrappers around capabilities the application already provides to human users. Building separate API layers or alternate code paths creates behavioral drift and breaks the shared co-browsing mental model.
- **Signal-Based Lifecycle.** Modern WebMCP deprecates `unregisterTool()`, `provideContext()`, and `clearContext()` in favor of `registerTool(definition, { signal })` where lifecycle is strictly controlled via `AbortController`.
- **OpenAI Site Tools Standard.** OpenAI's ChatGPT desktop app and Codex treat WebMCP as "Site Tools", supporting top-level imperative JavaScript registrations while isolating iframes and evaluating safety before execution.

## Open research questions

1. How will WebMCP cross-origin iframe security evolve once permissions policy delegations are finalized?
2. What are the long-term convergence points between server-side MCP (stdio/SSE/streamable-http) and client-side WebMCP?
3. How can WebMCP tools incorporate cryptographically verifiable execution receipts (e.g. Flare / XRPL x402 / ERC-8004) for agentic micro-settlements?

## Cross-references

- **Cross-Product Standards** — Web3 and honest web for agents. See [`../cross-product/`](../cross-product/).
- **OpenX Research** — Autonomous agent discovery and marketplace integration. See [`../openx-research/`](../openx-research/).
- **HyperMove MCP** — Server-side MCP streamable HTTP gateway. See [`../hypermove/`](../hypermove/).
- **External Specifications:**
  - W3C WebML CG WebMCP Draft: <https://webmachinelearning.github.io/webmcp/>
  - OpenAI Site Tools Guide: <https://learn.chatgpt.com/docs/webmcp>
  - OpenAI Developers Showcase: <https://developers.openai.com/showcase?view=webmcp-apps>
  - Chrome AI Developer Guide: <https://developer.chrome.com/docs/ai/webmcp>

## How to add a session here

1. New folder: `research/webmcp/<YYYY-MM-DD-slug>/`
2. Copy `_templates/session-README.md` → that folder's `README.md`
3. Drop content as `00-tldr.md`, `01-*.md`, `02-*.md`, etc.
4. Add a row to the **Sessions** table above.
5. Update **Working hypotheses** if anything changed; promote answers from **Open research questions**.
