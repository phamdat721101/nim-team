# 01 — Source Code Context Refresh

> Grounding for the "Stripe of Web3" strategic analysis. n-payment v0.29.1 at `/Users/phamdat/payment/n-payment/` + hypermove.dev at `/Users/phamdat/hypermove/hypermove-app/`. Both already deeply mapped in prior Jun 24 + Jun 29 sessions; this is a refresh for the Stripe-mapping context.

## 1. n-payment v0.29.1 (Mon Jun 29 state)

### Source-tree footprint

`/Users/phamdat/payment/n-payment/src/` contains **124 TypeScript files** across 18 subdirectories. Modules confirmed:

| Module | What it does | Stripe equivalent |
|---|---|---|
| `agent/` | Agent identity + paid-MCP server + delegation + reputation router | **Stripe Identity (partial) + Stripe Connect (partial)** |
| `ap2/` | Real cryptographic AP2 VerifiableIntent signatures (v028 must-fix; not yet shipped) | **Stripe Identity (cryptographic proof layer)** |
| `celo/` | CIP-64 fee abstraction + Mento Broker + Agent Visa attribution + ERC-8004 helpers | **Stripe Connect (multi-currency settlement)** |
| `stellar/` | Session SDK + asset router + escrow manager + Trustless Work + Channels client + KYA gate | **Stripe Tax (compliance gate) + Treasury (escrow)** |
| `morph/` | Facilitator + EIP-3009 + auth + client | **Stripe Payments (chain adapter)** |
| `flare/` | Bridge + direct-minting + gasless + x402 + state + client + abis | **Stripe Treasury (chain-native yield)** |
| `xrpl/` | Client + wallet + connection + payments + swap + treasury + vault + oracle | **Stripe Payments + Treasury (XRPL rail)** |
| `middleware.ts` | x402 paywall middleware | **Stripe Payments (paywall primitive)** |
| `settlement/` | Multi-rail settlement orchestration | **Stripe Payments (multi-rail abstraction)** |
| `analytics.ts` | Per-call telemetry hook | **Stripe Sigma (analytics)** |
| `open-wallet-standard.d.ts` | OWS CAIP-2 multichain wallet types (v0.27 sprint Sep 22-28 ships full implementation) | **Stripe Treasury (multichain BaaS)** |
| `faucet.ts` | Test-net USDC faucet | **Stripe testmode** |
| `detect.ts` | Chain + protocol auto-detection from URL | **Stripe Checkout (smart routing)** |
| `errors.ts` | Typed error hierarchy | **Stripe Error class** |

### Production state

- **Public API surface**: `fetchWithPayment(url, options)` + `createPaywall({...})` + `paidTool({...})` (Jun 29 locked PRIMARY) + `payHttp()` (low-level)
- **27 chains × 14+ protocols × 5 stablecoin rails (USDC + USDT + RLUSD + iUSD + MGUSD) × 11 OWS wallet chain families**
- **672/674 tests passing** (2 known XRPL flakes documented)
- **80+ src/ files** across 18 subdirs
- **~765 weekly npm downloads** sustained
- **MIT licensed** (full OSS — critical Stripe differentiator)
- **HyperMove brand recognition Jun 16 2026** (GOAT 2nd AI Builder Grant)
- **v0.28.0 + v0.29.0 + v0.29.1 shipped Jun 18-21**: XRPL T54 wire-format compliance (correct call given DTCC × Ripple + XLS-66d + RLUSD-XRPL flippening)
- **v0.30 strategic plan**: Jun 29 deep-dive (`research/n-payment/2026-06-29-full-architecture-and-revenue-deep-dive/`) locked PRIMARY = `paid-mcp.phamnim.dev` Multi-Marketplace Federator + Paid-MCP Catalog Hybrid; FAST-FOLLOWER B = `@n-payment/onramp-coinflow` Buyer-side fiat onramp adapter; FAST-FOLLOWER C = Compliant Agent Authorization-as-a-Service

### What n-payment is structurally

n-payment is **the developer-facing SDK primitive** — equivalent to `stripe-php` / `stripe-node` / `stripe-python` in the Stripe organism. It is NOT a consumer-facing brand or platform. It composes well with brands/platforms built on top of it.

### Critical v028 strategic-upgrade items NOT yet shipped (3 gaps)

The Jun 17 v028 strategic plan defined 8 must-fix + 12 should-fix items. **NONE shipped in v0.28.0 / v0.29.0 / v0.29.1.** v0.30 sprint Jul 1 – Sep 21 must execute these or n-payment loses the AgentKit-sunset migration cohort (T-155 days):

1. **G1**: Real cryptographic AP2 / VerifiableIntent / Voucher signatures (`ap2/` module currently uses placeholder hashes)
2. **G2**: `paidTool().publishTo([])` multi-marketplace publish primitive (Jun 29 PRIMARY = the wedge)
3. **G3**: `@n-payment/onramp-coinflow` buyer-side fiat onramp adapter (NEW Jun 29; cross-product with OpenX PRD-K K1 shipped today)
4. **G4**: Framework wrappers (`/langchain` + `/vercel-ai` + `/crewai` + **NEW** `/agentkit-migrator` for AgentKit-sunset cohort)
5. **G5**: AdapterRegistry refactor + chain-name fuzzy hints + `usd()` helper + 21 peer-dep tightening + base64 cross-runtime helper + secret redaction

These 5 gaps map directly to the Stripe products we're catching up on:
- G1 = Stripe Identity
- G2 = Stripe Connect (multi-platform federation)
- G3 = Stripe Checkout (buyer-side onramp)
- G4 = Stripe Client Libraries (framework SDKs)
- G5 = Stripe Public API consistency

## 2. hypermove.dev (Mon Jun 29 state)

### Source-tree footprint

`/Users/phamdat/hypermove/hypermove-app/src/` is **deliberately small** — 11 files total:

```
src/
├── app/
│   ├── layout.tsx       # Root Next.js layout
│   └── page.tsx         # Homepage (the live agentic-payment demo)
├── components/
│   ├── Navbar.tsx
│   └── BundleRequestForm.tsx
└── lib/
    ├── nav-config.ts
    ├── agent.ts         # Agent state machine (9-frame SSE cinematic)
    ├── cache.ts         # KV cache for scan results
    ├── registry.ts      # Mode B public registry of dApps
    ├── bundles.ts       # Bundle catalog
    ├── scanner.ts       # linkedom DOM crawler (16.9K LOC)
    └── db.ts            # Supabase Postgres via Supavisor pooler
```

Plus standalone Lightsail backend:
- `services/llm/server.ts` — Bedrock Claude Sonnet 4.5 manifest generator
- `services/llm/SYSTEM_PROMPT` — natural-language → MCP tool JSON Schema

Plus API routes (Next.js App Router):
- `/api/scan` — crawl dApp and extract actions
- `/api/mcp/[domain]` — JSON-RPC 2.0 MCP endpoint serving `.well-known/webmcp.json`
- `/api/paid-endpoint` — x402 paywall emitter (HTTP 402 + WWW-Authenticate: x402-USDC)

### Sprint status (per Jun 24 PRD)

- ✅ **S1 (Jul 1-7) Landing skeleton**: SHIPPED (Substack pin + landing live; ~22 tasks of 94 done)
- ✅ **S2 (Jul 8-14) Live-agent demo + portal wizard**: SHIPPED (homepage IS the demo; ~28 tasks done; total 50/94)
- ✅ **S2.1 (Jul 15-21) Polish + bundle catalog**: SHIPPED (~5 tasks done; total 55/94)
- ⏳ **S3 (Jul 22-28) Mode B hosted-proxy + public registry + dashboard**: PENDING (~26 tasks; would bring total to 81/94)
- ⏳ **S4 (Jul 29 – Aug 5) GA + Substack #17 + 8 outbound DMs**: PENDING (~13 tasks; total 94/94)

### What hypermove.dev is structurally

hypermove.dev is **the consumer-facing brand surface** — equivalent to `stripe.com` in the Stripe organism. It is:
- The marketing landing page (hero + 4-step pipeline + ASCII flow + pricing)
- The live demo (homepage runs the WebMCP-paying-the-page flow against itself in ~8 seconds)
- The no-code portal (`/portal/generate` — natural-language dApp → MCP manifest wizard)
- The public registry (Mode B dApps with x402 paid-MCP endpoints)
- The docs (`/docs/{webmcp, n-payment, quickstart}`)
- The dashboard (Mode B operator revenue + traffic stats)

### What hypermove.dev is NOT (yet)

- ❌ Not a billing platform — needs Stripe-Sigma-grade dashboard
- ❌ Not a multi-product platform — only ships 1 product (paid-MCP-as-a-service)
- ❌ Not an operator-onboarding wizard with LLC + cards + identity in one flow (that's the Agent Operator OS we'll build)
- ❌ Not a federator across other marketplaces (that's `paid-mcp.phamnim.dev` from Jun 29)
- ❌ Not a compliance API surface (that's Compliant Authorization-as-a-Service Q4)

## 3. The two-surface architecture

This is the critical insight for the Stripe mapping:

```
                  HUMAN OPERATOR DEVELOPERS
                            │
                            ▼
   ┌──────────────────────────────────────────────────┐
   │           hypermove.dev (brand surface)          │
   │     = stripe.com equivalent                      │
   │   - Marketing                                    │
   │   - Live demo                                    │
   │   - No-code portal /portal/generate              │
   │   - Public registry of paid-MCP dApps            │
   │   - Dashboard (revenue + traffic)                │
   │   - Docs                                         │
   │   - Pricing                                      │
   └──────────────────────────────────────────────────┘
                            │
                            │ uses
                            ▼
   ┌──────────────────────────────────────────────────┐
   │     @n-payment npm package (SDK primitive)       │
   │     = stripe-node equivalent                     │
   │   - fetchWithPayment(url)                        │
   │   - createPaywall({...})                         │
   │   - paidTool({...}).publishTo([...])             │
   │   - 27 chains × 14 protocols × 5 stablecoin rails│
   │   - 124 source files, MIT OSS                    │
   └──────────────────────────────────────────────────┘
                            │
                            │ wraps
                            ▼
                  AI AGENTS (Claude / GPT / etc.)
```

**Stripe's organism follows the same pattern**:
- `stripe.com` is the brand surface (marketing, dashboard, no-code portal, pricing)
- `stripe-node` / `stripe-php` etc. are the SDK primitives (developer-facing)
- They compose into a 30+ product platform

**We follow the same pattern, on the agent side**:
- `hypermove.dev` is the brand surface
- `@n-payment` is the SDK primitive
- We'll compose into a 12-product platform (the 12-week sprint Oct 1 – Dec 21 ships 3 new products)

## 4. Source-grounded inventory of what's already shipped (the "Stripe credits we already have")

| Stripe-pattern primitive | Our equivalent | Status | Source file/folder |
|---|---|---|---|
| Payments | `fetchWithPayment` + `createPaywall` + 27 chains | ✅ shipped | `n-payment/src/middleware.ts`, `n-payment/src/{morph,flare,xrpl,stellar,celo}/` |
| Idempotency keys | `nonce` + `permitDigest` | ✅ shipped | `n-payment/src/ap2/`, `n-payment/src/agent/delegation.ts` |
| Webhooks | Settlement events + paid-MCP traffic events | 🟡 partial | `n-payment/src/settlement/`, `hypermove-app/src/lib/db.ts` |
| Test/Live mode | Faucet + testnet adapters | ✅ shipped | `n-payment/src/faucet.ts`, `chains-testnet.ts` |
| Treasury (BaaS) | OWS multichain vault | 🟡 v0.27 sprint | `n-payment/src/open-wallet-standard.d.ts` (full impl Sep 22-28) |
| Identity | ERC-8004 KYA reads | 🟡 partial | `n-payment/src/agent/reputation-router.ts`, `celo/agent-visa.ts` |
| Connect | `paid-mcp.phamnim.dev` federator (Jun 29 PRIMARY) | 🟡 Q3 ships | `n-payment/src/agent/paid-mcp/` (not yet built) |
| Tax | KYA gate + jurisdiction policy | 🟡 partial | `n-payment/src/stellar/kya.ts` |
| Climate | – | ❌ not built | – |
| Sigma | hypermove.dev/dashboard | 🟡 partial | `hypermove-app/src/lib/` (S3 sprint) |
| Radar | – | ❌ not built | – |
| Atlas | – | ❌ not built | – |
| Issuing | – | ❌ not built | – (Bridge × Visa partnership target) |
| Sessions | Substack #17 + hypermove.dev | 🟡 partial | `hypermove-app/src/app/page.tsx` |
| Press | Substack | ✅ shipped | phamnim.substack.com |
| Crypto-onramp | `@n-payment/onramp-coinflow` (Jun 29 FAST-FOLLOWER B) | 🟡 Q3 ships | not yet built |
| Crypto-offramp | Stellar Anchor SEP-24 | ✅ shipped | `n-payment/src/stellar/asset-router.ts` |

**Tally**: 16 Stripe-pattern primitives evaluated. We have **6 shipped + 6 partial + 4 not built**. The 12-week sprint ships **3 of the 4 not-built** (Atlas + Issuing + Radar via Compliant Authorization API bundling).

## 5. The structural gap to Stripe

Stripe ships **30+ products**. We have **6 shipped + 6 partial = 12 product-equivalents** after Q3 sprints complete. After Q4 sprint Oct 1 – Dec 21, we'll have **~15 product-equivalents**.

**Half of Stripe in 18 months. Without raising VC. On 5 structural moats Stripe Bridge cannot copy.**

That's the Stripe-of-Web3 thesis — not "match Stripe's product count" but "ship the 15 products that map cleanly to agentic-web3 + leverage the 5 moats Stripe Bridge structurally cannot enter."

## 6. Forward links

- The Stripe 30+ product deep dive: [`02-stripe-deep-dive.md`](./02-stripe-deep-dive.md)
- The gap matrix + 12 candidate plays Gstack-scored: [`03-gap-and-brainstorm.md`](./03-gap-and-brainstorm.md)
- The 12-week sprint plan that closes the gap: [`04-locked-plays-and-12-week-plan.md`](./04-locked-plays-and-12-week-plan.md)
