# 05 — Design brainstorm + locked anchors

> *8 candidate plays scored Gstack 15-frame. Top 3 locked as anchors + 1 ride-along. Each non-locked design ships with explicit reject rationale. No Kinetic dependency anywhere.*

## 1. Brainstorm — 8 candidates

### D1 — Static landing page + reference docs only (no live agent demo)

**Mechanism**: Pure marketing site. `/`, `/docs/webmcp`, `/docs/n-payment`, `/docs/quickstart` only. No `/portal`, no `/registry`, no `/dashboard`. Cinematic hero is an animated screencast (Lottie / SVG), not a live in-page agent panel.

**Score**: 35/45.

**Reject rationale**: F7 (burden-of-proof) drops to 1/3 because there's no in-page proof. F8 (quantified proof) drops to 2/3 because the revenue counter is a static screenshot. F10 (convenience moat) drops because the no-code portal is the strongest activation surface in the matrix. **Misses the structural advantage** — F3 only-X is built on the live-demo composition, and a screencast can't show that.

### D2 — Live agent demo on homepage + full docs + portal wizard + registry + dashboard (THE LOCKED FULL SPEC) ✓ ANCHOR A1

**Mechanism**: The full hypermove.dev spec from yesterday's 06-23 brief, executed Kinetic-free. 8 routes + 4 `.well-known/` machine endpoints + 29 React components + 35 features.

**Score**: 44/45 (per [`04-gstack-15-frame-scoring.md`](./04-gstack-15-frame-scoring.md)).

**Lock rationale**: Highest aggregate score in the brainstorm. Composition of all the other frames. Pham's time budget (80h over 30 days at 2.7h/day) is exactly right for the 4-sprint plan. **The single design that maximizes both narrative and proof simultaneously.**

### D3 — Hosted-only SaaS (Mode B only, no Mode A)

**Mechanism**: Force every dApp owner through Mode B 90/10 split. Drop the Mode A self-host ZIP download path. Simpler revenue model.

**Score**: 36/45.

**Reject rationale**: F5 anti-establishment authenticity drops to 1/3 (a SaaS-only product is not authentic to the open-source thesis Pham has built across 36 npm versions). F10 convenience moat drops to 2/3 (the self-host option IS the moat for enterprise pilots — they often refuse hosted SaaS). F15 anti-establishment open-source drops to 1/3.

### D4 — Reference-implementation site (full code reads as a single tutorial)

**Mechanism**: hypermove.dev is itself the canonical tutorial. Every primitive shown live. Every page is a runnable example. Mode B registry not built; just docs and quickstart.

**Score**: 39/45.

**Reject rationale**: Misses F6 reflexive loop (no Mode B = no compounding) and F14 rebalancing (no Mode B revenue line). Loses the 10% retained-USDC business model. **Strong but incomplete.**

### D5 — Multi-language SDK ports (TypeScript + Python + Rust + Go) as Day-30 push ✗ RIDE-ALONG

**Mechanism**: Port n-payment's `fetchWithPayment` to 3 additional languages. Each port is ~600-800 LOC.

**Score**: 31/45 standalone.

**Reject as Day-30 anchor; lock as Day-90+ ride-along**: Engineering cost ~80-120h per port. **Defer to v2 post-pilot.** Day-90 KPI of "1 000+ npm DLs/wk" needs to clear first.

### D6 — Vietnamese-language tutorial cluster (4-week sprint) ✓ ANCHOR A3

**Mechanism**: 4 published Vietnamese-language tutorials over Sprint 1-4. Each ~1 200-1 500 words. Themes:
1. *"HyperMove là gì? Tại sao GOAT Network funded n-payment SDK"* (Sprint 1 ship)
2. *"Làm cho dApp của bạn agent-callable trong 5 phút"* (Sprint 2 ship)
3. *"Bán API như paid MCP với x402-USDC"* (Sprint 3 ship)
4. *"Đăng ký dApp của bạn trên hypermove.dev/registry"* (Sprint 4 ship)

**Score**: 38/45.

**Lock rationale**: Fills the empty Vietnamese-DevRel slot the 06-13 APAC research found across sqrDAO + APAC DAO + Superteam VN + Risein. Pham is the only Vietnamese-language BTCFi DevRel candidate at this level of source-code production. Aligns with the Day-21 Dev Advocates Program follow-up. **Marginal cost ~12h over 30 days; high distribution leverage.**

### D7 — `/registry` paid listing tier (featured spots cost USDC)

**Mechanism**: Charge dApp owners $5-25 USDC/month for "featured" placement at the top of `/registry`. Auction-style or fixed-tier.

**Score**: 32/45.

**Reject rationale**: F5 anti-establishment authenticity drops. F6 reflexive loop weakens (gating discovery behind payment reduces compounding). **Defer to Day-180+ once the catalog has 100+ entries and the demand exists.**

### D8 — Substack #17 + 8 outbound DMs as Sprint 4 narrative ✓ ANCHOR A2

**Mechanism**: One published Substack post on Mon Aug 3 (post-GA) framing the 30-day build + the GOAT Builder Grant funded recognition + the live demo. 8 outbound DMs Day-30 targeting Kevin Liu (GOAT), Tara (Google Chrome DevRel), @WebMCP, Rafael (Bright Data), Cloudflare AI Labs, Anthropic Skills, Cursor MCP, Datacamp / freeCodeCamp.

**Score**: 40/45.

**Lock rationale**: The narrative side of the launch. Without Substack #17 and the outbound DMs, the live product is invisible to the relevant audiences. **Marginal cost ~8h over 5 days; ties directly to F4 leader-in-growing-space climb.**

## 2. Locked anchors

| Anchor | Design | Sprint | Score | LOC budget | Pham hours |
|---|---|---|---|---|---|
| **A1** | D2 — `hypermove.dev` full spec | Sprints 1-4 (Jul 1-30) | 44/45 | ~3 200 net new (mostly TSX) | ~62h |
| **A2** | D8 — Substack #17 + 8 outbound DMs | Sprint 4 (Jul 23-30) | 40/45 | n/a | ~8h |
| **A3** | D6 — 4 Vietnamese tutorials | Sprints 1-4 | 38/45 | n/a | ~12h |
| **Ride-along** | D5 — multi-language SDK ports (deferred) | Day-90+ | 31/45 standalone | ~600-800 LOC per port | n/a this sprint |

**Aggregate session score**: ~44/45 (weighted by anchor effort).

**Net new code estimate**: ~3 200 LOC TSX (Next.js 14 app) + ~150 LOC `<LiveAgentDemo>` component + ~80 LOC API routes for the registry self-registration of `hypermove.dev` + ~60 LOC of CLI scaffolding for ed25519 DNS-TXT self-signing of the hypermove.dev domain.

## 3. Reject rationale matrix

| Candidate | Score | Reject reason | Defer to |
|---|---|---|---|
| D1 static-only | 35/45 | Misses live-demo proof; F7 + F8 drop hard | discard |
| D3 hosted-only SaaS | 36/45 | Drops anti-establishment authenticity and enterprise self-host | discard |
| D4 reference-impl only | 39/45 | Misses Mode B revenue line + reflexive loop | discard |
| D5 multi-lang ports | 31/45 standalone | Engineering cost too high for Sprint 1-4 | Day-90+ ride-along |
| D7 paid listing tier | 32/45 | Erodes anti-establishment authenticity | Day-180+ |

## 4. Architectural decisions baked into A1

- **Next.js 14 app** at `apps/hypermove-site/` inside the `web-mcp` monorepo (cleaner than a sibling repo because the `<LiveAgentDemo>` component can directly import `@phamnim/web3-webmcp` workspace package).
- **Vercel for hosting** the marketing site `/`, `/docs/*`, `/pricing`, `/portal` (anonymous read-heavy paths). Free tier.
- **Caddy on a single Hetzner VPS** for `/api/*`, `/dashboard`, `/registry` (writes, auth, x402 webhooks). The same VPS that already runs WebMCP v0.3 mcp-host at `:3002` — same `docker-compose.yml`, same Caddy.
- **Embedded Postgres** for local dev; managed Postgres (Hetzner managed or self-hosted on the same VPS) for production. Already proven via WebMCP v0.3's `./run.sh`.
- **Postgres schema reuse** — no new migrations. `webmcp.mcp_servers`, `webmcp.revenue_ledger`, `webmcp.crawls`, `webmcp.site_graphs` from WebMCP v0.2/v0.3 cover the registry + dashboard data needs. ONE migration in S3 (`20260715000001_hypermove_dev_owner.sql`) flags rows that are owned by `hypermove.dev` itself (the self-eat-dog-food row).
- **Anthropic Claude Haiku** as the default live-agent panel model. Per-call cost ~$0.0001-$0.001. Daily budget cap of $5 enforced at the gateway. Cache rolling 24h to avoid burning budget on bots.
- **DNS-TXT ed25519 signature** for `hypermove.dev/.well-known/webmcp.json` reuses the WebMCP v0.2 CLI (`web3-webmcp sign hypermove.dev`).
- **No Stripe, no Redis, no Mongo, no ORM** — keeps F5 anti-establishment authenticity at 3/3.
- **`./run.sh smoke` extended** to spin the hypermove-site Next.js dev server alongside the existing 5 WebMCP services. One-command full-stack dev preserved.

## 5. Sprint allocation (anchors → sprints)

| Sprint | Anchor work | Sub-PRD file |
|---|---|---|
| **S1 (Jul 1-7) — Landing + Docs Skeleton** | A1 (foundation: 5 routes stubbed, 35 features placeholdered, Vercel preview live) + A3 tutorial #1 draft | [`07-prd-sub-S1-landing-and-docs-skeleton.md`](./07-prd-sub-S1-landing-and-docs-skeleton.md) |
| **S2 (Jul 8-14) — Live Agent Demo + Portal Wizard** | A1 (the killer in-page cinematic + the 4-step `/portal` wizard end-to-end) + A3 tutorial #2 | [`08-prd-sub-S2-live-agent-demo-and-portal-wizard.md`](./08-prd-sub-S2-live-agent-demo-and-portal-wizard.md) |
| **S3 (Jul 15-22) — Mode B Hosted + Registry + Dashboard** | A1 (mcp-host wired to `hypermove.dev/h/<domain>/*` + `/registry` UI + `/dashboard` analytics + 5 seed registrations including hypermove.dev itself) + A3 tutorial #3 | [`09-prd-sub-S3-mode-b-hosted-and-registry.md`](./09-prd-sub-S3-mode-b-hosted-and-registry.md) |
| **S4 (Jul 23-30) — GA Launch + Substack #17** | A1 (production DNS + telemetry verification + 5 lighthouse Mode B dApps) + A2 (Substack #17 publishes Mon Aug 3 + 8 outbound DMs sent Day-26) + A3 tutorial #4 | [`10-prd-sub-S4-ga-launch.md`](./10-prd-sub-S4-ga-launch.md) |

## 6. Single locked sentence

> *"On June 16, 2026, GOAT Network funded Pham Nim's n-payment SDK under the HyperMove brand as the 2nd AI Builder Grants project — a TypeScript SDK that collapses agent payments into one `fetchWithPayment()` call, holds keys in an OWS vault so the agent never touches them, uses Bitcoin as treasury and borrows USDC just-in-time, and unifies x402 + ERC-8004 + BTC lending + OWS in five lines instead of five hundred. The implementation work is `hypermove.dev` — a single domain where the homepage IS a WebMCP-enabled dApp, an AI agent pays the page $0.01 to load it, and any other dApp can copy three HTML attributes plus one `<script>` tag to ship the same flow in 5 minutes — across 27 chains and 14 payment protocols, with Mode A 100% self-host or Mode B 90/10 hosted-proxy, no Stripe, no Redis, no SaaS, MIT-licensed end to end."*

End of design brainstorm + locked anchors.
