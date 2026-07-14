# 06 — Portal Implementation Tasks + Monetization (v0.2.0)

> **Sprint**: Oct 14-28, 2026 (after v0.1.0 SDK ships Sep 30) · **Effort**: ~70 hours / 14 calendar days / ~5h/day · **Output**: live portal at `web3-webmcp.phamnim.dev/portal` + Stripe-paid Pro tier + 3 deploy templates

## 1. Implementation — 4 sub-PRDs (P-A through P-D)

### Sub-PRD P-A — Portal Frontend (Next.js wizard)

**Effort**: ~16 hours · **Files**: ~600 LOC TSX + Tailwind

| # | Task | Hours |
|---|---|---|
| P-A.1 | Scaffold Next.js 14 app at `apps/portal/` in `web3-webmcp` monorepo | 1 |
| P-A.2 | Step 1 UI — URL input + validation | 2 |
| P-A.3 | Step 2 UI — scan results table with toggle per primitive | 4 |
| P-A.4 | Step 3 UI — config form (name, description, hosting mode, pricing) | 3 |
| P-A.5 | Step 4 UI — share screen with QR code + copy buttons + 3 host configs | 3 |
| P-A.6 | Privy auth integration (email + wallet sign-in) | 2 |
| P-A.7 | Analytics dashboard (per-MCP call count, errors, latency chart) | 1 |

**Acceptance**: 4-step wizard navigable; auth gates Step 3+ behind Privy login.

### Sub-PRD P-B — Scanner Service

**Effort**: ~22 hours · **Files**: scanner-worker (~700 LOC TS) + 15 primitive detectors

| # | Task | Hours |
|---|---|---|
| P-B.1 | Modal/Replicate worker setup with Playwright + Chromium | 3 |
| P-B.2 | URL fetcher + 30s timeout + screenshot capture | 2 |
| P-B.3 | HTML/JS bundle extractor + minified-source de-obfuscation | 4 |
| P-B.4 | 15 primitive detectors (1.0h-1.5h each, ~18h total split) | 15 |
| P-B.5 | Wallet adapter detector (wagmi / Privy / WalletConnect / RainbowKit) | 2 |
| P-B.6 | Chain support detector (RPC URL patterns + chains array) | 1 |
| P-B.7 | Returns structured JSON detection report to API | 1 |
| P-B.8 | 10 test fixtures (Uniswap, Aave, OpenSea, Lido, Snapshot, etc.) | 4 |

**Acceptance**: scanner produces correct detection JSON for all 10 test fixtures with >85% precision.

(Tasks P-B.4 + P-B.8 are big — split P-B.4 across ~12 hours of focused detector-writing time across the sprint. The sub-PRD totals ~22 hours of scanner work; some tasks are I/O-bound waiting for Playwright + can overlap.)

### Sub-PRD P-C — Generator + Deployer

**Effort**: ~16 hours · **Files**: generator-service (~500 LOC TS) + deploy templates

| # | Task | Hours |
|---|---|---|
| P-C.1 | Code generator: detection JSON + user config → MCP server TS code | 5 |
| P-C.2 | Bundle generator: zip with `package.json`, `Dockerfile`, `vercel.json`, `wrangler.toml`, `README.md` | 3 |
| P-C.3 | Hosted deployer: deploy generated MCP to Cloudflare Workers under `mcp.phamnim.dev/<slug>` | 4 |
| P-C.4 | Slug allocator + collision check + DB persistence | 1 |
| P-C.5 | 3 deploy template starters (Vercel + Cloudflare + Railway) for self-host | 3 |

**Acceptance**: hosted mode deploys generated MCP in ≤30 seconds; self-host zip is `npm install && npm start`-runnable.

### Sub-PRD P-D — Backend API + DB + Stripe

**Effort**: ~16 hours · **Files**: API routes (~400 LOC TS) + Postgres schema + Stripe wiring

| # | Task | Hours |
|---|---|---|
| P-D.1 | Postgres schema (users, mcp_servers, mcp_calls, subscriptions) | 2 |
| P-D.2 | API route `POST /api/scan` — orchestrates scanner + saves to DB | 3 |
| P-D.3 | API route `POST /api/generate` — calls generator + returns slug | 2 |
| P-D.4 | API route `GET /api/mcps/:slug` — analytics for MCP owner | 1 |
| P-D.5 | Stripe Connect integration for Pro tier subscription ($20-$50/mo) | 4 |
| P-D.6 | Rate limiter (Upstash Redis) — 100 scans/day free, 1K calls/day per MCP | 2 |
| P-D.7 | Webhook for MCP call events → analytics aggregation cron | 2 |

**Acceptance**: full end-to-end flow works (paste URL → scan → generate → deploy → share → agent calls), Stripe Pro upgrade gates feature flags correctly.

## 2. Sprint sequencing (Oct 14-28, 2026 — 14 days)

```
Day 1-3 (Oct 14-16, ~14h)  P-A wizard UI scaffolding + Steps 1-4 wireframes
Day 4-7 (Oct 17-22, ~22h)  P-B scanner + 15 primitive detectors
Day 8-9 (Oct 23-24, ~12h)  P-C generator + hosted deployer
Day 10-11 (Oct 25-26, ~12h) P-D backend API + Stripe integration
Day 12 (Oct 27, ~6h)        End-to-end test + bug bash + UI polish
Day 13 (Oct 28, ~4h)        Substack #X+1 publish + Hacker News submission + Product Hunt prep
```

**Total: ~70 hours over 14 calendar days = ~5h/day.** Aggressive but sustainable for solo Pham, especially because:

- v0.1.0 SDK is shipped Sep 30 (one week buffer before Oct 14)
- Existing `arb-mem` Stripe + Privy infrastructure is reusable
- Cloudflare Workers free tier handles initial scale
- Daily-research prompts (Initia + GOAT) automate intel gathering, freeing focus

## 3. Infrastructure cost (Day-1 ops budget)

| Component | Provider | Cost |
|---|---|---|
| Frontend hosting | Vercel free tier | $0 |
| API + database | Vercel + Neon Postgres free tier | $0 |
| Scanner workers | Modal pay-per-second (~$0.001 per scan) | ~$0.10/day at 100 scans |
| MCP hosting | Cloudflare Workers (10M req/month free) | $0 (until 10M req/mo) |
| Domain (mcp.phamnim.dev) | Existing | $0 |
| Stripe Connect | 2.9% + $0.30 per transaction | Pass-through |
| Upstash Redis (rate limit) | Free tier | $0 |
| Auth (Privy) | $0.10/MAU | ~$10/mo at 100 MAU |
| Analytics (Plausible) | $9/mo | $9 |
| **Day-1 monthly ops** | – | **~$20/mo** |

Scales linearly: 1K MCPs × 10K calls/MCP/month = 10M req → still free tier on Cloudflare. Past that → $5/mo per 10M req increments.

## 4. Monetization model

### 4.1 Three tiers

| Tier | Price | Limits | Features |
|---|---|---|---|
| **Free** | $0 | 100 scans/day · 1K calls/day per MCP · 1 MCP per user · `mcp.phamnim.dev/<slug>` URL only | Full 15 primitives · 4 wallet adapters · self-host zip download · basic analytics |
| **Pro** | $20/mo | 1K scans/day · 100K calls/day per MCP · 5 MCPs per user · custom domain | Free tier + custom domain (`mcp.your-domain.com`) + priority routing + email support + extended analytics |
| **Team** | $200/mo | 10K scans/day · unlimited calls · 50 MCPs per user · multi-seat | Pro + bulk MCP generation + agency dashboard + 5 team seats + Slack channel support |

### 4.2 Per-call x402 paid mode (additional revenue)

Optional toggle in Step 3 of wizard: **"Charge AI agents to use your MCP."**

- User configures price per call (e.g., $0.001 USDC)
- Generated MCP includes x402 paywall via n-payment SDK
- Settlement: 70% to user / 25% to compute (Pham covers infra) / 5% platform fee
- Fees collected on-chain via existing arb-mem `X402Router.sol` (already deployed Arbitrum Sepolia)

This piggybacks on Pham's existing arb-mem + n-payment x402 infrastructure (per `2026-06-14-arb-mem-gtm-readiness-review.md` from yesterday).

### 4.3 Revenue projections

**Conservative case (Day-90)**:
- 200 active MCPs total
- 50 Pro subscribers × $20/mo = **$1,000 MRR**
- 5 Team subscribers × $200/mo = **$1,000 MRR**
- x402 paid-mode platform fees: 10K calls/day × $0.001 × 5% = **$15/day = $450/mo MRR**
- **Total Day-90 MRR: ~$2,450**

**Optimistic case (Day-90)**:
- 1,000 active MCPs
- 200 Pro × $20/mo = $4K
- 25 Team × $200/mo = $5K
- x402: 100K/day × $0.001 × 5% = $150/day = $4.5K/mo
- **Total Day-90 MRR: ~$13,500**

**Day-180 stretch (if Hacker News + Product Hunt land)**:
- 5,000 MCPs
- $30K-$50K MRR

These are real numbers (not weighted EV like grant pipeline). **Recurring revenue, paying customers, no grant dependence.**

## 5. Distribution + go-to-market

### 5.1 Launch sequence (Day 14, Oct 28)

| Channel | Action |
|---|---|
| **Substack** | "I built a portal that turns any web3 dApp into an agent-callable MCP in 5 minutes" — bilingual EN+VN |
| **Hacker News** | Submit Show HN: "Show HN: I scanned 100 dApps and turned them into MCP servers" |
| **Product Hunt** | Launch as "web3-webmcp Portal" — schedule for Tuesday-Thursday optimum |
| **Twitter/X** | Thread: "Tara at Google said WebMCP cuts agent token cost 89%. Web3 dApps need it 5x more. I built the portal." Tag Tara + Anthropic + Cloudflare. |
| **Anthropic Skills Catalog** | Submit `web3-webmcp` as agent-skill |
| **Cursor MCP catalog** | Register hosted-MCP slug pattern |
| **APAC ambassador surfaces** | Drop Vietnamese version in sqrDAO + APAC DAO + Superteam VN + Initia Discord + GOAT Discord |
| **Daily research prompts** | Update Initia + GOAT prompts to mention "portal" feature for cross-pollination |

### 5.2 Bottom-up adoption (the SaaS SaaS playbook)

The portal is **end-user-driven** rather than enterprise-procurement-driven. Founders / PMs paste URLs themselves; no sales call required. This is Cursor / Notion / Linear's playbook applied to web3 MCP generation.

### 5.3 First 100 users (warm network)

| Source | Expected count |
|---|---|
| sqrDAO + APAC DAO members trying it | 30-50 |
| Initia + GOAT daily-prompt warm DMs | 10-20 |
| Hacker News Show HN traffic | 30-100 (highly variable) |
| Product Hunt #1-3 of day | 50-200 |
| Substack #X+1 readers | 20-50 |
| Total Day-14 estimate | **140-420 users** |

If the launch hits, conversion rate to paid ~2-5% = **3-20 paid users in Day-14**, $60-$1,000 MRR Day-14.

## 6. Cross-product compounding

The portal compounds with everything Pham ships:

| Pham product | How the portal uses it |
|---|---|
| n-payment SDK (27 chains) | Generated MCPs use n-payment for x402 paid-mode |
| arb-mem (Stripe Connect) | Reuse arb-mem's Stripe wiring for Pro/Team subscriptions |
| arb-mem `X402Router.sol` | Deployed Arbitrum Sepolia; reuse for x402 settlement |
| Privy embedded wallet | Auth + connected-wallet for portal users |
| Initia + GOAT daily prompts | Identify high-fit dApps to DM for portal trial |
| `web3-webmcp` v0.1.0 SDK | The generator outputs code that uses the SDK |
| `mcp-generator` skill | The code-generator pattern was shipped in mcp-generator skill (Sep 8-15) — reuse |
| Vietnamese tutorial pipeline | "How to use the portal" = Week-X+1 tutorial |
| Cohort 1 of XRPL APAC builders | Force-feed portal to cohort builders as "make your dApp agent-ready in 5 minutes" |

**No cost is wasted**. Every existing component compounds into the portal launch.

## 7. Gstack score impact (vs v0.1.0 SDK alone)

The portal upgrade lifts the v0.1.0 PRD from Gstack 43/45 → **44/45**:

- **F1 cash-flow**: 3/3 → 3/3 stable, but **direct MRR** vs platform-play indirect. Stronger.
- **F4 leader**: 2/3 → **3/3** because portal makes the SDK accessible to non-developers, broadening leader-recognition surface.
- **F10 convenience moat**: 3/3 → 3/3 stable, but **5-minute paste-and-share** vs 5-minute integration code = order of magnitude lower friction for non-dev users.

The 1-point gain is concrete: F4 closes from "first-mover pre-traction" to "first-mover with active traction" once portal MRR > $0.

## 8. The single sentence

> *"v0.2.0 Portal transforms web3-webmcp from a developer SDK addressing ~50K APAC web3 devs into a no-code SaaS addressing ~500K web3 product owners — 10x TAM expansion. The 4-step wizard (paste URL → scan → configure → share) takes ≤5 minutes; backend Playwright scanner detects 15 primitives across 10+ test dApps with >85% precision; generator emits self-host zip OR deploys to `mcp.phamnim.dev/<slug>` in ≤30 seconds; Stripe-paid Pro/Team tiers ($20-$200/mo) generate Day-90 conservative $2.5K-$13.5K MRR; cross-compounds with arb-mem Stripe + n-payment x402 + Privy auth + Cloudflare Workers free tier (Day-1 ops cost ~$20/mo)."*

End of portal implementation + monetization.
