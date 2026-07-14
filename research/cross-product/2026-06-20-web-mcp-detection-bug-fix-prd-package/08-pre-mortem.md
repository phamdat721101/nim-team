# 08 · Pre-Mortem — 5 Tigers + 5 Paper Tigers + 5 Elephants

> Stress-test v0.2.5 detection-bug fix before commit. Tigers = real risks needing mitigation; Paper Tigers = overblown concerns; Elephants = unspoken worries.

## 8.1 Five Tigers (real risks, weighted)

### T1 · `linkedom` parse fails on malformed HTML in production · 25%

**Scenario**: 5-7% of real-world sites ship malformed HTML (unclosed tags, encoding errors, truncated bodies). `parseHTML(html)` from linkedom can throw or return partial document. `parseHtml(html, baseUrl)` then crashes the entire `scan()` call.

**Impact**: medium-high. User pastes URL → "Internal server error" instead of 15 unchecked checkboxes. Actually worse than the bug it fixes.

**Mitigation**:
- Wrap `parseHTML(html)` call in try/catch
- Return empty `DomFeatures` skeleton on parse error
- Log structured warning `dom-parser:parse-failed { url, error }`
- Smoke-test against fixtures with known-malformed HTML (truncated, BOM, mixed-encoding)

**Residual risk**: 5%.

### T2 · AST detection misses too many real WebMCP calls (Cause E partial) · 30%

**Scenario**: Production WebMCP-enabled sites (post Chrome 149-156 origin trial growth Q3 2026) ship minified bundles. The `IMPERATIVE_RE` regex misses cases where bundlers fully alias `navigator.modelContext` (`window.M.X.Y.registerTool({...})`). The acorn AST fallback caps at 500KB so doesn't run on real production bundles (~5-10MB).

**Impact**: high. F3 ("only X" — only repo doing WebMCP detection) becomes weaker than spec promises. The paradoxical bug only partially fixed.

**Mitigation**:
- Source-map-aware detection (defer to v0.2.6) — when bundle has `.map`, follow to original source where `navigator.modelContext.registerTool` is unmangled
- Regex variants: also match `\b(?:registerTool|webMCPRegister)\s*\(` even without `navigator.X.Y` prefix (with confidence penalty)
- Per-site override in DETECTORS config — sites we know are WebMCP can be hardcoded in v0.2.5
- Honest framing in F3 score: 3/3 with caveat that sourcemap detection is v0.2.6

**Residual risk**: 15%.

### T3 · Provenance validator too strict, drops legitimate LLM output · 35%

**Scenario**: LLM emits a tool with `source: 'form'` and `sourceEvidence: 'POST /api/orders/create'`. Our validator's `formStrings` array includes `["/api/orders/create", "post"]`. The lowercase-substring match passes. But for `source: 'button'` with `sourceEvidence: '[Buy now button]'`, the validator's `buttonStrings = ['Buy', 'Sign in', ...]` may not match if the LLM paraphrased the button text.

**Impact**: medium-high. Genuine tools dropped → user sees fewer detections than reality → may revert to v0.2 thinking the upgrade made it worse.

**Mitigation**:
- Lowercase-substring match (already specified in PRD-L3 §5.3)
- Use Levenshtein distance ≤2 instead of exact substring match for short strings
- Smoke-test "ratio of dropped tools" across 7 sites; aim for 5-15% (healthy band; >25% means too strict)
- Confidence score reflects validation: tools that pass strict validation get +0.1; tools that pass loose validation get base score
- Day-7 review: if drop rate >25%, relax validator + add Day-2 patch

**Residual risk**: 20%.

### T4 · 7-different smoke gate fails because anti-bot blocks our crawler · 30%

**Scenario**: 2-3 of the 7 chosen smoke sites (Cloudflare-protected sites) block our user-agent. Their detection output is empty regardless of v0.2.5. The smoke gate `assert 7 sites produce 7 syntactically-different outputs` fails because some sites return identical empty.

**Impact**: medium. Day-5 ship-gate fails. v0.2.5 ships partial.

**Mitigation**:
- Curate smoke-test site list: pick 7 sites that are publicly crawlable (HN, Wikipedia, MDN, GitHub, StackOverflow, example.com, Reddit-via-old.reddit.com)
- Avoid Cloudflare-protected SPAs (Uniswap, OpenSea) for the diversity smoke
- User-agent rotation (5 candidates per request)
- Optional Cloudflare /crawl fallback (per v0.3 PRD-A1 §5.1) — defer to v0.2.6 if smoke needs

**Residual risk**: 15%.

### T5 · Acorn AST OOM on adversarial input · 15%

**Scenario**: User pastes a URL with intentionally massive single bundle (50MB) that's just above the 500KB cap. AST detection skips. But user's site happens to legitimately have a 6MB bundle with critical WebMCP calls. AST never runs; detection misses.

**Impact**: low-medium. WebMCP detection coverage gap. User reports "you don't detect my Web MCP tools."

**Mitigation**:
- Cap is `500_000` chars (PRD-L2 §5.2); bumpable via env `OPENX_AST_MAX_CHARS`
- For known WebMCP-enabled sites, expose CLI flag: `npx web3-webmcp scan --ast-max=2000000 <url>`
- Log when AST skipped: `webmcp-detector:ast-skipped { url, corpusSize }`
- Day-30 telemetry: track ast-skipped rate; if >10%, raise default cap

**Residual risk**: 5%.

## Aggregate weighted Tiger risk

| Tiger | Initial | After mitigation | Weighted |
|---|---|---|---|
| T1 linkedom parse fail | 25% → 5% | medium-high impact | 0.15 |
| T2 AST misses WebMCP | 30% → 15% | high | 0.45 |
| T3 Validator too strict | 35% → 20% | medium-high | 0.40 |
| T4 Smoke gate fails | 30% → 15% | medium | 0.30 |
| T5 AST OOM | 15% → 5% | low-medium | 0.05 |
| **Aggregate** | – | – | **1.35 / 15** |

**Aggregate weighted Tiger risk: 1.35/15** — workspace 1st-tier on risk (similar to today's earlier v0.3 PRD package at 1.40/15). Low-risk patch because:
- All net-new code is additive (existing v0.2 paths byte-identical)
- 80% of plumbing already shipped (substrate is solid)
- Critical-path tasks have stub paths (e.g., synth fallback when LLM unavailable; try/catch on parse)
- Per-PRD feature flags allow byte-identical rollback
- Smoke-7-different gate is the binding ship signal; failure mode is "ship partial" not "ship broken"

## 8.2 Five Paper Tigers (overblown concerns to dismantle)

### PT1 · "We need Playwright for JS-rendered sites"

**Concern**: Modern dApps are React/Vue/Svelte SPAs. Static HTML is `<div id="root"></div>` only. Without Playwright we can't extract anything useful.

**Dismantle**: AGENTS.md explicitly forbids Playwright (anti-pattern). v0.2.5 fixes are about extracting from the HTML we already fetch + bundle samples we already analyze + WebMCP API calls in bundles we already concatenate. SPAs still get sparse output, but DIFFERENT sparse output per site (title, description, og:type, bundle URLs, JSON-LD when present). Plus: when Cloudflare /crawl fallback is configured (v0.3 era), JS-heavy sites get JS-rendered HTML — and v0.2.5's L1+L2+L3 still apply on top.

### PT2 · "linkedom is slow"

**Concern**: DOM parsing is 10-100× slower than regex.

**Dismantle**: linkedom benchmark = 50-150ms on typical 100KB HTML. Scanner p95 budget is 800ms (per `PRODUCT.md` §8). Adding 100ms of DOM parsing keeps us well under budget. The actual 100ms is more than offset by avoiding regex re-runs (extract / extractLinks / etc. are all replaced).

### PT3 · "Provenance validation will frustrate users"

**Concern**: Tools that look correct to users will be dropped because the LLM didn't include exact substring evidence.

**Dismantle**: Validator runs on the SERVER side; users never see "rejected" tools. They see only the validated set. If the set is empty (T3 risk), `synthesizeWithoutLlm` fallback fires and emits deterministic per-DOM tools. Users always see SOMETHING — and it's correct.

### PT4 · "We're duplicating effort with v0.3 PRD-A1 crawler"

**Concern**: v0.3 PRD-A1 (today's earlier session) ships its own `crawler.ts` with link extraction. Doesn't this duplicate L1's link extraction?

**Dismantle**: NO. L1's link extraction in `dom-parser.ts` is per-page (parse one page's HTML, return links on that page). v0.3 PRD-A1's crawler is the orchestration layer that walks links across multiple pages. They compose: crawler discovers URLs to scan, scanner runs L1+L2+L3 per page, crawler aggregates page-level results. **L1 is the per-page primitive; PRD-A1 is the multi-page orchestrator.**

### PT5 · "5-day timeline is too aggressive for 30 hours of work"

**Concern**: 30 hours over 5 days = 6h/day. That's full-time engineering with no buffer.

**Dismantle**: Per Pham's bd-team default cadence (per 2026-06-09 AI-native upgrade plan), 60h/week available. 6h/day for 5 days = 30h ≈ half a week. Plus mini-sprint 0.5 deliberately leaves Day-6 (Sat) for rest before v0.3 Sprint 1 starts Mon Jun 22. (Actually wait — v0.2.5 IS Jun 22-26 per the calendar; v0.3 Sprint 1 was originally Jun 22-30 per earlier session. Recommended re-sequencing: v0.2.5 Jun 22-26 + Sat Jun 27 rest + v0.3 PRD-A1 Jun 28-Jul 5. See `06-implementation-tasks.md` §"Recommended pairing.")

## 8.3 Five Elephants (unspoken worries)

### E1 · Solo-operator burnout (cumulative)

**Worry**: Pham is sole owner of bd-team + sui-memory + n-payment + 5 other products. v0.2.5 on top of:
- Q3 sui-memory PRD-W v1.1 (Jul 1-30)
- n-payment v0.26 MPT (Sep 7) + v0.27 trust-line-skill (Sep 8-15)
- Today's daily XRPL/Flare/GOAT research
- Earlier today's v0.3 web-mcp upgrade PRD package

= cumulative cognitive load creeping up.

**Acknowledge**: real. Mitigation: v0.2.5 is **5 days of focused work** at 6h/day — the most-bounded sprint of any in flight. If burnout signals appear (sustained <2h/day, missing 2 KPIs in row), invoke Day-5 ship-gate "freeze to L1 only." 1-day patch is still net-positive.

### E2 · The provenance validator might be unsolved

**Worry**: We're inventing a "provenance-validated translation" pattern that doesn't exist in published research. If the substring-match heuristic is wrong, the validator is wrong.

**Acknowledge**: real. Mitigation: smoke-test on 7 known-good sites; calibrate drop rate to 5-15% (healthy band). If smoke shows >25% drop rate, the validator is too strict — relax to Levenshtein distance ≤2 in v0.2.5.1 patch (Day-7).

### E3 · F3 ("only X") may not be unique forever

**Worry**: Cloudflare or Crawlbase could ship `navigator.modelContext.*` detection in 2-4 weeks. Our F3 unique-window is small.

**Acknowledge**: real but low. Cloudflare's `/crawl` is server-side scrape; they don't analyze JS bundles for API-call patterns (their model is "render and serve", not "detect-then-extend"). Crawlbase is also output-focused. Our composability with Mode A self-host + ed25519 signing + paid-tools = stack-internal moat that even if `navigator.modelContext.*` detection becomes commodity, we still differentiate.

### E4 · Existing-WebMCP detection makes Pham a sitting duck

**Worry**: If v0.2.5 detects 100+ WebMCP-enabled sites in production, we suddenly have a list of competitors' deployments. Inverse: any future competitor scanning our site sees our manifest.

**Acknowledge**: paradoxical real. Mitigation: this is fundamentally how the protocol works — manifests are public by design. The competitive moat is NOT "first to deploy" but "deepest extension surface" (paid tools + signing + Mode A self-host). Our v0.2.5 detection makes us the FIRST tool to extend competitors' manifests, which is leverage, not threat.

### E5 · The smoke test is the single source of truth

**Worry**: If `./run.sh smoke-7-different` is buggy or incomplete, the Day-5 ship-gate either passes-when-broken or fails-when-correct.

**Acknowledge**: real. Mitigation: implement smoke-7-different with three independent assertions:
1. Each site's `genericTools.length` is recorded
2. `domFeatures` for each site has at least 2 unique fields (title + ≥1 of forms/buttons/links/tables)
3. Cross-site comparison: no two sites have byte-identical `genericTools` array (JSON.stringify match)

All 3 must pass. Tests-of-tests if needed.

## 8.4 Single ship-gate at Day-5 (binding)

If by **Fri Jun 26**, *fewer than 4 of these 4* are true:

1. ✅ `linkedom` + `acorn` deps added to `packages/scanner/package.json`
2. ✅ `dom-parser.ts` + `webmcp-detector.ts` exist + 12 unit tests passing
3. ✅ `compressCorpus()` extended to consume `DomFeatures` + `WebMCPCall[]`
4. ✅ Smoke `./run.sh smoke-7-different` passes (7 sites produce 7 syntactically-different outputs)

Then: **freeze v0.2.5 to "L1 dom-parser only"**, ship the partial v0.2.5 (just L1) as v0.2.4 + defer L2 + L3 to v0.2.6 (Sprint window TBD).

This is the binding contract. Even partial ship preserves v0.2 baseline (38/45 → 39/45 with L1 alone).

## 8.5 What "complete success" looks like at Day-5

- ✅ 97 tests green (vs 85 v0.2 baseline; +12 new)
- ✅ `./run.sh smoke-7-different` passes 7/7
- ✅ `./run.sh smoke-7` (existing) still passes ≥5/7 (regression preserved)
- ✅ Aggregate Gstack 41/45 honest
- ✅ `PRODUCT.md` + `AGENTS.md` updated with v0.2.5 anchors (5-layer extraction; provenance contract; 7 source types)
- ✅ Substack post #N draft ready ("Why we shipped detection v0.2.5")
- ✅ v0.3 PRD-A1 crawler (Sprint 1) re-sequenced to Jun 28-Jul 5

## 8.6 What "graceful failure" looks like at Day-5

If the Day-5 ship-gate fires:

- ✅ PRD-L1 ships as v0.2.4 standalone (just dom-parser + DomFeatures in scan output, no LLM changes)
- ✅ Documentation honest: "v0.2.5 deferred to v0.2.6"
- ✅ PRD-L2 + PRD-L3 re-scoped to v0.2.6 sprint
- ✅ Lessons captured in retro doc
- ✅ Aggregate Gstack stays 39/45 (vs 38 v0.2 — still net-positive even on partial)

This is the **graceful failure mode**, not the catastrophic one. Even partial v0.2.4 ship adds DomFeatures to the scan output — a hard-won lift on its own.

## 8.7 Single binding takeaway

This v0.2.5 detection-bug fix is **low-risk, high-leverage**:
- Aggregate weighted Tiger risk: 1.35/15 (workspace 1st-tier)
- 80% of plumbing already shipped (existing scanner + analyze.ts + scan() composition)
- 30h core engineering over 5 days = 6h/day fits inside Pham's budget
- All paths additive over v0.2 (rollback via single env flag if needed)
- Aggregate Gstack lift 38 → 41/45 honest; 44/45 by Day-30
- Day-5 ship-gate is the binding escape hatch
- Unblocks v0.3 PRD-A1/A2/A3 from shipping the same-bug-at-multi-page-scale

**Ship it, with discipline. Reorder v0.3 Sprint 1 to start Jun 28 instead of Jun 22.**

End of pre-mortem.
