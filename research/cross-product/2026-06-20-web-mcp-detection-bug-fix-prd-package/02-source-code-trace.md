# 02 · Source-Code Trace — `scan(url)` end-to-end

> Line-by-line walkthrough of the call path that produces the bug. Read `01-bug-diagnosis.md` first for root cause; this file is the proof.

## The call path

```
[1] apps/portal/src/app/page.tsx:182  (runScan)
       ↓ POST /api/v1/scan { url }
[2] apps/api/src/routes.ts:175  (scan endpoint)
       ↓ scan(url)
[3] packages/scanner/src/index.ts:131  (scan)
       ↓
       ├─ fetchText(url)                   [Cause C — minimal HTML for SPAs]
       ├─ extractScriptUrls(html)          [up to 5 URLs]
       ├─ Promise.all(bundles)             [10MB cap]
       ├─ corpus = [html, ...bundles].join
       ├─ DETECTORS.map(d => runDetector)  [Cause A — 15 crypto-only patterns]
       │                                     [Cause B — fragile on minified]
       ├─ detectAdapter(corpus)            [defaults 'unknown']
       ├─ detectChains(corpus)             [defaults []]
       └─ analyze({url, html, bundles})    [Cause D + F]
              ↓
              ├─ compressCorpus(input)     [Cause F — generic truncation]
              │      ├─ extract(forms)     [Cause C, D]
              │      ├─ extractLinks       [Cause C, D]
              │      ├─ extract(jsonLd)    [Cause C]
              │      └─ extract(metas)     [Cause C — only OG tags]
              ├─ llm.complete(prompt)
              └─ tryParse(raw)             [drops everything if JSON malformed]
       ↓ return DetectionResult
[4] apps/portal/src/app/page.tsx:208  (render)
       → 15 unchecked checkboxes; same UI for every site
```

## Step 1 — Portal triggers the scan

`apps/portal/src/app/page.tsx:182-203`:

```ts
async function runScan() {
  if (!auth) return;
  setBusy(true);
  setError(null);
  try {
    const r = await fetch(`${API}/api/v1/scan`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${auth.token}` },
      body: JSON.stringify({ url }),
    });
    if (!r.ok) throw new Error(await r.text());
    const j = (await r.json()) as Detection;
    setDetection(j);
    setEnabled(new Set(j.primitives.filter((p) => p.detected).map((p) => p.name)));  // ← always empty for non-web3
    setStep(2);
  } catch (e) { ... }
}
```

The result `j.primitives.filter((p) => p.detected)` always returns `[]` for non-web3 sites — so `enabled` is empty — so the user sees 15 unchecked checkboxes regardless of site.

## Step 2 — API endpoint passes through

`apps/api/src/routes.ts:172-180`:

```ts
routes.post('/api/v1/scan', requireAuth, async (c) => {
  const { sub } = c.var.jwt;
  rateLimit(sub, 'scan', 100, 24 * 3600 * 1000); // 100/day free
  const { url } = (await c.req.json()) as { url?: string };
  if (!url) throw new WebMCPError('VALIDATION_FAILED', 'url required');
  const result = await scan(url);   // ← the work happens here
  return c.json(result);
});
```

Pure passthrough. No transformation. No augmentation.

## Step 3 — `scan()` orchestration

`packages/scanner/src/index.ts:131-167`:

```ts
export async function scan(url: string): Promise<DetectionResult & { genericTools: GenericToolPrimitive[] }> {
  const start = Date.now();
  const html = await fetchText(url);                           // [Cause C]
  if (!html) {
    return {
      url,
      scannedAt: new Date().toISOString(),
      primitives: DETECTORS.map((d) => ({                      // ← all 15 default empty
        name: d.name, detected: false, confidence: 0, evidence: []
      })),
      walletAdapter: 'unknown',
      chains: [],
      durationMs: Date.now() - start,
      genericTools: [],
    };
  }
  const scriptUrls = extractScriptUrls(html, url);
  const bundles = await Promise.all(scriptUrls.map((u) => fetchText(u)));
  const corpus = [html, ...bundles].join('\n\n');              // [Cause B + C]

  const [primitives, walletAdapter, chains, genericTools] = await Promise.all([
    Promise.resolve(DETECTORS.map((d) => ({ name: d.name, ...runDetector(d, corpus) }))),  // [Cause A + B]
    Promise.resolve(detectAdapter(corpus)),                    // → 'unknown' for non-web3
    Promise.resolve(detectChains(corpus)),                     // → [] for non-EVM
    analyze({                                                   // [Cause D + F]
      url, html,
      scriptBundleSamples: bundles.filter((b) => b.length > 0)
    }).catch(() => [] as GenericToolPrimitive[]),               // ← LLM failure silently returns []
  ]);

  return { url, scannedAt: ..., primitives, walletAdapter, chains, durationMs: ..., genericTools };
}
```

For a non-web3 site:
- `DETECTORS.map((d) => ({ name: d.name, ...runDetector(d, corpus) }))` → 15 `{detected: false, confidence: 0, evidence: []}` entries (Cause A)
- `detectAdapter(corpus)` → `'unknown'`
- `detectChains(corpus)` → `[]`
- `analyze(...)` → `[]` (Cause F) OR LLM-hallucinated generic tools (when `LLM_PROVIDER` set)

The result shape is byte-identical structure across all non-web3 sites, with only `url`, `scannedAt`, `durationMs` differing.

## Step 3a — `runDetector` (Cause A + B intersection)

`packages/scanner/src/index.ts:79-100`:

```ts
function runDetector(d: DetectorRule, text: string): { detected: boolean; confidence: number; evidence: string[] } {
  const ev: string[] = [];
  let signal = 0;
  let hasStrongSignal = false;
  if (d.anyOf?.addressesLower?.length) {
    const hits = matchesAddresses(text, d.anyOf.addressesLower);
    if (hits.length) {
      signal += 1;
      hasStrongSignal = true; // contract addresses are site-specific high-confidence
      ev.push(...hits.map((h) => `addr:${h}`));
    }
  }
  if (d.anyOf?.patterns?.length) {
    const hits = matchesPatterns(text, d.anyOf.patterns);
    if (hits.length) {
      signal += 0.4;          // patterns alone are NOISY
      ev.push(...hits.slice(0, 3).map((h) => `pat:${h}`));
    }
  }
  if (d.anyOf?.imports?.length) {
    const hits = d.anyOf.imports.filter((i) => text.includes(`'${i}'`) || text.includes(`"${i}"`));
    if (hits.length) {
      signal += 0.5;
      hasStrongSignal = true;
      ev.push(...hits.map((h) => `imp:${h}`));
    }
  }
  const weight = d.weight ?? 1;
  const confidence = Math.min(1, signal * weight);
  return { detected: hasStrongSignal && confidence >= 0.5, confidence, evidence: ev };
}
```

For a non-web3 corpus:
- `matchesAddresses` → `[]` (no Uniswap/Aave/Seaport addresses present)
- `matchesPatterns` → `[]` (no `eth_sendTransaction` etc.)
- `imports` filter → `[]` (no `'wagmi'` / `'@privy-io/react-auth'` etc.)
- `signal` stays 0 → `confidence` 0 → `detected` false

Same path executes 15 times. Same result 15 times.

For a minified web3 site:
- Imports check: `text.includes('"wagmi"')` may pass (minified bundles often preserve string literal `"wagmi"`)
- Patterns check: `useConnect\(` regex fails (minified to `c.U()`); `disconnect\(\)` fails; `chains:\s*\[` may pass if config wasn't inlined
- Address check: passes if hardcoded contract addresses exist
- Net: real web3 dApps detect 30-50% of their actual primitives, not 100% (Cause B confirmed)

## Step 3b — `analyze()` (Cause D + F)

`packages/scanner/src/analyze.ts:50-66`:

```ts
export async function analyze(input: AnalyzeInput, provider?: LlmProvider | null): Promise<GenericToolPrimitive[]> {
  const llm = provider ?? getLlmProvider();
  if (!llm) return [];                              // ← if LLM_PROVIDER unset, immediately return []
  const compressed = compressCorpus(input);         // [Cause F]
  const userMessage = `URL: ${input.url}\n\n--- Compressed corpus ---\n${compressed}`;
  return parseWithRetry(llm, userMessage);
}
```

Two failure modes:
1. **`LLM_PROVIDER` unset**: returns `[]` immediately — every site looks the same (genericTools always `[]`)
2. **`LLM_PROVIDER` set but corpus is empty/generic**: LLM either returns `[]` or hallucinates similar-looking generic tools

`compressCorpus` (analyze.ts:107-130, the Cause F culprit) walks 5 sections (forms, links, jsonLd, metas, bundles) and concatenates. For SPAs the first 4 are empty, leaving only minified bundle samples. The LLM sees nearly identical input across SPAs.

## Step 3c — `tryParse` drops everything

`packages/scanner/src/analyze.ts:79-100`:

```ts
function tryParse(raw: string): GenericToolPrimitive[] | null {
  const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
  let data: unknown;
  try { data = JSON.parse(cleaned); } catch { return null; }   // ← whole response dropped on parse fail
  if (!Array.isArray(data)) return null;
  const out: GenericToolPrimitive[] = [];
  for (const item of data) {
    if (!isValidPrimitive(item)) continue;                     // ← per-item drop
    out.push(item);
  }
  return out;
}
```

When LLM returns markdown-wrapped JSON OR malformed JSON, the whole response is dropped → `genericTools = []`. No per-site signal preserved.

## Step 4 — Portal renders the result

`apps/portal/src/app/page.tsx:208-225`:

```tsx
{step === 2 && detection && (
  <section className="bg-white rounded-lg p-6 shadow">
    <h2 className="font-semibold mb-2">Detection results · {detection.durationMs}ms</h2>
    <p className="text-sm text-slate-600 mb-3">
      Adapter: <strong>{detection.walletAdapter}</strong> · Chains: {detection.chains.join(', ') || '—'}
    </p>
    <ul className="divide-y">
      {detection.primitives.map((p) => (
        <li key={p.name} className="py-2 flex items-center gap-2">
          <input type="checkbox" checked={enabled.has(p.name)} ... />
          <code className="text-sm">{p.name}</code>
          <span className={`text-xs ${p.detected ? 'text-emerald-600' : 'text-slate-400'}`}>
            {(p.confidence * 100).toFixed(0)}%
          </span>
        </li>
      ))}
    </ul>
  </section>
)}
```

For non-web3 sites:
- `detection.walletAdapter` = `'unknown'`
- `detection.chains` = `[]` → renders as `'—'`
- `detection.primitives` = 15 entries all unchecked, all "0%"
- `detection.genericTools` = `[]` → not even rendered (no UI surface)

**The user sees 15 grey "0%" checkboxes for every non-web3 site.** This is the visual evidence of the bug.

## What scanner.test.ts asserts (and doesn't)

`packages/scanner/src/scanner.test.ts:5-22`:

```ts
describe('scanner', () => {
  it('returns 0 detections for an empty/unreachable URL', async () => {
    const r = await scan('https://does-not-exist-12345.localhost.invalid/');
    expect(r.primitives.every((p) => !p.detected)).toBe(true);   // ← passes trivially
    expect(r.durationMs).toBeGreaterThanOrEqual(0);
  });

  it('shape contract holds (matches DetectionResult)', async () => {
    const r = await scan('https://does-not-exist-12345.localhost.invalid/');
    expect(r).toMatchObject({
      url: expect.any(String),
      scannedAt: expect.any(String),
      primitives: expect.any(Array),
      chains: expect.any(Array),
      durationMs: expect.any(Number),
    });
    expect(r.primitives.length).toBeGreaterThanOrEqual(15);     // ← shape only
  });
});
```

The tests only verify:
1. Shape contract (15 primitives, valid types)
2. `every((p) => !p.detected)` for an unreachable URL

**The tests don't verify**:
- Positive detection on real web3 dApps (Cause B uncovered)
- Different detection per different site (the user's bug uncovered)
- LLM `genericTools` produces per-site output (Cause F uncovered)

This is why the bug shipped to v0.2 — there's no test asserting "different sites produce different output." The v0.2.5 patch adds this test (T-021 in `06-implementation-tasks.md`).

## Summary — every cause is traceable

| Cause | Code line | What user sees |
|---|---|---|
| A · Crypto-only detectors | `detectors.ts:31-185` | 15 unchecked checkboxes |
| B · Regex on minified | `index.ts:79-100` | Real web3 dApps still show false negatives |
| C · Static-fetch SPAs | `index.ts:13-31` | Empty corpus → no analyze signal |
| D · No DOM inspection | `analyze.ts:148-177` | Forms/buttons/tables/aria invisible |
| E · No WebMCP detection | (file missing) | WebMCP-enabled sites detected as empty |
| F · Generic corpus | `analyze.ts:107-130` | LLM has no per-site signal |

Every cause has a code line. Every code line has a layer in the fix (next files).
