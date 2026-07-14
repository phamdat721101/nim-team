# 05 · PRD-A2 — Site-Graph Synthesizer

> **Sprint 2 · Jul 1-10 · 22h core engineering · Gstack lift F3 +1 (workflow synthesis)**
> **Closes**: "v0.2 emits flat tool list; agents can't reason about multi-step site goals"
> **Flag**: `FEATURE_V03_SYNTHESIZE` (inherits master `FEATURE_V03_CRAWL`)
> **Net new**: `packages/scanner/src/synthesize.ts` (~250 LOC) + 6 unit tests

## 1. Problem

After PRD-A1 ships, we have `CrawlResult { pages: PageScan[] }` — a list of per-page scans, each with its own tools[]. But the v0.2 emit path takes one `DetectionResult` and produces a flat manifest. If we just concatenate per-page tools, we get:

- **Duplicate tools** (e.g., "search" appears on every page)
- **No multi-step understanding** (e.g., "browse products → filter → add-to-cart → checkout" is just 4 unrelated tools)
- **No decision support** (agent can't reason "if user wants to buy, do X then Y then Z")
- **No site-level context** (agent has no briefing on what the site IS)

The user's request says: *"translate to agent structure that can be used to guide agent to work with specific site."* This is the synthesis layer.

## 2. Objective

Ship `packages/scanner/src/synthesize.ts` exporting `synthesize(crawlResult, opts)` that:

- Deduplicates same-tool-across-pages (cross-page tool unification)
- Extracts multi-step workflows from page transition patterns + tool semantics
- Synthesizes a decision tree mapping user intent → tool sequence
- Produces `SiteGraph { pages, tools, workflows, decisions, briefing }`
- Pure function (deterministic given same input + same LlmProvider)
- LLM call is ONE — combined corpus → ALL synthesis output (cost-optimal)

Measurable: by Day 19 → 1 worked example with ≥1 workflow + ≥3 decision-tree branches + 1 agent-briefing extracted.

## 3. Target segments

- **Workflow-heavy sites** (e-commerce, marketplaces, multi-step DeFi): primary beneficiary
- **Content + catalog sites** (RWA, NFT marketplaces): decision-tree differentiates them
- **Agent integrators**: workflows.json drops directly into LangGraph / Claude Skills as planning input

## 4. Value propositions

- **One LLM call per crawl** — not one per page (cost: ~$0.10-0.20/site)
- **Workflows are the planning primitive** — agents can execute multi-step goals without re-prompting
- **Decision tree is the routing primitive** — agents can pick the right workflow based on user intent
- **Agent-briefing is the in-context primitive** — single 4K-token blob loads the agent's understanding of the site
- **Pure function** — same crawl → same synthesis (testable, cacheable, deterministic)

## 5. Solution

### 5.1 New module — `packages/scanner/src/synthesize.ts` (~250 LOC)

```ts
/**
 * Site-graph synthesizer — v0.3 PRD-A2.
 *
 * Takes a CrawlResult (multi-page scan output) and synthesizes:
 *   - Dedup'd tool catalog (cross-page same-tool unified)
 *   - Multi-step workflows (e.g., browse → filter → cart → checkout)
 *   - Decision tree mapping user intent → tool sequence
 *   - Natural-language agent-briefing (≤4K tokens)
 *
 * SOLID: SRP — synthesis only. Pure function. Single LLM call.
 * DIP: LlmProvider injected via opts (defaults to existing getLlmProvider()).
 * No I/O, no DB.
 */

import type { CrawlResult, PageScan } from './crawler.js';
import type { LlmProvider, JSONSchema } from '@webmcp/shared';
import { getLlmProvider } from '@webmcp/shared';

export interface ToolEntry {
  name: string;                 // unified across pages (e.g., "search-products")
  description: string;
  inputSchema: JSONSchema;
  outputSchema?: JSONSchema;
  semantics: 'read' | 'write' | 'compute';
  call?: { method: 'GET' | 'POST'; urlTemplate: string };
  appearsOnPages: string[];     // [page1.url, page2.url, ...] for provenance
  proposedPrice?: { priceMicroUsdc: number; chainId?: number };
  confidence: number;
}

export interface Workflow {
  name: string;                 // kebab-case, agent-friendly
  description: string;
  steps: { page: string; tool: string; rationale: string }[];
  triggerIntent: string;        // natural-language description of when this workflow applies
  estimatedDurationSeconds?: number;
}

export interface DecisionBranch {
  if: string;                   // e.g., "user wants to buy"
  then: string[];               // workflow.name OR tool.name sequence
  rationale: string;
}

export interface SiteGraph {
  url: string;
  runId: string;
  crawledAt: string;
  pages: { url: string; title: string; depth: number }[];
  tools: ToolEntry[];
  workflows: Workflow[];
  decisions: DecisionBranch[];
  briefing: string;             // ≤4K tokens markdown
  stats: {
    pagesCount: number;
    toolsCount: number;
    workflowsCount: number;
    llmTokensUsed: number;
  };
}

export interface SynthesizeOpts {
  llmProvider?: LlmProvider | null;
  maxBriefingTokens?: number;   // default 4000
}

export async function synthesize(
  crawlResult: CrawlResult,
  opts: SynthesizeOpts = {},
): Promise<SiteGraph> {
  const llm = opts.llmProvider ?? getLlmProvider();
  if (!llm) {
    // Fallback: flat tool list, no workflows, no decisions, briefing = "LLM unavailable"
    return fallbackSiteGraph(crawlResult);
  }

  // 1. Dedup tools across pages (same name + same call.urlTemplate = same tool)
  const dedupedTools = dedupTools(crawlResult.pages);

  // 2. Build the synthesis prompt
  const prompt = buildSynthesisPrompt(crawlResult, dedupedTools);

  // 3. ONE LLM call → returns workflows + decisions + briefing
  const synthOutput = await llm.complete({
    system: SYNTHESIS_SYSTEM_PROMPT,
    user: prompt,
    maxTokens: 8192,
    temperature: 0.2,
  });

  const parsed = parseSynthesisOutput(synthOutput);

  // 4. Compose final SiteGraph
  return {
    url: crawlResult.url,
    runId: crawlResult.runId,
    crawledAt: crawlResult.crawledAt,
    pages: crawlResult.pages.map((p) => ({ url: p.url, title: extractTitle(p), depth: p.depth })),
    tools: dedupedTools,
    workflows: parsed.workflows,
    decisions: parsed.decisions,
    briefing: parsed.briefing,
    stats: {
      pagesCount: crawlResult.pages.length,
      toolsCount: dedupedTools.length,
      workflowsCount: parsed.workflows.length,
      llmTokensUsed: estimateTokens(synthOutput),
    },
  };
}

// --- Helpers (~150 LOC across these) ---
function dedupTools(pages: PageScan[]): ToolEntry[] { /* ... */ }
function buildSynthesisPrompt(crawl: CrawlResult, tools: ToolEntry[]): string { /* ... */ }
function parseSynthesisOutput(raw: string): { workflows: Workflow[]; decisions: DecisionBranch[]; briefing: string } { /* ... */ }
function extractTitle(page: PageScan): string { /* ... */ }
function estimateTokens(s: string): number { /* ... */ }
function fallbackSiteGraph(crawl: CrawlResult): SiteGraph { /* ... */ }
```

### 5.2 Synthesis system prompt (locked, deterministic)

```
You are a Site Graph Synthesizer. Given a multi-page crawl of a website (page summaries +
deduplicated tool catalog), produce three artifacts:

1. WORKFLOWS — multi-step sequences agents can execute to accomplish user goals
2. DECISIONS — branches mapping user intent to workflow/tool sequences
3. BRIEFING — ≤4K-token markdown summary an agent loads as in-context guidance

For workflows:
  - Identify multi-step user goals (e.g., "search → filter → buy", "lend → withdraw")
  - Each workflow has 2-5 steps
  - Each step references a specific page + tool + rationale
  - Output 1-5 workflows; quality > quantity

For decisions:
  - Cover the top 3-5 user intents
  - Each decision branches to either a workflow.name or a tool sequence
  - Format: { if: "user wants X", then: [...], rationale: "..." }

For briefing:
  - Front-load the most useful info (what the site does, key workflows)
  - Required sections: ## Site Purpose / ## Key Workflows / ## Tool Catalog / ## Decision Tree / ## Limitations / ## Trust
  - Hard cap: 4000 tokens (~16,000 chars)
  - Audience: an LLM agent loading this as context for first interaction with the site

Output valid JSON: { workflows: [...], decisions: [...], briefing: "markdown string" }.
NO commentary, NO fences. Start with { and end with }.
```

### 5.3 Dedup logic — `dedupTools()`

```ts
function dedupTools(pages: PageScan[]): ToolEntry[] {
  const map = new Map<string, ToolEntry>();
  for (const page of pages) {
    for (const tool of page.genericTools) {
      const key = `${tool.name}::${tool.call?.urlTemplate ?? ''}`;
      const existing = map.get(key);
      if (existing) {
        existing.appearsOnPages.push(page.url);
        existing.confidence = Math.max(existing.confidence, tool.confidence);
      } else {
        map.set(key, {
          ...tool,
          appearsOnPages: [page.url],
        });
      }
    }
  }
  return [...map.values()].sort((a, b) => b.confidence - a.confidence);
}
```

### 5.4 New API endpoint — `POST /api/v1/synthesize`

```ts
app.post('/api/v1/synthesize', async (c) => {
  const body = await c.req.json() as { runId: string };
  // Auth + quota check
  // Lookup CrawlResult from webmcp.crawls by runId
  const crawlResult = await getCrawlByRunId(body.runId);
  if (!crawlResult) return c.json({ error: 'crawl_not_found' }, 404);
  const siteGraph = await synthesize(crawlResult);
  // Persist to webmcp.site_graphs (additive migration)
  return c.json(siteGraph);
});
```

### 5.5 Combined endpoint — `POST /api/v1/scan-crawl-synthesize`

For one-shot users: scan + crawl + synthesize in one call. Returns `SiteGraph`.

```ts
app.post('/api/v1/scan-crawl-synthesize', async (c) => {
  const { url, opts } = await c.req.json();
  const crawlResult = await crawl(url, opts?.crawl);
  const siteGraph = await synthesize(crawlResult, opts?.synthesize);
  return c.json(siteGraph);
});
```

## 6. Release planning

| Phase | Days | Tasks |
|---|---|---|
| 1 | Jul 1-3 | T-013..T-015 — synthesize.ts skeleton + dedupTools + types |
| 2 | Jul 4-5 | T-016..T-018 — synthesis system prompt + LLM call + JSON validation |
| 3 | Jul 6-7 | T-019..T-021 — workflows + decisions + briefing parsing + fallback path |
| 4 | Jul 8-9 | T-022..T-024 — 6 unit tests + `/api/v1/synthesize` + combined endpoint |
| 5 | Jul 10 | T-025 — Sprint 2 retro + Day-19 ship-gate |

## 7. Acceptance criteria

| # | Criterion | Verified by |
|---|---|---|
| AC1 | `synthesize(crawl)` returns `SiteGraph` shape | unit test |
| AC2 | Dedup: same tool across 3 pages → 1 entry with `appearsOnPages.length === 3` | unit test |
| AC3 | LLM call returns valid JSON; parse + validate | unit test with mock LLM |
| AC4 | Fallback when LLM unavailable: returns `SiteGraph` with empty workflows/decisions + "LLM unavailable" briefing | unit test |
| AC5 | Briefing respects 4K-token cap | unit test |
| AC6 | Pure function: same crawl + same LlmProvider → same SiteGraph | determinism test |
| AC7 | `/api/v1/synthesize` works end-to-end with persisted CrawlResult | integration test |
| AC8 | `/api/v1/scan-crawl-synthesize` works end-to-end | smoke test |
| AC9 | Existing 85+8 = 93 tests still pass (regression) | `npm test` |

## 8. Implementation tasks (T-013..T-025)

| ID | Task | File | LOC | Hours | Deps |
|---|---|---|---|---|---|
| T-013 | `synthesize.ts` skeleton + types (SiteGraph, ToolEntry, Workflow, DecisionBranch) | new file `packages/scanner/src/synthesize.ts` | +90 | 2h | – |
| T-014 | `dedupTools()` cross-page deduplication helper | extend synthesize.ts | +50 | 1.5h | T-013 |
| T-015 | `extractTitle()` + `estimateTokens()` + `fallbackSiteGraph()` helpers | extend synthesize.ts | +50 | 1.5h | T-013 |
| T-016 | Locked SYNTHESIS_SYSTEM_PROMPT constant + `buildSynthesisPrompt()` | extend synthesize.ts | +60 | 1.5h | T-013 |
| T-017 | `synthesize()` orchestration + LLM call wiring | extend synthesize.ts | +40 | 1.5h | T-014, T-016 |
| T-018 | `parseSynthesisOutput()` JSON parse + schema validation + retry-once | extend synthesize.ts | +60 | 2h | T-017 |
| T-019 | Workflows extraction validation (1-5 workflows, 2-5 steps each, valid tool refs) | extend synthesize.ts | +50 | 1.5h | T-018 |
| T-020 | Decision-tree validation (3-5 branches, valid workflow/tool refs) | extend synthesize.ts | +40 | 1h | T-018 |
| T-021 | Briefing token cap enforcement + format validation (6 required sections) | extend synthesize.ts | +30 | 1h | T-018 |
| T-022 | 6 unit tests (dedup / LLM call / fallback / determinism / token cap / briefing format) | new file `synthesize.test.ts` | +180 | 4h | T-013..T-021 |
| T-023 | `POST /api/v1/synthesize` endpoint + persistence in `webmcp.site_graphs` | extend `apps/api/src/routes.ts` + new migration | +60 | 2h | T-022 |
| T-024 | `POST /api/v1/scan-crawl-synthesize` combined endpoint + CLI command | extend routes + extend cli/index.ts | +80 | 2h | T-023 |
| T-025 | Sprint 2 retro + Day-19 ship-gate validation | runbook | – | 0.5h | T-024 |

**Total PRD-A2: ~830 LOC (incl. 180 LOC tests) · 22h**

## 9. Out of scope (for A2)

- Per-tool semantic clustering beyond exact-match (e.g., "search" vs "find" — defer to LLM dedup if needed)
- Cross-site workflow composition (workflows are per-site only in v0.3)
- Workflow execution simulation / dry-run (defer to PRD-A3 or v0.4)
- Real-time site-graph updates (re-run scan→crawl→synthesize for refresh)
- Multi-language briefing (English only in v0.3; defer Vietnamese to v0.4)

## 10. Pre-mortem — PRD-A2 risks

| Risk | Likelihood | Mitigation |
|---|---|---|
| LLM hallucinates tool references not in catalog | 30% | `parseSynthesisOutput` validates every workflow/decision references a real tool name; rejects + retries once |
| Synthesis cost exceeds budget for large crawls | 20% | Token cap on prompt; truncate per-page summaries to fit; fallback to flat catalog if budget exceeded |
| Workflows extracted are too generic ("browse / view") to be useful | 35% | Minimum-quality filter: workflow with <2 distinct semantic steps is dropped; require triggerIntent uniqueness |
| Briefing exceeds 4K tokens | 25% | Hard cap in prompt + post-parse truncation + warning emitted |
| Determinism breaks (LLM temperature 0.2 still produces variance) | 20% | Test asserts SAME crawl + SAME mock LLM = SAME SiteGraph; production accepts ~5% variance with warning |
| LLM provider unavailable mid-sprint | 15% | Fallback path returns valid SiteGraph (flat tools, "LLM unavailable" briefing); UI shows warning |

## 11. Day-30 KPIs (PRD-A2 specific)

| KPI | Day-30 |
|---|---|
| Synthesize calls succeeded | 50 |
| Avg workflows extracted per site | 1.5 |
| Avg decision branches per site | 4 |
| Briefing within 4K-token cap | 100% |
| LLM tokens per synthesis call (p95) | ≤25K |
| Cost per synthesis (p95) | ≤$0.20 |
| Determinism (same crawl → same SiteGraph rate) | ≥95% |

## 12. The cross-PRD compose moment

After PRD-A2 ships, an internal smoke test demonstrates the full v0.3 path:

```
URL: https://example.com/shop
   ↓ crawl()       8 pages × 200ms = 1.6s
   ↓ synthesize()  1 LLM call × 12s = 12s
   ↓ result: SiteGraph { 8 pages, 12 tools, 2 workflows, 4 decisions, 3K-token briefing }
```

Total: ~14s for full scan→crawl→synthesize on 8-page site. Ready for PRD-A3 to translate into emit artifacts.
