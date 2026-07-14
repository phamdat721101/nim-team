# 01 · Source Context — v0.2 Today + Brain-Skill Insights + Prior bd-team Work

> Consolidates: current `/Users/phamdat/pqd/web-mcp` v0.2 source + brain-skill ingest of Rachel Lee's WebMCP talk (LMbeDEQO6QM) + 5 prior bd-team WebMCP sessions + AutoResearch findings.

## 1.1 Current state — web-mcp v0.2 (shipped Jun 19 2026)

### Repo layout (verified)

```
/Users/phamdat/pqd/web-mcp/
├── apps/
│   ├── api/         Hono backend (3001) — 11 endpoints, atomic FOR UPDATE quota
│   └── portal/      Next.js 14 (3000) — single-page 4-step wizard
├── packages/
│   ├── shared/      types · Primitive · WalletAdapter · LlmProvider · honesty · signing
│   ├── sdk/         @phamnim/web3-webmcp — declarative + imperative + 20 tools + 4 adapters + emitter
│   ├── scanner/     static-fetch + 15 detectors + LLM analyze (~7K LOC)
│   ├── mcp-host/    Hono server (3002) — JSON-RPC 2.0 + Mode B hosted-proxy
│   └── cli/         bin/web3-webmcp — login/whoami/quota/emit-mcp/upgrade/sign/verify
├── examples/minimal.html
├── supabase/migrations/20260614000001_init.sql + 20260619000001_v02_generator.sql
├── deploy/Dockerfile + Caddyfile
├── docker-compose.yml
├── run.sh           (single-command full-lifecycle dev)
├── PRODUCT.md       (Jun 19 — locked thesis)
├── AGENTS.md        (Jun 19 — agent contributor rules)
├── README.md        (Jun 19)
└── docs/v0.2-gstack-review.md  (Jun 19 honest 38/45)
```

### What v0.2 ships (key facts)

| Fact | Value | Source |
|---|---|---|
| Test suite | 85/85 green | `npm test` |
| Honest Gstack score | 38/45 | `docs/v0.2-gstack-review.md` |
| Largest file | 268 LOC | `apps/portal/src/app/page.tsx` |
| Scanner p95 | <1s on typical dApp | PRODUCT.md §8 |
| Scan path | static-fetch → 15 detectors → LLM analyze (when `LLM_PROVIDER` set) | `packages/scanner/src/index.ts:scan()` |
| Emit path | `emitBundle()` → 4-file ZIP (manifest + JS + Server + README) | `packages/sdk/src/emitter/index.ts:266 LOC` |
| Mode A | self-host 4-file ZIP + DNS-TXT signing | `packages/cli/src/sign.ts` + `verify.ts` |
| Mode B | hosted-proxy at `mcp-host.phamnim.dev/h/<domain>/` 90/10 split | `packages/mcp-host/src/index.ts` |
| Per-tool monetize | `Monetize { priceMicroUsdc, payTo, chainId }` per tool; SQL `record_paid_call(domain, amount)` | `supabase/migrations/20260619000001_v02_generator.sql` |
| Honesty envelope | `wrapHonest()` at MCP boundary (emitted server + mcp-host) | `packages/shared/src/honesty.ts` |
| Ed25519 signing | DNS-TXT publisher signature | `packages/shared/src/signing.ts` |

### v0.2 SOLID anchors (from `AGENTS.md`)

1. **One `Primitive` base, 20 implementations** in `packages/shared/src/primitive.ts`
2. **One `WalletAdapter` interface, 4 implementations** (wagmi, walletconnect, privy, rainbowkit-via-wagmi)
3. **One `LlmProvider` interface, 3 implementations** (anthropic / openai / bedrock) selected via `LLM_PROVIDER` env
4. **One `wrapHonest()` helper** applied at MCP boundary
5. **One emitter file** `packages/sdk/src/emitter/index.ts` — 6 helpers, 266 LOC
6. **One SQL function** `webmcp.record_paid_call(domain, amount)` for revenue split
7. **No `index.ts` re-export files** unless 3+ files share entry
8. **No god-files** (<200 LOC except mcp-host 230 + emitter 266)
9. **No premature abstraction** — inline until 3 surfaces share

### What v0.2 does NOT do (relevant to v0.3)

- ❌ Crawl beyond the URL given (single-page only)
- ❌ Discover related pages via sitemap.xml or link graph
- ❌ Synthesize multi-page workflows (e.g., "browse → cart → checkout")
- ❌ Emit a navigation guide / decision tree
- ❌ Emit a natural-language agent briefing
- ❌ Detect auth-walled content (skips silently)
- ❌ Compose tools across pages (each page emits its own flat list)

These 7 omissions = the v0.3 surface.

## 1.2 Brain-skill ingest — Rachel Lee WebMCP talk (LMbeDEQO6QM)

> Saved at: `bd-team/_ingest/2026-06-20-www-youtube-com-watch/chunk-001.md` (22,314 chars)
> Speaker: Rachel Lee (Rachel Lee Neighbors) — principal DX engineer at Arise · author "The Agentic Web" newsletter · creator of ASA (Anti-Social Social Agent MCP app) · ex-Mozilla DevTools / W3C Web Animations API / Microsoft Edge PM / React.dev

### Key insights from the transcript (8 load-bearing facts)

1. **"One server, three clients" framing** — *"humans in browsers, humans in agents, and agents in browsers using the web on behalf of their humans"*. v0.3 closes the third client by giving agents a complete site briefing they can use as in-context guidance.

2. **MCP Apps** = HTML+CSS+JS bundled into a single file returned by an MCP tool as an interactive iframe. *"Tools can return plain data — JSON, text, markdown — but they can also return an interactive app."* Sandboxed; no localStorage; CSP-restricted. **v0.3 implication**: agent-guidance emit could include MCP App templates for common workflows.

3. **MCP Apps foot guns** — *"single HTML files... everything has to be embedded base64... links require host permission... external resources need CSP config... can call tools via callServer in a 'mother may I' situation."* **v0.3 implication**: documenting these in the agent-briefing.md is high-leverage.

4. **WebMCP imperative API** — `navigator.modelContext.registerTool({ name, description, inputSchema, callback })`. **v0.3 implication**: v0.2 already emits this shape; v0.3 just emits more of them per page after crawl.

5. **WebMCP declarative API** — HTML `data-tool-name` + `data-tool-description` attributes on `<form>` elements. Form fields become tool input schema automatically. **v0.3 implication**: crawl can detect declarative forms across all pages without LLM cost.

6. **"WebMCP is to MCP as JavaScript is to Java"** — Rachel quote: *"It's taking inspiration. It is not a one-to-one compliance with the MCP spec. It's really just like 'tools for agents in your browser, yo.'"* **v0.3 implication**: don't conflate Web MCP server emit (Mode A/B) with Web MCP browser registration (the v0.2 SDK already does both); v0.3 adds the cross-page synthesis layer.

7. **MCP-B browser extension** — Rachel uses this for debugging Web MCP tools in-browser. **v0.3 implication**: smoke `./run.sh smoke-7-crawl` should produce MCP-B-compatible output for visual verification.

8. **Resources are loosely defined** — Rachel: *"I would love for one or more clients to implement resources... agents really don't like using MCP tools to go add markdown to their context."* **v0.3 implication**: v0.3 agent-briefing.md is the workaround — emit a single context-bootstrapping artifact instead of relying on MCP resources.

### What Rachel did NOT cover (the v0.3 gap)

- Multi-page crawl (her example was a personal comics site)
- Site-graph synthesis
- Decision-tree / planning-loop emit
- Workflow extraction across pages

This is exactly the v0.3 surface.

## 1.3 Prior bd-team WebMCP work (5 sessions, ~80 files)

| Session | Date | What it did | What it informs for v0.3 |
|---|---|---|---|
| [`2026-06-12-mcp-generator-skill/`](../2026-06-12-mcp-generator-skill/) | Jun 12 | Tara WebMCP video deep-dive + mcp-generator skill PRD | Token-cost framing (89% reduction); MCP-as-skill distribution |
| [`2026-06-14-web3-webmcp-prd-package/`](../2026-06-14-web3-webmcp-prd-package/) | Jun 14 | v0.1 PRD package (15 web3 primitives) | The substrate v0.3 builds on |
| [`2026-06-17-webmcp-honest-web-for-agents/`](../2026-06-17-webmcp-honest-web-for-agents/) | Jun 17 | v0.2 design package: 7 design options + locked D2+D5+D6 (43/45) | The honesty envelope + signing primitives v0.3 inherits |
| [`2026-06-19-webmcp-generator-product-proposal/`](../2026-06-19-webmcp-generator-product-proposal/) | Jun 19 | Final v0.2 implementation proposal | 5 anchors (LLM analyze + 4-file bundle + monetize + Mode A + Mode B) |
| [`2026-06-19-webmcp-generator-prd-package/`](../2026-06-19-webmcp-generator-prd-package/) | Jun 19 | 8-file PRD package (final) — honest re-score 36/45 | 6 acceptance criteria + Day-30 cut/keep gates |

**WebMCP is the most-researched product in the bd-team workspace** (5 dedicated sessions in 8 days). v0.3 inherits the entire stack and adds 3 specific layers.

## 1.4 What the user's request maps to (in source-code terms)

The user wrote: *"upgrade product completely to scan then crawl page, then translate to agent structure that can be used to guide agent to work with specific site"*

This decomposes onto the existing repo as:

| User word | Source-code surface | Status today |
|---|---|---|
| **Scan** | `packages/scanner/src/index.ts:scan(url)` + `analyze.ts` LLM extract | ✓ shipped v0.2 |
| **Crawl** | needs new `packages/scanner/src/crawler.ts` | ✗ NEW v0.3 PRD-A1 |
| **Translate to agent-structure** | needs new `packages/scanner/src/synthesize.ts` + extension to `packages/sdk/src/emitter/index.ts` | ✗ NEW v0.3 PRD-A2 + A3 |
| **Guide agent to work with specific site** | new emit artifacts: `workflows.json` + `decision-tree.md` + `agent-briefing.md` + `sitemap.json` | ✗ NEW v0.3 PRD-A3 |

3 net-new files in `scanner/` + 1 extension to `emitter/index.ts` + 4 new emit artifacts.

## 1.5 Why this is achievable in 28 days

The substrate is already solid:
- v0.2 LLM analyze is page-shaped — crawler just calls scan() per page
- emitter is a single 266 LOC file — extending it with 3 new helpers is mechanical
- honesty envelope + paid tools + Mode A/B + signing are all per-MCP, not per-page → agent-guidance package inherits them automatically
- 85 tests stay green; ~25 new tests added

Net new code = ~2,200 LOC. Net architectural change = 3 new files. **No new packages.** **No new external services.**

## 1.6 What ships at the end of v0.3

```
13 minutes from URL paste to deploy-ready agent-guided WebMCP:
  60s   scan (existing v0.2)
  8min  crawl (NEW PRD-A1; 8-12 pages typical, sitemap-aware)
  4min  synthesize (NEW PRD-A2; LLM call + workflow extraction)
  1min  emit + ZIP (NEW PRD-A3; 7 artifacts)
```

Same Mode A/B + signing + paid-tools substrate. **3× the agent value per minute of generation time.**
