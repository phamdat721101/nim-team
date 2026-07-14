# 06 — Locked Design: WebMCP v0.2 "Honest Web for Agents" — Full PRD Addendum

> **Date**: 2026-06-17 · **Extends**: [`./2026-06-14-web3-webmcp-prd-package/02-prd-master.md`](./2026-06-14-web3-webmcp-prd-package/02-prd-master.md) (`@phamnim/web3-webmcp` v0.1.0)
>
> **The product**: three layered additions on top of the v0.1 SDK that turn it from "a web3 dApp adapter" into "the canonical anti-hallucination tool surface for the agentic web."
>
> **Sprint**: Oct 14 — Nov 11 2026 (4 weeks, 28 days, ~58h, ~2.1h/day average)
>
> **Ship**: v0.2.0 published Nov 11 2026 (Veterans Day, intentional ship-day after v0.1 lands Sep 30 + 2-week stabilization buffer)

---

## 1. Problem statement (unchanged from §04)

Agents cannot honestly act on the live web at scale. The v0.1 SDK fixes the dApp-side write surface but leaves three unresolved gaps:

1. **No discovery**: agents must be told that a dApp has WebMCP; there's no programmatic way to find out.
2. **No anti-Labyrinth defense**: Cloudflare AI Labyrinth can serve fake content; agents have no way to know.
3. **No honest failure**: when a tool fails, the agent's protocol allows silent failure → hallucination.
4. **No graceful degradation for non-WebMCP sites**: agents fall back to expensive paid proxies or DOM scans.

v0.2 closes all four gaps in one ship.

## 2. Objectives + success metrics

### Day-30 KPIs (Dec 11, 2026)

- 5+ publishers ship `.well-known/webmcp.json` (3 ours + 2 external)
- 3+ DNS TXT records published for signature verification
- 200+ npm downloads/week of `@phamnim/web3-webmcp@0.2`
- 50+ agent calls/day to `proxy-webmcp.phamnim.dev` free tier
- 1+ Pro-tier paid subscriber ($5/mo)
- Substack #X+1 published bilingual EN+VN, 2K+ views
- 1+ Cloudflare DevRel mention or @WebMCP retweet

### Day-90 KPIs (Feb 11, 2027)

- 50+ publishers ship `.well-known/webmcp.json`
- 2K+ npm downloads/week
- 5K+ agent calls/day to proxy free tier (within Bright Data's 5K cap → triggers paid Bright Data partnership)
- 25+ Pro-tier subscribers ($125+ MRR)
- Featured in: Anthropic Skills Catalog, Cursor MCP catalog, Chrome DevRel blog
- 1+ external W3C Web ML CG contribution (PR to webmachinelearning.github.io/webmcp)

### Day-180 KPIs (May 11, 2027)

- 250+ publishers indexed at `webmcp-registry.phamnim.dev`
- 10K+ npm downloads/week
- 200+ Pro-tier subscribers ($1K+ MRR)
- 60% reduction in agent-citation 404 rate on WebMCP-discovered URLs (vs the 60% baseline Rafael cited)
- W3C TPAC presentation slot or conference talk
- Path to Gstack 45/45

### Anti-metrics

- Don't optimize for tool count per dApp (quality > quantity, same as v0.1)
- Don't optimize for Bright Data partnership margin (we're a free-tier wrapper, not a competitor)
- Don't optimize for browser-extension distribution (Tool Inspector exists; we'd compete)

## 3. Audience segments

| Segment | What v0.2 unlocks | Tier |
|---|---|---|
| **v0.1 publishers** (already adopting WebMCP-native) | Auto-discovery + signature → defends against Labyrinth fake | Free |
| **Honest-by-default dApp builders** | `status/confidence/error_proof` enforced via TypeScript types | Free |
| **AI agent runtime developers** (Cursor, Claude Desktop, Atlas custom integrations) | `webmcp.discover()` 1-line API for any URL | Free |
| **Vietnamese web3 dApp founders** | Pre-built `.well-known/webmcp.json` template + DNS TXT setup guide | Free |
| **High-throughput agent developers** | Pro tier `proxy-webmcp.phamnim.dev` 10K req/mo | Pro $5/mo |
| **Enterprise web3 teams** | Self-hosted Bright Data wrapper + audit trail | Enterprise (custom) |

## 4. The 3-sub-PRD architecture

### Sub-PRD F1: `.well-known/webmcp.json` discovery + signature

**Files added to `packages/web3-webmcp/src/`:**

```
src/
├── discovery/
│   ├── parser.ts           # Parse .well-known/webmcp.json from any URL
│   ├── signature.ts        # ed25519 signature verify via DNS TXT
│   ├── dns-txt.ts          # Fetch _webmcp.example.com TXT record
│   ├── registry-client.ts  # Optional: resolve via webmcp-registry.phamnim.dev
│   └── types.ts            # WebMCPManifest type
├── emit/
│   └── well-known.ts       # CLI: npx web3-webmcp emit-discovery
```

**The agent-facing API:**

```ts
import { discover } from '@phamnim/web3-webmcp/discovery';

const manifest = await discover('https://app.uniswap.org');
// {
//   webmcpUrl: 'https://app.uniswap.org/webmcp',
//   capabilities: ['swap.execute', 'wallet.connect', 'chain.switch'],
//   signatureValid: true,
//   publisherDomain: 'uniswap.org',
//   fallbackTier: 'proxy-webmcp.phamnim.dev',
//   rateLimit: { freeTier: 1000, authTier: 100000 },
//   honestyV2Compatible: true
// }
```

**The publisher-facing CLI:**

```bash
$ cd /path/to/your-dapp
$ npx web3-webmcp emit-discovery \
    --domain uniswap.org \
    --webmcp-url https://app.uniswap.org/webmcp \
    --primitives swap.execute,wallet.connect,chain.switch \
    --output public/.well-known/webmcp.json

$ npx web3-webmcp emit-signature \
    --domain uniswap.org \
    --private-key ./secrets/webmcp-ed25519.pem \
    --update-dns
# Outputs: _webmcp.uniswap.org TXT "v=webmcp1; k=ed25519; p=BASE64..."
# (or prompts manual DNS update if no Cloudflare/Route53 API token configured)
```

**The DNS TXT record format** (DKIM-inspired, intentionally compatible):

```
_webmcp.example.com  IN  TXT  "v=webmcp1; k=ed25519; p=Cu0fX5Y6Y8Z9...; capabilities=h:abc123def"
```

Where `capabilities=h:...` is a hash binding the DNS record to the manifest, preventing manifest-swap attacks.

**Effort**: ~22 hours, ~600 LOC + ~250 LOC tests.

### Sub-PRD F2: WebMCP-Honesty schema extension

**Files added/modified:**

```
src/
├── types.ts                          # Add HonestResponse<T>, HonestStatus enum
├── honesty/
│   ├── wrapper.ts                    # withHonesty(execute) wrapper
│   ├── status-codes.ts               # Status enum + RFC 9457 mapping
│   └── error-proof.ts                # Capture HTTP status, body hash, timing
├── primitives/                       # All 15 v0.1 primitives gain honesty wrapper
│   └── (all files updated)           # Each execute() returns HonestResponse<T>
```

**The schema (TypeScript canonical):**

```ts
export type HonestStatus =
  | 'success'         // Tool ran, data is real
  | 'partial'         // Tool ran, some data missing
  | 'blocked'         // Cloudflare/firewall denied; retryable per RFC 9457
  | 'fake_detected'   // AI Labyrinth or signature mismatch — NEVER retry
  | 'captcha'         // CAPTCHA required, agent should escalate to user
  | 'timeout'         // Upstream slow; retry with backoff
  | 'auth_required'   // Need wallet connect / login
  | 'rate_limited';   // Per RFC 9457, retry after Retry-After

export interface HonestResponse<T> {
  data: T | null;
  status: HonestStatus;
  confidence: number;      // 0.0 - 1.0
  error_proof?: {
    http_status?: number;
    body_hash?: string;
    timing_ms?: number;
    upstream_error?: string;
    captcha_provider?: string;
    cloudflare_ray_id?: string;
    rfc9457_problem_json?: object;  // direct passthrough of Cloudflare RFC 9457 body
  };
  data_provenance?: {
    fetched_at: string;       // ISO 8601
    source_url: string;
    publisher_domain: string;
    signature_verified: boolean;
    fallback_tier?: 'native' | 'proxy' | 'scrape' | 'user_browser';
  };
  retry_hint?: {
    retry_after_ms?: number;
    backoff_multiplier?: number;
    max_retries?: number;
  };
}
```

**The wrapper helper for publishers:**

```ts
import { withHonesty } from '@phamnim/web3-webmcp/honesty';

navigator.webMCP.registerTool({
  name: 'swap.execute',
  description: 'Swap tokens via Uniswap V3',
  inputSchema: { /* ... */ },
  execute: withHonesty(async (args) => {
    const tx = await uniswapV3Router.exactInputSingle(args);
    return { txHash: tx.hash };
  }, {
    confidenceFor: (result) => result.txHash ? 1.0 : 0.0,
    publisherDomain: 'uniswap.org'
  })
});
```

The wrapper auto-captures `error_proof` on throw, signs `data_provenance`, and ensures `confidence` ∈ [0,1]. Publishers can't ship a malformed honest-response — TypeScript enforces it.

**Migration from v0.1**: every v0.1 primitive's `execute()` is wrapped with `withHonesty()` at the SDK level. Publishers who shipped v0.1 don't need to change their code; their responses gain the honesty fields automatically with sensible defaults (`status: 'success', confidence: 1.0` if no error). Opt-in to richer signals by passing the `confidenceFor` callback.

**Effort**: ~16 hours, ~350 LOC + ~250 LOC tests.

### Sub-PRD F3: `proxy-webmcp.phamnim.dev` graceful-degradation service

**New repo**: `/Users/phamdat/web/proxy-webmcp/` deployed to Cloudflare Workers.

**Architecture:**

```
proxy-webmcp.phamnim.dev/
├── /v1/discover/<url>          # GET → returns native WebMCP manifest if found
├── /v1/proxy/<url>             # GET → wraps Bright Data scrape as WebMCP response
├── /v1/proxy/<url>?primitive=read.markdown  # GET → markdown via Bright Data
├── /v1/proxy/<url>?primitive=read.search    # POST → Bright Data search
├── /v1/health                  # health check
├── /v1/usage/<api_key>         # GET → free-tier vs Pro counts
└── /dashboard                  # User dashboard for Pro users
```

**The fallback flow:**

```
Agent: webmcp.discover('https://news.ycombinator.com')

  ↓ Tier 1: native discovery
  ↓ Fetch https://news.ycombinator.com/.well-known/webmcp.json
  ↓ → 404. No native WebMCP.

  ↓ Tier 2: proxy fallback
  ↓ GET https://proxy-webmcp.phamnim.dev/v1/proxy/https://news.ycombinator.com
  ↓ → Bright Data fetches via residential IP
  ↓ → returns markdown wrapped in HonestResponse:
  ↓     {
  ↓       data: "<markdown>",
  ↓       status: 'success',
  ↓       confidence: 0.95,
  ↓       data_provenance: {
  ↓         source_url: '...',
  ↓         fetched_at: '2026-11-11T...',
  ↓         signature_verified: false,    // proxy can't sign
  ↓         fallback_tier: 'proxy'
  ↓       }
  ↓     }

  ↓ Tier 3: agent decides next step
  ↓ - If confidence ≥ threshold: use data
  ↓ - If status = 'fake_detected' OR confidence < threshold: 
  ↓   warn user / ask for clarification / abort
```

**Pricing**:

| Tier | Daily limit | Monthly limit | Price |
|---|---|---|---|
| Free | 100 req/day | 3K req/mo | $0 |
| Pro | 1K req/day | 10K req/mo | $5/mo |
| Team | 10K req/day | 100K req/mo | $25/mo |
| Enterprise | Custom | Custom | Contact |

Cloudflare Workers KV caches verified responses for 5 min (cuts cost + latency).

**Effort**: ~14 hours, ~700 LOC + Cloudflare Workers config + dashboard UI ~150 LOC TSX.

## 5. Per-task breakdown (38 bite-sized tasks)

### F1 — Discovery + Signature (15 tasks)

| # | Task | Hours |
|---|---|---|
| F1.1 | Spec doc draft `web3-webmcp.phamnim.dev/spec/discovery.html` | 2 |
| F1.2 | `discovery/parser.ts` — fetch + parse `.well-known/webmcp.json` | 1.5 |
| F1.3 | `discovery/types.ts` — `WebMCPManifest` type definitions | 0.5 |
| F1.4 | `discovery/dns-txt.ts` — fetch `_webmcp.example.com` TXT via DoH | 1.5 |
| F1.5 | `discovery/signature.ts` — ed25519 verify (using `@noble/ed25519`) | 2 |
| F1.6 | `discovery/registry-client.ts` — optional registry resolver | 1 |
| F1.7 | `emit/well-known.ts` — CLI to generate `.well-known/webmcp.json` | 1.5 |
| F1.8 | `emit/signature-cli.ts` — CLI to sign + update DNS | 2 |
| F1.9 | Smoke test: parser handles malformed JSON gracefully | 1 |
| F1.10 | Smoke test: signature verify with 5 fixture cases | 1.5 |
| F1.11 | Smoke test: DNS TXT fetch via 3 DoH providers (Cloudflare, Google, NextDNS) | 1 |
| F1.12 | Lighthouse: arb-mem `.well-known/webmcp.json` shipped + DNS TXT signed | 1 |
| F1.13 | Lighthouse: xrpl-builder docs site `.well-known/webmcp.json` | 1 |
| F1.14 | Lighthouse: flare-fxrp demo `.well-known/webmcp.json` | 1 |
| F1.15 | E2E test: agent discovers all 3 lighthouse sites and signs OK | 2 |

**F1 subtotal: 22 hours**

### F2 — Honesty Schema (10 tasks)

| # | Task | Hours |
|---|---|---|
| F2.1 | `types.ts` — extend with `HonestResponse<T>` + `HonestStatus` | 1 |
| F2.2 | `honesty/wrapper.ts` — `withHonesty()` HOF | 2 |
| F2.3 | `honesty/status-codes.ts` — enum + Cloudflare RFC 9457 mapping table | 1 |
| F2.4 | `honesty/error-proof.ts` — capture HTTP/timing/body-hash | 1.5 |
| F2.5 | Wrap all 15 v0.1 primitives with `withHonesty()` (auto-migration) | 3 |
| F2.6 | n-payment `src/agent/mcp-server.ts` — emit honesty fields in JSON-RPC responses | 2 |
| F2.7 | n-payment `src/adapters/x402.ts` — map -32402 errors to `status: 'rate_limited'` | 1 |
| F2.8 | xrpl-builder MCP server — gain honesty schema via SDK upgrade (1-line) | 0.5 |
| F2.9 | Smoke test: every status enum value round-trips through SDK | 2 |
| F2.10 | Smoke test: thrown errors auto-produce `error_proof` | 2 |

**F2 subtotal: 16 hours**

### F3 — Proxy Service (8 tasks)

| # | Task | Hours |
|---|---|---|
| F3.1 | Scaffold `/Users/phamdat/web/proxy-webmcp/` Cloudflare Worker | 1 |
| F3.2 | `/v1/discover/<url>` route — native discovery + signature verify | 2 |
| F3.3 | `/v1/proxy/<url>` route — Bright Data wrapper | 3 |
| F3.4 | `/v1/proxy/<url>?primitive=read.markdown` — markdown extraction | 1.5 |
| F3.5 | Cloudflare KV caching layer (5-min TTL) | 1.5 |
| F3.6 | Rate limit + auth (free 100/day; Pro 1K/day; Team 10K/day) | 2 |
| F3.7 | Stripe Pro-tier subscription wiring (reuse arb-mem stripe code) | 1 |
| F3.8 | `/dashboard` simple Next.js page with usage stats | 2 |

**F3 subtotal: 14 hours**

### Cross-cutting (5 tasks)

| # | Task | Hours |
|---|---|---|
| C.1 | Substack #X+1 bilingual: "The 60% lie: how WebMCP fixes the invisible-failure loop" | 2 |
| C.2 | Vietnamese tutorial Week-N+4: `.well-known/webmcp.json` + signature setup | 1.5 |
| C.3 | Update `web3-webmcp.phamnim.dev` docs site with v0.2 sections | 2 |
| C.4 | Submit PR to W3C `webmachinelearning.github.io/webmcp` proposing honesty schema | 1 |
| C.5 | DM @WebMCP + Cloudflare DevRel + Bright Data partnerships team | 0.5 |

**Cross-cutting subtotal: 7 hours**

### Total: 22 + 16 + 14 + 7 = **59 hours over 28 days = 2.1 h/day average.**

## 6. Sequencing — 4-week sprint Oct 14 — Nov 11, 2026

```
Week 1 (Oct 14-20)  — F1 spec + parser + signature
  Mon-Tue: F1.1 spec doc + F1.2-F1.4 parser + DNS
  Wed-Thu: F1.5-F1.6 signature + registry
  Fri-Sat: F1.7-F1.8 emit CLIs
  Sun:     rest

Week 2 (Oct 21-27)  — F1 lighthouses + F2 schema
  Mon-Tue: F1.12-F1.15 lighthouse sites + smoke tests
  Wed-Thu: F2.1-F2.4 schema + wrapper
  Fri-Sat: F2.5-F2.6 wrap v0.1 primitives + n-payment
  Sun:     rest

Week 3 (Oct 28 - Nov 3) — F2 finish + F3 proxy
  Mon-Tue: F2.7-F2.10 finish honesty wiring + tests
  Wed-Thu: F3.1-F3.4 proxy routes
  Fri-Sat: F3.5-F3.6 KV cache + rate limit
  Sun:     rest

Week 4 (Nov 4-11)   — F3 finish + cross-cutting + ship
  Mon-Tue: F3.7-F3.8 Stripe + dashboard
  Wed:     C.1 Substack draft + C.4 W3C PR
  Thu:     C.2 Vietnamese tutorial + C.3 docs
  Fri:     C.5 DMs + final smoke
  Sat-Sun: BUFFER + ship Nov 11 (Tuesday)

Nov 11 (ship day): npm publish v0.2.0 + Substack publish + tweet
```

## 7. Acceptance criteria for v0.2.0 (Nov 11, 2026)

- [ ] `@phamnim/web3-webmcp@0.2` published to npm
- [ ] `discovery.json` spec draft published at `web3-webmcp.phamnim.dev/spec/discovery.html`
- [ ] 3 lighthouse `.well-known/webmcp.json` files live with signed DNS TXT records
- [ ] All 15 v0.1 primitives auto-migrated to `HonestResponse<T>` (backward-compatible)
- [ ] `proxy-webmcp.phamnim.dev` live on Cloudflare Workers with /v1/discover, /v1/proxy, /dashboard
- [ ] Stripe Pro-tier wiring tested end-to-end ($5/mo subscription)
- [ ] 5+ smoke tests pass (parser, signature, schema, proxy, e2e)
- [ ] Bright Data free-tier integration verified (5K req/mo cap)
- [ ] Substack #X+1 published bilingual EN+VN
- [ ] PR submitted to `webmachinelearning.github.io/webmcp` proposing honesty schema
- [ ] DMs sent to @WebMCP, Cloudflare, Bright Data, Anthropic Skills, Cursor
- [ ] Vietnamese tutorial slotted into cross-product Anchor C pipeline
- [ ] CHANGELOG documents v0.2.0 → v0.1.0 migration path

## 8. Non-goals (v0.3.0+)

- ❌ 5 read-side primitives (D1) — defer; Bright Data does it better, we'd be a thin wrapper
- ❌ Top-100 site scrapers (D7) — legal exposure, Bright Data's lane
- ❌ Mobile browser support — same as v0.1, defer
- ❌ Solana / Cosmos / Sui chain expansion — v0.3 scope
- ❌ Self-hosted Bright Data alternative (Apify, Firecrawl, Hyperbrowser support) — v0.4
- ❌ Browser-extension companion — Tool Inspector exists; we won't compete

## 9. Migration story

**For v0.1 publishers**:
1. `npm update @phamnim/web3-webmcp@0.2` — auto-migrates response wrappers
2. (Optional) `npx web3-webmcp emit-discovery --domain your-domain.com` to publish `.well-known/webmcp.json`
3. (Optional) `npx web3-webmcp emit-signature --domain your-domain.com` to sign + update DNS TXT

**For v0.1 agents**:
1. `npm update @phamnim/web3-webmcp@0.2`
2. Add `await webmcp.discover(url)` as the first step in any web-access flow
3. Check `response.status` and `response.confidence` before trusting output

**For new adopters**:
1. Follow the v0.1 quickstart
2. Add 2 lines for v0.2 features

## 10. Distribution + GTM

**Day-1 announcements**:
- Substack #X+1 (EN + VN simultaneous)
- Hacker News submission (Tuesday morning, "Show HN")
- Tweet thread tagging @WebMCP, @CloudflareDev, @bright_data, @AnthropicAI
- Discord/Telegram drops in: sqrDAO, APAC DAO, Superteam VN, Risein, XRPL Builders, Initia Builders, GOAT Network, Celo Discord
- DMs: 8 named outbound (Tara/Chrome DevRel, @WebMCP, Rafael/Bright Data, Cloudflare AI Labs, Anthropic Skills team, Cursor MCP curator, Datacamp tutorial author, freeCodeCamp author)

**Day-7 follow-up**:
- Vietnamese tutorial Week-N+4 publishes via cross-product Anchor C pipeline
- Engagement metrics review; pivot Substack #X+2 framing if needed

**Day-30 retro**:
- KPI check: 5+ external publishers? If not, identify friction; consider portal-mode (paste URL → auto-generate manifest)
- Cloudflare partnership probe: do they recognize the schema alignment with RFC 9457?

## 11. Day-30 / 60 / 90 / 180 path to Gstack 45/45

| Day | Trigger | Frame upgrade |
|---|---|---|
| Day-30 | 5+ external `.well-known/webmcp.json` files signed | F4 → 3/3 |
| Day-60 | Cloudflare DevRel mentions OR Anthropic Skills Catalog featured | F13 → 3/3 |
| Day-90 | 25+ external publishers + Pro tier MRR > $100 | F1 → 3/3 (direct cash) |
| Day-180 | 250+ publishers indexed + W3C contribution accepted | All 15 frames at 3/3 = **45/45** |

End of locked design.
