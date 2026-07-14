# 04 — Sub-PRD: Mode B (Hosted-Proxy) — Cloudflare Workers + Bright Data + 90/10 split

> **Document type:** Sub-PRD (Mode B)
> **Format:** pm-skill 8-section
> **Parent:** [`01-prd-master.md`](./01-prd-master.md) + [`02-prd-A1-generator-shared.md`](./02-prd-A1-generator-shared.md)
> **Effort:** ~16h, Days 8-11 of mini-sprint (Mon Aug 18 → Thu Aug 21)
> **Honest Gstack:** 37/45 (per [`00-gstack-15-frame-verification.md`](./00-gstack-15-frame-verification.md) A2 score)
> **Feature flag:** `FEATURE_WEBMCP_MODE_B=true` + `FEATURE_WEBMCP_PROXY=true` (sub-flag)

---

## §1 — Problem Statement

Site owners with **no DevOps capacity** (static-site users, Webflow/Notion/Framer sites, indie creators, small teams) want to be agent-ready WITHOUT:
- Running a server
- Managing DNS-TXT records
- Configuring deployments
- Maintaining infrastructure

**Mode B is the friction-removal path** — Pham hosts the runtime. Site owner pastes 1 script tag.

The trade-off: 90/10 USDC split (90% owner / 10% Pham as platform fee) covers Cloudflare Workers + Bright Data infrastructure costs.

---

## §2 — Objectives

### 2.1 Primary

- **OBJ-MB-1**: `proxy-webmcp.phamnim.dev/[domain]/.well-known/webmcp.json` returns the manifest for any registered domain
- **OBJ-MB-2**: `proxy-webmcp.phamnim.dev/[domain]/api/mcp` proxies tool calls back to original site (with Bright Data wrap when JS-SPA)
- **OBJ-MB-3**: KV cache 5-minute TTL on manifest + 1-second TTL on tool responses
- **OBJ-MB-4**: Per-domain rate limit 100 req/min via Cloudflare Workers KV
- **OBJ-MB-5**: 90/10 USDC revenue split atomic in payment receipt (Pham gets 10%, owner gets 90%)
- **OBJ-MB-6**: 1-line `<script>` tag installs the WebMCP browser bundle on the owner's site

### 2.2 Performance

- Proxy response p95 <200ms (warm cache)
- Bright Data wrap p95 <2s (when needed for JS-SPA)
- 99% uptime over 30 days

### 2.3 Compatibility

- Works on any HTTP-accessible site (no requirement on site's tech stack)
- Owner site only needs to add a `<script>` tag — no other changes

---

## §3 — Target Users

**Primary: Alex (non-technical site owner)** — wants zero DevOps + 1-line install. Includes:
- Webflow / Framer / Squarespace / Notion sites
- WordPress sites without DevOps
- Indie creators with static + serverless setups
- Marketing teams testing agent traffic before scaling

---

## §4 — Value Proposition

> *"Mode B: paste 1 line in your site's `<head>`. Done. We host the WebMCP server on Cloudflare Workers (sub-200ms response). Your site is agent-ready in 30 seconds. We take 10% of paid tool revenue to cover infrastructure; you get 90%."*

---

## §5 — Solution Design

### 5.1 The proxy architecture

```
Agent makes tool call:
  GET https://proxy-webmcp.phamnim.dev/store.alex-coffee.com/.well-known/webmcp.json
     ↓
Cloudflare Worker (proxy-webmcp.phamnim.dev) handles:
  ├── Domain resolution: extract `store.alex-coffee.com` from path
  ├── KV cache check (5-min TTL on manifest)
  ├── If cached: return immediately
  ├── If miss: fetch from owner-config storage + return + cache
  └── Rate limit check: 100 req/min/domain via KV counter

Agent makes tool invocation:
  POST https://proxy-webmcp.phamnim.dev/store.alex-coffee.com/api/mcp
     ↓
Cloudflare Worker proxies to:
  ├── If tool is GET-able (read semantics): direct fetch from store.alex-coffee.com
  ├── If JS-SPA / Cloudflare-blocked: fall back to Bright Data residential proxy
  ├── For paid tools: validate x402 payment in Worker (n-payment SDK)
  ├── Split USDC: 90% → owner.payTo · 10% → Pham platform wallet
  └── Stream response back to agent (<2s p95)
```

### 5.2 Reference implementation: `packages/proxy/src/index.ts`

```typescript
// ~700 LOC total
import { Router } from 'itty-router';
import { createPaidMcpServer } from 'n-payment/mcp';

interface DomainConfig {
  domain: string;
  payTo: string;
  chain: string;
  manifestUrl: string;       // pointer to user's manifest in KV
  toolsConfig: ToolPrimitive[];
  monetize: { perToolPriceMicroUsdc: number };
  signature: string;          // ed25519 signature of manifest
  ratelimitTier: 'free' | 'pro' | 'enterprise';
}

const router = Router();

router.get('/:domain/.well-known/webmcp.json', async (req, env) => {
  const domain = req.params.domain;
  
  // 1. Check rate limit (100/min/domain for free)
  const limited = await checkRateLimit(env.KV, domain, 'manifest');
  if (limited) return new Response('Rate limited', { status: 429 });
  
  // 2. Cache check (5-min TTL)
  const cached = await env.KV.get(`manifest:${domain}`);
  if (cached) return new Response(cached, { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=300' } });
  
  // 3. Fetch from domain config storage
  const config = await env.DB.get(`config:${domain}`);
  if (!config) return new Response('Domain not registered', { status: 404 });
  
  // 4. Cache + return
  await env.KV.put(`manifest:${domain}`, config.manifestText, { expirationTtl: 300 });
  return new Response(config.manifestText, { headers: { 'Content-Type': 'application/json' } });
});

router.post('/:domain/api/mcp', async (req, env) => {
  const domain = req.params.domain;
  const config = await env.DB.get(`config:${domain}`);
  if (!config) return new Response('Domain not registered', { status: 404 });
  
  // 1. Build paid MCP server with this domain's tools
  const mcp = createPaidMcpServer({
    name: `${domain} WebMCP`,
    payTo: PHAM_PLATFORM_WALLET, // intermediate; we'll split below
    chain: config.chain,
    tools: config.toolsConfig.map(t => paidTool({
      name: t.name,
      price: BigInt(config.monetize.perToolPriceMicroUsdc),
      handler: async (input) => {
        // For read tools: fetch from owner site
        // For SPA: use Bright Data proxy
        // For write: forward to owner's webhook
        return await proxyToOwnerSite(t, input, config, env);
      },
    })),
  });
  
  const result = await mcp.handle(req);
  
  // 2. After successful payment, split USDC: 90% owner / 10% Pham
  if (result.paid) {
    await splitUsdcPayment(result.paymentReceipt, config.payTo, PHAM_PLATFORM_WALLET, env);
  }
  
  return result.response;
});

router.post('/internal/register/:domain', async (req, env) => {
  // Internal endpoint called by webmcp.phamnim.dev when user clicks "Deploy hosted proxy"
  const config: DomainConfig = await req.json();
  await env.DB.put(`config:${config.domain}`, JSON.stringify(config));
  return new Response('OK');
});

export default { fetch: router.handle };
```

### 5.3 The 1-line script tag

```html
<!-- Owner pastes this into their site's <head> -->
<script src="https://proxy-webmcp.phamnim.dev/store.alex-coffee.com/webmcp.js" defer></script>
```

This script:
1. Reads the manifest from `proxy-webmcp.phamnim.dev/store.alex-coffee.com/.well-known/webmcp.json`
2. Calls `navigator.webMCP.registerTool()` for each tool (Chrome 146 native or polyfill)
3. Sets up agent-detection events

### 5.4 Bright Data wrap for JS-SPAs

When a tool requires fetching from a JavaScript-heavy SPA (e.g., Webflow site with dynamic content):
- Worker detects via JS-SPA flag in domain config
- Routes through Bright Data residential proxy
- Renders + extracts response
- Caches in KV for 1 second (avoid hammering Bright Data on agent retries)

### 5.5 USDC split mechanism (atomic)

```typescript
async function splitUsdcPayment(receipt: PaymentReceipt, ownerPayTo: string, phamWallet: string, env: Env) {
  const totalAmount = receipt.amount;
  const phamShare = totalAmount / 10n;  // 10%
  const ownerShare = totalAmount - phamShare;  // 90%
  
  // Use n-payment SDK's atomic split (composes with Stellar/Sui/Base via 0xSplits or equivalent)
  await env.NPAYMENT.splitPayment({
    receipt,
    splits: [
      { recipient: ownerPayTo, amount: ownerShare },
      { recipient: phamWallet, amount: phamShare },
    ],
  });
}
```

---

## §6 — Acceptance Criteria

### 6.1 Backend

| ID | Criterion | Test |
|---|---|---|
| **BE-MB-1** | `GET /:domain/.well-known/webmcp.json` returns 200 with valid manifest | curl test |
| **BE-MB-2** | KV cache 5-min TTL works (verify via repeat request <50ms) | latency test |
| **BE-MB-3** | Bright Data fallback triggers for JS-SPA test sites | failure injection |
| **BE-MB-4** | Rate limit returns 429 with proper headers when 100+ req/min | smoke test |
| **BE-MB-5** | Tool call returns 402 → after payment, returns 200 | E2E test |
| **BE-MB-6** | USDC split: 90% to owner.payTo, 10% to Pham wallet | on-chain verification |
| **BE-MB-7** | Proxy response p95 <200ms (warm cache) | perf smoke |
| **BE-MB-8** | 3-site smoke (e-com, blog, dApp) all succeed | E2E smoke |

### 6.2 Frontend

| ID | Criterion | Test |
|---|---|---|
| **FE-MB-1** | "Deploy hosted proxy" button shows 1-line script tag | manual test |
| **FE-MB-2** | Copy button on script tag works | click test |
| **FE-MB-3** | After deploy, Modal shows "Your WebMCP is live at proxy-webmcp.phamnim.dev/[domain]" | UI test |
| **FE-MB-4** | Owner can paste script + verify activation in <30 seconds | manual flow |

### 6.3 End-to-end

| ID | Criterion | Test |
|---|---|---|
| **E2E-MB-1** | Pham registers test domain, agent fetches manifest, invokes free tool, succeeds in <500ms | manual flow |
| **E2E-MB-2** | Same with paid tool: 402 → payment → 200 in <2s | manual flow with test wallet |
| **E2E-MB-3** | USDC payment: 90% to owner.payTo, 10% to Pham platform wallet, verifiable on Suiscan/Etherscan | on-chain inspection |
| **E2E-MB-4** | Bright Data wrap path: tool call against JS-SPA site succeeds in <2s | manual test |
| **E2E-MB-5** | Rate limit: 101st request in 1 min returns 429 | manual test |

---

## §7 — Release Plan

Days 8-11 of master sprint:

- Day 8 (Mon Aug 18): Cloudflare Worker scaffold + domain resolution + manifest endpoint (~5h)
- Day 9 (Tue Aug 19): KV cache + rate limit + 3-site smoke (~4h)
- Day 10 (Wed Aug 20): Tool call proxy + Bright Data wrap + n-payment integration (~5h)
- Day 11 (Thu Aug 21): USDC split + E2E smoke + ship-gate (~2h)

**Day-11 ship-gate**: all 8 BE + 4 FE + 5 E2E = 17 acceptance criteria pass.

---

## §8 — Open Questions / Out of Scope

### 8.1 Open questions

| Q | Decision Day-1 |
|---|---|
| Custom domain branding (e.g., proxy-webmcp.acme.com)? | NO Day-1 — Day-90 |
| Pro tier with higher rate limits? | YES — $5/mo Pro tier with 1K req/min/domain (Day-30 SaaS dashboard ships with this) |
| Bright Data pass-through cost: who pays? | Pham's 10% covers it; cost cap $0.50 per 1K requests |
| Allow owner to bring their own ed25519 signing key? | YES — Day-1; signature lives in domain config |

### 8.2 Out of scope

- ❌ Custom domain proxy (Day-90)
- ❌ Geo-distributed Workers (Day-180)
- ❌ Per-tool granular pricing override (Day-60)
- ❌ Owner-side ratelimit tier upgrade UI (Day-30 SaaS dashboard)
- ❌ Bright Data partnership co-marketing (Day-60 if 10+ active proxy users)

End of Mode B sub-PRD.
