# 05 · PRD-L3 — Corpus Diversification + Provenance-Validated LLM Translation

> **Mini-Sprint Day 3-4 · 12h core engineering · Closes Cause F + cross-cutting (A) for non-web3 sites**
> **Net new**: extends `packages/scanner/src/analyze.ts` from ~180 → ~400 LOC + 4 unit tests

## 1. Problem

`compressCorpus()` (analyze.ts:107-130) builds a generic compressed string with 5 sections (forms / links / jsonLd / metas / bundles) using regex extraction. For SPAs all 5 sections are sparse → the LLM gets near-identical input across sites → returns near-identical (often empty) output.

Plus the LLM has no provenance check: when it hallucinates a tool name that doesn't exist on the site, the result is accepted as-is. v0.2's `isValidPrimitive` only checks shape, not whether the tool actually appears in the HTML.

Two related fixes needed:
- **L3.A corpus diversification** — replace generic compressCorpus with `DomFeatures + WebMCPCalls`-aware compression that produces uniquely-shaped output per site
- **L3.B provenance-validated translation** — every emitted tool must reference an actual extracted signal (form action / button text / WebMCP call name / table column / JSON-LD itemtype)

## 2. Objective

Extend `packages/scanner/src/analyze.ts` to:

- Accept `DomFeatures` (from L1) + `WebMCPCall[]` (from L2) as additional inputs
- Build a per-site corpus with 8 sections (Site / Structure / Navigation / Forms / Buttons / WebMCP / Tables / Bundles)
- Update SYSTEM_PROMPT to instruct the LLM to emit `source` + `sourceEvidence` per tool
- Validate every emitted tool's provenance against actual extracted signals
- Drop hallucinated tools (where source/evidence don't match)

Measurable: by Day 5 → smoke `./run.sh smoke-7-different` asserts "7 sites produce 7 syntactically-different `genericTools` arrays" (each output unique vs the others).

## 3. Target segments

- **AI integrators** consuming v0.3 emit — get tools that actually exist on the site, not LLM hallucinations
- **Solo dev publishers** — see meaningful detection results per site
- **Compliance reviewers** — every tool has provenance for audit

## 4. Value propositions

- **Per-site signal**: dramatically different compressed corpus across sites
- **No hallucination**: every emitted tool has provenance trace to actual DOM/WebMCP signal
- **Priority order**: existing-WebMCP > form-action > button > navigation > table > structured-data > bundle-pattern (highest confidence first)
- **Forward-compatible**: emit shape extends v0.2 `GenericToolPrimitive` with optional fields; v0.2 consumers keep working

## 5. Solution

### 5.1 Updated `compressCorpus()` (analyze.ts)

```ts
import type { DomFeatures } from './dom-parser.js';
import type { WebMCPCall } from './webmcp-detector.js';

export interface AnalyzeInput {
  url: string;
  html: string;
  scriptBundleSamples: string[];
  domFeatures: DomFeatures;     // NEW from L1
  webMCPCalls: WebMCPCall[];    // NEW from L2
}

const MAX_INPUT_CHARS = 16_000;  // bumped from 12K — diversified corpus needs more space

function compressCorpus(input: AnalyzeInput): string {
  const { domFeatures: dom, webMCPCalls: webmcp } = input;
  const chunks: string[] = [];

  // 1. Site identity (unique per site even for SPAs)
  chunks.push(
    `## Site\n` +
    `url: ${input.url}\n` +
    `title: ${dom.title || '(none)'}\n` +
    (dom.description ? `description: ${dom.description}\n` : '') +
    (dom.ogType ? `ogType: ${dom.ogType}\n` : '')
  );

  // 2. Semantic shape (different per site)
  const semantic = Object.entries(dom.semanticElements)
    .filter(([_, n]) => n > 0)
    .map(([k, n]) => `${k}: ${n}`)
    .join(', ');
  if (semantic) chunks.push(`## Structure\n${semantic}`);

  // 3. Existing WebMCP — HIGHEST PRIORITY (extend, don't rebuild)
  if (webmcp.length) {
    chunks.push(
      `## Existing WebMCP (preserve byte-identical; do NOT recreate)\n` +
      webmcp.map((w) => `- ${w.source}::${w.name}${w.description ? ` — ${w.description}` : ''}${w.hasInputSchema ? ' [has-schema]' : ''}`).join('\n')
    );
  }

  // 4. Forms (HTTP-callable; high confidence)
  if (dom.forms.length) {
    chunks.push(
      `## Forms (HTTP-callable)\n` +
      dom.forms.slice(0, 10).map((f) =>
        `- ${f.method ?? 'GET'} ${f.action ?? '?'} (fields: ${f.fields.map((x) => `${x.name}:${x.type}${x.required ? '!' : ''}`).join(', ')})`
      ).join('\n')
    );
  }

  // 5. Buttons with action hints
  const actionableButtons = dom.buttons.filter((b) => b.dataAction || b.onClick || b.ariaLabel);
  if (actionableButtons.length) {
    chunks.push(
      `## Buttons (with action hints)\n` +
      actionableButtons.slice(0, 15).map((b) =>
        `- [${b.text}]${b.dataAction ? ` data-action="${b.dataAction}"` : ''}${b.ariaLabel ? ` aria-label="${b.ariaLabel}"` : ''}`
      ).join('\n')
    );
  }

  // 6. Navigation (internal links)
  const internalLinks = dom.links.filter((l) => l.isInternal);
  if (internalLinks.length) {
    chunks.push(
      `## Navigation\n` +
      internalLinks.slice(0, 20).map((l) => `- ${l.href} :: ${l.text}${l.ariaLabel ? ` [${l.ariaLabel}]` : ''}`).join('\n')
    );
  }

  // 7. Tables (data surfaces)
  if (dom.tables.length) {
    chunks.push(
      `## Tables\n` +
      dom.tables.slice(0, 5).map((t) => `- ${t.caption ?? '(unnamed)'}: cols=[${t.columns.join(', ')}] rows=${t.rowCount}`).join('\n')
    );
  }

  // 8. Structured data (JSON-LD + microdata)
  if (dom.jsonLd.length || dom.microdata.length) {
    const summary = JSON.stringify([...dom.jsonLd, ...dom.microdata]).slice(0, 1500);
    chunks.push(`## Structured Data\n${summary}`);
  }

  // 9. Inputs outside form (controlled-component React)
  if (dom.inputsOutsideForm.length) {
    chunks.push(
      `## Inputs (outside <form>)\n` +
      dom.inputsOutsideForm.slice(0, 10).map((i) => `- ${i.name}:${i.type}`).join('\n')
    );
  }

  // 10. Bundle samples (lowest priority, last; LLM uses for fallback pattern detection)
  if (input.scriptBundleSamples.length) {
    chunks.push(
      `## Bundles (sampled)\n` +
      input.scriptBundleSamples.map((s) => s.slice(0, 1500)).join('\n---\n')
    );
  }

  return chunks.join('\n\n').slice(0, MAX_INPUT_CHARS);
}
```

### 5.2 Updated SYSTEM_PROMPT

```ts
const SYSTEM_PROMPT = `You are a WebMCP tool extractor.

Given a website's structured features (DOM elements + existing WebMCP calls + navigation + forms + tables + bundle samples), return a JSON array of tool primitives an agent can invoke.

INPUT FEATURES (in priority order):
- ## Existing WebMCP — tools the site already declared (PRESERVE byte-identical; do NOT recreate)
- ## Forms — HTTP-callable forms with field schemas
- ## Buttons — interactive surfaces with data-action / aria-label hints
- ## Navigation — internal links the agent can route to
- ## Tables — data surfaces (emit a "list-X" tool per table where X is the domain)
- ## Structured Data — JSON-LD + microdata (emit "get-X" tools per @type)
- ## Inputs (outside <form>) — modern React forms
- ## Bundles — sampled JS for fallback pattern detection

OUTPUT each primitive MUST have:
  - name: kebab-case, prefixed by category (e.g. "search-articles", "submit-story", "list-products")
  - description: one sentence written for an agent
  - inputSchema: JSON Schema draft-07 with required[] populated
  - outputSchema: optional but encouraged
  - semantics: "read" | "write" | "compute"
  - call: { method, urlTemplate, bodyTemplate? } — or omit for client-side-only tools
  - source: "existing-webmcp" | "form" | "button" | "navigation" | "table" | "structured-data" | "bundle-pattern"
  - sourceEvidence: short snippet (≤80 chars) showing where it came from. MUST match an actual signal from the input.
  - confidence: 0..1 (priority order: existing-webmcp 1.0 / form 0.95 / button 0.85 / navigation 0.7 / table 0.6 / structured-data 0.6 / bundle-pattern 0.4)
  - proposedPrice: { priceMicroUsdc: 0 | 1000 | 10000 | 100000, chainId?: 8453 }
    (1000 = $0.001, 10000 = $0.01; default 0 for read tools, 1000 for write/compute)

PROVENANCE RULES (binding — output dropped if violated):
  1. existing-webmcp: name MUST match an entry in ## Existing WebMCP exactly
  2. form: sourceEvidence MUST contain the form's action URL or method
  3. button: sourceEvidence MUST contain the button's text or aria-label
  4. navigation: sourceEvidence MUST contain a link href from ## Navigation
  5. table: sourceEvidence MUST contain a column name from ## Tables
  6. structured-data: sourceEvidence MUST contain a @type from ## Structured Data
  7. bundle-pattern: lowest confidence; sourceEvidence describes the pattern matched

Output 0-15 tools per page. Quality > quantity. Return ONLY a JSON array, no markdown fences.`;
```

### 5.3 Provenance validator

```ts
function isValidPrimitive(
  x: unknown,
  dom: DomFeatures,
  webmcp: WebMCPCall[],
): x is GenericToolPrimitive {
  if (!x || typeof x !== 'object') return false;
  const o = x as Record<string, unknown>;

  // Existing shape checks (unchanged from v0.2)
  if (typeof o.name !== 'string') return false;
  if (!/^[a-z][a-z0-9-]*(?:[.-][a-z0-9-]+)*$/i.test(o.name)) return false;
  if (typeof o.description !== 'string') return false;
  if (typeof o.inputSchema !== 'object' || o.inputSchema === null) return false;
  if (!['read', 'write', 'compute'].includes(o.semantics as string)) return false;
  if (typeof o.confidence !== 'number') return false;

  // NEW v0.2.5 — source must be set
  const source = o.source as string;
  if (!['existing-webmcp', 'form', 'button', 'navigation', 'table', 'structured-data', 'bundle-pattern'].includes(source)) {
    return false;
  }

  // NEW v0.2.5 — provenance must match actual extracted signal
  const evidence = String(o.sourceEvidence ?? '').toLowerCase();
  switch (source) {
    case 'existing-webmcp':
      // name must match an existing WebMCPCall
      return webmcp.some((w) => w.name === o.name);
    case 'form': {
      // evidence must contain a form's action URL or method
      const formStrings = dom.forms.flatMap((f) => [f.action ?? '', f.method ?? '']).filter(Boolean).map((s) => s.toLowerCase());
      return formStrings.some((s) => evidence.includes(s));
    }
    case 'button': {
      const buttonStrings = dom.buttons.flatMap((b) => [b.text, b.ariaLabel ?? '', b.dataAction ?? '']).filter(Boolean).map((s) => s.toLowerCase());
      return buttonStrings.some((s) => evidence.includes(s));
    }
    case 'navigation': {
      const linkStrings = dom.links.filter((l) => l.isInternal).flatMap((l) => [l.href, l.text]).map((s) => s.toLowerCase());
      return linkStrings.some((s) => evidence.includes(s));
    }
    case 'table': {
      const tableStrings = dom.tables.flatMap((t) => [t.caption ?? '', ...t.columns]).filter(Boolean).map((s) => s.toLowerCase());
      return tableStrings.some((s) => evidence.includes(s));
    }
    case 'structured-data': {
      const sdStrings = [...dom.jsonLd, ...dom.microdata]
        .map((sd) => JSON.stringify(sd).toLowerCase());
      return sdStrings.some((s) => s.includes(evidence) || evidence.includes(s.slice(0, 50)));
    }
    case 'bundle-pattern':
      // lowest confidence; trust the LLM but mark
      return Number(o.confidence) <= 0.5;
    default:
      return false;
  }
}
```

### 5.4 Updated `analyze()` signature

```ts
export async function analyze(input: AnalyzeInput, provider?: LlmProvider | null): Promise<GenericToolPrimitive[]> {
  const llm = provider ?? getLlmProvider();
  if (!llm) {
    // NEW: fallback path — emit deterministic tools from L1+L2 even without LLM
    return synthesizeWithoutLlm(input.domFeatures, input.webMCPCalls);
  }
  const compressed = compressCorpus(input);
  const userMessage = `URL: ${input.url}\n\n--- Compressed corpus ---\n${compressed}`;
  return parseWithRetry(llm, userMessage, input.domFeatures, input.webMCPCalls);
}
```

### 5.5 Fallback `synthesizeWithoutLlm()` — deterministic tool emit when LLM unavailable

```ts
function synthesizeWithoutLlm(dom: DomFeatures, webmcp: WebMCPCall[]): GenericToolPrimitive[] {
  const out: GenericToolPrimitive[] = [];

  // 1. Existing WebMCP — preserve all
  for (const w of webmcp) {
    out.push({
      name: w.name,
      description: w.description ?? `${w.source} WebMCP tool`,
      inputSchema: { type: 'object', properties: {}, required: [] },
      semantics: 'compute',
      source: 'existing-webmcp',
      sourceEvidence: w.evidence,
      confidence: 1.0,
      proposedPrice: { priceMicroUsdc: 0 },
    });
  }

  // 2. Forms → tools (one per form)
  for (const f of dom.forms.slice(0, 10)) {
    const verb = (f.method ?? 'GET').toLowerCase() === 'get' ? 'search' : 'submit';
    const name = `${verb}-${slugFromAction(f.action ?? f.id ?? 'form')}`;
    out.push({
      name,
      description: `${verb.charAt(0).toUpperCase() + verb.slice(1)} via ${f.method ?? 'GET'} ${f.action ?? ''}`,
      inputSchema: {
        type: 'object',
        properties: Object.fromEntries(f.fields.map((x) => [x.name, { type: 'string', description: x.placeholder ?? '' }])),
        required: f.fields.filter((x) => x.required).map((x) => x.name),
      },
      semantics: f.method === 'GET' ? 'read' : 'write',
      call: f.action ? { method: f.method ?? 'GET', urlTemplate: f.action } : undefined,
      source: 'form',
      sourceEvidence: `${f.method} ${f.action ?? ''}`.slice(0, 80),
      confidence: 0.95,
      proposedPrice: { priceMicroUsdc: f.method === 'GET' ? 0 : 1000 },
    });
  }

  // 3. Tables → list tools
  for (const t of dom.tables.slice(0, 3)) {
    if (!t.columns.length) continue;
    const name = `list-${slugFromAction(t.caption ?? t.columns[0]!)}`;
    out.push({
      name,
      description: `List items from table with columns ${t.columns.join(', ')}`,
      inputSchema: { type: 'object', properties: {}, required: [] },
      outputSchema: { type: 'array', items: { type: 'object', properties: Object.fromEntries(t.columns.map((c) => [c, { type: 'string' }])) } },
      semantics: 'read',
      source: 'table',
      sourceEvidence: `table[${t.columns.slice(0, 3).join(',')}]`.slice(0, 80),
      confidence: 0.7,
      proposedPrice: { priceMicroUsdc: 0 },
    });
  }

  // 4. Buttons with data-action → action tools
  for (const b of dom.buttons.filter((b) => b.dataAction).slice(0, 5)) {
    out.push({
      name: b.dataAction!,
      description: `Action triggered by button "${b.text}"${b.ariaLabel ? ` (${b.ariaLabel})` : ''}`,
      inputSchema: { type: 'object', properties: {}, required: [] },
      semantics: 'write',
      source: 'button',
      sourceEvidence: `[${b.text}]`.slice(0, 80),
      confidence: 0.85,
      proposedPrice: { priceMicroUsdc: 1000 },
    });
  }

  return out;
}

function slugFromAction(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32) || 'unnamed';
}
```

### 5.6 Wire into `scan()`

`packages/scanner/src/index.ts` already wires `domFeatures` (L1) + `webMCPCalls` (L2) — pass them through to analyze:

```ts
analyze({
  url, html,
  scriptBundleSamples: bundles.filter((b) => b.length > 0),
  domFeatures,        // L1
  webMCPCalls,        // L2
}).catch(() => synthesizeWithoutLlm(domFeatures, webMCPCalls)),  // fallback even if LLM throws
```

## 6. Acceptance criteria

| # | Criterion | Verified by |
|---|---|---|
| AC1 | `compressCorpus()` produces dramatically different output for HN vs Wikipedia vs example.com | unit test asserting string-diff |
| AC2 | LLM-emitted tool with `source: 'form'` + nonexistent action gets DROPPED | unit test |
| AC3 | LLM-emitted tool with `source: 'existing-webmcp'` and matching name PASSES validation | unit test |
| AC4 | Fallback `synthesizeWithoutLlm` emits ≥3 tools for HN fixture (search-form + list-stories table) | unit test |
| AC5 | Fallback emits 0 tools for example.com fixture (no forms / no tables / no buttons) | unit test |
| AC6 | Smoke `./run.sh smoke-7-different`: 7 sites produce 7 syntactically-different `genericTools` arrays | new smoke gate |
| AC7 | Existing 85/85 v0.2 tests still pass | regression |
| AC8 | TypeScript zero errors | `npx tsc --noEmit` |

## 7. Implementation tasks (T-011..T-015)

| ID | Task | File | LOC | Hours |
|---|---|---|---|---|
| T-011 | Extend `AnalyzeInput` with `domFeatures` + `webMCPCalls`; update `compressCorpus` | `packages/scanner/src/analyze.ts` | +90 | 2.5h |
| T-012 | Locked `SYSTEM_PROMPT` v0.2.5 + `parseWithRetry` accepting dom/webmcp args | extend analyze.ts | +30 | 1h |
| T-013 | `isValidPrimitive` provenance validator (7 source types) | extend analyze.ts | +90 | 2.5h |
| T-014 | `synthesizeWithoutLlm()` fallback (forms + tables + buttons + existing-webmcp) | extend analyze.ts | +120 | 3h |
| T-015 | 4 unit tests (corpus-diversification / provenance-pass / provenance-drop / fallback-deterministic) | extend `analyze.test.ts` | +180 | 3h |

**PRD-L3 total: 5 tasks · ~510 LOC · 12h** at Day 3-4 of mini-sprint.

## 8. Out of scope

- Multi-LLM routing (single provider per scan; v0.2 LlmProvider unchanged)
- Token-budget tracking per call (defer to v0.2.6)
- Tool semantic dedup across pages (that's v0.3 PRD-A2 synthesizer)
- Vietnamese / multi-language briefings (v0.4)

## 9. Pre-mortem (PRD-L3 specific)

| Risk | Likelihood | Mitigation |
|---|---|---|
| LLM ignores SYSTEM_PROMPT and skips `source` field | 30% | Provenance validator drops tools without `source` field; retry with stricter prompt addendum |
| Provenance validator too strict, drops legitimate LLM output | 35% | Lowercase-substring match (not exact); evidence has 80-char window; smoke test on 7 sites |
| Bundle-pattern source allows hallucinations through | 25% | Cap confidence at 0.5 for bundle-pattern; UI shows confidence prominently |
| Fallback `synthesizeWithoutLlm` produces too-generic tools | 30% | Test against 7-site smoke; tune slug + name prefixes; v0.2.6 adds richer fallback |
| 16K char cap hit on rich sites with many forms+tables | 20% | Sections are bounded by MAX_* slices in compressCorpus; budget never exceeded |

## 10. Day-30 KPIs (PRD-L3 specific)

| KPI | Day-30 |
|---|---|
| Sites with `genericTools.length > 0` (any path) | ≥80% (vs ~5% today) |
| Provenance validator drop rate (LLM hallucinations caught) | 5-15% (healthy) |
| Smoke `./run.sh smoke-7-different` passing | 7/7 |
| Avg `genericTools.length` per site | 3-8 |
| Fallback path firings (LLM unavailable) | <5% (most users have LLM_PROVIDER set) |

## 11. The composition with v0.3 PRD-A1 / A2 / A3

When v0.3 ships (Sprint 1-3 starting Jul 1), the per-page output from `scan()` now includes:

```ts
{
  url: "/products",
  primitives: [...15 web3 detectors],
  walletAdapter: "...",
  chains: [...],
  domFeatures: { ... },              // L1
  webMCPCalls: [...],                // L2
  genericTools: [                    // L3 (provenance-validated)
    { name: "search-products", source: "form", sourceEvidence: "GET /search", confidence: 0.95 },
    { name: "filter-products", source: "button", sourceEvidence: "[Filter]", confidence: 0.85 },
    { name: "list-products", source: "table", sourceEvidence: "table[products]", confidence: 0.70 }
  ]
}
```

The v0.3 PRD-A2 synthesizer then dedupes tools across pages + extracts workflows + builds the agent-briefing. The v0.3 PRD-A3 emit produces the 7-artifact bundle. Both work because L1+L2+L3 ensure each page's output is truly per-site different.

**v0.2.5 unblocks v0.3 from shipping the same-looking-results bug at multi-page scale.**
