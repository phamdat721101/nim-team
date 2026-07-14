# web-mcp v0.3 PRD Package — Scan · Crawl · Translate to Agent-Structure

> **Date:** 2026-06-20 (Sat) · **Owner:** Pham · **Repo:** `/Users/phamdat/pqd/web-mcp`
> **Goal:** upgrade v0.2 (single-page LLM analyze + 4-file emit) → v0.3 (multi-page crawl + site-graph synthesis + agent-guidance package emit)
> **Sources:** brain-skill ingest of Rachel Lee WebMCP talk (LMbeDEQO6QM) + AutoResearch Q3 2026 + 5 prior bd-team WebMCP sessions

## What this package is

A detailed upgrade proposal for `web-mcp` from its current v0.2 state (shipped Jun 19 — 85/85 tests green, honest Gstack 38/45) to **v0.3** that fulfills the user's three-stage goal:

1. **Scan** any URL (existing v0.2)
2. **Crawl** deeper into the site (NEW — multi-page traversal with sitemap + link-graph + auth-aware)
3. **Translate to agent-structure** (UPGRADED — emit a complete agent-guidance package that guides agents to navigate + transact on specific sites, not just a flat tool list)

## Why this is a meaningful upgrade now

| Signal | Date | Source |
|---|---|---|
| Cloudflare Browser Run `/crawl` endpoint OPEN BETA | Mar 10 2026 | cloudflare.com changelog |
| Chrome 149-156 origin trial (upgrade from "preview behind flag") | Jun 9 2026 | nohackspod |
| Crawlbase Web MCP launched | Jun 8 2026 | crawlbase.com blog |
| MCP Fetch canonical pattern: "crawl, extract, respond" | Jun 9 2026 | freecodecamp |
| Chrome warns WebMCP can hijack agents | Jun 11 2026 | searchenginejournal |
| Rachel Lee (Arise principal DX) WebMCP talk | playlist | LMbeDEQO6QM |
| Joinmassive "MCP Fetch standard pulls URL + converts HTML→markdown" | Jun 10 2026 | joinmassive |

**The market converged on "scan→crawl→translate" as the agentic-web pattern between Mar 10 and Jun 11 2026.** Our v0.2 has the BEST emit substrate (Mode A + B + signing + paid tools + n-payment composition + honesty envelope) but is missing the crawl + agent-guidance translate layers. v0.3 closes the gap.

## File index

| # | File | Purpose |
|---|---|---|
| – | [`README.md`](./README.md) | this file |
| 00 | [`00-tldr.md`](./00-tldr.md) | locked sentence + 3-PRD overview + Gstack score |
| 01 | [`01-source-context.md`](./01-source-context.md) | current v0.2 state + brain-skill insights + prior bd-team WebMCP work |
| 02 | [`02-autoresearch-q3-2026.md`](./02-autoresearch-q3-2026.md) | competitive landscape — Cloudflare /crawl + Crawlbase + Bright Data + W3C CG |
| 03 | [`03-master-prd.md`](./03-master-prd.md) | cross-cutting design + sequencing + flag matrix + rollback contract |
| 04 | [`04-prd-A1-multi-page-crawler.md`](./04-prd-A1-multi-page-crawler.md) | PRD-A1 — multi-page crawl with sitemap + link-graph + depth-bound + auth-aware |
| 05 | [`05-prd-A2-site-graph-synthesizer.md`](./05-prd-A2-site-graph-synthesizer.md) | PRD-A2 — page-graph + workflow extraction + decision-tree synthesis |
| 06 | [`06-prd-A3-agent-guidance-emit.md`](./06-prd-A3-agent-guidance-emit.md) | PRD-A3 — extend v0.2 emit with workflows + decision-tree + agent-briefing + sitemap |
| 07 | [`07-implementation-tasks.md`](./07-implementation-tasks.md) | 38 bite-sized tasks T-001..T-038 across 3 sprints |
| 08 | [`08-gstack-15-frame.md`](./08-gstack-15-frame.md) | per-anchor + aggregate scoring; pessimistic floor + path to 44/45 |
| 09 | [`09-pre-mortem.md`](./09-pre-mortem.md) | 5 Tigers + 5 Paper Tigers + 5 Elephants stress test |

## Sequencing — 3 sprints, 28 days

| Sprint | Window | PRD | LOC | Hours |
|---|---|---|---|---|
| **Sprint 1** | Jun 22-30 (9d) | PRD-A1 multi-page crawler | ~700 | 18h |
| **Sprint 2** | Jul 1-10 (10d) | PRD-A2 site-graph synthesizer | ~900 | 22h |
| **Sprint 3** | Jul 11-19 (9d) | PRD-A3 agent-guidance emit | ~600 | 16h |
| **Total** | 28 days | 3 PRDs | **~2,200** | **~56h** |

At Pham's bd-team default cadence (2-7h/day) this fits **8-12 engineering days** + ~10h docs/BD = ~66h total. Runs **alongside** PRD-W v1.1 (sui-memory) + n-payment v0.27 trust-line-skill.

## Locked sentence

> *web-mcp v0.2 nailed the per-page emit (Mode A self-host + Mode B hosted-proxy + ed25519 signing + per-tool USDC + n-payment composition + honesty envelope). v0.3 closes the gap to Cloudflare's `/crawl` and Crawlbase's Web MCP by adding the two layers above the page: a multi-page crawler that respects sitemap.xml + robots.txt + auth boundaries, and a site-graph synthesizer that translates the crawled content into a complete agent-guidance package — workflows, decision trees, navigation maps, and per-page tool catalogs — so an agent landing on the site for the first time gets a 90-second briefing on how to accomplish goals here, not just a flat list of HTTP endpoints. Three primitives (crawl + synthesize + translate-emit), 28 days, ~2,200 LOC, runs inside the existing monorepo with zero new packages, and ships v0.3 ahead of Cloudflare's /crawl GA window.*
