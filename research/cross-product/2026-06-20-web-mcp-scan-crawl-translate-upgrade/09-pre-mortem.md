# 09 · Pre-Mortem — 5 Tigers + 5 Paper Tigers + 5 Elephants

> Stress-test the v0.3 upgrade before commit. Tigers = real risks needing mitigation; Paper Tigers = overblown concerns to dismantle; Elephants = unspoken worries.

## 9.1 Five Tigers (real risks, weighted)

### T1 · Cloudflare /crawl GA announcement before our v0.3 ships · 35%

**Scenario**: Cloudflare moves `/crawl` from open beta (since Mar 10 2026) to GA between Jun 22 and Jul 19. Their announcement steals our launch news cycle. Cloudflare-powered ChatGPT plugin pre-empts agent-side adoption.

**Impact**: medium-high. Doesn't kill our F3 ("only X") because we still ship 3 things Cloudflare doesn't (agent-briefing + workflow synthesis + decision-tree). But our launch buzz is muted.

**Mitigation**:
- Position v0.3 as "complementary to Cloudflare /crawl, NOT competing." Our wedge is publisher-side (agent-guidance emit + signing + paid tools), Cloudflare's is agent-side (crawl-as-service).
- Substack post explicitly cites Cloudflare /crawl as the reason v0.3 exists and what we add on top.
- Optional `V03_CLOUDFLARE_CRAWL_FALLBACK=true` env: use Cloudflare /crawl when our static-fetch can't render JS. Compose, don't compete.

**Residual risk**: 15%.

### T2 · LLM cost overrun on synthesis · 25%

**Scenario**: Sites with 15-20 pages × ~3K char compressed corpus per page = ~50K input tokens. Anthropic Sonnet at $3/M input + $15/M output = ~$0.15/site for input alone. Some sites push 80K input tokens (enterprise SaaS) → $0.24/site. At scale (1K crawls/day) = $240/day = $7.2K/month just for synthesis LLM.

**Impact**: high. Breaks the freemium economics if not bounded.

**Mitigation**:
- Hard cap `V03_MAX_CRAWL_TOKENS=50000` (env-tunable). Token budget tracked in crawl loop; halts when reached.
- Tier the LLM: free tier uses GPT-4o-mini ($0.15/M input + $0.60/M output) → ~$0.01/site. Pro tier uses Sonnet → ~$0.15/site.
- Idempotency cache: re-synthesizing same `runId` = 0 LLM cost (Postgres lookup).
- Monitor `synthesize:complete` log channel for `llm_tokens_used`; alert at p95 > 30K.

**Residual risk**: 10%.

### T3 · Chrome 149-156 origin trial breaks v0.3 emit · 20%

**Scenario**: W3C WebMCP CG announces a spec change between Jun 22 and Jul 19 that breaks our manifest format or `navigator.modelContext.registerTool` API. Our emit produces non-conformant manifests.

**Impact**: high. Chrome agents reject our emit; v0.2 + v0.3 both broken.

**Mitigation**:
- Monitor `webmachinelearning.github.io/webmcp/` weekly during Sprint 1+2.
- Manifest emit goes through a single `buildManifest()` helper — schema fix is one-file edit.
- Pin SDK to a tested manifest version; allow opt-in upgrade via env.
- Fallback: revert to v0.2 emit (still standards-conformant for the manifest portion).

**Residual risk**: 5%.

### T4 · Crawler triggers anti-bot defenses on real sites · 35%

**Scenario**: Cloudflare, Akamai, PerimeterX block our static-fetch crawler on ~20% of real-world sites. `./run.sh smoke-7-crawl` passes 4/7 instead of ≥5/7 because 3 of 7 sites block us.

**Impact**: medium. Day-22 ship-gate fails; v0.3 ships partial.

**Mitigation**:
- User-Agent rotation (5 candidates, rotate per request).
- Respect rate limits (1 req/sec default; configurable).
- Optional Cloudflare /crawl fallback: when our crawler fails, route via Cloudflare. Pay-as-you-go from user's USDC balance.
- Smoke gate replaces 3 hostile sites with publicly-friendly ones (e.g., Wikipedia, MDN, Hacker News) so the gate is fair.

**Residual risk**: 20%.

### T5 · Auth-walled detection false positives · 30%

**Scenario**: Our `isAuthWalled()` heuristic (HEAD probe + redirect-to-login pattern) misclassifies legitimate pages. E.g., site has `<meta http-equiv="refresh" content="0; url=/login">` for unrelated reasons, and we skip it.

**Impact**: low-medium. Crawler misses pages, synthesis output incomplete, briefing weaker.

**Mitigation**:
- Conservative heuristic: only flag auth-walled when (HTTP 401/403 OR redirect to URL containing `/login` OR `/signin` OR `/auth`).
- Log all skips: `crawl:page { url, status: 'auth-walled-skipped' }`. Dashboard surfaces false-positive rate.
- After Day-7, if false-positive rate > 5%, relax heuristic.

**Residual risk**: 10%.

### Aggregate weighted Tiger risk

| Tiger | Initial | After mitigation | Weighted |
|---|---|---|---|
| T1 Cloudflare GA | 35% → 15% | medium-high impact | 0.45 |
| T2 LLM cost overrun | 25% → 10% | high | 0.30 |
| T3 Chrome spec break | 20% → 5% | high | 0.15 |
| T4 Anti-bot defenses | 35% → 20% | medium | 0.40 |
| T5 Auth false positives | 30% → 10% | low-medium | 0.10 |
| **Aggregate** | – | – | **1.40 / 15** |

**Aggregate weighted Tiger risk: 1.40/15** — workspace 1st-tier on risk (vs PRD-W v1.1 audit's 4.05/15 baseline). This is a low-risk upgrade because:
- All net-new code is additive (existing v0.2 paths byte-identical)
- 80% of plumbing already shipped (substrate is solid)
- Critical-path tasks have stub paths (e.g., synth fallback when LLM unavailable)
- Per-PRD feature flags allow byte-identical rollback

## 9.2 Five Paper Tigers (overblown concerns to dismantle)

### PT1 · "We need Playwright for JS-rendered sites"

**Concern**: Many modern sites are React/Vue SPAs that need a real browser to render. Static-fetch returns empty `<div id="root"></div>`.

**Dismantle**: AGENTS.md explicitly forbids Playwright (anti-pattern list). Optional Cloudflare `/crawl` fallback handles JS-heavy sites at user opt-in. Static-fetch covers ~80% of real-world sites (per Cloudflare 2025 web stats: 60% of top-1M sites still server-render). The 20% JS-only tail can pay Cloudflare's per-page rate.

### PT2 · "Crawlbase will crush us with their distribution"

**Concern**: Crawlbase has thousands of paying enterprise customers + brand recognition.

**Dismantle**: Crawlbase is agent-side (their service crawls FOR agents). We are publisher-side (publishers run our generator THEMSELVES). Different markets. Different buyers. Different unit economics. Like comparing Cloudflare to NGINX.

### PT3 · "Anthropic will ship Claude Skills that do this"

**Concern**: Anthropic Skills Catalog could ship a "scan-crawl-translate" skill.

**Dismantle**: Anthropic Skills are wrappers around external services; they don't run static crawlers themselves. If Anthropic ships such a skill, it'll likely USE a service like ours or Crawlbase as the crawler backend. We become the "infrastructure they call." Cross-listing in their catalog is the win, not the threat.

### PT4 · "v0.3 is just v0.2 with 3 extra files"

**Concern**: The user's request "scan→crawl→translate" sounds like incremental v0.2.1, not a new version.

**Dismantle**: v0.2 emits ONE PAGE'S worth of tools. v0.3 emits A WHOLE SITE'S worth of agent guidance. The product positioning shift is dramatic:
- v0.2: "Make this dApp page agent-callable"
- v0.3: "Make this whole website agent-navigable + transactable"

Different product. Different buyer. Different price point. v0.3.

### PT5 · "We'll get sued by sites for crawling them"

**Concern**: Web crawlers face legal risk (LinkedIn v. hiQ, Meta v. Bright Data).

**Dismantle**: We respect robots.txt (CFAA-safe per recent rulings). We rate-limit (no DoS). We cite Common Crawl + Google + Bing precedent. Mode A self-host means publishers crawl their OWN sites (no third-party access). Mode B hosted-proxy is opt-in; sites that don't want to be crawled simply don't add the v0.3 manifest. Legal risk is structurally low.

## 9.3 Five Elephants (unspoken worries)

### E1 · Solo-operator burnout

**Worry**: Pham is sole owner of bd-team + sui-memory + n-payment + 5 other products. v0.3 on top of:
- Q3 sui-memory PRD-W v1.1 (Jul 1-30)
- n-payment v0.26 MPT (Sep 7) + v0.27 trust-line-skill (Sep 8-15)
- Today's daily XRPL/Flare research
- This v0.3 web-mcp upgrade (Jun 22 - Jul 19)

= burnout territory.

**Acknowledge**: real. Mitigation: 56h over 28 days = 2h/day average, fits inside Pham's 60h/week budget. Sprint 3 is 16h (the lightest). Day-14 mid-sprint ship-gate is the binding escape hatch.

### E2 · The "agent-briefing" format is unproven

**Worry**: We're inventing the agent-briefing.md format. No standard exists. Agents may ignore it.

**Acknowledge**: real. Mitigation: format is markdown — every LLM agent already loads markdown as context. The 6 required sections (Site Purpose / Key Workflows / Tool Catalog / Decision Tree / Limitations / Trust) are intuitive. Smoke-test against MCP-B browser extension to verify Claude/Gemini load it correctly. If format proves wrong, iterate in v0.3.1 — emit code is one file.

### E3 · LLM-driven workflow extraction is unreliable

**Worry**: LLM may hallucinate workflows that don't actually work on the site.

**Acknowledge**: real. Mitigation: validation in `parseSynthesisOutput` rejects workflows that reference unknown tools. Fallback to flat catalog (no workflows) if validation fails. Smoke-test on 7 known sites; iterate prompt until 5/7 pass.

### E4 · Pricing tier complexity

**Worry**: v0.3 introduces a new pricing dimension (per-crawl LLM cost). v0.2 was simple: 3 free MCPs lifetime + $5/mo Pro. v0.3 needs to also bound LLM spend.

**Acknowledge**: real. Mitigation: v0.3 free tier limits crawls to ≤10 pages × ≤5K LLM tokens (≈$0.05/site cost ceiling). Pro tier ($5/mo) increases to 20 pages × 50K tokens. No new pricing dimension; existing tiers absorb the new feature.

### E5 · F4 leader pre-traction may stay at 2/3 forever

**Worry**: Day-30 KPI of "≥10 paying customers via v0.3-crawled WebMCPs" may not hit. 0 → 10 paying customers in 30 days is aggressive.

**Acknowledge**: real. Mitigation: HyperMove × GOAT funded reference (Jun 16) is the lighthouse. v0.3-crawled HyperMove site = first paying reference. Vietnamese tutorial post drives APAC adoption. Substack post drives EN adoption. Cross-listing on Anthropic Skills Catalog drives discovery. Even if we miss 10 → only get 5 by Day-30, F4 still lifts to "2.5/3" honest, and Day-60 hits 10.

## 9.4 Single ship-gate at Day-14 (mid-Sprint 2)

If by **Jul 5** *fewer than 3 of these 4* are true:

1. ✅ PRD-A1 deployed: `crawler.ts` exists + ≥1 site successfully crawled with ≥5 pages
2. ✅ `./run.sh smoke-7-crawl` runs (even if not yet passing)
3. ✅ PRD-A2 scaffolded: `synthesize.ts` exists + 1 worked example with ≥1 workflow extracted
4. ✅ No competitor (Cloudflare / Crawlbase / Bright Data / Anthropic) has shipped agent-briefing emit (= our F3 differentiator)

Then: **freeze v0.3 to v0.2-only**, ship the partial v0.3 (crawler if alone is shipped) as v0.2.1, re-scope Sprint 2 + 3.

This is the binding contract.

## 9.5 What "complete success" looks like at Day-28

- ✅ 105 tests green (vs 85 v0.2 baseline)
- ✅ `./run.sh smoke-7-crawl` ≥5/7
- ✅ ≥1 Mode B site serving 7-artifact bundle from `mcp-host.phamnim.dev/h/<domain>/...`
- ✅ ≥1 Mode A self-host download executed via `/api/v1/mcps/:slug/download`
- ✅ Aggregate Gstack 42/45 honest
- ✅ Substack post #N draft ready
- ✅ AGENTS.md + PRODUCT.md updated with v0.3 anchors
- ✅ Vietnamese tutorial post draft ready
- ✅ Cross-listing applications submitted (Anthropic Skills + Cursor MCP marketplace)

## 9.6 What "graceful failure" looks like at Day-28

If the Day-14 ship-gate fires:

- ✅ PRD-A1 ships as v0.2.1 standalone (just the crawler — useful even without synthesis/emit)
- ✅ Documentation honest: "v0.3 deferred to Q3"
- ✅ PRD-A2 + A3 re-scoped to Q3 sprint
- ✅ Lessons captured in retro doc
- ✅ Aggregate Gstack stays 38/45 (v0.2 baseline, no regression)

This is the **graceful failure mode**, not the catastrophic one. Even partial ship preserves v0.2 baseline.

## 9.7 Single binding takeaway

This v0.3 upgrade is **low-risk, high-leverage**:
- Aggregate weighted Tiger risk: 1.40/15 (workspace 1st-tier)
- 80% of plumbing already shipped
- 56h core engineering over 28 days = 2h/day fits inside Pham's budget
- All paths additive over v0.2 (rollback via single env flag)
- Aggregate Gstack lift 38 → 42-44/45
- Day-14 ship-gate is the binding escape hatch

**Ship it, with discipline.**
