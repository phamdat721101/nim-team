# 00 · TL;DR — web-mcp Detection Bug Fix (v0.2.5 patch)

## Locked sentence

> *The scanner returns visually-identical detection results for every non-web3 site because (a) its 15 detectors are all crypto-specific regex patterns that uniformly return `{detected: false, confidence: 0, evidence: []}` for non-web3 sites, (b) static-fetch returns minimal HTML for SPAs (no `<form>`, no router-driven links, no JSON-LD), (c) regex matching against minified JS bundles is fragile (`useConnect\(` doesn't match minified `t.useConnect`), and (d) the LLM `analyze` step's `compressCorpus` produces similar truncated output across sites. The fix is a 5-layer extraction strategy — DOM parser + `navigator.modelContext.*` AST detection + per-page corpus diversification + route-tree inference + provenance-validated LLM translation — that produces stable per-site agent-tool primitives. ~1,200 LOC across 3 sub-PRDs, ~30 hours, ships v0.2.5 before v0.3 PRD-A1 starts so the crawler operates on per-page diversified output from Day-1.*

## The 6 root causes

| # | Cause | Source-line anchor | Evidence |
|---|---|---|---|
| **A** | 15 detectors are all crypto-specific patterns | `packages/scanner/src/detectors.ts:31-185` (DETECTORS array) | every detector requires `wagmi` / `eth_sendTransaction` / `Uniswap addresses` / etc. — a non-web3 site has 0 hits across all 15 |
| **B** | Regex on minified bundles is fragile | `packages/scanner/src/index.ts:79-87` (runDetector) | minified `t.useConnect` doesn't match `useConnect\(`; even real web3 dApps return false negatives |
| **C** | Static-fetch returns minimal HTML for SPAs | `packages/scanner/src/index.ts:13-31` (fetchText via undici) | React/Vue SPAs return `<div id="root"></div>` only — no forms, no links, no JSON-LD |
| **D** | HTML DOM structure is never inspected | `packages/scanner/src/analyze.ts:148-177` (extract / extractLinks) | raw regex extraction; no DOM parser; ignores semantic HTML5 + aria + role + tables |
| **E** | `navigator.modelContext.*` calls are NOT detected | (none — feature missing) | the product's own primitive can't be detected when sites already implement it. The paradoxical bug. |
| **F** | LLM `compressCorpus()` produces similar truncated output across sites | `packages/scanner/src/analyze.ts:107-130` | empty Forms section + empty Links section + identical OG-tag patterns + 10KB minified bundle = LLM has no per-site signal |

## The 5-layer fix at a glance

| # | Layer | What it does | Closes which causes | Deps |
|---|---|---|---|---|
| **L1** | DOM parser via `linkedom` | semantic HTML5 + aria-roles + forms + buttons + tables + structured data | C, D | `linkedom` (50KB pure JS, 0 native deps) |
| **L2** | `navigator.modelContext.*` AST detection | imperative + declarative + script-tag WebMCP detection | **E** (paradoxical bug) | `acorn` + `acorn-walk` |
| **L3** | Per-site corpus diversification + provenance-validated LLM translation | LLM gets per-site signal; emits provenance-validated tools (no hallucination) | F + partial A (15 detectors stay; LLM emits per-site `genericTools`) | – (extends `analyze.ts`) |
| L4 (composes) | Per-page invocation under v0.3 crawler | each page in v0.3 crawl runs through L1+L2+L3 | composes with v0.3 PRD-A1 | – |
| L5 (composes) | Route-tree inference | (deferred to v0.3 PRD-A2 synthesizer) | F (deferred) | – |

## Gstack 15-frame · before vs after

| # | Frame | v0.2 today (honest) | v0.2.5 after | Lift driver |
|---|---|---|---|---|
| F1 | Cash flow | 2/3 | **3/3** | per-site detection unlocks LLM emit → tools → traffic → revenue |
| F2 | Convergence | 3/3 | 3/3 | unchanged |
| F3 | Asymmetric "only X" | 3/3 | **3/3 REINFORCED** | only repo doing `navigator.modelContext.*` AST detection |
| F4 | Leader pre-traction | 1/3 | **2/3** | once 5 sites produce DIFFERENT detection outputs |
| F5 | Anti-establishment | 3/3 | 3/3 | unchanged |
| F6 | Reflexive loop | 3/3 | 3/3 | unchanged |
| F7 | Macro context | 3/3 | 3/3 | unchanged |
| F8 | Burden of proof | 2/3 | **3/3** | 12 unit tests + smoke gate "7 sites produce 7 DIFFERENT detection outputs" |
| F9 | Forcing | 3/3 (Chrome 149-156 origin trial) | 3/3 | unchanged |
| F10 | Convenience | 3/3 | 3/3 | unchanged (same paste-URL UX) |
| F11 | Composability | 3/3 | 3/3 | composes with v0.3 PRD-A1 crawler |
| F12 | Contrarian-defensible | 3/3 | **3/3 REINFORCED** | provenance-validated translation = structurally non-replicable in 2-week window |
| F14 | Rebalancing | 3/3 | 3/3 | unchanged |
| F15 | Reflexive momentum | 2/3 | **3/3** | first ship-gate "7 different sites" demo + Substack post |

**Aggregate honest today (v0.2): 38/45 → after v0.2.5: 41/45 honest.**

Pessimistic floor 36/45 if minified-bundle AST detection misses too many real WebMCP calls.

## Day-5 ship-gate (binding)

By **Jun 26**, *all 4 of these* must be true:

1. ✅ `linkedom` + `acorn` deps added to `packages/scanner/package.json`
2. ✅ `dom-parser.ts` + `webmcp-detector.ts` exist + 12 unit tests passing
3. ✅ `compressCorpus()` extended to consume `DomFeatures` + `WebMCPCall[]`
4. ✅ Smoke `./run.sh smoke-7-different` asserts "7 sites produce 7 syntactically-different detection outputs" (assert each output is unique vs the others)

If <3 of 4 met by Jun 26 → freeze v0.2.5 to "L1 dom-parser only" and defer L2 + L3 to v0.2.6.

## Sequencing — 5 days

| Day | Date | Tasks | Hours |
|---|---|---|---|
| 1 | Mon Jun 22 | T-001..T-005 — deps + dom-parser skeleton + 4 first tests | 6h |
| 2 | Tue Jun 23 | T-006..T-010 — webmcp-detector + 4 more tests | 6h |
| 3 | Wed Jun 24 | T-011..T-015 — compressCorpus extension + LLM prompt update + provenance validator | 6h |
| 4 | Thu Jun 25 | T-016..T-020 — wire L1+L2+L3 into scan() + integration tests | 6h |
| 5 | Fri Jun 26 | T-021..T-024 — smoke-7-different + Day-5 ship-gate validation | 6h |

**Total: 24 tasks · ~1,200 LOC + 12 new tests · 30h** at 6h/day average over 5 days.

## What this fixes vs what it doesn't

**Fixes**:
- ✅ Detection results are now per-site different (Q3 2026 ship-gate)
- ✅ Existing WebMCP-enabled sites get detected (Cause E paradoxical bug)
- ✅ Provenance-validated translation prevents hallucinations
- ✅ Composes with v0.3 crawler/synthesizer/emit pipeline

**Doesn't fix**:
- ❌ Sites that are 100% client-side React with no SSR (mitigation: optional Cloudflare /crawl fallback per v0.3 PRD-A1)
- ❌ Auth-walled sites (handled by v0.3 PRD-A1 §5.6)
- ❌ Sites that block our crawler with anti-bot
- ❌ Sites that change DOM at click-time (interactive disclosure)

## What ships at the end of Day-5

```
Before (v0.2 today):
  https://example.com → primitives: [15 × {detected: false, confidence: 0, evidence: []}]
                        walletAdapter: 'unknown', chains: [], genericTools: []

  https://news.ycombinator.com → primitives: [15 × {detected: false, confidence: 0, evidence: []}]
                                  walletAdapter: 'unknown', chains: [], genericTools: []
                                  ← SAME as example.com (the bug)

After (v0.2.5):
  https://example.com → primitives: [15 web3-detectors as before]
                        walletAdapter: 'unknown', chains: []
                        domFeatures: { semantic: {header:1, main:1}, forms: [], links: [{href:'iana.org/domains', text:'More info'}], ... }
                        webMCPCalls: []
                        genericTools: []   (LLM correctly returns empty — no actions on this page)

  https://news.ycombinator.com → primitives: [15 web3-detectors]
                                  walletAdapter: 'unknown'
                                  domFeatures: { semantic: {header:1, main:1, footer:1, table:1}, forms: [{action:'/search', method:'GET', fields:[{name:'q', type:'text'}]}], links: [...6 nav links...], tables: [{columns:['rank','title','score'], rows:30}], ... }
                                  webMCPCalls: []
                                  genericTools: [
                                    { name: 'search-stories', source: 'form', sourceEvidence: 'GET /search', confidence: 0.95 },
                                    { name: 'list-stories', source: 'table', sourceEvidence: 'table[ranked stories]', confidence: 0.70 }
                                  ]
                                  ← DIFFERENT from example.com
```

13 minutes from URL → diversified per-site detection. Composes cleanly with v0.3 crawler.

## Substack post candidate (post-ship)

> **"Why we shipped detection v0.2.5 — making the scanner see differently"**
>
> *"The bug: paste any non-web3 URL into web-mcp's portal and the result is 15 unchecked checkboxes. Same shape, every site. The cause: 6 structural assumptions that fail on modern web. The fix: 5 layers — DOM parser, navigator.modelContext.* AST detection (we couldn't even detect our own primitive), per-site corpus diversification, provenance-validated LLM translation, and composition with the v0.3 crawler. Day-5 ship-gate asserts '7 sites produce 7 different detection outputs.' This is the prerequisite for v0.3's whole-site agent-guidance emit shipping with per-site value, not boilerplate."*
