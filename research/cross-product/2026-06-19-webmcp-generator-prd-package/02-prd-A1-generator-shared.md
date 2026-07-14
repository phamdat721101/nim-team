# 02 — Sub-PRD A1: Generator (URL → 4-File Bundle, shared by both modes)

> **Document type:** Sub-PRD (anchor A1 — the SHARED layer)
> **Format:** pm-skill 8-section
> **Parent:** [`01-prd-master.md`](./01-prd-master.md)
> **Effort:** ~30h, Days 1-7 of mini-sprint (Mon Aug 11 → Sun Aug 17)
> **Honest Gstack:** 39/45 (recalibrated from yesterday's 42 per [`00-gstack-15-frame-verification.md`](./00-gstack-15-frame-verification.md))
> **Feature flag:** `FEATURE_WEBMCP_GENERATOR=false` (master) + `FEATURE_WEBMCP_SCAN=true` (default-on once feature_flag master is true)

---

## §1 — Problem Statement

Every site owner wanting to be agent-ready today must:
1. Write a custom MCP server (~200 LOC TypeScript)
2. Generate `.well-known/webmcp.json` discovery file by hand
3. Embed `navigator.webMCP.registerTool` calls in their pages
4. Configure deployment + monitoring + ed25519 DNS-TXT signature

**99% of site owners can't or won't.** WebMCP is shipping with 0% adoption per `freecodecamp.org` Jun 2026.

The shared generator A1 closes this gap: paste URL → 90 seconds → 4 files emitted. Both Mode A (self-host) and Mode B (hosted-proxy) build on this shared layer.

---

## §2 — Objectives

### 2.1 Primary

- **OBJ-A1-1**: scan layer = Cloudflare Browser Run primary + Bright Data fallback returns DOM + a11y tree + screenshot in <40s p95
- **OBJ-A1-2**: analyze layer = Claude Sonnet 4.5 via Bedrock Converse extracts ToolPrimitive[] in <30s p95
- **OBJ-A1-3**: emit layer = produces 4 files compatible with both modes

### 2.2 Performance

- Generator end-to-end p95 latency <90s for 7 standard sites
- Cost per generation <$0.10 USDC (Bedrock + Cloudflare Browser Run + Bright Data)

### 2.3 Compatibility

- Works on JS-heavy SPAs (Cloudflare Browser Run handles)
- Works on Cloudflare-blocked sites (Bright Data fallback)
- Output bundle works on Vercel + Cloudflare Workers + Node + Bun + Deno

---

## §3 — Target Users

Same as master PRD §3. A1 specifically serves **Alex** (site owner) who is the primary user of the generator UI.

---

## §4 — Value Proposition

> *"Paste your URL → 90 seconds later you have 4 files: a `.well-known/webmcp.json` manifest, a `webmcp-tools.js` browser bundle, a `webmcp-server.ts` Node server, and a deployment README. From here you choose Mode A (self-host) or Mode B (hosted-proxy)."*

---

## §5 — Solution Design

### 5.1 The 3 layers

```
URL paste
    ↓
SCAN LAYER (packages/generator/src/scan.ts)
    ↓ Cloudflare Browser Run primary
    ↓ Bright Data fallback if blocked/JS-heavy
    ↓ Outputs: { html, a11yTree, screenshot, forms, links, jsonLd }
    ↓
ANALYZE LAYER (packages/generator/src/analyze.ts)
    ↓ Bedrock Converse (Claude Sonnet 4.5)
    ↓ System prompt: "extract MCP tools from this scan"
    ↓ Outputs: ToolPrimitive[] (name, description, inputSchema, outputSchema)
    ↓
EMIT LAYER (packages/generator/src/emit.ts)
    ↓ 4 files emitted in-memory
    ↓ ZIP buffered in memory until download or proxy-attach
```

### 5.2 Scan layer reference impl

```typescript
// packages/generator/src/scan.ts (~180 LOC)

export interface ScanResult {
  html: string;
  a11yTree: AccessibilityNode;
  screenshotUrl: string;
  forms: FormDefinition[];
  links: LinkDefinition[];
  jsonLd: Record<string, unknown>[];
  metadata: {
    title: string;
    description: string;
    canonical: string;
    scanDuration: number;
    scanProvider: 'cloudflare-browser-run' | 'bright-data';
  };
}

export class ScanService {
  async scan(url: string): Promise<ScanResult> {
    // Try Cloudflare Browser Run primary
    try {
      return await this.scanViaCloudflare(url);
    } catch (e) {
      this.logger.warn({ url, err: e.message }, 'scan:cf_failed_falling_back');
      return await this.scanViaBrightData(url);
    }
  }

  private async scanViaCloudflare(url: string): Promise<ScanResult> {
    const res = await fetch(`${CF_BROWSER_RUN}/snapshot`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${process.env.CF_BROWSER_RUN_TOKEN}` },
      body: JSON.stringify({ url, options: { wait_until: 'networkidle' } }),
    });
    if (!res.ok) throw new Error(`cf-browser-run ${res.status}`);
    const data = await res.json();
    return parseScan(data, 'cloudflare-browser-run');
  }

  private async scanViaBrightData(url: string): Promise<ScanResult> {
    // Bright Data residential proxy + headless rendering
    // ...
  }
}
```

### 5.3 Analyze layer reference impl

```typescript
// packages/generator/src/analyze.ts (~220 LOC)

export interface ToolPrimitive {
  name: string;                        // kebab-case
  description: string;
  inputSchema: JSONSchema;
  outputSchema: JSONSchema;
  call: {
    method: 'GET' | 'POST' | 'PUT' | 'DELETE';
    urlTemplate: string;               // e.g., '/api/products/{id}'
    bodyTemplate?: Record<string, unknown>;
  };
  semantics: 'read' | 'write' | 'compute';
  proposedPrice?: { amount: string; currency: 'USDC'; chain: string };
}

export class AnalyzeService {
  constructor(private bedrock: BedrockConverseClient) {}

  async analyze(scan: ScanResult): Promise<ToolPrimitive[]> {
    const messages: InferenceMessage[] = [
      { role: 'system', content: ANALYZE_SYSTEM_PROMPT },
      { role: 'user', content: JSON.stringify(this.compressScan(scan)) },
    ];
    const result = await this.bedrock.infer(messages, {
      maxTokens: 4096,
      temperature: 0.2,
    });
    const parsed = ToolPrimitiveArraySchema.parse(JSON.parse(result.answer));
    return parsed;
  }

  private compressScan(scan: ScanResult): CompressedScan {
    // Compress to <4K tokens: extract forms, top 20 links, JSON-LD, drop bulk HTML
  }
}

const ANALYZE_SYSTEM_PROMPT = `
You are a WebMCP tool extractor. Given a website scan (forms, links, JSON-LD, a11y tree),
return a JSON array of ToolPrimitive objects. Each ToolPrimitive must have:

- name (kebab-case, like search-products or get-order-status)
- description (what an agent uses it for)
- inputSchema (JSON Schema for inputs; required fields, types)
- outputSchema (JSON Schema for response)
- call: { method, urlTemplate, bodyTemplate }
- semantics: 'read' | 'write' | 'compute'
- proposedPrice (suggested $0.001 / $0.01 / $0.10 / 1% transaction-fee tiers)

Forms become tools with input schemas matching form fields.
Key navigation links with structured-data attached become resources.
Read-only endpoints get 'read' semantics; payment/order endpoints get 'write'.

Return ONLY the JSON array, no markdown, no commentary.
`.trim();
```

### 5.4 Emit layer reference impl

```typescript
// packages/generator/src/emit.ts (~260 LOC)

export interface EmitInput {
  scan: ScanResult;
  tools: ToolPrimitive[];
  ownerConfig: {
    payTo: string;
    chain: 'base' | 'sui' | 'xrpl';
    deployMode: 'self-host' | 'hosted-proxy';
    monetizeDefaults: { perToolPrice: string };
  };
}

export interface EmitOutput {
  files: {
    'webmcp.json': string;          // .well-known/webmcp.json
    'webmcp-tools.js': string;       // browser bundle
    'webmcp-server.ts': string;      // Node server with n-payment
    'README-deployment.md': string;  // self-host instructions
  };
  bundleZip: Buffer;                 // for ZIP download
}

export class EmitService {
  emit(input: EmitInput): EmitOutput {
    return {
      files: {
        'webmcp.json': this.emitManifest(input),
        'webmcp-tools.js': this.emitBrowserBundle(input),
        'webmcp-server.ts': this.emitServer(input),  // wires n-payment paidTool
        'README-deployment.md': this.emitReadme(input),
      },
      bundleZip: this.zipFiles(...),
    };
  }
}
```

---

## §6 — Acceptance Criteria

### 6.1 Backend

| ID | Criterion | Test method |
|---|---|---|
| **BE-A1-1** | `scan()` returns ScanResult with all 6 fields populated | unit test on 3 mock URLs |
| **BE-A1-2** | Cloudflare Browser Run primary path succeeds for normal HTML sites | integration test |
| **BE-A1-3** | Bright Data fallback triggers when CF returns >10% errors | failure injection test |
| **BE-A1-4** | `analyze()` produces valid `ToolPrimitive[]` for 5 of 7 standard sites | E2E smoke |
| **BE-A1-5** | Output Zod-validates against schema | unit test |
| **BE-A1-6** | `emit()` produces 4 files with valid syntax | TypeScript compile + JSON.parse + Markdown valid |
| **BE-A1-7** | End-to-end generator p95 <90s for 7 standard sites | perf smoke |
| **BE-A1-8** | Cost per generation <$0.10 USDC | cost tracking integration |

### 6.2 Frontend

| ID | Criterion | Test method |
|---|---|---|
| **FE-A1-1** | Landing page loads <1s | Lighthouse |
| **FE-A1-2** | URL paste validates input | unit test |
| **FE-A1-3** | Scan progress page renders SSE events | manual test |
| **FE-A1-4** | Tool review UI shows 3+ tool cards with editable name/description/price | E2E test |
| **FE-A1-5** | Mode A "Download ZIP" button triggers download | click test |
| **FE-A1-6** | Mode B "Deploy hosted proxy" button shows script tag | click test |

---

## §7 — Release Plan

Days 1-7 of master sprint:

- Day 1 (Mon Aug 11): Scan layer + 5 of 7 site smoke
- Day 2 (Tue Aug 12): Analyze layer + LLM prompt + Zod validation
- Day 3-4 (Wed-Thu Aug 13-14): Emit layer + 4 file outputs
- Day 5 (Fri Aug 15): Frontend landing + paste form + progress page
- Day 6 (Sat Aug 16): Tool review UI + ZIP download
- Day 7 (Sun Aug 17): Ship-gate + soft launch on Pham's site

**Day-7 ship-gate**: 5 of 7 standard sites generate successfully. If <5, defer A2 to Aug 25-29.

---

## §8 — Open Questions / Out of Scope

### 8.1 Open questions

| Q | Resolution Day-1 |
|---|---|
| Cache scan results for the same URL (within 24h)? | YES — cache 24h to reduce Cloudflare Browser Run cost on retry |
| Cap Bedrock LLM cost per generation? | YES — 4096 max tokens out + 4096 max in = ~$0.06 max per scan |
| What if user pastes URL that requires login? | Day-1: surface error "this URL appears to be authenticated; consider login flow"; defer to Day-60 |
| Should we offer manual tool composer if scan returns 0 tools? | Day-1: show empty state with "no callable tools detected; this site may not be agent-ready"; Day-30 add manual composer |

### 8.2 Out of scope

- ❌ Manual tool composer Day-1 (Day-30)
- ❌ Multi-page scan (scan only the pasted URL Day-1)
- ❌ Auth-protected URL flow (Day-60)
- ❌ Scan caching across users (Day-30 — current cache is per-user 24h)

End of A1 sub-PRD.
