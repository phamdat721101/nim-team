# 07 · Implementation Tasks — 38 Bite-Sized Tasks Across 3 Sprints

> Consolidated bite-sized task list T-001..T-038. Per pm-skill discipline: every task has file path, LOC estimate, hours, deps, sprint window.

## Reading guide

- **Sprint**: 1 (Jun 22-30) · 2 (Jul 1-10) · 3 (Jul 11-19)
- **PRD**: A1 (crawler) · A2 (synthesizer) · A3 (emit)
- **File path**: relative to `/Users/phamdat/pqd/web-mcp/`
- **LOC**: net new lines (existing-file edits = `+N`)
- **Hours**: engineering-only (excludes review + docs)
- **Deps**: must ship first

## Sprint 1 — PRD-A1 Multi-Page Crawler (Jun 22-30 · 18h)

| ID | Task | File | LOC | Hours | Deps |
|---|---|---|---|---|---|
| T-001 | `crawler.ts` skeleton + types (CrawlOpts, CrawlResult, PageScan extension) + `crawl()` signature | `packages/scanner/src/crawler.ts` (new) | +80 | 1.5h | – |
| T-002 | `fetchAndParseRobots()` + `robotsAllow()` helpers | extend crawler.ts | +60 | 1.5h | T-001 |
| T-003 | `discoverSeeds()` (sitemap.xml parser → fallback BFS from root) | extend crawler.ts | +50 | 2h | T-001 |
| T-004 | BFS queue + visited-set + depth/breadth/token bounds enforcement | extend crawler.ts | +70 | 2h | T-001 |
| T-005 | `extractLinksFromHtml()` + same-origin filter + dedup | extend crawler.ts | +40 | 1h | T-001 |
| T-006 | `isAuthWalled()` (HEAD probe + redirect-to-login pattern) | extend crawler.ts | +50 | 1.5h | T-001 |
| T-007 | Per-page `scan()` invocation + token estimation + error stats | extend crawler.ts | +30 | 1h | T-001..T-006 |
| T-008 | 8 unit tests (sitemap / robots / depth / breadth / token-bound / auth-wall / idempotency / error-stats) | `packages/scanner/src/crawler.test.ts` (new) | +200 | 4h | T-007 |
| T-009 | `POST /api/v1/crawl` endpoint + auth + quota check | extend `apps/api/src/routes.ts` | +50 | 1h | T-007 |
| T-010 | Migration `20260622000001_v03_crawler.sql` + persistence in route | new migration + extend route | +40 | 1h | T-009 |
| T-011 | `npx web3-webmcp crawl <url>` CLI command | extend `packages/cli/src/index.ts` | +60 | 1h | T-009 |
| T-012 | Sprint 1 retro + Day-9 ship-gate validation | runbook | – | 0.5h | T-001..T-011 |

**Sprint 1 total: 12 tasks · ~730 LOC (incl. 200 LOC tests) · 18h** at 2h/day average over 9 days.

## Sprint 2 — PRD-A2 Site-Graph Synthesizer (Jul 1-10 · 22h)

| ID | Task | File | LOC | Hours | Deps |
|---|---|---|---|---|---|
| T-013 | `synthesize.ts` skeleton + types (SiteGraph, ToolEntry, Workflow, DecisionBranch) | `packages/scanner/src/synthesize.ts` (new) | +90 | 2h | – |
| T-014 | `dedupTools()` cross-page deduplication helper | extend synthesize.ts | +50 | 1.5h | T-013 |
| T-015 | `extractTitle()` + `estimateTokens()` + `fallbackSiteGraph()` helpers | extend synthesize.ts | +50 | 1.5h | T-013 |
| T-016 | Locked SYNTHESIS_SYSTEM_PROMPT constant + `buildSynthesisPrompt()` | extend synthesize.ts | +60 | 1.5h | T-013 |
| T-017 | `synthesize()` orchestration + LLM call wiring | extend synthesize.ts | +40 | 1.5h | T-014, T-016 |
| T-018 | `parseSynthesisOutput()` JSON parse + schema validation + retry-once | extend synthesize.ts | +60 | 2h | T-017 |
| T-019 | Workflows extraction validation (1-5 workflows, 2-5 steps, valid tool refs) | extend synthesize.ts | +50 | 1.5h | T-018 |
| T-020 | Decision-tree validation (3-5 branches, valid workflow/tool refs) | extend synthesize.ts | +40 | 1h | T-018 |
| T-021 | Briefing token-cap enforcement + format validation (6 required sections) | extend synthesize.ts | +30 | 1h | T-018 |
| T-022 | 6 unit tests (dedup / LLM call / fallback / determinism / token cap / briefing format) | `synthesize.test.ts` (new) | +180 | 4h | T-013..T-021 |
| T-023 | `POST /api/v1/synthesize` endpoint + persistence in `webmcp.site_graphs` | extend routes.ts + new migration | +60 | 2h | T-022 |
| T-024 | `POST /api/v1/scan-crawl-synthesize` combined endpoint + CLI command | extend routes + cli/index.ts | +80 | 2h | T-023 |
| T-025 | Sprint 2 retro + Day-19 ship-gate validation | runbook | – | 0.5h | T-024 |

**Sprint 2 total: 13 tasks · ~830 LOC (incl. 180 LOC tests) · 22h** at 2.5h/day average over 10 days.

## Sprint 3 — PRD-A3 Agent-Guidance Emit (Jul 11-19 · 16h)

| ID | Task | File | LOC | Hours | Deps |
|---|---|---|---|---|---|
| T-026 | `emitWorkflows()` helper | extend `packages/sdk/src/emitter/index.ts` | +30 | 0.75h | – |
| T-027 | `emitDecisionTree()` helper | extend emitter/index.ts | +35 | 0.75h | – |
| T-028 | `emitAgentBriefing()` helper + token-cap enforcement | extend emitter/index.ts | +30 | 1h | – |
| T-029 | `emitSitemap()` helper | extend emitter/index.ts | +30 | 0.75h | – |
| T-030 | `emitBundle()` type-guard + dual-path branching (DetectionResult vs SiteGraph) | extend emitter/index.ts | +40 | 1h | T-026..T-029 |
| T-031 | `buildManifestFromSiteGraph()` helper (vs existing `buildManifest`) | extend emitter/index.ts | +50 | 1h | T-030 |
| T-032 | Extend `/api/v1/mcps/:slug/download` for 8-file ZIP path | extend `apps/api/src/routes.ts` | +40 | 1h | T-031 |
| T-033 | Extend Mode B hosted-proxy with 4 new routes (workflows.json / decision-tree.md / agent-briefing.md / sitemap.json) | extend `packages/mcp-host/src/index.ts` | +60 | 1.5h | T-031 |
| T-034 | Extend `emitDeploymentReadme()` with `hasAgentGuidance` flag | extend emitter/index.ts | +40 | 1h | T-031 |
| T-035 | `npx web3-webmcp emit-graph <runId>` CLI command | extend `packages/cli/src/index.ts` | +80 | 1.5h | T-032 |
| T-036 | 5 emitter unit tests (workflows / decision-tree / briefing-cap / sitemap / round-trip-7-files) | extend `packages/sdk/src/emitter/emitter.test.ts` | +180 | 3h | T-035 |
| T-037 | `./run.sh smoke-7-crawl` integration script: 7 sites, full scan→crawl→synth→emit→deploy path | new smoke script `scripts/smoke-7-sites-crawl.sh` | +80 | 2h | T-036 |
| T-038 | Sprint 3 retro + Day-28 ship-gate validation + Substack post draft + AGENTS.md/PRODUCT.md v0.3 anchors | runbook + draft + docs | – | 2h | T-037 |

**Sprint 3 total: 13 tasks · ~695 LOC (incl. 180 LOC tests) · 16h** at 2h/day average over 9 days.

## Aggregate

| Sprint | Tasks | LOC | Tests added | Hours | Calendar |
|---|---|---|---|---|---|
| 1 (Jun 22-30) | 12 | ~730 | +8 | 18h | 9 days |
| 2 (Jul 1-10) | 13 | ~830 | +6 | 22h | 10 days |
| 3 (Jul 11-19) | 13 | ~695 | +5 | 16h | 9 days |
| **Total** | **38 tasks** | **~2,255 LOC** | **+19 tests** | **~56h** | **28 days** |

Plus ~10h docs / BD / Substack / smoke / cross-product = **~66h total** at 2.4h/day average.

## Tests delta

| Phase | Tests passing |
|---|---|
| Today (v0.2) | 85 |
| End of Sprint 1 | 93 (+8 crawler tests) |
| End of Sprint 2 | 99 (+6 synthesizer tests) |
| End of Sprint 3 | **104** (+5 emitter tests) |

Plus 1 integration test + 1 `./run.sh smoke-7-crawl` smoke gate.

## Critical-path tasks

These tasks block downstream sprints if delayed:

| Task | Why critical | Mitigation if late |
|---|---|---|
| **T-007** (Sprint 1) | Crawler core; Sprint 2 depends on stable `CrawlResult` shape | Mock `CrawlResult` in synthesizer tests; feature-flag deploy partial Sprint 2 |
| **T-018** (Sprint 2) | Synthesizer JSON parse robustness; Sprint 3 emit depends on stable `SiteGraph` shape | Lock SiteGraph type in shared/src/types.ts on Day 1 of Sprint 2; emit tests use synthetic SiteGraph |
| **T-031** (Sprint 3) | `buildManifestFromSiteGraph()` is the bridge from synth to emit; Sprint 3 ships nothing without it | Pre-stub on Day 1 of Sprint 3 |
| **T-037** (Sprint 3) | Smoke gate is the binding ship signal; below 5/7 = no-ship | Run smoke daily during Sprint 3 to catch regressions early |

## Cross-PRD task dependency graph

```
T-001 → T-002, T-003, T-004, T-005, T-006 (Sprint 1 crawler skeleton)
T-001..T-006 → T-007 → T-008 (tests) + T-009 (API) + T-011 (CLI)
T-009 → T-010 (migration)

T-013 → T-014, T-015, T-016 (Sprint 2 synthesizer skeleton)
T-014 + T-016 → T-017 → T-018 → T-019, T-020, T-021 (validation)
T-013..T-021 → T-022 (tests) → T-023 (API) → T-024 (combined endpoint)

T-026, T-027, T-028, T-029 → T-030 (emit type-guard) → T-031 (manifest builder)
T-031 → T-032 (Mode A ZIP) + T-033 (Mode B routes) + T-034 (README)
T-032 → T-035 (CLI) → T-036 (tests) → T-037 (smoke) → T-038 (retro)
```

## Day-by-day calendar

### Sprint 1 (Jun 22-30)

| Day | Date | Tasks | Hours |
|---|---|---|---|
| 1 | Mon Jun 22 | T-001 + T-002 | 3h |
| 2 | Tue Jun 23 | T-003 | 2h |
| 3 | Wed Jun 24 | T-004 + T-005 | 3h |
| 4 | Thu Jun 25 | T-006 | 1.5h |
| 5 | Fri Jun 26 | T-007 + T-008a (4 tests) | 3h |
| 6 | Sat Jun 27 | T-008b (4 more tests) | 2h |
| 7 | Sun Jun 28 | T-009 + T-010 | 2h |
| 8 | Mon Jun 29 | T-011 | 1h |
| 9 | Tue Jun 30 | T-012 retro | 0.5h |

### Sprint 2 (Jul 1-10)

| Day | Date | Tasks | Hours |
|---|---|---|---|
| 1 | Wed Jul 1 | T-013 + T-014 | 3.5h |
| 2 | Thu Jul 2 | T-015 + T-016 | 3h |
| 3 | Fri Jul 3 | T-017 | 1.5h |
| 4 | Sat Jul 4 | T-018 | 2h |
| 5 | Sun Jul 5 | (mid-Sprint ship-gate review) + T-019 | 2h |
| 6 | Mon Jul 6 | T-020 + T-021 | 2h |
| 7 | Tue Jul 7 | T-022a (3 tests) | 2h |
| 8 | Wed Jul 8 | T-022b (3 more tests) | 2h |
| 9 | Thu Jul 9 | T-023 + T-024 | 4h |
| 10 | Fri Jul 10 | T-025 retro | 0.5h |

### Sprint 3 (Jul 11-19)

| Day | Date | Tasks | Hours |
|---|---|---|---|
| 1 | Sat Jul 11 | T-026 + T-027 + T-028 + T-029 | 3.25h |
| 2 | Sun Jul 12 | T-030 + T-031 | 2h |
| 3 | Mon Jul 13 | T-032 | 1h |
| 4 | Tue Jul 14 | T-033 | 1.5h |
| 5 | Wed Jul 15 | T-034 + T-035 | 2.5h |
| 6 | Thu Jul 16 | T-036a (3 tests) | 2h |
| 7 | Fri Jul 17 | T-036b (2 tests) + T-037 | 3h |
| 8 | Sat Jul 18 | T-038a (retro + Substack draft) | 1.5h |
| 9 | Sun Jul 19 | T-038b (AGENTS.md/PRODUCT.md v0.3 anchors) | 0.5h |

## What ships at the end of T-038

- `packages/scanner/src/crawler.ts` (new, ~300 LOC)
- `packages/scanner/src/synthesize.ts` (new, ~250 LOC)
- `packages/sdk/src/emitter/index.ts` (extended 266 → ~400 LOC)
- 19 new unit tests (~560 LOC)
- 1 new migration `20260622000001_v03_crawler.sql`
- 1 new migration `20260701000001_v03_synthesize.sql`
- 1 extended migration adding `webmcp.site_graphs` table
- 4 new artifacts emitted: workflows.json + decision-tree.md + agent-briefing.md + sitemap.json
- 4 new Mode B hosted-proxy routes
- 1 extended Mode A `/download` ZIP (4 → 8 files when SiteGraph)
- 2 new CLI commands: `crawl <url>` + `emit-graph <runId>`
- 1 new smoke script: `./run.sh smoke-7-crawl`
- AGENTS.md + PRODUCT.md v0.3 anchors documented
- Substack post #N draft: "Why we built v0.3 — scan→crawl→translate beyond Cloudflare's /crawl"
