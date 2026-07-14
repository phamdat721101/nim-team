# 06 · Implementation Tasks — 24 Bite-Sized Tasks Across 5 Days

> Consolidated bite-sized task list T-001..T-024. File paths, LOC, hours, deps.

## Reading guide

- **PRD**: L1 (dom-parser) · L2 (webmcp-detector) · L3 (corpus diversification + LLM translation)
- **File path**: relative to `/Users/phamdat/pqd/web-mcp/`
- **LOC**: net new lines (existing-file edits = `+N`)
- **Hours**: engineering-only (excludes review + docs)
- **Deps**: must ship first

## Mini-Sprint 0.5 — v0.2.5 Detection-Bug Fix (Jun 22-26 · 30h)

### Day 1 — Mon Jun 22 (PRD-L1 setup, 6h)

| ID | PRD | Task | File | LOC | Hours | Deps |
|---|---|---|---|---|---|---|
| T-001 | L1 | `npm install linkedom` (50KB pure JS, 0 native deps) + add to `packages/scanner/package.json` | dep change | – | 0.5h | – |
| T-002 | L1 | Skeleton `dom-parser.ts` + types (DomFeatures + 5 sub-interfaces) | `packages/scanner/src/dom-parser.ts` (new) | +90 | 1.5h | T-001 |
| T-003 | L1 | `parseHtml()` body — site identity (title/description/ogType) + semantic HTML5 + forms + buttons | extend dom-parser.ts | +120 | 3h | T-002 |
| T-004 | L1 | `parseHtml()` body — links + aria + tables + jsonLd + microdata + helpers | extend dom-parser.ts | +60 | 1h | T-002 |

### Day 2 — Tue Jun 23 (PRD-L1 tests + PRD-L2 setup, 6h)

| ID | PRD | Task | File | LOC | Hours | Deps |
|---|---|---|---|---|---|---|
| T-005 | L1 | 4 unit tests (HN fixture + Wikipedia fixture + Twitter fixture + Uniswap fixture) | `packages/scanner/src/dom-parser.test.ts` (new) | +180 | 3.5h | T-004 |
| T-006 | L2 | `npm install acorn acorn-walk` + add to `packages/scanner/package.json` | dep change | – | 0.5h | – |
| T-007 | L2 | Skeleton `webmcp-detector.ts` + types (WebMCPCall) + 3 regex constants | `packages/scanner/src/webmcp-detector.ts` (new) | +50 | 1h | T-006 |
| T-008 | L2 | `detectImperativeRegex()` + `detectDeclarativeForm()` + `detectScriptTagManifest()` | extend webmcp-detector.ts | +60 | 1h | T-007 |

### Day 3 — Wed Jun 24 (PRD-L2 finish + PRD-L3 setup, 6h)

| ID | PRD | Task | File | LOC | Hours | Deps |
|---|---|---|---|---|---|---|
| T-009 | L2 | `detectImperativeAst()` AST fallback (acorn-walk) + 500KB cap + early-exit | extend webmcp-detector.ts | +50 | 2h | T-008 |
| T-010 | L2 | 4 unit tests (imperative-regex / declarative-form / script-tag / AST-fallback / no-false-positive) | `packages/scanner/src/webmcp-detector.test.ts` (new) | +200 | 2h | T-009 |
| T-011 | L3 | Extend `AnalyzeInput` shape with `domFeatures` + `webMCPCalls`; rewrite `compressCorpus()` with 10 sections | `packages/scanner/src/analyze.ts` (extend) | +90 | 2h | T-010 |

### Day 4 — Thu Jun 25 (PRD-L3 finish, 6h)

| ID | PRD | Task | File | LOC | Hours | Deps |
|---|---|---|---|---|---|---|
| T-012 | L3 | Locked SYSTEM_PROMPT v0.2.5 + `parseWithRetry` accepting dom/webmcp args | extend analyze.ts | +30 | 1h | T-011 |
| T-013 | L3 | `isValidPrimitive` provenance validator (7 source types: existing-webmcp / form / button / navigation / table / structured-data / bundle-pattern) | extend analyze.ts | +90 | 2h | T-012 |
| T-014 | L3 | `synthesizeWithoutLlm()` fallback (forms → tools / tables → list-tools / buttons → action-tools / existing-webmcp pass-through) | extend analyze.ts | +120 | 3h | T-013 |

### Day 5 — Fri Jun 26 (Wire-up + smoke gate, 6h)

| ID | PRD | Task | File | LOC | Hours | Deps |
|---|---|---|---|---|---|---|
| T-015 | L3 | 4 unit tests (corpus-diversification / provenance-pass / provenance-drop / fallback-deterministic) | `packages/scanner/src/analyze.test.ts` (extend) | +180 | 3h | T-014 |
| T-016 | wire | Wire `parseHtml(html, url)` into `scan()` after fetchText + before Promise.all | `packages/scanner/src/index.ts` (extend) | +10 | 0.5h | T-005 |
| T-017 | wire | Wire `detectWebMCP(corpus, html)` into `scan()` after corpus assembly | `packages/scanner/src/index.ts` (extend) | +10 | 0.5h | T-010 |
| T-018 | wire | Pass `domFeatures` + `webMCPCalls` to `analyze()` call site | `packages/scanner/src/index.ts` (extend) | +10 | 0.25h | T-016, T-017 |
| T-019 | wire | Update `DetectionResult` return shape to include `domFeatures` + `webMCPCalls` (additive — back-compat) | `packages/scanner/src/index.ts` + `packages/shared/src/types.ts` | +20 | 0.25h | T-018 |
| T-020 | wire | Catch path: when `analyze()` throws, fall back to `synthesizeWithoutLlm()` (uses domFeatures + webMCPCalls already in scope) | `packages/scanner/src/index.ts` (extend) | +10 | 0.25h | T-014 |
| T-021 | smoke | New smoke `./run.sh smoke-7-different` — assert 7 sites produce 7 syntactically-different `genericTools` arrays | `scripts/smoke-7-different.sh` (new) + assertion logic | +120 | 1h | T-020 |
| T-022 | regr | Run existing `./run.sh smoke-7` — assert 5/7 still passes | runbook | – | 0.25h | T-021 |
| T-023 | gate | Day-5 ship-gate validation: 4 of 4 criteria from `00-tldr.md §Day-5 ship-gate` | runbook | – | 0.25h | T-021 |
| T-024 | docs | Update `PRODUCT.md` + `AGENTS.md` with v0.2.5 anchors (5-layer extraction; 2 new files; 7 source types; provenance contract) | docs edit | +60 | 0.5h | T-023 |

## Aggregate

| Day | Tasks | LOC | Hours | Calendar |
|---|---|---|---|---|
| 1 (Jun 22) | T-001..T-004 | ~270 | 6h | Mon |
| 2 (Jun 23) | T-005..T-008 | ~290 | 6h | Tue |
| 3 (Jun 24) | T-009..T-011 | ~340 | 6h | Wed |
| 4 (Jun 25) | T-012..T-014 | ~240 | 6h | Thu |
| 5 (Jun 26) | T-015..T-024 | ~420 | 6h | Fri |
| **Total** | **24 tasks** | **~1,560 LOC** (incl. ~560 LOC tests) | **~30h** | **5 days** |

## Tests delta

| Phase | Tests passing |
|---|---|
| Today (v0.2) | 85 |
| End of Day-2 (T-005) | 89 (+4 dom-parser tests) |
| End of Day-3 (T-010) | 93 (+4 webmcp-detector tests) |
| End of Day-5 (T-015) | **97** (+4 analyze tests) |

Plus 1 new smoke gate (`./run.sh smoke-7-different`).

## Critical-path tasks

| Task | Why critical | Mitigation if late |
|---|---|---|
| **T-002 + T-003** | DomFeatures shape locks downstream (T-011 / T-013 / T-014 all consume it) | Lock the type signatures Day-1 morning before body |
| **T-007 + T-008** | WebMCPCall shape locks L2 → L3 contract | Mock WebMCPCall[] in L3 tests if L2 slips |
| **T-011** | compressCorpus rewrite is L3 unblocker | If shape changes, T-014 (fallback) inherits |
| **T-013** | Provenance validator is the F12 contrarian-defensible moat | Conservative version Day-4; tighten Day-5 if smoke catches false negatives |
| **T-021** | Smoke gate is the binding ship signal | Run hourly during Day-5; debug per failing site |

## Cross-task dependency graph

```
T-001 → T-002 → T-003 → T-004 → T-005 (PRD-L1 chain)
                                      └→ T-016 → T-018 → T-019 → T-020 → T-021 (wire + smoke)
T-006 → T-007 → T-008 → T-009 → T-010 (PRD-L2 chain)
                                      └→ T-017 → T-018 (wire)
                T-011 → T-012 → T-013 → T-014 → T-015 (PRD-L3 chain)
                                              └→ T-020 (fallback wire)
T-021 → T-022 → T-023 → T-024 (Day-5 ship-gate + docs)
```

## What ships at the end of T-024

- `packages/scanner/src/dom-parser.ts` (~270 LOC + 180 LOC tests = 450 LOC)
- `packages/scanner/src/webmcp-detector.ts` (~160 LOC + 200 LOC tests = 360 LOC)
- `packages/scanner/src/analyze.ts` extended (~330 LOC NEW + 180 LOC tests = 510 LOC)
- `packages/scanner/src/index.ts` extended (~60 LOC wire-up)
- `packages/shared/src/types.ts` extended (DomFeatures + WebMCPCall + GenericToolPrimitive `source` field)
- `packages/scanner/package.json` deps: `linkedom`, `acorn`, `acorn-walk`
- `scripts/smoke-7-different.sh` new smoke gate
- `PRODUCT.md` + `AGENTS.md` v0.2.5 anchors documented
- 12 new unit tests + 1 new smoke gate
- Ready for v0.3 PRD-A1 (Sprint 1 Jul 1-30) to consume per-page diversified detection output

## Recommended pairing with v0.3 PRD-A1

Today's earlier session shipped v0.3 PRD-A1 (multi-page crawler) with Sprint 1 Jun 22-30. **Recommend re-sequencing**:

| Original (today's earlier session) | Revised |
|---|---|
| Jun 22-30 = Sprint 1 PRD-A1 (crawler, 18h) | **Jun 22-26 = v0.2.5 detection-bug-fix (30h, this package)** |
| | **Jun 27 (Sat) = rest** |
| | **Jun 28-30 + Jul 1-5 = Sprint 1 PRD-A1 crawler (18h, shifted +6 days)** |

The v0.3 crawler then operates on per-page diversified detection output from Day-1 — no waste. Sprint 2 PRD-A2 + Sprint 3 PRD-A3 keep their original Jul windows.

## Day-30 KPIs (post-ship)

| KPI | Day-30 |
|---|---|
| Sites with `genericTools.length > 0` | ≥80% (vs ~5% today) |
| Provenance validator drop rate (LLM hallucinations caught) | 5-15% (healthy band) |
| `./run.sh smoke-7-different` passing | 7/7 |
| Mean `genericTools.length` per site | 3-8 |
| `webMCPCalls.length > 0` rate (post-Chrome-149-156 origin trial growth) | ≥3 sites observed |
| Aggregate Gstack score | **41/45 honest** (up from 38/45 v0.2) |
