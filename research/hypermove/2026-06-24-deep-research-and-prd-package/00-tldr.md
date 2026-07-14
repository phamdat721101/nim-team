# 00 — TL;DR

> *"HyperMove is the brand GOAT Network gave Pham Nim's n-payment SDK when it was funded as the 2nd AI Builder Grant project on June 16, 2026. The implementation work is `hypermove.dev` — a single BD-facing surface where the homepage IS a WebMCP-enabled dApp, an AI agent visiting the page reads the manifest, hits a $0.01 `payment.x402` paywall, signs through n-payment, and gets a 200 OK before the visitor finishes reading the hero. No Kinetic dependency; no third-party live demo; the proof IS the page. Four 7-day sprints ship landing-skeleton → live-agent demo + portal wizard → Mode B hosted-proxy + registry → GA + Substack #17 between Jul 1 and Jul 30, ~80 engineering hours, 44/45 Gstack."*

## 5 headline takeaways

1. **HyperMove decoded** — the umbrella brand for Pham Nim's funded n-payment SDK under the GOAT AI Builder Grants Program (announced [Jun 16, 2026](https://www.goat.network/news/meet-hypermove-bitcoin-backed-payments-for-ai-agents)). Underneath: n-payment v0.29.1 on npm (27 chains × 14 protocols) + `@phamnim/web3-webmcp` v0.3 (107/107 tests). The HyperMove implementation surface is the new domain `hypermove.dev`. **Kinetic is not part of this positioning** — `hypermove.dev` itself is the live demo.

2. **Three "first-and-only" claims (from the canonical article)**:
   - **Agents never touch a private key.** OWS vault holds keys + enforces per-tx policy (spending limits, chain restrictions, USDC/USDT/WBTC/PegBTC allowlist) before signing.
   - **BTC is the treasury; USDC is borrowed just-in-time.** Lock PegBTC as collateral, borrow only the per-call USDC, pay, repay, unlock — automatically. No idle-stable carrying cost.
   - **Five lines, not five hundred.** `fetchWithPayment()` unifies GOAT x402 + ERC-8004 identity + BTC lending vault + OWS signing into one call.

3. **`hypermove.dev` site map (8 routes, locked)** — `/` (live agent demo on homepage) · `/docs/webmcp` · `/docs/n-payment` · `/docs/quickstart` · `/portal` (4-step wizard, paste URL → 7-file bundle) · `/dashboard` (analytics + USDC ledger) · `/registry` (public Mode B catalog) · `/pricing`. Plus `.well-known/webmcp.json` + `.well-known/agent.json` + `/api/mcp` + `/sitemap.json` machine endpoints.

4. **Gstack aggregate 44/45.** 14 frames at 3/3 (F1 right time, F2 convergence, F3 only-X, F5 anti-establishment authenticity, F6 reflexive loop, F7 burden-of-proof inverted, F8 quantified proof, F9 structural forcing, F10 convenience moat, F11 composability, F12 contrarian-defensible, F14 rebalancing, F15 anti-establishment open-source) + F4 leader-in-growing-space at 2/3 pending Day-30 KPI. F13 low-float n/a (no token). **Pessimistic floor 39/45** if Chrome 146 native WebMCP spec changes break v0.3 SDK compatibility AND zero Mode B registrations by Day-90. Path to 45/45 by Day-180 once F4 → 3/3.

5. **4-sprint plan, Jul 1-30, ~80h at 2.7h/day average** — fits inside Pham's existing 60h/week alongside OpenLoop main sprint (Jul 1-30) + Vietnamese tutorial pipeline + Dev Advocates application. **Day-30 KPIs**: 25 Mode B dApps · 1 000 npm DLs/wk · 50 paid calls/day · 4 Vietnamese tutorials · Substack #17 live. **Day-90 KPIs**: 100 Mode B dApps · 5 000 npm DLs/wk · 1 000 paid calls/day · 1 enterprise pilot signed at $2-10K/mo · Anthropic Skills Catalog featured listing. **Q3 weighted pipeline**: ~$140K floor / ~$320K with pilots (GOAT expansion grant $25-75K @ 65-80% + Anthropic co-mkt in-kind + Vercel Pro credits + 1 enterprise pilot $50K MRR @ 15% annualized + Substack ad sponsor + Vietnamese DevRel slot).

## The locked one-line for marketing

> **"hypermove.dev — make any web3 dApp agent-callable in 3 lines of HTML. Monetize in 5 minutes."**

Subhead: *"WebMCP for web3 + n-payment for x402-USDC. 27 chains, 14 protocols, no Stripe, no Redis, no servers — an AI agent just paid this page $0.01 to load it. Funded by the GOAT AI Builder Grants Program."*

## Why now (5-frame convergence)

| Frame | Signal | Evidence |
|---|---|---|
| **F2 convergence** | Chrome 146 ships WebMCP nightly | Tara, Google Chrome DevRel, Feb 2026 — 89% token-cost reduction (10 000 → 40 tokens per action) |
| **F2 convergence** | Three-layer agent commerce stack locked | Google A2A + Anthropic MCP + Coinbase/Cloudflare x402 — blockeden.xyz Apr 2026 |
| **F3 only-X** | 13K+ MCP servers on GitHub, 0 web3-aware client-side | tensorway.com Jun 2026 list + mixpeek Jun 22 rankings — all server-side, all pull-only |
| **F4 leader** | 10 agent-payment standards, zero interoperability | ACP · UCP · Shopify Agents · Amazon Buy for Me · Mastercard Verifiable Intent · Stripe Machine Payments · x402 · Google Agentic Checkout · Visa Ready · Klarna Agent Mode |
| **F9 structural forcing** | GOAT Builder Grant funded HyperMove Jun 16 + 165M x402 txns/year | goat.network/news + @GOATNetwork Jun 17 — agent payments crossed 165M txns in 2026, with the post-Feb decline framing the market as post-hype, pre-utility |

## Sprint window

| Sprint | Dates | Anchor | Demoable | Status |
|---|---|---|---|---|
| **S1 — Landing + Docs Skeleton** | Jul 1-7 | Static hero + `/docs/webmcp` + `/docs/n-payment` + Cal.com booking | All 35 features stubbed on Vercel preview | not started |
| **S2 — Live Agent Demo + Portal Wizard** | Jul 8-14 | Working `/portal` wizard end-to-end + animated hero with live agent panel | Anonymous visitor can paste URL → get 4-file ZIP in 5 min | not started |
| **S3 — Mode B Hosted + Registry + Dashboard** | Jul 15-22 | mcp-host wired to `hypermove.dev` domain · 5 seed registrations · live revenue ledger | Public `/registry` with 5+ live Mode B dApps and live USDC ledger | not started |
| **S4 — GA Launch + Substack #17** | Jul 23-30 | Production DNS + 5 Vietnamese tutorials + Substack #17 launch post + 8 outbound DMs | "Built and shipped in 30 days" Substack live Mon Aug 3 | not started |

## What this session deliberately does NOT do

- **No Kinetic citation in any positioning content.** The GOAT article quote that cites Kinetic is preserved in [`01-source-code-context.md`](./01-source-code-context.md) §4 as transparent source provenance only — but every feature, flow, recipe, motion spec, and Substack draft in this PRD package operates without Kinetic.
- **No new SDK.** n-payment v0.29.1 and `@phamnim/web3-webmcp` v0.3 are the load-bearing libraries; `hypermove.dev` is a *frontend + docs site* on top of them, with one new ~150 LOC `LiveAgentDemo` React component that drives the homepage cinematic.
- **No new chain.** GOAT, Base, Arbitrum, XRPL, Stellar, Initia, Celo, Flare, Morph, Solana, Sui — all already supported in n-payment. Today's session adds zero chains.
- **No new payment protocol.** x402 + MPP + Stellar Channels + Wormhole NTT + Circle Gateway + RLUSD + XRPL x402 — all already shipped. Today's session adds zero protocols.
- **No SaaS dependency.** Vercel free + Caddy on a single Hetzner VPS + embedded Postgres + no Stripe + no Redis + no Mongo. The `./run.sh` no-Docker local dev mode of WebMCP v0.3 already proves the architecture.

End of TL;DR.
