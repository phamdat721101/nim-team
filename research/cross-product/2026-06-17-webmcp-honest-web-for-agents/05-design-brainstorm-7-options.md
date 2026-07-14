# 05 — Design Brainstorm: 7 Candidate Solutions, Each Gstack-Scored

> **Methodology**: generate 7 candidate ways WebMCP can solve the core issue ("agents lie about the web"). Score each on Gstack 15-frame. Lock the top 3 as the v0.2 ship. Document the rejected 4 with explicit reasons.

## Setup — what we're optimizing for

The locked core-issue framing from [`./04-core-issue-via-gstack-15-frame.md`](./04-core-issue-via-gstack-15-frame.md):

> *"Agents cannot honestly act on the live web at scale. The web isn't tool-callable, agents are programmed to please rather than admit failure, and the three failure modes (Cloudflare blocks, fake-data Labyrinth, web3-popup blindness) all surface as silent hallucinations. The fix isn't more proxies or smarter DOM scanners — it's a publisher-declared, signature-verified, honesty-required tool surface that becomes the agentic web's robots.txt."*

We optimize: max Gstack score × min implementation cost × max composability with v0.1 (Sep 30 ship).

---

## Design D1 — Add 5 read-side primitives to v0.1's 15-primitive catalog

**Pitch**: extend v0.1's catalog from 15 (write-side web3 actions) to 20 by adding `read.markdown`, `read.article`, `read.list`, `read.search`, `read.metadata`. Publishers who want their content agent-readable expose these alongside their write-side primitives.

| Frame | Score | Why |
|---|---|---|
| F1 cash flow | 2/3 | No direct revenue path; competes with Bright Data for free |
| F2 convergence | 3/3 | Aligns with Tara's framing + Atlas/Claude consumer demand |
| F3 only-X | 2/3 | Bright Data already has `scrape_as_markdown` |
| F4 leader | 2/3 | Pre-traction |
| F5 anti-establishment | 2/3 | Useful but doesn't directly counter Cloudflare/AI Labyrinth |
| F6 reflexive | 2/3 | Same loop as v0.1 but slower (read-only sites less motivated) |
| F7 macro | 2/3 | Solves part of the problem |
| F8 burden of proof | 3/3 | Easy to demo |
| F9 tail | 2/3 | Limited optionality vs honesty-protocol |
| F10 forcing | 2/3 | Doesn't change publisher economics fundamentally |
| F11 convenience | 3/3 | 5-line install |
| F12 composability | 3/3 | Composes naturally with v0.1 |
| F13 contrarian-defensible | 2/3 | Easily forkable |
| F14 rebalancing | 3/3 | Right cycle |
| F15 reflexive momentum | 2/3 | Limited case-study value |

**Aggregate D1: 35/45.** Solid but not structurally distinguishing. Bright Data already covers this read-only need at scale; we'd be a thinner free version. **Verdict: REJECT as primary ship; defer to Day-180 v0.3 if needed.**

---

## Design D2 — `.well-known/webmcp.json` discovery + publisher signature

**Pitch**: standardize a discovery file at `https://example.com/.well-known/webmcp.json` that publishes the WebMCP endpoint URL + tool catalog hash + supported primitive categories + publisher domain signature. Mirrors `robots.txt` / `sitemap.xml` / `humans.txt` pattern. Lets agents auto-discover WebMCP capability without being told. **Signature uses publisher's domain DNS TXT record (DKIM-style)** so AI Labyrinth fake content fails verification.

**The schema:**
```json
{
  "version": "0.2",
  "webmcp_url": "https://app.example.com/webmcp",
  "tool_catalog_hash": "sha256:abc...",
  "categories": ["payment.x402", "swap.execute", "wallet.connect", "read.markdown"],
  "polyfill_required": false,
  "fallback_tier": "proxy-webmcp.phamnim.dev",
  "publisher_signature": {
    "algorithm": "ed25519",
    "public_key_dns_txt": "_webmcp.example.com",
    "signature": "..."
  },
  "rate_limit": { "free_tier": 1000, "auth_tier": 100000 },
  "x402_pricing": { "default": 0.001, "premium": 0.01 },
  "supports_honesty_schema": true
}
```

| Frame | Score | Why |
|---|---|---|
| F1 cash flow | 2/3 | Indirect — drives v0.1 SDK + Pro tier adoption |
| F2 convergence | 3/3 | Cloudflare RFC 9457 + Chrome 146 + Atlas all need this |
| F3 only-X | 3/3 | Nobody has shipped this exact convention |
| F4 leader | 3/3 | First-mover canonical reference |
| F5 anti-establishment | 3/3 | Open standard vs proprietary stacks |
| F6 reflexive | 3/3 | Each adopter → discovery rate ↑ → more adopters |
| F7 macro | 3/3 | Anti-Labyrinth, anti-fake-data, fits 2026 cycle |
| F8 burden of proof | 3/3 | 1 file + 3 reference sites + Substack = irrefutable demo |
| F9 tail | 3/3 | W3C ratification path |
| F10 forcing | 3/3 | Legal + AI Labyrinth + ClaudeBot ratio all force this |
| F11 convenience | 3/3 | 1 file install |
| F12 composability | 3/3 | Universal — composes with everything |
| F13 contrarian-defensible | 3/3 | Solo Vietnamese spec author vs incumbent stack |
| F14 rebalancing | 3/3 | Perfect Q4 2026 timing |
| F15 reflexive momentum | 3/3 | Each adopter generates a case study |

**Aggregate D2: 44/45.** Workspace top-tier. **Verdict: LOCK as F1 of v0.2.**

---

## Design D3 — WebMCP-Verify (anti-Labyrinth signature standalone)

**Pitch**: ship just the response-signature primitive — every WebMCP tool response is signed by publisher domain, agent verifies. Standalone so it can be adopted by sites that don't want to publish a full discovery file.

| Frame | Score | Why |
|---|---|---|
| F1-F15 | Mixed | See aggregate |

**Aggregate D3: 41/45.** Strong but **strictly weaker than D2** — D2 includes signature AS A FIELD inside the discovery file. Shipping just signature without discovery means publishers who adopt it still get found by manual configuration only. **Verdict: REJECT standalone; absorb into D2.**

---

## Design D4 — WebMCP-Fallback (graceful degradation chain)

**Pitch**: define a standard fallback chain: native WebMCP → proxy-WebMCP (hosted) → DOM scan (Bright Data free tier) → user-browser (Atlas/Claude). Each tier explicitly more expensive in tokens / dollars. Agent picks based on max-budget.

| Frame | Score | Why |
|---|---|---|
| F1 cash flow | 3/3 | Pro tier paid by agents who need higher rate limits |
| F2 convergence | 3/3 | Composes 4 existing infra layers |
| F3 only-X | 3/3 | Nobody has shipped a unified fallback chain |
| F4 leader | 3/3 | Canonical multi-tier reference |
| F5 anti-establishment | 2/3 | Includes Bright Data — partial complicity |
| F6 reflexive | 3/3 | More agents → more proxy throughput → more revenue |
| F7 macro | 3/3 | Solves the "agent picks the right tier" problem |
| F8 burden of proof | 3/3 | Live demo at `proxy-webmcp.phamnim.dev` |
| F9 tail | 3/3 | Could become the canonical agent-network primitive |
| F10 forcing | 2/3 | Doesn't directly force publisher adoption |
| F11 convenience | 3/3 | 1-line `webmcp.discover(url)` call |
| F12 composability | 3/3 | Composes with all 4 tiers |
| F13 contrarian-defensible | 3/3 | First mover on tier-orchestration |
| F14 rebalancing | 3/3 | Right cycle |
| F15 reflexive momentum | 3/3 | Each new tier integration = case study |

**Aggregate D4: 43/45.** Strong. Slightly less anti-establishment than D2 but more economically defensible. **Verdict: LOCK as F3 of v0.2.**

---

## Design D5 — WebMCP-Honesty (status/confidence/error_proof schema extension)

**Pitch**: add a mandatory `{ status, confidence, error_proof }` field to every WebMCP tool response. Publishers MUST return this; agents MUST check it. Eliminates the invisible-failure loop at the protocol level. Compatible with Cloudflare RFC 9457.

**The schema additions:**
```typescript
interface HonestResponse<T> {
  data: T;
  status: 'success' | 'partial' | 'blocked' | 'fake_detected' | 'captcha' | 'timeout' | 'auth_required';
  confidence: number;        // 0.0 to 1.0
  error_proof?: {
    http_status?: number;
    body_hash?: string;
    timing_ms?: number;
    upstream_error?: string;
    captcha_provider?: string;
    cloudflare_ray_id?: string;  // RFC 9457 alignment
  };
  data_provenance?: {
    fetched_at: string;        // ISO 8601
    source_url: string;
    publisher_domain: string;
    signature_verified: boolean; // composes with D2
    fallback_tier?: 'native' | 'proxy' | 'scrape' | 'user_browser';
  };
}
```

| Frame | Score | Why |
|---|---|---|
| F1 cash flow | 2/3 | Indirect — increases trust in v0.1 SDK |
| F2 convergence | 3/3 | Cloudflare RFC 9457 + 60% citation 404 + AI hallucination crisis |
| F3 only-X | 3/3 | Only mandatory-honesty schema in MCP/WebMCP space |
| F4 leader | 3/3 | First-mover on mandatory honesty |
| F5 anti-establishment | 3/3 | Anti-hallucination = pro-user |
| F6 reflexive | 3/3 | Honest agents earn trust → more usage → more agents adopt |
| F7 macro | 3/3 | 60% 404 problem named publicly |
| F8 burden of proof | 3/3 | Demo of "agent admits failure" is virally compelling |
| F9 tail | 3/3 | W3C path |
| F10 forcing | 3/3 | Legal + AI Labyrinth = forced honesty |
| F11 convenience | 3/3 | 1 schema field |
| F12 composability | 3/3 | Universal |
| F13 contrarian-defensible | 2/3 | Some forkability |
| F14 rebalancing | 3/3 | Right cycle |
| F15 reflexive momentum | 3/3 | Each integration = trust-building case study |

**Aggregate D5: 43/45.** Workspace top-tier ties with D4. **Verdict: LOCK as F2 of v0.2.**

---

## Design D6 — Proxy WebMCP service (hosted at `proxy-webmcp.phamnim.dev`)

**Pitch**: hosted service that wraps Bright Data free tier as WebMCP-formatted JSON for sites without native WebMCP. Returns the same `{data, status, confidence, error_proof}` schema. Default rate limit 100 req/day per IP (free), 10K req/mo Pro tier ($5/mo).

This is the *concrete implementation* of D4. D4 is the chain; D6 is one of the rungs we own.

| Frame | Score | Why |
|---|---|---|
| F1 cash flow | 3/3 | Direct Pro-tier subscription revenue |
| F2 convergence | 3/3 | Wraps Bright Data + Cloudflare RFC + WebMCP |
| F3 only-X | 3/3 | Only WebMCP-formatted Bright Data wrapper |
| F4 leader | 2/3 | Pre-traction at ship |
| F5 anti-establishment | 2/3 | Partial — Bright Data is incumbent |
| F6 reflexive | 3/3 | Free tier hooks → Pro upgrades |
| F7 macro | 3/3 | Right cycle |
| F8 burden of proof | 3/3 | Live URL + dashboard |
| F9 tail | 3/3 | Could expand to Apify, Firecrawl, Hyperbrowser fallbacks |
| F10 forcing | 2/3 | No direct forcing |
| F11 convenience | 3/3 | 1-line agent call |
| F12 composability | 3/3 | Plugs into D4 chain |
| F13 contrarian-defensible | 3/3 | Solo Vietnamese SaaS vs incumbents |
| F14 rebalancing | 3/3 | Right cycle |
| F15 reflexive momentum | 3/3 | Each Pro user = case study |

**Aggregate D6: 42/45.** Workspace 2nd tier. **Verdict: LOCK as F3 of v0.2 (combined with D4 framework).**

---

## Design D7 — WebMCP Deep-Read pre-built primitives for top-100 sites

**Pitch**: ship pre-canned WebMCP-formatted scrapers for top-100 web2 sites (LinkedIn, Amazon, Instagram, TikTok, etc.) modeled on Bright Data's `discover` tool. Each is a deep-link API: `linkedin.read_profile({url})` → structured data even though the live UI is hostile.

| Frame | Score | Why |
|---|---|---|
| F1 cash flow | 3/3 | Direct via x402 paid calls per site |
| F2 convergence | 2/3 | Bright Data already has this |
| F3 only-X | 2/3 | Crowded |
| F4 leader | 2/3 | Pre-traction; Bright Data ahead |
| F5 anti-establishment | 2/3 | Likely violates LinkedIn ToS individually |
| F6 reflexive | 2/3 | Slow loop |
| F7 macro | 3/3 | Right cycle |
| F8 burden of proof | 2/3 | Demo costly |
| F9 tail | 2/3 | Legal exposure caps |
| F10 forcing | 2/3 | No forcing |
| F11 convenience | 3/3 | 1-line call |
| F12 composability | 3/3 | Plugs into v0.2 |
| F13 contrarian-defensible | 1/3 | Bright Data has 10x scale + legal team |
| F14 rebalancing | 3/3 | Right cycle |
| F15 reflexive momentum | 2/3 | Limited |

**Aggregate D7: 33/45.** Below threshold. **Verdict: REJECT — outside our zone of competence; legal exposure; Bright Data does it better.**

---

## Score summary table

| Design | What it does | Aggregate score | Verdict |
|---|---|---|---|
| D1 | 5 read-side primitives extending v0.1 | 35/45 | REJECT (defer to Day-180 v0.3) |
| **D2** | **`.well-known/webmcp.json` + signature** | **44/45** | **LOCK as F1** |
| D3 | Standalone signature spec | 41/45 | REJECT (absorb into D2) |
| **D4** | **Graceful-degradation fallback chain spec** | **43/45** | **LOCK as F3 framework** |
| **D5** | **`status/confidence/error_proof` schema** | **43/45** | **LOCK as F2** |
| **D6** | **Hosted proxy implementation of D4** | **42/45** | **LOCK as F3 implementation** |
| D7 | Pre-built top-100 site scrapers | 33/45 | REJECT (legal + Bright Data wins) |

## The locked v0.2 = D2 + D5 + (D4 ∪ D6) — three sub-PRDs

**F1 = D2 = `.well-known/webmcp.json` discovery + signature** — the standard publishers adopt to advertise WebMCP capability. Mirrors robots.txt. Includes ed25519 signature via DNS TXT record.

**F2 = D5 = WebMCP-Honesty schema extension** — every tool response includes `{ data, status, confidence, error_proof, data_provenance }`. Eliminates invisible-failure loop at protocol level.

**F3 = D4 + D6 = `proxy-webmcp.phamnim.dev` graceful-degradation fallback** — for sites without native WebMCP, agents query Pham's hosted proxy that returns Bright Data scraped content as WebMCP-formatted JSON. Free tier 100 req/day; Pro $5/mo.

## Why this 3-way combination scores 44/45 (vs 43/45 for the v0.1 PRD alone)

The combination locks three *complementary* improvements over v0.1:

| Without v0.2 | With v0.2 |
|---|---|
| Agents must be *told* a dApp has WebMCP | Agents auto-discover via `.well-known/webmcp.json` |
| Agent gets fake content from Labyrinth → propagates lie | Signature fails → agent falls back with explicit "couldn't verify" |
| Tool fails silently → agent fabricates success | Schema requires `status` field → agent CAN'T fabricate |
| Sites without WebMCP = unreachable / DOM-scan only | Proxy fallback wraps Bright Data as WebMCP — graceful degradation |

The aggregate effect: **WebMCP becomes the only complete answer to all three zones (open public, walled garden, web3 dApp) with honesty by default.** That's the structural lever. That's why 44/45.

## What the rejected designs teach us

- **D1 (read-side primitives) rejection** = we deliberately don't compete on Bright Data's read-side turf at v0.2. Stay focused on the structural protocol layer.
- **D3 (standalone signature) rejection** = we keep the discovery file as the single integration point so publishers don't have to think about two specs.
- **D7 (top-100 site scrapers) rejection** = we stay out of legal exposure (Amazon v. Perplexity is the cautionary tale) and let Bright Data take that risk.

The rejection logic is itself a competitive moat — it preserves Pham's solo-builder velocity by saying NO to the surfaces that require legal counsel + 10x team.

End of design brainstorm.
