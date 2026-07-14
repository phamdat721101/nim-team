# 03 · Master PRD — Cross-Cutting Design + Sequencing

> Cross-cutting rules every sub-PRD inherits. Read this BEFORE any of A1/A2/A3.

## 1. Problem statement (one paragraph)

web-mcp v0.2 (shipped Jun 19 2026, 85/85 tests green, honest Gstack 38/45) generates a 4-file deploy-ready WebMCP bundle from a single URL via static-fetch + LLM analyze. It nails per-page emit (Mode A self-host + Mode B hosted-proxy + ed25519 signing + per-tool USDC + n-payment composition + honesty envelope) but stops at one page. Meanwhile, the agentic-web market converged on a 3-layer pattern between Mar 10 and Jun 11 2026: **scan → crawl → translate**. Cloudflare ships `/crawl` open beta; Crawlbase ships Web MCP for "scrape + crawl + structured answer"; freecodecamp documents the pattern as canonical. We ship layer 1 better than anyone (Mode A + B + signing + paid tools), but layers 2 and 3 are missing. v0.3 closes the gap — multi-page crawler + site-graph synthesizer + agent-guidance package emit — without breaking the v0.2 substrate.

## 2. Objectives

| O# | Objective | Target metric | Day-N |
|---|---|---|---|
| O1 | Multi-page crawl that respects robots.txt + sitemap.xml | ≥1 site successfully crawled with ≥5 pages | 14 |
| O2 | Site-graph synthesizes ≥1 multi-step workflow per crawled site | avg ≥1.5 workflows/site post-Sprint-2 | 30 |
| O3 | Agent-guidance package shipped (4 new emit artifacts) | 7-artifact bundle deployed to ≥1 Mode B site | 22 |
| O4 | Smoke gate `./run.sh smoke-7-crawl` ≥5/7 | passes by Day-22 | 22 |
| O5 | Aggregate Gstack 42/45 honest post-ship | per `08-gstack-15-frame.md` | 30 |
| O6 | First $1+ USDC paid call via v0.3-emitted MCP | observable on-chain | 60 |
| O7 | 1 external reference (Cloudflare comparison post / Anthropic Skills Catalog / Crawlbase comparison) | published | 60 |

## 3. Target segments (JTBD)

| Segment | JTBD | Day-90 target |
|---|---|---|
| **Solo dev publishers** (the v0.2 base) | "I want my whole site agent-ready in 13 minutes, not just my landing page" | 50 v0.3 self-host bundles (Mode A) |
| **dApp owners** (web3-aware) | "I want every page of my dApp callable as a tool, not just the home page" | 30 v0.3 Mode B hosted MCPs |
| **Content sites** (RWA, marketplaces, DeFi catalogs) | "I want agents to discover my product catalog + buy via paid tools, not just scrape me" | 20 v0.3 sites with paid catalog tools |
| **AI integrators / Agent harness teams** | "Give me a one-paste-one-paid-call experience for any site I want my agent to use" | 5 partnerships (Anthropic / Cursor / MCP-B) |
| **Compliance teams** (post-Chrome hijack warning) | "I want signed publisher attestation that this WebMCP is real" | inherited from v0.2 ed25519 signing |

## 4. Cross-cutting design rules (binding on PRD-A1, A2, A3)

### 4.1 SOLID at module boundaries (inherits AGENTS.md anchors)

- **One `Crawler` class** in `packages/scanner/src/crawler.ts` (NEW). One file. One class. ≤300 LOC. (AGENTS.md god-files anchor: existing precedent for >200 LOC files exists for emitter 266 + mcp-host 230 — crawler is justified at 300 if needed.)
- **One `Synthesizer` function** in `packages/scanner/src/synthesize.ts` (NEW). Pure function. Input: `CrawlResult`. Output: `SiteGraph`. ≤250 LOC.
- **One `emitAgentGuidance` helper** added to existing `packages/sdk/src/emitter/index.ts`. Brings emitter from 266 LOC → ~400 LOC. (One file, multiple helpers — preserves AGENTS.md "one emitter file" anchor.)
- **No new packages.** Everything lives in existing `scanner/` + `sdk/` + `mcp-host/` + `shared/`.
- **No new external services.** Optional Cloudflare `/crawl` integration is plug-in fallback for JS-heavy sites, gated by env (defaults to internal static-fetch).

### 4.2 Idempotency + composability with v0.2

- Crawler returns `CrawlResult { url, pages: PageScan[], errors: string[], stats: {...} }` where each `PageScan` is the existing v0.2 `DetectionResult & { genericTools }` — i.e., unchanged shape. Old code paths consume `pages[0]` and behave byte-identically.
- Synthesizer is pure: same `CrawlResult` → same `SiteGraph`. No external calls (LLM is a parameter; defaults to existing LlmProvider).
- Emit accepts EITHER a `DetectionResult` (v0.2 path, single-page) OR a `SiteGraph` (v0.3 path, multi-page). Branch is a 1-line type guard.

### 4.3 Failure modes (graceful degradation)

| Failure | Mitigation |
|---|---|
| Site has no sitemap.xml | fall back to BFS link-graph from root URL, depth 2, max 20 pages |
| Site blocks crawling (robots.txt disallow) | respect; emit `errors: ['robots.txt disallows path /admin']`; don't crawl the path |
| Page is JS-rendered SPA | optional Cloudflare `/crawl` fallback (env-gated); else partial result |
| LLM analyze fails on page | use static-fetch detector results only; mark `genericTools: []` |
| Synthesize LLM returns garbage | fallback to flat tool list (no workflows); warn in emit metadata |
| Auth-walled page detected | skip; emit `errors: ['auth-walled at /login']` |

### 4.4 Feature flag matrix

| Flag | Default | Gates |
|---|---|---|
| `FEATURE_V03_CRAWL` | `false` | Master flag — flips A1+A2+A3 on |
| `FEATURE_V03_CRAWLER` | inherits master | A1 only — multi-page crawl |
| `FEATURE_V03_SYNTHESIZE` | inherits master | A2 only — site-graph synthesis |
| `FEATURE_V03_AGENT_GUIDANCE` | inherits master | A3 only — extended emit |
| `V03_CLOUDFLARE_CRAWL_FALLBACK` | `false` | Optional Cloudflare /crawl integration for JS-heavy sites |
| `V03_MAX_CRAWL_PAGES` | `20` | Per-site crawl cap |
| `V03_MAX_CRAWL_DEPTH` | `2` | Link-graph depth from root |
| `V03_MAX_CRAWL_TOKENS` | `50000` | LLM token budget per site |

All flags default `false` (master) → byte-identical v0.2 behavior. Flip after Day-7 staging soak.

### 4.5 Testing contract (extends v0.2 85/85)

| Test category | Net-new tests | Target |
|---|---|---|
| Crawler unit tests | 8 (sitemap parse / link-graph / robots / depth / breadth / auth-skip / idempotency / error-stats) | green |
| Synthesizer unit tests | 6 (dedup / workflow extraction / decision-tree / fallback / LLM-failure / pure-function-deterministic) | green |
| Agent-guidance emit tests | 5 (workflows.json shape / decision-tree.md format / agent-briefing.md format / sitemap.json shape / round-trip emit-then-parse) | green |
| Smoke `./run.sh smoke-7-crawl` | 7 sites tested (existing 5 web3 + 2 generic content sites) | ≥5/7 pass at Day-14, ≥6/7 at Day-22 |
| Integration test: full v0.3 path | 1 (URL → crawl → synth → emit → deploy → call) | green |

**Total: 85 → 105 tests green by Day-22.**

### 4.6 SOLID-extended anchors (project-internal mnemonic)

Every new module follows:
- **(S) Single source of truth** — no duplicate logic between scanner + synthesizer + emitter
- **(O) OpenAPI emit** — endpoint shapes documented in `apps/api/src/routes.ts`
- **(L) Logged via `console.*`** — v0.2 convention; no per-package logger
- **(I) Idempotent on `(url, runId)`** — re-crawling same URL with same runId returns cached result
- **(D) DI for tests** — Crawler + Synthesizer accept LlmProvider via constructor; tests pass MockLlmProvider

## 5. Architectural concerns

### 5.1 Crawler vs Cloudflare `/crawl` (build vs buy)

We BUILD the static-fetch crawler (no JS rendering, ~300 LOC). We OPTIONALLY USE Cloudflare `/crawl` for JS-heavy sites via env flag `V03_CLOUDFLARE_CRAWL_FALLBACK=true`. Rationale: 80% of dApps + content sites are static-fetchable; the 20% JS-heavy tail can pay Cloudflare's per-page rate. Mode A self-host users always get the static-fetch path.

### 5.2 Synthesizer LLM cost

Each crawl produces 8-12 pages × ~1-2K compressed tokens per page = ~12-24K input tokens. Synthesis is one LLM call with combined corpus + workflow extraction prompt. Total: ~25K input + ~4K output tokens = ~$0.10-0.20 per site at Anthropic Sonnet pricing. **Within v0.2's existing LLM_PROVIDER cost budget.** No new pricing tier required.

### 5.3 Agent-briefing format (binding decision)

The `agent-briefing.md` artifact is the **single most differentiated v0.3 output**. Format must be:
- ≤4K tokens (1 LLM context-window prefill)
- Structured headings: ## Site Purpose / ## Key Workflows / ## Tool Catalog / ## Decision Tree / ## Limitations / ## Trust
- Front-loaded with the most useful info (what can the agent do here?)
- Includes worked examples for top 3 workflows

This format is canonicalized in PRD-A3. Test asserts every emitted briefing matches this shape.

### 5.4 Sitemap.json format

```json
{
  "url": "https://example.com",
  "crawled_at": "2026-06-22T...",
  "pages": [
    { "url": "/", "title": "Home", "depth": 0, "tools": ["search-products"], "linksTo": ["/products", "/about"] },
    { "url": "/products", "title": "Products", "depth": 1, "tools": ["filter-products", "sort-products"], "linksTo": ["/products/<id>"] }
  ],
  "workflows": [
    { "name": "browse-and-purchase", "steps": [{ "page": "/", "tool": "search-products" }, ...] }
  ],
  "decisions": [
    { "if": "user wants to buy", "then": ["search-products", "filter-products", "add-to-cart", "checkout"] }
  ]
}
```

Versioned via top-level `"version": "v0.3"` field. Forward-compatible.

## 6. Sequencing — 3 sprints, 28 days

### Sprint 1 — Jun 22-30 (9d): PRD-A1 multi-page crawler

| Day | Tasks | Hours |
|---|---|---|
| Jun 22-23 | T-001..T-003 — `crawler.ts` skeleton + sitemap.xml parser + robots.txt parser | 4h |
| Jun 24-25 | T-004..T-006 — link-graph BFS + depth/breadth/token bounds + auth-wall detection | 5h |
| Jun 26-27 | T-007..T-009 — per-page scan() invocation + error stats + 8 unit tests | 5h |
| Jun 28-29 | T-010..T-011 — `crawl()` API + smoke test addition | 3h |
| Jun 30 | T-012 — Sprint 1 retro + Day-9 ship-gate | 1h |

**Sprint 1 = 18h** at 2-3h/day average.

### Sprint 2 — Jul 1-10 (10d): PRD-A2 site-graph synthesizer

| Day | Tasks | Hours |
|---|---|---|
| Jul 1-3 | T-013..T-015 — `synthesize.ts` skeleton + cross-page tool dedup | 5h |
| Jul 4-5 | T-016..T-018 — workflow extraction prompt + LLM call + JSON validation | 5h |
| Jul 6-7 | T-019..T-021 — decision-tree synthesis + fallback path | 5h |
| Jul 8-9 | T-022..T-024 — 6 unit tests + integration with crawler | 5h |
| Jul 10 | T-025 — Sprint 2 retro + Day-19 ship-gate | 2h |

**Sprint 2 = 22h** at ~2.5h/day average.

### Sprint 3 — Jul 11-19 (9d): PRD-A3 agent-guidance emit

| Day | Tasks | Hours |
|---|---|---|
| Jul 11-12 | T-026..T-028 — extend `emitter/index.ts` with `emitWorkflows` + `emitDecisionTree` + `emitAgentBriefing` + `emitSitemap` | 6h |
| Jul 13-14 | T-029..T-031 — `emitBundle()` extension to optionally accept `SiteGraph` + 7-file ZIP packaging | 4h |
| Jul 15-16 | T-032..T-034 — Mode B hosted-proxy serves new artifacts under `/h/<domain>/...` | 3h |
| Jul 17 | T-035..T-036 — 5 emitter unit tests | 2h |
| Jul 18 | T-037 — `./run.sh smoke-7-crawl` end-to-end | 1h |
| Jul 19 | T-038 — Sprint 3 retro + Day-28 ship-gate | – |

**Sprint 3 = 16h** at ~2h/day average.

## 7. Day-14 mid-sprint ship-gate (binding)

If by **Jul 5** *fewer than 3 of these 4* are true:

1. PRD-A1 deployed: `crawler.ts` exists + ≥1 site successfully crawled with ≥5 pages
2. `./run.sh smoke-7-crawl` runs (even if not yet passing)
3. PRD-A2 scaffolded: `synthesize.ts` exists + 1 worked example with ≥1 workflow extracted
4. No competitor (Cloudflare / Crawlbase / Bright Data / Anthropic) has shipped agent-briefing emit (= our F3 differentiator)

Then: **freeze v0.3 to v0.2-only**, ship the partial v0.3 (crawler if alone is shipped) as v0.2.1, re-scope Sprint 2 + 3.

## 8. Rollback contract

- **0-60 min**: `FEATURE_V03_CRAWL=false` → byte-identical v0.2 behavior
- **60 min – 24h**: per-PRD sub-flag flip (e.g., disable A2 only, keep A1+A3)
- **24h – 7d**: hot-fix sub-PRD; preserve additive migrations
- **>7d**: stable; iterate via v0.3.1 patches

Migrations are additive-only. No schema rollback needed (no new tables; `webmcp_crawls` is the only new table, additive).

## 9. Cross-PRD invariants

After every PRD ships:

1. `npx tsc --noEmit -p packages/...` → 0 errors across all 6 workspaces
2. `npm test` → ≥85 passing (v0.2 baseline preserved); ≥105 by Day-22
3. `./run.sh smoke-7` passes ≥5/7 (v0.2 baseline)
4. `./run.sh smoke-7-crawl` passes ≥5/7 by Day-22
5. v0.2 emit path byte-identical when `FEATURE_V03_CRAWL=false`
6. v0.2 publisher signing + paid tools + honesty envelope all byte-identical (v0.3 inherits, doesn't modify)

## 10. Observability

Each PRD emits structured logs:

| Channel | PRDs | Fields |
|---|---|---|
| `crawl:start` | A1 | `{ url, run_id, max_pages, max_depth }` |
| `crawl:page` | A1 | `{ run_id, page_url, status, tools_count, depth }` |
| `crawl:complete` | A1 | `{ run_id, pages_count, total_tools, duration_ms, errors }` |
| `synthesize:start` | A2 | `{ run_id, pages_count, llm_provider }` |
| `synthesize:complete` | A2 | `{ run_id, workflows_count, decisions_count, llm_tokens_used }` |
| `emit:agent_guidance` | A3 | `{ run_id, artifacts: 7, total_bytes }` |

New `webmcp.crawls` table for run history (additive migration `20260622000001_v03_crawler.sql`).

## 11. Cross-product anchors

- **n-payment v0.27 trust-line-skill** (Sep 8-15 candidate) → v0.3 emits paid tools alongside crawled site → n-payment is the payment substrate
- **mcp-generator-skill** (Sep 8-15) → v0.3 is the WebMCP-specific specialization
- **HyperMove × GOAT funded reference** (Jun 16) → v0.3-crawled HyperMove site = lighthouse demo
- **bd-team workspace** → v0.3 brings WebMCP topic to **6 dedicated session folders** + shipped v0.3 product
- **Substack** → "Why we built v0.3 — scan→crawl→translate beyond Cloudflare's /crawl"
- **Vietnamese tutorials (12-post pipeline)** → "Make any website agent-ready in 13 minutes" (Vietnamese-language explainer post)
