# web-mcp Detection Bug Fix — PRD Package

> **Date:** 2026-06-20 (Sat) · **Owner:** Pham · **Repo:** `/Users/phamdat/pqd/web-mcp`
> **Bug:** scanner returns visually-identical detection results for every non-web3 site
> **Fix:** 5-layer extraction strategy — DOM parser + `navigator.modelContext.*` AST detection + corpus diversification + provenance-validated LLM translation
> **Slot:** ships as **v0.2.5 patch** before v0.3 PRD-A1 (Sprint 1 Jun 22-30) so v0.3 crawler operates on per-page diversified output from Day-1

## What this package is

Structured PRD package documenting:
1. The **detection-bug diagnosis** the user observed ("detection result returns same things for all site")
2. **6 root causes** traced to specific source-code lines in `/Users/phamdat/pqd/web-mcp`
3. **5-layer fix** (DOM parsing + Web MCP API detection + corpus diversification + LLM translation + per-page composition)
4. **Detailed implementation plan** ready for Sprint 1 (Jun 22-30) handoff

## Why this matters now

The user's observation — *detection results look identical across all sites* — is **structurally correct**:
- 15 detectors are all crypto-specific patterns → uniformly empty for non-web3 sites
- Static-fetch returns minimal HTML for SPAs → no `<form>`, no router-driven links, no JSON-LD
- Regex on minified bundles is fragile → `useConnect\(` doesn't match `t.useConnect`
- HTML DOM structure is never inspected → no aria-* / role / semantic HTML5 extraction
- **`navigator.modelContext.registerTool` calls are NOT detected** (the paradoxical bug — product can't detect its own primitive)
- `compressCorpus()` produces similar truncated output across sites → LLM has no per-site signal

This fix is the **prerequisite** for v0.3's PRD-A2 synthesizer + PRD-A3 agent-guidance emit (designed earlier today) to produce site-different outputs. Without it, v0.3 ships with the same-looking-results bug at 7-artifact scale.

## File index

| # | File | Purpose |
|---|---|---|
| – | [`README.md`](./README.md) | this file |
| 00 | [`00-tldr.md`](./00-tldr.md) | locked sentence + 6-cause overview + 5-layer fix + Gstack |
| 01 | [`01-bug-diagnosis.md`](./01-bug-diagnosis.md) | 6 structural causes with source-code citations |
| 02 | [`02-source-code-trace.md`](./02-source-code-trace.md) | line-by-line walkthrough of `scan()` → `runDetector()` → `analyze()` |
| 03 | [`03-prd-L1-dom-parser.md`](./03-prd-L1-dom-parser.md) | PRD-L1 — `dom-parser.ts` via `linkedom` for semantic HTML5 + aria + forms + buttons + tables |
| 04 | [`04-prd-L2-webmcp-detector.md`](./04-prd-L2-webmcp-detector.md) | PRD-L2 — `webmcp-detector.ts` for `navigator.modelContext.*` AST + declarative form + script-tag detection |
| 05 | [`05-prd-L3-corpus-diversification.md`](./05-prd-L3-corpus-diversification.md) | PRD-L3 — per-site corpus diversification + provenance-validated LLM translation |
| 06 | [`06-implementation-tasks.md`](./06-implementation-tasks.md) | 24 bite-sized tasks T-001..T-024 + day-by-day calendar |
| 07 | [`07-gstack-15-frame.md`](./07-gstack-15-frame.md) | per-layer scoring; aggregate 38/45 v0.2 → 41/45 v0.2.5 |
| 08 | [`08-pre-mortem.md`](./08-pre-mortem.md) | 5 Tigers + 5 Paper Tigers + 5 Elephants |

## Sequencing — 1 mini-sprint, 5 days

| Sprint | Window | PRD | LOC | Hours |
|---|---|---|---|---|
| **Mini-Sprint 0.5** | Jun 22-26 (5d) | L1 + L2 + L3 in parallel | ~1,200 | 30h |

At Pham's bd-team default cadence (2-7h/day) this fits **5-7 engineering days** + ~6h docs/BD = ~36h total. Ships **before** v0.3 PRD-A1 (Sprint 1 Jun 22-30) starts, so the v0.3 crawler operates on diversified per-page output from Day-1.

## Locked sentence

> *The scanner returns visually-identical detection results for every non-web3 site because (a) its 15 detectors are all crypto-specific regex patterns that uniformly return `{detected: false, confidence: 0, evidence: []}` for non-web3 sites, (b) static-fetch returns minimal HTML for SPAs (no `<form>`, no router-driven links, no JSON-LD), (c) regex matching against minified JS bundles is fragile (`useConnect\(` doesn't match minified `t.useConnect`), and (d) the LLM `analyze` step's `compressCorpus` produces similar truncated output across sites. The fix is a 5-layer extraction strategy — DOM parser + `navigator.modelContext.*` AST detection + per-page corpus diversification + route-tree inference + provenance-validated LLM translation — that produces stable per-site agent-tool primitives. ~1,200 LOC across 3 sub-PRDs, ~30 hours, ships v0.2.5 before v0.3 PRD-A1 starts so the crawler operates on per-page diversified output from Day-1.*

## How to use this package

- **For implementation**: read `01-bug-diagnosis.md` first (root cause), then `02-source-code-trace.md` (line-by-line context), then `03-05` for each layer's PRD, then `06-implementation-tasks.md` for the bite-sized task list
- **For BD / grants / Substack**: read `00-tldr.md` + `07-gstack-15-frame.md`
- **For Day-1**: pick T-001..T-005 from `06-implementation-tasks.md` (DOM parser + dependency add) — the 4-hour Day-1 unblock
- **For ship-gate decision**: see Day-5 ship-gate in `00-tldr.md`
