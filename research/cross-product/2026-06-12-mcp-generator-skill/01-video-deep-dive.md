# 01 — Tara's Web MCP talk — deep dive

**Date:** 2026-06-12  ·  **Source:** YouTube `ghJmWQCIHRM` ingested via brain-skill at [`_ingest/2026-06-12-www-youtube-com-watch/chunk-001.md`](../../../_ingest/2026-06-12-www-youtube-com-watch/chunk-001.md) (1 chunk, 17 142 chars)  ·  **Speaker:** Tara, Developer Relations Engineer, Google Chrome team (with DeepMind colleagues at the same booth)

## What Web MCP is (Tara's pitch in three sentences)

> *"WebMCP is a proposed web standard that gives you the ability to define your site's capabilities as structured tools for your AI agents to use. We're seeing it significantly improve the performance and the reliability of agents navigating your website. Instead of any agent guessing what your website does, you're giving the AI agent a menu of tools that it can use and actions that it can take."*

It's framed as the **"USB-C of AI agent interactions"** — a uniform plug-in surface so agents stop screen-scraping and start calling structured tools.

## The token-cost problem Tara called out (the most quotable moment)

Imagine a user asks an agent to *"buy two tickets to the Afro Beats Festival."* What today's agents have to do:

1. Pass **the entire HTML DOM** to understand the page
2. Pass **the accessibility tree** to understand the structure
3. Take **a screenshot** to see what HTML couldn't show
4. **Measure click coordinates** — how far down, how far across, exact pixel location
5. Click — and pray no ad pushed the content down between steps 4 and 5

Tara's exact words: *"I don't even want to guess at how many tokens you probably just used trying to do this. It's probably a lot."*

External benchmark (growwstacks.com Feb 2026) confirms: same task on a shopping site costs **~10 000 tokens via screenshot/DOM scraping vs ~40 tokens via Web MCP — an 89 % reduction.**

## Web MCP vs MCP — how Tara framed the relationship

> *"You can kind of see them as being complementary to each other. MCP enables AI agents to connect to applications on the server side… you'd need to set up your own service for the agent to access. Web MCP is different in that it's kind of inspired by MCP. I like to think of it of as how JavaScript is inspired by Java. Web MCP is the implementation of the tools part of MCP."*

| Property | MCP (server-side) | Web MCP (in-browser) |
|---|---|---|
| Where it runs | Server you operate | User's browser tab |
| When it's available | 24/7 anywhere | Only when the page is open |
| Transport | stdio / HTTP / SSE / WebSocket | DOM API + JS function calls |
| Discovery | `tools/list` JSON-RPC | `registerTool()` / declarative HTML attrs |
| Auth | OAuth, API keys, x402 | Page-scope (whatever the user already has) |
| Best fit | Backend ops, paid APIs, long-running jobs | UI-bound flows, form filling, multi-step UX |

The two are **complements, not substitutes**. Most projects need both: a server-side MCP for "issue an MPT" or "mint fXRP" (operations that should work without the user's browser open), AND a Web MCP for "fill out the issuer config form" or "navigate this complex DEX UI" (operations bound to the user's session).

## The two Web MCP APIs (the technical core)

### Declarative API — for standard HTML forms

Add a few attributes to existing HTML and the browser auto-generates a JSON Schema:

```html
<form 
  agentic-tool 
  agentic-tool-name="search_concerts" 
  agentic-tool-description="Search the concert catalog by name, date, or venue.">
  <input name="q" placeholder="Concert name" />
  <input name="date" type="date" />
  <select name="venue">…</select>
  <button>Search</button>
</form>
```

The Chrome runtime sees `agentic-tool` and exposes the form to the agent as a tool whose input schema is auto-derived from the inputs. There's also `agent-invoked` (boolean attribute set when an agent fills the form, so analytics can distinguish human vs agent).

This is the **fastest path to agent-readiness** for any site that already has forms. Hours of work, not days.

### Imperative API — for complex multi-step UIs

Use `registerTool({ name, description, schema, execute })` for flows that don't fit a single form:

```javascript
registerTool({
  name: "add_todo_item",
  description: "Add a new item to the to-do list. Validates and trims input, then appends to the visible list.",
  schema: {
    type: "object",
    properties: { text: { type: "string", minLength: 1 } },
    required: ["text"]
  },
  execute: async ({ text }) => {
    const trimmed = text.trim();
    if (!trimmed) throw new Error("Empty text");
    const li = document.createElement("li");
    li.textContent = trimmed;
    document.querySelector("#todo-list").appendChild(li);
    return { added: trimmed, totalItems: document.querySelectorAll("#todo-list li").length };
  }
});
```

Critical: the description must tell the agent **when to call this tool**. "Add a new item to the to-do list" is good; "todo handler" is bad — the agent won't match prompts to it.

The `execute` block is **regular JavaScript** — call your existing functions, manipulate the DOM, and return a structured result so the agent can chain its next decision. **Keep your UI in sync** — Tara emphasized this — the user should see what the agent is doing.

## The maze game demo — what it proved

Tara showed a maze game built by Chrome DevRel that **literally cannot be played without an agent** — the UI has no clickable controls. Tools registered:

- `start_game()` — initialize the maze
- `move(direction)` — `north` / `south` / `east` / `west`
- `look()` — see current position + open directions
- `pick_up(item)` / `drop(item)` / `use(item)`

User typed *"down then right"* in the Gemini panel; Gemini matched *"down"* → `south`, *"right"* → `east`, and called `move` twice. User then typed *"complete the maze"*; Gemini iterated `look()` + `move()` autonomously until done.

The lesson: **a well-designed Web MCP tool surface is more efficient than a UI for agents, while still being navigable for humans alongside.** The maze demo has no UI; a real product (Tara's concert-ticket demo) has both UI and tools, and the user can switch fluidly.

## Status (as of the talk recording)

- **Chrome 146+** ships flag-gated preview (must be enabled via experimental flag in URL)
- **Chrome Canary recommended** to keep things separate from production browsing
- **Model Context Tool Inspector** Chrome extension lives in the side panel; lists registered tools per page; lets you call them directly for testing
- **W3C Web Machine Learning Community Group** is the standards body
- **Spec is changing weekly** — early-preview API, "may differ next week"
- **Blog post** at chrome.com/docs/ai/webmcp documents the early-preview program
- **GitHub repo** carries 6-7 demos including the maze + concert-ticket vibe-coded demo + an eval CLI tool for testing your own sites

## Tara's pre-Web-MCP advice (the foundation moves)

Before reaching for Web MCP, she said: *"You can do so much by improving web foundations first. So, making your site accessible for everyone makes it accessible to AI agents by default."*

Specifically:
1. **Semantic HTML** — `<button>`, `<form>`, `<nav>`, proper roles
2. **Robust accessibility standards** — ARIA labels, keyboard navigation, screen-reader friendliness
3. **Page performance** — Core Web Vitals, fast load times
4. **Good UX flows** — clear navigation, predictable patterns

If those four are in place, you're already **halfway to agent-ready** before any Web MCP work. Web MCP becomes a **progressive enhancement** on top of an accessible site, not a substitute for the foundation.

## Six takeaways for the `mcp-generator` skill design

| # | Takeaway from talk | Implication for our skill |
|---|---|---|
| 1 | Token cost from screen-scraping is the #1 enemy | Generator must default to compressed schemas + structured outputs (target <5K tokens for tool definitions on day-one outputs) |
| 2 | Web MCP and MCP are complements | `--web-mcp` flag emits both server-side and browser-side code from the same manifest |
| 3 | Declarative API = HTML attributes; Imperative API = `registerTool()` | Generator emits both — declarative for `<form>`s, imperative for complex flows |
| 4 | Tools need **descriptions that tell the agent when to call them** | Manifest schema includes a required `when` field beyond `description` to enforce good descriptions |
| 5 | Keep UI in sync with tool calls | Web MCP companion code template emits DOM-update calls inside `execute` blocks |
| 6 | Tools execute **visibly** so users gain trust | Generator emits a status banner showing "Agent called: search_concerts" for transparency |

## What this session takes from Tara's talk specifically

The talk crystallizes **why** the `mcp-generator` skill needs to bundle Web MCP companion generation — Web MCP is not a niche browser-only feature; it is the **token-cost-reduction primitive** that makes any consumer-facing XRPL or Flare site agent-ready at a 89% cost reduction. A generator that doesn't emit Web MCP code leaves 10× the tokens on the table for in-browser flows.

It also gives us the **public-spec authority** to cite when pitching the generator — every section of the talk maps to a feature flag in our generator, with Chrome DevRel as the structural reference.

## Source provenance

| Field | Value |
|---|---|
| URL | https://www.youtube.com/watch?v=ghJmWQCIHRM |
| Speaker | Tara, Google Chrome DevRel |
| Audience | DeepMind / Web AI booth attendees |
| Length | ~17 142 chars transcript ≈ 13-15 minute talk |
| Ingested | 2026-06-12 12:42 UTC |
| Slug | `2026-06-12-www-youtube-com-watch` |
| Chunk | 1 of 1 — full single-chunk transcript |
| Hash | `b505cdc3daaf83a542456d39907091f4c03c31df8d60f502c60ded4882612751` |

The brain-skill ingest is filed alongside the prior YouTube ingests (Capital Flows, Sal Telo, Greg Eisenberg × Theo Taba, Dan Martell, Jake Brookman) — Tara is the 6th YouTube source in the workspace.
