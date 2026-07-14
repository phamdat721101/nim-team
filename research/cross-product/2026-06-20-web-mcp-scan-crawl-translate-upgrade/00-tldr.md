# 00 · TL;DR — web-mcp v0.3 "Scan → Crawl → Translate to Agent-Structure"

## Locked sentence

> *web-mcp v0.2 nailed the per-page emit (Mode A self-host + Mode B hosted-proxy + ed25519 signing + per-tool USDC + n-payment composition + honesty envelope). v0.3 closes the gap to Cloudflare's `/crawl` and Crawlbase's Web MCP by adding the two layers above the page: a multi-page crawler that respects sitemap.xml + robots.txt + auth boundaries, and a site-graph synthesizer that translates the crawled content into a complete agent-guidance package — workflows, decision trees, navigation maps, and per-page tool catalogs — so an agent landing on the site for the first time gets a 90-second briefing on how to accomplish goals here, not just a flat list of HTTP endpoints. Three primitives (crawl + synthesize + translate-emit), 28 days, ~2,200 LOC, runs inside the existing monorepo with zero new packages, and ships v0.3 ahead of Cloudflare's /crawl GA window.*

## 3-PRD overview at a glance

| # | PRD | What it ships | Closes which gap | Sprint | Hours |
|---|---|---|---|---|---|
| **A1** | Multi-page Crawler | sitemap-aware + link-graph + depth-bound + auth-aware crawler under `packages/scanner/src/crawler.ts` | v0.2 only scans 1 URL; can't see the rest of the site | 1 (Jun 22-30) | 18h |
| **A2** | Site-Graph Synthesizer | combines per-page LLM-analyze outputs into a site-wide graph + workflows + decision-tree at `packages/scanner/src/synthesize.ts` | v0.2 emits flat tool list; agents can't reason about multi-step site goals | 2 (Jul 1-10) | 22h |
| **A3** | Agent-Guidance Emit | extends `packages/sdk/src/emitter/index.ts` to add 3 NEW emit artifacts (workflows.json + decision-tree.md + agent-briefing.md) on top of existing 4-file bundle | v0.2 emits server+manifest+JS+README; agents need workflow/navigation guidance | 3 (Jul 11-19) | 16h |
| | **Total** | | **3 gaps** | **28 days** | **56h** |

## Gstack 15-frame · before vs after

| # | Frame | v0.2 today (honest) | v0.3 after | Lift driver |
|---|---|---|---|---|
| F1 | Cash flow | 2/3 (paid tools wired but $0 traffic) | **3/3** | crawl+translate makes WebMCPs deployable across 100+ sites in 1 day → revenue surface scales 10×+ |
| F2 | Convergence | 3/3 | 3/3 | Cloudflare /crawl + Crawlbase + Chrome 149-156 origin trial + W3C CG all converging |
| F3 | Asymmetric "only X" | 3/3 | **3/3** | Only repo where scan→crawl→translate composes with Mode A+B + signing + paid-tools |
| F4 | Leader pre-traction | 2/3 | **2/3** (→3 once 10 paying customers via crawled MCPs) | – |
| F5 | Anti-establishment | 3/3 | 3/3 | unchanged |
| F6 | Reflexive loop | 3/3 | 3/3 | unchanged |
| F7 | Macro context | 3/3 | 3/3 | unchanged |
| F8 | Burden of proof | 2/3 (pre-impl) | **3/3** (post-ship) | smoke gate ≥5/7 + `./run.sh smoke-7-crawl` |
| F9 | Forcing | 2/3 (Chrome preview-behind-flag) | **3/3** | Chrome 149-156 ORIGIN TRIAL active Jun 9 2026 — hard forcing not soft |
| F10 | Convenience | 3/3 | **3/3** | 1 paste → 60s scan → 8min crawl → 4min synthesize → 13min total to deploy-ready agent-guided MCP |
| F11 | Composability | 3/3 | 3/3 | composes with n-payment SDK + paid-mcp directory + Cloudflare Browser Run as fallback |
| F12 | Contrarian-defensible | 3/3 | 3/3 | Mode A + B + signing + paid-tools + crawl + agent-guidance = stack-internal moat |
| F13 | Low-float | n/a | n/a | – |
| F14 | Rebalancing | 3/3 | 3/3 | unchanged |
| F15 | Reflexive momentum | 2/3 | **3/3** | first paid customer via crawled MCP + Substack post + 1 external reference |

**Aggregate honest today (v0.2): 38/45**
**Aggregate honest after v0.3 (post-ship): 42/45**
**Path to 44/45 by Day-30**: F4 → 3/3 once ≥10 paying customers via v0.3-crawled MCPs

## Why v0.3 (not just v0.2.1)

v0.2 was a generator — paste a URL, get a 4-file bundle. v0.3 is **a different product category** because it ships:

1. **Multi-page understanding** (the agent now knows the site, not just one page)
2. **Workflow synthesis** (the agent knows how to accomplish multi-step goals)
3. **Agent briefing** (a natural-language "how to navigate this site" guide)

This is the difference between giving an agent a phone book vs giving them a tour guide.

## What ships at the end of Day-28

```
URL paste
   ↓
SCAN (existing v0.2)
   ├── static-fetch HTML + bundles
   ├── 15 web3 detectors
   └── LLM analyze → genericTools[]
   ↓
CRAWL (NEW v0.3 PRD-A1)
   ├── sitemap.xml + robots.txt + link-graph traversal
   ├── depth-bound + breadth-bound + token-bound
   ├── auth-aware (skip login walls)
   └── returns: pages[] with per-page scan results
   ↓
SYNTHESIZE (NEW v0.3 PRD-A2)
   ├── per-page tool dedup (cross-page same tool = merge)
   ├── workflow extraction (e.g., "browse → filter → add-to-cart → checkout")
   ├── decision-tree synthesis ("if user wants X, navigate to Y, call tool Z")
   └── returns: SiteGraph { pages, tools, workflows, decisions }
   ↓
TRANSLATE EMIT (UPGRADE v0.3 PRD-A3)
   ├── existing v0.2 4-file bundle (manifest + JS + Server + README)
   ├── + workflows.json   (NEW — list of multi-step workflows + tool sequences)
   ├── + decision-tree.md (NEW — agent-readable navigation guide)
   ├── + agent-briefing.md (NEW — natural-language site briefing for agent context)
   └── + sitemap.json     (NEW — page graph the agent can reason about)
   ↓
Mode A (self-host 7-file ZIP) | Mode B (hosted serves all 7 artifacts under /h/<domain>/...)
```

7 artifacts vs current 4. Same Mode A/B + signing + paid tools + honesty envelope substrate — purely additive.

## Day-30 / Day-60 / Day-90 KPIs

| KPI | Day-30 | Day-60 | Day-90 |
|---|---|---|---|
| URLs scanned with v0.3 crawl path | 50 | 250 | 1,000 |
| Avg pages crawled per URL | 8 | 12 | 18 |
| Avg workflows synthesized per site | 1.5 | 2.5 | 4 |
| `./run.sh smoke-7-crawl` pass rate | ≥5/7 | ≥6/7 | 7/7 |
| Mode B hosted MCPs with v0.3 emit | 5 | 30 | 120 |
| Aggregate Gstack score | 40/45 | 42/45 | **44/45** |
| External references (Anthropic Skills Catalog / Cloudflare docs / Crawlbase comparison post) | 0 | 1 | 3 |
| First $1+ USDC paid call via v0.3 emit | – | yes | scaled (50+/day) |

## 5 supporting signals from this session

1. **Cloudflare Browser Run `/crawl`** OPEN BETA Mar 10 2026 (cloudflare.com changelog) — single API call crawls entire website, returns HTML+Markdown+structured JSON. Direct competitive pressure.
2. **Crawlbase Web MCP** Jun 8 2026 — "the planning loop the agent runs, the MCP tool calls it makes to scrape and crawl, and a concrete end-to-end example that takes a URL... returns a structured answer." Direct competitive product.
3. **Chrome 149-156 origin trial active** Jun 9 2026 — F9 forcing function lifts from 2/3 → 3/3 (hard forcing, no longer "soft preview").
4. **Chrome warns "WebMCP can be used to hijack AI agents"** Jun 11 2026 — validates v0.2 Honest Web thesis + adds urgency to ship trust+verification primitives we already shipped (ed25519 signing).
5. **Rachel Lee's WebMCP talk** (LMbeDEQO6QM, ingested Jun 20) — "one server, three clients" framing: humans-in-browsers / humans-in-agents / agents-in-browsers-on-behalf-of-humans. v0.3 closes the third client by giving agents a complete site briefing.

## Single ship-gate at Day-14 (mid-Sprint 2)

If by **Jul 5** *fewer than 3 of these 4* are true, freeze v0.3 to v0.2-only and re-scope:

1. PRD-A1 deployed: `crawler.ts` exists + ≥1 site successfully crawled with ≥5 pages
2. `./run.sh smoke-7-crawl` runs (even if not yet passing)
3. PRD-A2 scaffolded: `synthesize.ts` exists + 1 worked example with ≥1 workflow extracted
4. No competitor (Cloudflare / Crawlbase / Bright Data / Anthropic) shipped agent-briefing emit (which is our F3 differentiator)

## Cross-product impact

| Surface | Impact |
|---|---|
| **n-payment v0.27 trust-line-skill** (Sep 8-15 candidate) | v0.3 emits paid-tools alongside crawled site → n-payment is the payment substrate |
| **payment-skill** (npx) | New use case: "give me a paid MCP for this whole website, not just one page" |
| **mcp-generator-skill** (Sep 8-15) | v0.3 is the WebMCP-specific specialization of the broader mcp-generator pattern |
| **HyperMove × GOAT funded reference** (Jun 16) | v0.3-crawled HyperMove site = lighthouse demo for the funded relationship |
| **Vietnamese tutorials** (12-post pipeline) | Post #N: "How to make any website agent-ready in 13 minutes" (60s scan + 8min crawl + 4min synth + 1min emit) |

## What this package does NOT touch

- Existing v0.2 code paths stay byte-identical (rollback = `FEATURE_V03_CRAWL=false`)
- The 85/85 v0.2 tests stay passing (we add ~25 new tests for v0.3)
- The 15 web3 detectors stay byte-identical (crawl runs them per page)
- The Mode A/B + signing + paid-tools + honesty envelope substrate stays byte-identical
- No new packages (everything inside existing `scanner` + `sdk` + `mcp-host`)

## Single-line for Substack #post-ship

> *"web-mcp v0.3 ships agent guidance, not just an HTTP endpoint. Paste any URL, get a complete site briefing — workflows, decision trees, navigation map, paid-tool catalog — that an agent can use to actually accomplish goals on that site, not just call one form. 13 minutes from URL to deploy-ready agent-guided WebMCP. Zero new packages, zero new platforms, zero changes to the existing v0.2 substrate."*
