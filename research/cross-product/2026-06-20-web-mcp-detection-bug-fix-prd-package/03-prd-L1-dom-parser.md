# 03 · PRD-L1 — DOM Parser via `linkedom`

> **Mini-Sprint Day 1-2 · 10h core engineering · Closes Causes C + D**
> **Net new**: `packages/scanner/src/dom-parser.ts` (~150 LOC) + 4 unit tests + 1 dep

## 1. Problem

`packages/scanner/src/analyze.ts:148-177` uses raw regex extraction (`extract()` and `extractLinks()`) instead of a DOM parser. Causes:

- **Cause D**: HTML DOM structure ignored — no semantic HTML5 / aria / role / forms / buttons / tables extraction
- **Cause C** (partial): even when SSR/hybrid sites HAVE structure, the regex misses it

Result: every site's compressed corpus has empty Forms / Links / JSON-LD sections regardless of actual HTML.

## 2. Objective

Ship `packages/scanner/src/dom-parser.ts` exporting `parseHtml(html, baseUrl)` that returns a `DomFeatures` struct extracting:

- Semantic HTML5 element counts (nav / header / main / article / section / aside / footer)
- Forms with field schemas (action / method / fields[name, type, required])
- Buttons with action hints (text / aria-label / data-action / onClick)
- Links (href / text / rel / aria-label / internal-vs-external)
- ARIA landmarks (role / aria-label / aria-labelledby)
- Tables (caption / columns / row count)
- Disclosure elements (dialog / details / summary)
- Structured data (JSON-LD + microdata)
- Meta tags (title / description / og:type)

Pure function. No I/O. Deterministic.

Measurable: by Day 2 → `parseHtml(html, url)` returns non-empty features for ≥4 of 7 smoke-test sites (HN, Wikipedia, MDN, GitHub, StackOverflow, Reddit, Twitter); SPAs still get sparse output but with non-zero meta + script-bundle-source signals.

## 3. Target segments

- **Solo dev publishers** scanning content sites (HN, blogs, marketplaces) — primary
- **dApp owners** with hybrid SSR (Next.js apps with server-rendered shell) — secondary
- **AI integrators** consuming v0.3 emit on diverse sites — primary

## 4. Value propositions

- **Real HTML structure inspection**: replaces 4-line regex with battle-tested DOM tree
- **Per-site signal**: HN's tables ≠ Wikipedia's articles ≠ Twitter's compose form
- **Foundation for L2 + L3**: enables WebMCP detection (L2) + corpus diversification (L3)
- **Composable**: pure function; tests pass mock HTML; no Playwright

## 5. Solution

### 5.1 Pick `linkedom` (vs cheerio vs node-html-parser)

| Library | Size | Speed | API |
|---|---|---|---|
| **`linkedom`** ✓ | 50KB pure JS | fast | DOM-standard (`document.querySelectorAll`) |
| `cheerio` | 80KB + parse5 native | fast | jQuery-like (`$('form').each`) |
| `node-html-parser` | 30KB | very fast | basic |

**Lock `linkedom`**: standard DOM API matches what the LLM prompt later describes; future port to browser-side execution is trivial; 0 native deps (works in Docker minimal images).

### 5.2 New module `packages/scanner/src/dom-parser.ts`

```ts
/**
 * DOM parser — v0.2.5 PRD-L1.
 *
 * Replaces the regex-only extraction in analyze.ts with a real DOM parser.
 * Pure function: same html + same baseUrl → same DomFeatures (deterministic).
 *
 * SOLID: SRP — extraction only. No I/O. No LLM. No regex on bundles (that's L2).
 * DIP: takes html + baseUrl as args; tests pass mock HTML strings.
 */

import { parseHTML } from 'linkedom';

export interface FormField {
  name: string;
  type: string;        // text / email / number / select / textarea / checkbox / radio / file
  required: boolean;
  placeholder?: string;
}

export interface FormSummary {
  id?: string;
  action?: string;     // resolved against baseUrl when present
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  fields: FormField[];
  ariaLabel?: string;
}

export interface ButtonSummary {
  text: string;
  ariaLabel?: string;
  dataAction?: string; // data-action attribute (e.g., "add-to-cart")
  onClick?: boolean;   // has onclick attribute or @click directive
}

export interface LinkSummary {
  href: string;        // resolved against baseUrl
  text: string;
  rel?: string;
  ariaLabel?: string;
  isInternal: boolean; // same hostname as baseUrl
}

export interface TableSummary {
  caption?: string;
  columns: string[];   // from <thead> <th> elements
  rowCount: number;    // <tbody> <tr> count
}

export interface DomFeatures {
  // Site identity
  title: string;
  description?: string;
  ogType?: string;
  // Semantic HTML5 counts
  semanticElements: {
    nav: number; header: number; main: number; article: number;
    section: number; aside: number; footer: number;
  };
  // Interactive surfaces
  forms: FormSummary[];
  buttons: ButtonSummary[];
  inputsOutsideForm: { name: string; type: string; placeholder?: string }[];
  // Navigation
  links: LinkSummary[];
  // Accessibility
  ariaLandmarks: { role: string; ariaLabel?: string; ariaLabelledby?: string }[];
  // Data tables
  tables: TableSummary[];
  // Disclosure
  dialogs: number;
  details: number;
  // Structured data
  jsonLd: object[];
  microdata: object[];
}

const MAX_FORMS = 20;
const MAX_BUTTONS = 30;
const MAX_LINKS = 50;
const MAX_TABLES = 10;

export function parseHtml(html: string, baseUrl: string): DomFeatures {
  const { document } = parseHTML(html);

  // Site identity
  const title = (document.querySelector('title')?.textContent ?? '').trim();
  const description = document.querySelector('meta[name="description"]')?.getAttribute('content')
    ?? document.querySelector('meta[property="og:description"]')?.getAttribute('content')
    ?? undefined;
  const ogType = document.querySelector('meta[property="og:type"]')?.getAttribute('content') ?? undefined;

  // Semantic HTML5
  const semanticElements = {
    nav: document.querySelectorAll('nav').length,
    header: document.querySelectorAll('header').length,
    main: document.querySelectorAll('main').length,
    article: document.querySelectorAll('article').length,
    section: document.querySelectorAll('section').length,
    aside: document.querySelectorAll('aside').length,
    footer: document.querySelectorAll('footer').length,
  };

  // Forms (up to MAX_FORMS)
  const forms: FormSummary[] = [];
  for (const form of [...document.querySelectorAll('form')].slice(0, MAX_FORMS)) {
    const fields: FormField[] = [];
    for (const f of form.querySelectorAll('input, select, textarea')) {
      const name = f.getAttribute('name') ?? '';
      if (!name) continue;
      fields.push({
        name,
        type: f.tagName.toLowerCase() === 'input' ? (f.getAttribute('type') ?? 'text') : f.tagName.toLowerCase(),
        required: f.hasAttribute('required'),
        placeholder: f.getAttribute('placeholder') ?? undefined,
      });
    }
    forms.push({
      id: form.getAttribute('id') ?? undefined,
      action: resolveUrl(form.getAttribute('action'), baseUrl),
      method: ((form.getAttribute('method') ?? 'GET').toUpperCase() as FormSummary['method']),
      fields,
      ariaLabel: form.getAttribute('aria-label') ?? undefined,
    });
  }

  // Buttons (up to MAX_BUTTONS)
  const buttons: ButtonSummary[] = [];
  for (const btn of [...document.querySelectorAll('button, [role="button"]')].slice(0, MAX_BUTTONS)) {
    const text = (btn.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 80);
    if (!text && !btn.getAttribute('aria-label')) continue;
    buttons.push({
      text,
      ariaLabel: btn.getAttribute('aria-label') ?? undefined,
      dataAction: btn.getAttribute('data-action') ?? undefined,
      onClick: btn.hasAttribute('onclick'),
    });
  }

  // Inputs outside forms (modern controlled-component React)
  const inputsOutsideForm: DomFeatures['inputsOutsideForm'] = [];
  for (const input of document.querySelectorAll('input, select, textarea')) {
    if (input.closest('form')) continue;
    const name = input.getAttribute('name') ?? input.getAttribute('id') ?? '';
    if (!name) continue;
    inputsOutsideForm.push({
      name,
      type: input.tagName.toLowerCase() === 'input' ? (input.getAttribute('type') ?? 'text') : input.tagName.toLowerCase(),
      placeholder: input.getAttribute('placeholder') ?? undefined,
    });
  }

  // Links (up to MAX_LINKS)
  const links: LinkSummary[] = [];
  const baseHost = safeHostname(baseUrl);
  for (const a of [...document.querySelectorAll('a[href]')].slice(0, MAX_LINKS)) {
    const href = a.getAttribute('href') ?? '';
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('javascript:')) continue;
    const resolved = resolveUrl(href, baseUrl) ?? href;
    const linkHost = safeHostname(resolved);
    links.push({
      href: resolved,
      text: (a.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 100),
      rel: a.getAttribute('rel') ?? undefined,
      ariaLabel: a.getAttribute('aria-label') ?? undefined,
      isInternal: !!linkHost && !!baseHost && linkHost === baseHost,
    });
  }

  // ARIA landmarks (elements with role attribute)
  const ariaLandmarks: DomFeatures['ariaLandmarks'] = [];
  for (const el of document.querySelectorAll('[role]')) {
    const role = el.getAttribute('role') ?? '';
    if (!role) continue;
    ariaLandmarks.push({
      role,
      ariaLabel: el.getAttribute('aria-label') ?? undefined,
      ariaLabelledby: el.getAttribute('aria-labelledby') ?? undefined,
    });
  }

  // Tables (up to MAX_TABLES)
  const tables: TableSummary[] = [];
  for (const tbl of [...document.querySelectorAll('table')].slice(0, MAX_TABLES)) {
    const caption = tbl.querySelector('caption')?.textContent?.trim();
    const columns = [...tbl.querySelectorAll('thead th')].map((th) => (th.textContent ?? '').trim()).filter(Boolean);
    const rowCount = tbl.querySelectorAll('tbody tr').length || tbl.querySelectorAll('tr').length;
    tables.push({ caption, columns, rowCount });
  }

  // Disclosure
  const dialogs = document.querySelectorAll('dialog').length;
  const details = document.querySelectorAll('details').length;

  // JSON-LD
  const jsonLd: object[] = [];
  for (const script of document.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      const parsed = JSON.parse(script.textContent ?? '');
      jsonLd.push(parsed);
    } catch { /* skip malformed */ }
  }

  // Microdata (basic — itemscope items)
  const microdata: object[] = [];
  for (const item of document.querySelectorAll('[itemscope]')) {
    const itemtype = item.getAttribute('itemtype');
    const props: Record<string, string> = {};
    for (const p of item.querySelectorAll('[itemprop]')) {
      const name = p.getAttribute('itemprop') ?? '';
      if (!name) continue;
      props[name] = (p.getAttribute('content') ?? p.textContent ?? '').trim().slice(0, 200);
    }
    if (Object.keys(props).length > 0) microdata.push({ '@type': itemtype, ...props });
  }

  return {
    title, description, ogType,
    semanticElements,
    forms, buttons, inputsOutsideForm,
    links,
    ariaLandmarks,
    tables,
    dialogs, details,
    jsonLd, microdata,
  };
}

function resolveUrl(maybeRel: string | null, base: string): string | undefined {
  if (!maybeRel) return undefined;
  try { return new URL(maybeRel, base).toString(); } catch { return undefined; }
}

function safeHostname(url: string): string | undefined {
  try { return new URL(url).hostname; } catch { return undefined; }
}
```

### 5.3 Wire into `scan()`

`packages/scanner/src/index.ts` (extend, don't replace):

```ts
import { parseHtml, type DomFeatures } from './dom-parser.js';

export async function scan(url: string): Promise<DetectionResult & { genericTools: GenericToolPrimitive[]; domFeatures: DomFeatures }> {
  // ... existing fetchText + bundles + corpus ...

  const domFeatures = parseHtml(html, url);   // NEW

  const [primitives, walletAdapter, chains, genericTools] = await Promise.all([
    Promise.resolve(DETECTORS.map((d) => ({ name: d.name, ...runDetector(d, corpus) }))),
    Promise.resolve(detectAdapter(corpus)),
    Promise.resolve(detectChains(corpus)),
    analyze({ url, html, scriptBundleSamples: bundles.filter((b) => b.length > 0), domFeatures }),  // pass to L3
  ]);

  return { url, scannedAt: ..., primitives, walletAdapter, chains, durationMs: ..., genericTools, domFeatures };
}
```

## 6. Acceptance criteria

| # | Criterion | Verified by |
|---|---|---|
| AC1 | `parseHtml(html, url)` returns full `DomFeatures` shape | unit test |
| AC2 | Semantic HTML5 counts correct on fixture (HN-shaped HTML) | unit test with fixture |
| AC3 | Forms extracted with fields[name, type, required] | unit test |
| AC4 | Buttons + inputs-outside-form correctly classified | unit test |
| AC5 | Links resolved against baseUrl + isInternal correctly flagged | unit test |
| AC6 | JSON-LD parsed into `object[]` | unit test |
| AC7 | 7 smoke sites produce ≥4 with non-empty `forms.length + buttons.length > 5` | smoke gate |
| AC8 | TypeScript zero errors after wire-up | `npx tsc --noEmit` |
| AC9 | Existing 85/85 v0.2 tests still pass (regression) | `npm test` |

## 7. Implementation tasks (T-001..T-005, see `06-implementation-tasks.md` for full list)

| ID | Task | File | LOC | Hours |
|---|---|---|---|---|
| T-001 | `npm install linkedom` + add to `packages/scanner/package.json` | dep change | – | 0.5h |
| T-002 | Skeleton `dom-parser.ts` + types (DomFeatures + 5 sub-interfaces) | new file | +90 | 1.5h |
| T-003 | `parseHtml()` body — site identity + semantic + forms + buttons | extend dom-parser.ts | +120 | 3h |
| T-004 | `parseHtml()` body — links + aria + tables + jsonLd + microdata | extend dom-parser.ts | +60 | 1.5h |
| T-005 | 4 unit tests (HN fixture / Wikipedia fixture / Twitter fixture / Uniswap fixture) | new test file | +180 | 3.5h |

**PRD-L1 total: 5 tasks · ~450 LOC · 10h** at Day 1-2 of mini-sprint.

## 8. Out of scope

- AST parsing of bundles (that's L2)
- LLM corpus diversification (that's L3)
- Multi-page crawl (v0.3 PRD-A1)
- JS-rendered SPA execution (defer to optional Cloudflare /crawl fallback per v0.3)

## 9. Pre-mortem (PRD-L1 specific)

| Risk | Likelihood | Mitigation |
|---|---|---|
| `linkedom` parse fails on malformed HTML | 15% | wrap in try/catch; return empty `DomFeatures` on parse error |
| Memory blow-up on huge HTML (>5MB) | 10% | already capped at 5MB by `fetchText` (existing) |
| `querySelectorAll` slow on deeply-nested HTML | 10% | bound iteration via MAX_* constants |
| Microdata extraction misses common shapes | 25% | best-effort; defer richer extraction to v0.2.6 |
| Conflicts with existing extract/extractLinks regex | 5% | keep both; analyze.ts L3 prefers DomFeatures over regex |

## 10. Day-30 KPIs (PRD-L1 specific)

| KPI | Day-30 |
|---|---|
| Sites with `domFeatures.forms.length > 0` | ≥40% |
| Sites with `domFeatures.buttons.length > 0` | ≥60% |
| Sites with `domFeatures.tables.length > 0` | ≥10% |
| Sites with `domFeatures.jsonLd.length > 0` | ≥15% |
| `parseHtml` p95 latency | ≤80ms (vs ~5ms regex) |
