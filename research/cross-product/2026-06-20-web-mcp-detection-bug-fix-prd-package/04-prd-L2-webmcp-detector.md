# 04 · PRD-L2 — `webmcp-detector.ts` (the paradoxical-bug fix)

> **Mini-Sprint Day 2-3 · 8h core engineering · Closes Cause E (the paradoxical bug)**
> **Net new**: `packages/scanner/src/webmcp-detector.ts` (~120 LOC) + 4 unit tests + 1 dep

## 1. Problem

`packages/scanner/src/` has **NO file** detecting `navigator.modelContext.registerTool({...})` or any of the WebMCP API surface. The product's own SDK exposes this primitive (`packages/sdk/src/imperative/register.ts`), yet sites that already implemented WebMCP cannot be detected by the scanner.

**This is the paradoxical bug**: as Chrome 149-156 origin trial activates (Jun 9 2026), more sites will ship `navigator.modelContext.*` calls in production. Our v0.3 emit will re-create from scratch instead of extending what's already there. We can't even tell our SDK is being used in the wild.

## 2. Objective

Ship `packages/scanner/src/webmcp-detector.ts` exporting `detectWebMCP(corpus, html)` that returns `WebMCPCall[]` extracted via 3 mechanisms:

- **L2.A imperative**: regex+JSON-aware extraction of `navigator.modelContext.registerTool({...})` and `navigator.webMCP.registerTool({...})` calls in JS bundles (with optional `acorn` AST fallback)
- **L2.B declarative form**: HTML `<form data-tool-name="..." data-tool-description="...">` per Rachel Lee's talk + Chrome dev docs
- **L2.C script-tag manifest**: `<script type="application/webmcp+json">{...}</script>` (alternative declarative spec)

Pure function. No I/O. Deterministic.

Measurable: by Day 3 → `detectWebMCP(corpus, html)` finds ≥1 call on at least 1 of 7 smoke sites (we'll seed at least 1 fixture with WebMCP calls); zero false positives on non-WebMCP sites.

## 3. Target segments

- **WebMCP-enabled site owners** (post Chrome 149-156 origin trial) — scanner becomes useful for them
- **Pham's own dApps** that may already use the SDK — self-detection
- **AI integrators** — verifying which sites in their corpus are WebMCP-aware

## 4. Value propositions

- **Closes the paradoxical bug**: scanner detects its own primitive
- **Standards-compliant**: matches W3C WebMCP CG draft + Chrome 149-156 origin trial spec
- **Compose, don't replace**: when existing WebMCP detected, v0.3 emit *extends* the manifest instead of rebuilding (no churn for site owners)
- **Foundation for L3 priority order**: existing-WebMCP gets confidence 1.0 (highest in the LLM translation layer)

## 5. Solution

### 5.1 Three detection layers

| # | Layer | Source | Strategy |
|---|---|---|---|
| L2.A | Imperative | JS bundles | regex+JSON-aware extraction; optional `acorn` AST for robustness |
| L2.B | Declarative form | HTML | regex on `<form data-tool-name="...">` |
| L2.C | Script-tag manifest | HTML | regex on `<script type="application/webmcp+json">` + JSON.parse |

### 5.2 New module `packages/scanner/src/webmcp-detector.ts`

```ts
/**
 * WebMCP detector — v0.2.5 PRD-L2.
 *
 * Closes Cause E: the scanner now detects sites that already implement
 * the WebMCP API (imperative `navigator.modelContext.registerTool`,
 * declarative `<form data-tool-name>`, script-tag manifest).
 *
 * Pure function. No I/O. No LLM. Deterministic given same input.
 *
 * SOLID: SRP — WebMCP API detection only. DOM features stay in L1.
 */

import { parse as acornParse } from 'acorn';
import { simple as walkSimple } from 'acorn-walk';

export type WebMCPSource = 'imperative' | 'declarative-form' | 'script-tag';

export interface WebMCPCall {
  name: string;
  description?: string;
  hasInputSchema: boolean;
  source: WebMCPSource;
  evidence: string;            // ≤80 chars showing the matching context
}

const IMPERATIVE_RE = /navigator\.(?:modelContext|webMCP)\.registerTool\s*\(\s*(\{[\s\S]*?\})\s*\)/g;
const DECLARATIVE_FORM_RE = /<form\b[^>]*\bdata-tool-name=["']([^"']+)["'][^>]*>/gi;
const DECLARATIVE_FORM_DESC_RE = /\bdata-tool-description=["']([^"']+)["']/i;
const SCRIPT_TAG_RE = /<script\b[^>]*\btype=["']application\/webmcp\+json["'][^>]*>([\s\S]*?)<\/script>/gi;

const MAX_EVIDENCE_LEN = 80;
const MAX_CALLS = 50;

export function detectWebMCP(corpus: string, html: string): WebMCPCall[] {
  const calls: WebMCPCall[] = [];
  const seenNames = new Set<string>();

  // L2.A — Imperative regex extraction (fast path)
  detectImperativeRegex(corpus, calls, seenNames);

  // L2.A bonus — Imperative AST extraction (slow path; only if imperative regex found <2 results)
  // Bundles are usually too minified for AST to help much, but it catches
  // some cases the regex misses (e.g., when args are on separate lines or
  // contain nested braces in regex-confusing patterns).
  if (calls.filter((c) => c.source === 'imperative').length < 2) {
    detectImperativeAst(corpus, calls, seenNames);
  }

  // L2.B — Declarative <form data-tool-name>
  detectDeclarativeForm(html, calls, seenNames);

  // L2.C — Script-tag manifest
  detectScriptTagManifest(html, calls, seenNames);

  return calls.slice(0, MAX_CALLS);
}

// ── L2.A regex ─────────────────────────────────────────────────────

function detectImperativeRegex(corpus: string, calls: WebMCPCall[], seen: Set<string>): void {
  let m: RegExpExecArray | null;
  IMPERATIVE_RE.lastIndex = 0;
  while ((m = IMPERATIVE_RE.exec(corpus))) {
    const argText = m[1] ?? '';
    const nameMatch = /\bname\s*:\s*['"`]([^'"`]+)['"`]/.exec(argText);
    if (!nameMatch) continue;
    const name = nameMatch[1]!;
    if (seen.has(name)) continue;
    seen.add(name);
    const descMatch = /\bdescription\s*:\s*['"`]([^'"`]+)['"`]/.exec(argText);
    calls.push({
      name,
      description: descMatch?.[1],
      hasInputSchema: /\binputSchema\s*:/.test(argText),
      source: 'imperative',
      evidence: m[0].slice(0, MAX_EVIDENCE_LEN),
    });
  }
}

// ── L2.A AST (fallback for tricky minified code) ──────────────────

function detectImperativeAst(corpus: string, calls: WebMCPCall[], seen: Set<string>): void {
  // Don't try to AST-parse multi-megabyte minified bundles in their entirety;
  // we'd OOM. Only AST-parse if corpus is <500KB AND looks like legible JS.
  if (corpus.length > 500_000) return;
  if (!/\bnavigator\.\w+\.registerTool\b/.test(corpus)) return;

  let ast: ReturnType<typeof acornParse>;
  try {
    ast = acornParse(corpus, {
      ecmaVersion: 'latest',
      sourceType: 'module',
      allowAwaitOutsideFunction: true,
      allowReturnOutsideFunction: true,
    });
  } catch {
    return; // Not parseable — likely minified; regex already tried
  }

  walkSimple(ast as never, {
    CallExpression(node: never) {
      const n = node as {
        callee?: { type?: string; object?: { type?: string; object?: { name?: string }; property?: { name?: string } }; property?: { name?: string } };
        arguments?: { type?: string; properties?: { key?: { name?: string }; value?: { value?: unknown } }[] }[];
      };
      const callee = n.callee;
      if (!callee || callee.type !== 'MemberExpression') return;
      const navObj = callee.object?.object;
      const ctxName = callee.object?.property?.name;
      const fn = callee.property?.name;
      if (navObj?.name !== 'navigator') return;
      if (ctxName !== 'modelContext' && ctxName !== 'webMCP') return;
      if (fn !== 'registerTool') return;
      const arg = n.arguments?.[0];
      if (!arg || arg.type !== 'ObjectExpression') return;
      const nameProp = arg.properties?.find((p) => p.key?.name === 'name');
      const descProp = arg.properties?.find((p) => p.key?.name === 'description');
      const schemaProp = arg.properties?.find((p) => p.key?.name === 'inputSchema');
      if (!nameProp) return;
      const name = String(nameProp.value?.value ?? '');
      if (!name || seen.has(name)) return;
      seen.add(name);
      calls.push({
        name,
        description: descProp ? String(descProp.value?.value ?? '') : undefined,
        hasInputSchema: !!schemaProp,
        source: 'imperative',
        evidence: `ast::${name}`,
      });
    },
  });
}

// ── L2.B declarative form ──────────────────────────────────────────

function detectDeclarativeForm(html: string, calls: WebMCPCall[], seen: Set<string>): void {
  let m: RegExpExecArray | null;
  DECLARATIVE_FORM_RE.lastIndex = 0;
  while ((m = DECLARATIVE_FORM_RE.exec(html))) {
    const name = m[1]!;
    if (seen.has(name)) continue;
    seen.add(name);
    const descMatch = DECLARATIVE_FORM_DESC_RE.exec(m[0]);
    calls.push({
      name,
      description: descMatch?.[1],
      hasInputSchema: true, // forms have implicit schema (their fields)
      source: 'declarative-form',
      evidence: m[0].slice(0, MAX_EVIDENCE_LEN),
    });
  }
}

// ── L2.C script-tag manifest ───────────────────────────────────────

function detectScriptTagManifest(html: string, calls: WebMCPCall[], seen: Set<string>): void {
  let m: RegExpExecArray | null;
  SCRIPT_TAG_RE.lastIndex = 0;
  while ((m = SCRIPT_TAG_RE.exec(html))) {
    let manifest: { tools?: { name?: string; description?: string; inputSchema?: object }[] };
    try {
      manifest = JSON.parse(m[1] ?? '');
    } catch {
      continue;
    }
    if (!Array.isArray(manifest.tools)) continue;
    for (const tool of manifest.tools) {
      if (!tool.name || seen.has(tool.name)) continue;
      seen.add(tool.name);
      calls.push({
        name: tool.name,
        description: tool.description,
        hasInputSchema: !!tool.inputSchema,
        source: 'script-tag',
        evidence: `script-tag::${tool.name}`,
      });
    }
  }
}
```

### 5.3 Wire into `scan()`

```ts
import { detectWebMCP, type WebMCPCall } from './webmcp-detector.js';

export async function scan(url: string): Promise<DetectionResult & { genericTools: ...; domFeatures: ...; webMCPCalls: WebMCPCall[] }> {
  // ... existing ...
  const webMCPCalls = detectWebMCP(corpus, html);  // NEW after Promise.all bundles fetched

  // ... pass webMCPCalls to analyze() for L3 to consume
  return { ..., webMCPCalls };
}
```

## 6. Acceptance criteria

| # | Criterion | Verified by |
|---|---|---|
| AC1 | `detectWebMCP(corpus, html)` returns `WebMCPCall[]` shape | unit test |
| AC2 | Imperative regex finds ≥1 call in fixture with `navigator.modelContext.registerTool({name: 'x', ...})` | unit test |
| AC3 | Declarative form finds tool name from `<form data-tool-name="search">` | unit test |
| AC4 | Script-tag manifest parses + extracts tools | unit test |
| AC5 | Dedup: same name appearing 3 times via different sources → 1 entry (first-source wins) | unit test |
| AC6 | AST fallback fires when regex finds <2 imperative calls AND corpus parses | unit test |
| AC7 | Zero false positives on a fixture with unrelated `navigator.geolocation.getCurrentPosition` | unit test |
| AC8 | `seenNames` cap prevents runaway loops on adversarial inputs | unit test |
| AC9 | TypeScript zero errors | `npx tsc --noEmit` |
| AC10 | Existing 85/85 v0.2 tests still pass (regression) | `npm test` |

## 7. Implementation tasks (T-006..T-010)

| ID | Task | File | LOC | Hours |
|---|---|---|---|---|
| T-006 | `npm install acorn acorn-walk` + add to `packages/scanner/package.json` | dep change | – | 0.5h |
| T-007 | Skeleton `webmcp-detector.ts` + types (WebMCPCall) + 3 regex constants | new file | +50 | 1h |
| T-008 | `detectImperativeRegex()` + `detectDeclarativeForm()` + `detectScriptTagManifest()` | extend webmcp-detector.ts | +60 | 2h |
| T-009 | `detectImperativeAst()` AST fallback (acorn-walk) | extend webmcp-detector.ts | +50 | 2h |
| T-010 | 4 unit tests (imperative-regex / declarative-form / script-tag / AST-fallback / no-false-positive) | new test file | +200 | 2.5h |

**PRD-L2 total: 5 tasks · ~360 LOC · 8h** at Day 2-3 of mini-sprint.

## 8. Out of scope

- AST parsing across multiple bundle files (acorn parses one source string at a time; current design concatenates corpus before parsing)
- Source map resolution (would let us de-minify variable names; defer to v0.2.6)
- TypeScript type extraction from inputSchema (defer to v0.2.6)
- Browser-side runtime detection (only static analysis in v0.2.5)

## 9. Pre-mortem (PRD-L2 specific)

| Risk | Likelihood | Mitigation |
|---|---|---|
| Minified bundle has variable rename `navigator.X.Y.registerTool` | 25% | Both regex AND AST search for `navigator.<modelContext|webMCP>.registerTool`; if module aliased entirely (`window.nav.X`), we miss — acceptable for v0.2.5; v0.2.6 source-map fix |
| acorn OOM on 5MB minified bundle | 15% | 500KB cap + try/catch + return early; regex still runs first |
| False positive on `navigator.modelContext.queryTool()` (different method) | 10% | Method name is `registerTool` only; queryTool not matched |
| Declarative form regex misses self-closing forms | 15% | `<form data-tool-name="...">` always has closing tag; ok for HTML5 |
| Script-tag manifest spec changes | 20% | Spec is W3C draft; if it freezes differently, one regex update + JSON parser change |

## 10. Day-30 KPIs (PRD-L2 specific)

| KPI | Day-30 |
|---|---|
| Sites with `webMCPCalls.length > 0` (post Chrome 149-156 origin trial growth) | ≥3 |
| AST fallback firings (vs regex-only) | ≥10% of detections (regex misses these) |
| False positives reported | 0 |
| `detectWebMCP` p95 latency on 1MB corpus | ≤30ms (regex) / ≤200ms (with AST fallback) |

## 11. Why this is the F3 reinforcement

F3 ("only X" — only repo doing structured WebMCP API detection) reinforces from 3/3 to **3/3 with proof** post-ship. Cloudflare /crawl + Crawlbase do not detect their target sites' existing WebMCP implementations. We do. When Chrome 149-156 origin trial widens to GA in late 2026, every WebMCP-enabled site is eligible for our v0.3 emit; their existing manifest gets EXTENDED, not REBUILT. This is the structural moat.
