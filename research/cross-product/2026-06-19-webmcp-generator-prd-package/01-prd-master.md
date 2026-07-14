# 01 — PRD Master: WebMCP Generator v1.0 (Mode A + Mode B)

> **Document type:** Product Requirements Document (master)
> **Format:** pm-skill 8-section template
> **Status:** Draft for sprint Aug 11-24, 2026
> **Owner:** Pham Nim
> **Stakeholders:** Solo (Pham); engineering + product authoring + QA + DevRel content all owned by Pham

---

## §1 — Problem Statement

### 1.1 Current state (Jun 19, 2026)

The agentic web has structurally fragmented into 3 zones:
- **Zone A (open public web, ~60-80%)**: Cloudflare blocks ~20% by default since Jul 2025; AI Labyrinth feeds fake decoy pages
- **Zone B (authenticated walled gardens, ~15-25%)**: 0/5 success rate without paid proxies
- **Zone C (web3 dApps, ~5-10%)**: Structurally DOM-unscannable

ClaudeBot's **crawl-to-refer ratio is 10,600:1** (every 10K pages crawled = 1 referral). Production browser agents land at **50-60% accuracy** on real traffic vs 90%+ on benchmarks.

Chrome 146 shipped WebMCP preview in Feb 2026. The standard exists. **But shipping a WebMCP today requires writing custom MCP server code — and 99% of site owners can't or won't.**

Per `freecodecamp.org` Jun 2026: *"WebMCP is shipping with 0% adoption."*

### 1.2 The structural fix

Site owners need to expose **a typed, paid agent surface** instead of being scraped. Site owners get incentive (revenue per call), agents get reliability (>95% production accuracy), Pham takes a 10% platform fee on the hosted-proxy tier.

### 1.3 The 5 specific gaps

| # | Gap | What buyer/owner sees today | What they want |
|---|---|---|---|
| 1 | No URL → WebMCP generator UI | "Read the spec, write 200-line MCP server" | "Paste URL → 90s → bundle download" |
| 2 | No paid-tool monetization wiring | "Install n-payment SDK + write paidTool wrappers manually" | "One config field: `monetize: { price: '0.001 USDC' }`" |
| 3 | No hosted-proxy for non-DevOps sites | "Run a Node server" | "Paste 1 script tag" |
| 4 | No publisher signature workflow | "Manually generate ed25519 + DNS-TXT" | "Run `npx webmcp-sign`" |
| 5 | No Mode A vs Mode B split | "Either run MCP server or don't have one" | "Pick per-site based on technical capacity" |

---

## §2 — Objectives & Success Metrics

### 2.1 Primary objectives (must hit)

1. **OBJ-1 (FE+BE):** webmcp.phamnim.dev landing + URL paste flow → scan + LLM analyze + emit 4-file bundle in 90s p95
2. **OBJ-2 (BE):** generator produces valid `.well-known/webmcp.json` (per Jun 17 F1) + `webmcp-tools.js` + `webmcp-server.ts` + `README-deployment.md`
3. **OBJ-3 (FE):** tool review UI lets owner customize names + descriptions + monetization price + payTo address
4. **OBJ-4 (Mode A only):** ZIP download endpoint streams the 4-file bundle + ed25519 signing CLI works via `npx webmcp-sign`
5. **OBJ-5 (Mode B only):** Cloudflare Workers proxy at `proxy-webmcp.phamnim.dev/[domain]` with KV cache + Bright Data fallback + 90/10 USDC split
6. **OBJ-6 (BE):** n-payment paidTool integration: every emitted server.ts wraps tools with `paidTool({ price, handler, payTo })`

### 2.2 Success metrics (KPIs)

| KPI | Day-7 (A1 ship) | Day-14 (A2+A3 ship) | Day-30 |
|---|---|---|---|
| Standard site smoke pass rate | 5+ of 7 | 5+ of 7 | 7 of 7 |
| Generator p95 latency (scan→bundle) | <90s | <90s | <60s |
| Mode A self-host deployments | 0 (pre-deploy) | 1+ (Pham's site) | 20+ |
| Mode B hosted-proxy deployments | 0 | 0 | 10+ |
| Cumulative paid tool calls (USDC) | 0 | 1+ ($0.001 test call) | 100+ |
| Platform fee revenue (USDC) | 0 | $0 | $5+ |
| Generated WebMCPs in production | 0 | 1+ | 30+ |
| Anthropic Skills Catalog feature OR Cloudflare Browser Run reference | 0 | 0 | ≥1 |

### 2.3 Non-goals (explicitly NOT chasing)

- ❌ A new MCP standard — sticks with `mcp.schema.org` MCP spec
- ❌ Custom DOM scraper — uses Cloudflare Browser Run + Bright Data
- ❌ Sui/Walrus/decentralized hosting Day-1 (sites that want that self-host on Mode A)
- ❌ Browser extension Day-1 — Chrome 146 native already supports navigator.webMCP
- ❌ Custom auth/identity system — defers to ed25519 DNS-TXT signature
- ❌ Multi-tenant SaaS dashboard with analytics (Day-30 follow-up)
- ❌ AI schema improver (Day-180)
- ❌ Workflow comparison view (out of scope entirely)

---

## §3 — Target Segments / Users

### 3.1 Primary: Site Owners (Mode A or B)

**Persona: "Alex the indie founder"**
- Has a site (e-commerce / SaaS / blog / dApp)
- Wants to be agent-ready in <10 minutes
- Splits roughly: 50% want Mode A (technical, want sovereignty); 50% want Mode B (non-DevOps, want zero setup)
- JTBD: *"I want my site to be discoverable + monetizable by AI agents without writing a custom MCP server."*

### 3.2 Secondary: Agent Developers (Buyer side)

**Persona: "Bob the agent builder"**
- Building autonomous agents in Claude Code / Cursor / Kiro CLI
- Wants reliable typed tool surfaces, not DOM scraping
- Already uses n-payment SDK for paid call settlement
- JTBD: *"I want to find agent-ready sites + integrate them in 3 minutes."*

### 3.3 Tertiary: Pham (operator)

- Wants 10% platform fee on Mode B revenue + Substack content for grant pitches
- JTBD: *"I want a shippable cross-product proof-point that monetizes itself within 30 days."*

---

## §4 — Value Proposition

### 4.1 For Alex (primary)

> *"Paste your URL → 90 seconds later, your site is agent-ready and earning USDC per tool call. Pick Mode A (download bundle, deploy yourself, keep 100% of revenue) or Mode B (1-line script tag, hosted by us on Cloudflare Workers, 90/10 split)."*

### 4.2 For Bob (secondary)

> *"Discover agent-ready sites via the paid-mcp.phamnim.dev directory + invoke their typed tools via your existing n-payment SDK. No DOM scraping. >95% production accuracy. $0.001-1% per call."*

### 4.3 For Pham (tertiary)

> *"Mode B's 10% platform fee compounds via Cloudflare Workers' edge cache. By Day-30, ≥30 sites + ≥100 paid tool calls = ~$5+ daily fee revenue + Substack content + Anthropic Skills Catalog reference + grant pitch artifact."*

---

## §5 — Solution Overview

### 5.1 Architecture

```
   webmcp.phamnim.dev (this product)
   │
   ├── Scan layer: Cloudflare Browser Run + Bright Data fallback
   ├── Analyze layer: Claude Sonnet 4.5 via Bedrock Converse
   ├── Emit layer: 4 files (.well-known/webmcp.json, .js, .ts, README.md)
   │
   └── Two delivery modes (user picks per-site):
       │
       ├── MODE A (self-host)
       │   • User downloads ZIP
       │   • Deploys server.ts to Vercel/CF/Node
       │   • Configures DNS + ed25519 signature
       │   • 100% USDC revenue to owner
       │
       └── MODE B (hosted-proxy)
           • User pastes 1 script tag
           • Cloudflare Workers serves WebMCP at proxy-webmcp.phamnim.dev/[domain]
           • Bright Data wraps target site for JS-SPA cases
           • 90% USDC owner / 10% Pham
```

### 5.2 Sub-PRD references

- **A1 Generator (shared)** → [`02-prd-A1-generator-shared.md`](./02-prd-A1-generator-shared.md)
- **Mode A self-host** → [`03-prd-mode-a-self-host.md`](./03-prd-mode-a-self-host.md)
- **Mode B hosted-proxy** → [`04-prd-mode-b-hosted-proxy.md`](./04-prd-mode-b-hosted-proxy.md)
- **65 bite-sized tasks** → [`05-implementation-tasks-bite-sized.md`](./05-implementation-tasks-bite-sized.md)
- **32 acceptance criteria** → [`06-acceptance-criteria-checklist.md`](./06-acceptance-criteria-checklist.md)

---

## §6 — Acceptance Criteria (master)

Master-level acceptance criteria. Detailed per-mode criteria live in sub-PRDs.

### AC-MASTER-1 — End-to-end smoke (Mode A)

- [ ] User pastes URL → 60-90s later sees tool list
- [ ] Reviews + customizes 3 tools (sets prices)
- [ ] Downloads ZIP
- [ ] Deploys to Vercel
- [ ] Runs `npx webmcp-sign`
- [ ] Agent fetches `.well-known/webmcp.json` from owner's domain
- [ ] Agent invokes tool, receives 402, pays via n-payment, tool returns
- [ ] 100% USDC flows to owner's `payTo`

### AC-MASTER-2 — End-to-end smoke (Mode B)

- [ ] User pastes URL → 60-90s later sees tool list
- [ ] Reviews + customizes 3 tools
- [ ] Selects "hosted-proxy" + clicks Deploy
- [ ] Site shows 1-line `<script>` tag
- [ ] User pastes into their site's `<head>`
- [ ] Agent fetches `proxy-webmcp.phamnim.dev/[domain]/.well-known/webmcp.json`
- [ ] Agent invokes tool → Cloudflare Worker proxies → tool returns via Bright Data fallback
- [ ] 90% USDC owner / 10% Pham

### AC-MASTER-3 — Performance

- [ ] Generator p95 <90s for 7 standard sites
- [ ] Mode A bundle download <2s
- [ ] Mode B proxy response p95 <200ms (warm cache)

### AC-MASTER-4 — Privacy + Security

- [ ] No user-data persistence beyond generation session (config + token TTL 30 days max)
- [ ] All `.well-known/webmcp.json` files signed correctly
- [ ] No critical CVEs in our code or dependencies

### AC-MASTER-5 — Backward compatibility

- [ ] Sites NOT using webmcp.phamnim.dev unaffected
- [ ] Master flag `FEATURE_WEBMCP_GENERATOR=false` disables full product

---

## §7 — Release Plan

### 7.1 Sprint windows

- **A1 (Generator)**: Mon Aug 11 → Sun Aug 17 (7 days, ~30h)
- **A2 (Proxy + Honesty)**: Mon Aug 18 → Thu Aug 21 (4 days, ~16h)
- **A3 (n-payment integration)**: Fri Aug 22 → Sun Aug 24 (3 days, ~12h)
- **Total:** 14 days, ~58h

### 7.2 Phased rollout

**Phase 1 — Internal canary (Day-7 EOD Aug 17)**
- A1 deployed to staging
- Pham personally tests on his own site

**Phase 2 — Production Mode A (Day-11 EOD Aug 21)**
- A1 + A2 + Mode A complete
- Soft-launch to 3 known site owners

**Phase 3 — Mode B GA (Day-14 EOD Aug 24)**
- A3 complete
- Substack post #N+6 published Aug 24-25
- Vietnamese tutorial draft

**Phase 4 — Day-30 review (Sun Sep 21)**
- KPI evaluation
- Plan v1.1 if 6/8 KPIs hit

### 7.3 Dependencies

| Dep | Owner | Status |
|---|---|---|
| Cloudflare Browser Run API access | Cloudflare | ✓ live |
| Bright Data residential proxy | Bright Data | ✓ free tier accessible |
| n-payment SDK v0.28 | Pham | ✓ shipped |
| Bedrock Converse API | AWS | ✓ live (per Jun 19 design) |
| Chrome 146 navigator.webMCP | Google | ✓ preview (behind feature flag) |
| `phamnim.dev` DNS for signing | Pham | ✓ control |
| `proxy-webmcp.phamnim.dev` Cloudflare Worker | Pham (new) | will configure Day-1 |

---

## §8 — Open Questions / Out of Scope

### 8.1 Open questions (need answer BEFORE Day-1 sprint)

| Q | Decision (today) | Day to revisit |
|---|---|---|
| Mode B revenue split: 80/20 or 90/10? | **90/10** (per Jun 17 design) | Day-30 if customer feedback indicates |
| Mode A: emit Vercel-specific config? | NO — emit framework-agnostic README | Day-60 if Vercel partnership materializes |
| Sign manifest with which key tier (short-term Bedrock vs long-term)? | LONG-TERM key for production stability | Day-60 review |
| Daily/weekly digest of tool calls per site? | NO Day-1; defer to Day-30 SaaS dashboard | Day-30 |
| Custom-domain proxy support (proxy.acme.com instead of proxy-webmcp.phamnim.dev/acme.com)? | NO Day-1 | Day-90 if enterprise customer asks |

### 8.2 Out of scope (explicit non-goals)

- ❌ Multi-tenant SaaS dashboard with analytics — Day-30
- ❌ AI schema improver — Day-180
- ❌ Workflow comparison — out of scope entirely
- ❌ Custom domain proxy — Day-90
- ❌ Browser extension companion — Chrome 146 native obsoletes it
- ❌ Email push notifications on paid tool calls — Day-60
- ❌ Mode C "embedded" (where we install ourselves into the site's runtime) — Day-180
- ❌ Decentralized hosting (Sui/Walrus) — Day-180

End of master PRD.
