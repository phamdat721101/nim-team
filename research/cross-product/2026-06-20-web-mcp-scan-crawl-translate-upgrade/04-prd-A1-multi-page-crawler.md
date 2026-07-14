# 04 · PRD-A1 — Multi-Page Crawler

> **Sprint 1 · Jun 22-30 · 18h core engineering · Gstack lift F3 +1, F11 +1**
> **Closes**: "v0.2 only scans 1 URL; can't see the rest of the site"
> **Flag**: `FEATURE_V03_CRAWLER` (inherits master `FEATURE_V03_CRAWL` default `false`)
> **Net new**: `packages/scanner/src/crawler.ts` (~300 LOC) + 8 unit tests + 1 migration

## 1. Problem

`packages/scanner/src/index.ts:scan(url)` accepts a single URL and returns a single `DetectionResult`. The 4-file emit bundle therefore covers exactly one page. But agents using a website typically need to traverse multiple pages — search → filter → product → cart → checkout. v0.2 emit can't represent the cross-page workflow.

Cloudflare's `/crawl` (Mar 10 2026 open beta) and Crawlbase Web MCP (Jun 8 2026) ship multi-page crawl. Our v0.2 doesn't. v0.3-A1 closes this gap.

## 2. Objective

Ship `packages/scanner/src/crawler.ts` exporting `crawl(url, opts)` that:

- Respects `robots.txt`
- Follows `sitemap.xml` if present
- Falls back to BFS link-graph from root URL when no sitemap
- Bounds: max 20 pages × max depth 2 × max 50K LLM tokens (env-configurable)
- Detects + skips auth-walled pages (login redirects)
- Per-page calls existing `scan(pageUrl)` (full v0.2 LLM analyze + 15 detectors)
- Returns `CrawlResult { url, runId, pages: PageScan[], errors: string[], stats: {...} }`
- Idempotent on `(url, runId)` — re-crawling returns cached result

Measurable: by Day 14 → ≥1 site successfully crawled with ≥5 pages.

## 3. Target segments

- **Solo dev publishers**: paste URL once, get whole-site MCP. v0.2 only got home page.
- **dApp owners**: every protocol page (lend / borrow / swap / vault) becomes a callable tool.
- **Content sites**: catalog / search / detail pages all become tools.

## 4. Value propositions

- **Whole-site coverage**: 1 paste → 8-12 pages crawled = 8-12× the tools per emit
- **Standards-compliant**: respects robots.txt + sitemap.xml (canonical web crawler etiquette)
- **Bounded**: per-site cost capped at 50K LLM tokens (~$0.10-0.20/site at Anthropic pricing)
- **Idempotent**: re-runs cached; re-emit doesn't re-burn LLM cost
- **Auth-aware**: silently skips login-walled pages with structured error message

## 5. Solution

### 5.1 New module — `packages/scanner/src/crawler.ts` (~300 LOC)

```ts
/**
 * Multi-page crawler — v0.3 PRD-A1.
 *
 * Sitemap-aware + robots.txt-respecting + link-graph BFS fallback.
 * Per-page calls scan() (existing v0.2 LLM analyze + 15 detectors).
 * Bounded by max-pages, max-depth, max-tokens.
 *
 * SOLID: SRP — crawl orchestration only. DIP — accepts LlmProvider via opts.
 * No new dependencies (reuses scanner's undici fetch).
 */

import { request } from 'undici';
import { scan } from './index.js';
import type { DetectionResult, GenericToolPrimitive } from '@webmcp/shared';
import { logger } from '../../shared/src/logger.js';  // (uses existing console.* per AGENTS.md)

export type PageScan = DetectionResult & { genericTools: GenericToolPrimitive[]; depth: number; linksFound: string[] };

export interface CrawlOpts {
  maxPages?: number;          // default 20 (V03_MAX_CRAWL_PAGES env)
  maxDepth?: number;          // default 2 (V03_MAX_CRAWL_DEPTH env)
  maxTokens?: number;         // default 50_000 (V03_MAX_CRAWL_TOKENS env)
  userAgent?: string;         // default "web3-webmcp-crawler/0.3"
  cloudflareFallback?: boolean; // V03_CLOUDFLARE_CRAWL_FALLBACK env
}

export interface CrawlResult {
  url: string;
  runId: string;              // sha256(url + timestamp); idempotency key
  pages: PageScan[];
  errors: string[];
  stats: {
    pagesScanned: number;
    pagesAuthWalled: number;
    pagesRobotsBlocked: number;
    totalLlmTokensUsed: number;
    durationMs: number;
  };
  crawledAt: string;
}

export async function crawl(url: string, opts: CrawlOpts = {}): Promise<CrawlResult> {
  const start = Date.now();
  const runId = sha256(url + start);
  const maxPages = opts.maxPages ?? Number(process.env.V03_MAX_CRAWL_PAGES ?? 20);
  const maxDepth = opts.maxDepth ?? Number(process.env.V03_MAX_CRAWL_DEPTH ?? 2);
  const maxTokens = opts.maxTokens ?? Number(process.env.V03_MAX_CRAWL_TOKENS ?? 50_000);
  const userAgent = opts.userAgent ?? 'web3-webmcp-crawler/0.3';

  // 1. Fetch robots.txt → parse Disallow rules
  const robotRules = await fetchAndParseRobots(url, userAgent);

  // 2. Try sitemap.xml; fall back to link-graph BFS
  const seedUrls = await discoverSeeds(url, robotRules);

  // 3. BFS through seeds, depth-bound, page-bound, token-bound
  const queue: { url: string; depth: number }[] = seedUrls.map((u) => ({ url: u, depth: 0 }));
  const visited = new Set<string>();
  const pages: PageScan[] = [];
  const errors: string[] = [];
  let tokensUsed = 0;
  let authWalled = 0;
  let robotsBlocked = 0;

  while (queue.length > 0 && pages.length < maxPages && tokensUsed < maxTokens) {
    const { url: pageUrl, depth } = queue.shift()!;
    if (visited.has(pageUrl)) continue;
    visited.add(pageUrl);

    if (!robotsAllow(robotRules, pageUrl)) {
      robotsBlocked++;
      errors.push(`robots.txt disallow: ${pageUrl}`);
      continue;
    }

    if (await isAuthWalled(pageUrl)) {
      authWalled++;
      errors.push(`auth-walled: ${pageUrl}`);
      continue;
    }

    const detection = await scan(pageUrl);
    const links = extractLinksFromHtml(detection /* with html cached in detection */, pageUrl);

    pages.push({
      ...detection,
      depth,
      linksFound: links,
    });

    // Estimate tokens used (rough: 1 char ≈ 0.25 token for English)
    tokensUsed += estimatePageTokens(detection);

    // Enqueue children at depth+1
    if (depth < maxDepth) {
      for (const link of links) {
        if (!visited.has(link)) queue.push({ url: link, depth: depth + 1 });
      }
    }
  }

  return {
    url,
    runId,
    pages,
    errors,
    stats: {
      pagesScanned: pages.length,
      pagesAuthWalled: authWalled,
      pagesRobotsBlocked: robotsBlocked,
      totalLlmTokensUsed: tokensUsed,
      durationMs: Date.now() - start,
    },
    crawledAt: new Date().toISOString(),
  };
}

// --- Helpers (~150 LOC across these) ---
// fetchAndParseRobots(url, userAgent) → RobotRules
// discoverSeeds(url, rules) → string[]   (sitemap.xml first, BFS fallback)
// robotsAllow(rules, url) → boolean
// isAuthWalled(url) → boolean            (HEAD request; 401/403/302-to-login-pattern)
// extractLinksFromHtml(detection, base) → string[]   (filter same-origin, dedupe)
// estimatePageTokens(detection) → number
// sha256(s) → string
```

### 5.2 New API endpoint — `POST /api/v1/crawl`

```ts
// In apps/api/src/routes.ts (extend, don't replace v1/scan)
app.post('/api/v1/crawl', async (c) => {
  const body = await c.req.json() as { url: string; opts?: CrawlOpts };
  // Auth + quota check (reuses existing middleware)
  const result = await crawl(body.url, body.opts);
  // Persist to webmcp.crawls table (additive migration)
  return c.json(result);
});
```

### 5.3 New SQL — Migration `20260622000001_v03_crawler.sql`

```sql
CREATE TABLE IF NOT EXISTS webmcp.crawls (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL REFERENCES webmcp.users(id),
  run_id        text UNIQUE NOT NULL,           -- sha256(url + timestamp)
  url           text NOT NULL,
  pages_count   int NOT NULL,
  errors_count  int NOT NULL,
  stats_json    jsonb NOT NULL,
  pages_json    jsonb NOT NULL,                 -- array of PageScan
  created_at    timestamptz DEFAULT now()
);
CREATE INDEX webmcp_crawls_user_idx ON webmcp.crawls(user_id, created_at DESC);
```

### 5.4 CLI extension — `npx web3-webmcp crawl <url>`

Add to `packages/cli/src/index.ts`:
```bash
npx web3-webmcp crawl https://example.com
# → POSTs /api/v1/crawl
# → prints CrawlResult summary
# → optionally writes to ./crawl-result.json
```

## 6. Release planning

| Phase | Days | Tasks |
|---|---|---|
| 1 | Jun 22-23 | T-001..T-003 — crawler.ts skeleton + sitemap parser + robots.txt parser |
| 2 | Jun 24-25 | T-004..T-006 — link-graph BFS + bounds enforcement + auth-wall detection |
| 3 | Jun 26-27 | T-007..T-009 — per-page scan() invocation + 8 unit tests |
| 4 | Jun 28-29 | T-010..T-011 — `/api/v1/crawl` endpoint + CLI command + Migration |
| 5 | Jun 30 | T-012 — Sprint 1 retro + Day-9 ship-gate |

## 7. Acceptance criteria

| # | Criterion | Verified by |
|---|---|---|
| AC1 | `crawl(url)` returns `CrawlResult` shape with all required fields | unit test |
| AC2 | sitemap.xml respected when present | unit test with fixture |
| AC3 | robots.txt Disallow rules respected | unit test with fixture |
| AC4 | BFS fallback when no sitemap.xml | unit test with mock site |
| AC5 | Depth/page/token bounds enforced | unit test with limits |
| AC6 | Auth-walled pages skipped + logged in errors[] | unit test |
| AC7 | Idempotent: same `(url, runId)` returns cached result | DB integration test |
| AC8 | `./run.sh smoke-7-crawl` includes 1 multi-page crawl test | smoke gate |
| AC9 | Existing 85/85 v0.2 tests still pass (regression) | `npm test` |
| AC10 | TypeScript zero errors after changes | `npx tsc --noEmit` |

## 8. Implementation tasks (T-001..T-012)

| ID | Task | File | LOC | Hours | Deps |
|---|---|---|---|---|---|
| T-001 | `crawler.ts` skeleton + types + crawl() signature | new file `packages/scanner/src/crawler.ts` | +80 | 1.5h | – |
| T-002 | `fetchAndParseRobots()` + `robotsAllow()` helpers | extend crawler.ts | +60 | 1.5h | T-001 |
| T-003 | `discoverSeeds()` (sitemap.xml parser → fallback BFS) | extend crawler.ts | +50 | 2h | T-001 |
| T-004 | BFS queue + visited-set + bounds enforcement | extend crawler.ts | +70 | 2h | T-001 |
| T-005 | `extractLinksFromHtml()` + same-origin filter + dedup | extend crawler.ts | +40 | 1h | T-001 |
| T-006 | `isAuthWalled()` (HEAD probe + redirect-to-login pattern detection) | extend crawler.ts | +50 | 1.5h | T-001 |
| T-007 | Per-page scan() invocation + token estimation + error stats | extend crawler.ts | +30 | 1h | T-001..T-006 |
| T-008 | 8 unit tests (sitemap / robots / depth / breadth / token-bound / auth-wall / idempotency / error stats) | new file `packages/scanner/src/crawler.test.ts` | +200 | 4h | T-007 |
| T-009 | `POST /api/v1/crawl` endpoint + auth + quota check | extend `apps/api/src/routes.ts` | +50 | 1h | T-007 |
| T-010 | Migration `20260622000001_v03_crawler.sql` + persistence in route | new migration + extend route | +40 | 1h | T-009 |
| T-011 | `npx web3-webmcp crawl <url>` CLI command | extend `packages/cli/src/index.ts` | +60 | 1h | T-009 |
| T-012 | Sprint 1 retro + Day-9 ship-gate validation | runbook | – | 0.5h | T-001..T-011 |

**Total PRD-A1: ~730 LOC (incl. 200 LOC tests) · 18h**

## 9. Out of scope (for A1)

- JS-rendered SPA crawling (defer to optional Cloudflare `/crawl` fallback in Sprint 2 if needed)
- Headless browser path (no Playwright per AGENTS.md anti-pattern list)
- Per-page deduplication of identical content (Sprint 2 Synthesizer handles this)
- Workflow extraction (Sprint 2 PRD-A2)
- Agent-guidance emit (Sprint 3 PRD-A3)
- Cross-domain crawling (always same-origin; subdomain support deferred)

## 10. Pre-mortem — PRD-A1 risks

| Risk | Likelihood | Mitigation |
|---|---|---|
| Sites block our crawler via Cloudflare | 35% | User-Agent rotation; respect rate limit; fall back to Cloudflare `/crawl` (paid; user opt-in) |
| sitemap.xml has 10K+ URLs causing OOM | 15% | `maxPages=20` cap + `maxDepth=2` cap; queue-based BFS prevents loading all URLs |
| Auth-detection false positive blocks legitimate pages | 25% | Conservative heuristic (only HTTP 401/403 + Location-header-to-`/login`); else proceed; log all skips |
| Per-page LLM cost stacks to >$0.50/site | 20% | `maxTokens=50K` budget; LLM call is 1 per crawl (synthesizer), not per page (page-level uses static-fetch detectors only) |
| Race condition between concurrent crawls of same URL | 15% | Idempotent on `runId`; concurrent crawls each get separate runId; DB unique-on-runId enforces |

## 11. Day-30 KPIs (PRD-A1 specific)

| KPI | Day-30 |
|---|---|
| URLs crawled via `/api/v1/crawl` | 50 |
| Avg pages/crawl | 8 |
| robots.txt-blocked URLs (logged correctly) | ≥5 |
| Auth-walled pages skipped (logged correctly) | ≥10 |
| Crawler p95 latency for 10-page crawl | ≤8s |
| Re-crawl idempotency cache hits | ≥10 |
