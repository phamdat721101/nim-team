# 06 — Master PRD: `hypermove.dev`

> *Per the create-prd 8-section template. References the four sprint sub-PRDs (S1-S4) for detailed task lists. Authoritative spec for the 4-sprint implementation. **No Kinetic dependency.***

## 1. Summary

`hypermove.dev` is the BD-facing consolidation surface for the HyperMove brand — a single Next.js 14 site that bundles the n-payment SDK (v0.29.1, funded under GOAT AI Builder Grants Jun 16 2026), the `@phamnim/web3-webmcp` SDK (v0.3), reference docs, a no-code paid-MCP portal, a registry of Mode B hosted dApps, and an analytics dashboard. The homepage is itself a WebMCP-enabled dApp — an AI agent visiting the site reads the WebMCP manifest, pays the page $0.01 via `payment.x402`, and renders a 200 OK response in-place. The site IS the demo.

## 2. Contacts

| Name | Role | Comment |
|---|---|---|
| **Pham Nim** (`@phamnim`) | Builder & owner | Builds, ships, ops. ~80h over 30 days. |
| **Kevin Liu** (`@kevinliu`) | GOAT Network core contributor | Funder-of-record for HyperMove via Builder Grant. Cross-link decision; expansion-grant counterparty. |
| **Ben** (`@0x1164`) | GOAT Network — co-evaluator | Tagged in the original HyperMove announcement; co-decides expansion grant. |
| **Tara** (Google Chrome DevRel) | External advocate | WebMCP author; target outreach Day-26. |
| **@WebMCP** / W3C Web Machine Learning Community Group | Spec stewards | Honesty-envelope proposal review. |
| **Vietnamese DevRel audience** (sqrDAO + APAC DAO + Superteam VN + Risein) | Funnel | 4 published Vietnamese tutorials over Sprint 1-4. |

## 3. Background

### Context

Pham Nim has shipped 36 npm versions of n-payment (v0.6.0 → v0.29.1) over 6 weeks, plus v0.3 of `@phamnim/web3-webmcp` with 107/107 tests green. On Jun 16, GOAT Network funded the SDK under the HyperMove brand as the 2nd AI Builder Grants project. Today (Jun 24), there are three separate surfaces for distribution: the npm package, the GitHub repo, and the GOAT announcement page. **No unified narrative surface exists.**

### Why now

Five concurrent unlocks make Q3 2026 the exact window (see [`00-tldr.md`](./00-tldr.md) §"Why now"):

1. Chrome 146 ships WebMCP nightly (Feb 2026, 4 months adoption window already)
2. Three-layer agent commerce stack locked (A2A + MCP + x402)
3. 13K+ MCP servers exist, zero are web3-aware client-side
4. 10 agent-payment standards, zero interoperability
5. GOAT Builder Grant funded HyperMove Jun 16 + 165M x402 txns/year

### What recently became possible

WebMCP v0.3 shipped Jun 20 with 107/107 tests including the multi-page crawler + site-graph synthesizer + agent-briefing emitter. The Mode B hosted-proxy architecture works locally via `./run.sh`. n-payment v0.29.1 ships the OWS v0.27 CAIP-2 multichain adapter + the v0.26 MPT module on XRPL. **The composition that makes hypermove.dev possible only stabilized in the last 14 days.**

## 4. Objective

### What's the objective

Ship a single domain (`hypermove.dev`) that consolidates Pham's funded recognition, the two SDKs, the canonical docs, a no-code portal, and a public Mode B registry — by Jul 30, 2026 (30 days from sprint start Jul 1). The site converts (a) dApp developers into n-payment + WebMCP users, (b) AI agent builders into `/registry` consumers, (c) dApp operators into Mode B monetization customers, and (d) grant evaluators / VCs into outreach conversations.

### Why it matters

- **Distribution**: turns 3 fragmented surfaces (npm + GitHub + GOAT page) into 1 canonical URL that compounds.
- **Proof**: the homepage IS the demo — visitors verify the rail in 8 seconds without leaving the page.
- **Revenue**: opens 4 revenue lines (Mode B 90/10 split + Pro subscription + per-tool USDC + Aave V3 treasury yield).
- **GOAT relationship**: gives Kevin Liu a single URL to link from `goat.network` (instead of npm). Sets up the $25-75K expansion grant DM with stronger evidence.
- **Vietnamese funnel**: the 4 published Vietnamese tutorials route through one domain instead of being scattered across npm + GitHub.

### Key results (SMART OKRs)

**Day-30 (Jul 30 → Aug 30):**
- ✓ `hypermove.dev` production GA (DNS live, HTTPS via Caddy, all 8 routes ≥ p95 < 1s)
- ✓ 25 Mode B dApps registered (including `hypermove.dev` itself eat-own-dog-food row 1)
- ✓ 1 000 npm DLs/wk sustained on n-payment for 2 consecutive weeks
- ✓ 50 paid agent calls/day across all registered domains
- ✓ 4 Vietnamese tutorials published on phamnim.substack.com + Notion mirror
- ✓ Substack #17 launch post published Mon Aug 3

**Day-60 (Aug 30 → Sep 30):**
- ✓ 50 Mode B dApps registered
- ✓ 2 500 npm DLs/wk
- ✓ 250 paid agent calls/day
- ✓ 4 more Vietnamese tutorials (8 cumulative)
- ✓ 1 expansion-grant conversation with GOAT (Kevin Liu / Ben) at $25-75K

**Day-90 (Sep 30 → Oct 30):**
- ✓ 100 Mode B dApps registered
- ✓ 5 000 npm DLs/wk
- ✓ 1 000 paid agent calls/day
- ✓ 1 enterprise pilot signed at $2-10K/mo
- ✓ Anthropic Skills Catalog featured listing

## 5. Market segment(s)

### Primary

**Vietnamese-language Web3 builders + privacy-paranoid prototypers (legal / finance / healthcare) who already use Claude Desktop, Cursor, or ChatGPT but cannot find a multi-chain agent-payment SDK in their language.** TAM: estimated 3 000-8 000 active Vietnamese builders in sqrDAO + APAC DAO + Superteam VN + Risein, plus 10K-30K English-speaking privacy-paranoid prototypers across HN / r/MachineLearning / r/LocalLLaMA / LessWrong.

### Secondary

**AI agent runtime users (Claude / Cursor / OpenClaw / Bedrock) discovering paid MCP tools via marketplace search.** TAM: hard to estimate; conservative range 50K-200K active runtime users globally Q3 2026.

### Tertiary

**Grant evaluators / VCs / DevRel teams (Kevin Liu, Tara, Anthropic Skills, Cloudflare AI Labs, GitHub Skills Catalog, AWS Bedrock Agents)** — small TAM (~20-50 specific named contacts) but high conversion weight per contact.

### Constraints

- No fiat rail (no Stripe, no credit card processing) — Mode B revenue is USDC-only.
- No mobile-app-first experience — desktop browser + AI runtime IDE / Desktop / Cursor.
- No enterprise sales motion at launch — enterprise pilots are inbound-only from Substack + outbound DMs.
- Pham single-point-of-failure on engineering (~80h / 30 days).

## 6. Value proposition(s)

| Persona | Jobs / needs | Gains | Pains avoided | Why us over competitors |
|---|---|---|---|---|
| **U1 dApp developer (web3)** | Make my dApp agent-callable | Ship in 5 min, 3 HTML attrs | No 200 LOC scraper boilerplate; no DOM contention with wallet popups | Only client-side WebMCP SDK that exists |
| **U2 AI agent builder** | Find paid MCP tools my agent can call | One-click `claude mcp add` from registry | No SDK-per-vendor wallet integration | Only registry with multi-chain settlement |
| **U3 dApp operator** | Charge for agent traffic | Weekly USDC payout, on-chain receipts | No Stripe Connect account, no per-country compliance | Only multi-chain SDK shipping both Mode A (100%) and Mode B (90/10) |
| **U4 DevRel / educator** | Show audience how WebMCP × x402 compose | Live in-page demo, 2-min screen-share | No screencast, no separate sample app | Only site where the marketing page runs the demo |
| **U5 Grant evaluator / VC** | Verify the live demo | 5-min click-through, npm + GitHub + GOAT funding | No demo schedule, no NDA | Only funded-grant agent-payment SDK with a public live demo |

### Value Curve (vs Coinbase AgentKit + AgentCash + BlockRun)

```
                  HyperMove   AgentKit  AgentCash  BlockRun
Multi-chain         ▲▲▲       ▲          ▲▲         ▲▲
Multi-protocol      ▲▲▲       ▲          ▲          ▲▲
Client-side WebMCP  ▲▲▲       —          —          —
x402-USDC paywall   ▲▲▲       ▲▲▲        ▲▲▲        ▲▲▲
OWS vault           ▲▲▲       —          ▲          —
BTC-as-treasury     ▲▲▲       —          —          —
ERC-8004 identity   ▲▲▲       —          —          —
No-code portal      ▲▲▲       —          ▲          ▲
Mode B 90/10        ▲▲▲       —          —          —
Open-source MIT     ▲▲▲       ▲          —          ▲▲
```

## 7. Solution

### 7.1 UX / Prototypes

Reference yesterday's 06-23 product brief (`../../cross-product/2026-06-23-hypermove-product-brief.md`) for:
- §4 Information architecture (site map + 29 React components + design tokens)
- §5 Features inventory (35 features grouped by surface)
- §8 UI/UX flows (8 canonical flows with screen states)
- §12 Motion + interaction spec

This session **adopts the IA verbatim but removes every Kinetic reference**. Specifically:
- Drop §1 brand context's "Kinetic is the live demo" framing → replaced by `hypermove.dev`-IS-the-demo.
- Drop §14 reference materials → remove the `signal.overguild.com` row.
- Drop §13 open question #1 → re-resolve as: hypermove.dev cross-links to `goat.network/news/meet-hypermove…` in the footer with a "Funded by GOAT AI Builder Grants" badge, but does not embed Kinetic anywhere.

### 7.2 Key features (35 features, locked from 06-23 §5)

See [`05-design-brainstorm-and-locked-anchors.md`](./05-design-brainstorm-and-locked-anchors.md) §5 for the sprint allocation. The 35 features split across 7 surfaces:

- Homepage (12 features) — H-01 through H-12
- `/docs/webmcp` (8 features) — W-01 through W-08
- `/docs/n-payment` (10 features) — P-01 through P-10
- `/docs/quickstart` (5 features) — Q-01 through Q-05
- `/portal` (4 features) — N-01 through N-04
- `/dashboard` (4 features) — D-01 through D-04
- `/registry` (3 features) — R-01 through R-03

**Feature-level acceptance criteria** are in the four sub-PRDs (S1-S4). Each sub-PRD owns the features it ships in that sprint.

### 7.3 Technology

| Layer | Choice | Justification |
|---|---|---|
| Frontend framework | Next.js 14 App Router | Already used by WebMCP `apps/portal`; reuse `<RootLayout>` + Providers |
| Marketing pages hosting | Vercel free tier | Anonymous read paths can live on CDN |
| API + auth + ledger | Caddy + Hono + Postgres on Hetzner VPS | Same VPS as WebMCP v0.3 mcp-host |
| Database | Embedded Postgres 18 (dev) + managed Postgres (prod) | Same pattern as WebMCP v0.3 |
| AI provider for live agent demo | Anthropic Claude Haiku + 24h cache | Cheapest viable; cache rolling 24h for bots |
| Wallet adapter (visitor) | Privy embedded wallet | Onboarding-flow v2 pattern from OpenX |
| Payment SDK (visitor) | `n-payment@0.29.1` via npm | Published artifact, no rebuild |
| MCP SDK (page) | `@phamnim/web3-webmcp@0.3` via npm | Published artifact, no rebuild |
| Motion library | Custom SVG + React state machine | No Lottie dependency; runs without JS via static screenshot fallback |
| Analytics | PostHog OSS self-hosted on same VPS | Privacy-preserving, MIT |

### 7.4 Assumptions (flagged for validation)

| Assumption | Validation path |
|---|---|
| Vercel free tier handles `hypermove.dev` traffic at Day-30 (~10K visits/day) | Monitor via PostHog; upgrade to Pro ($20/mo) if needed |
| Anthropic Claude Haiku cost stays under $5/day for the live agent panel | Daily budget cap enforced; cache rolling 24h |
| Mode B 100/min rate limit per domain is enough at Day-30 traffic | Monitor mcp-host logs; raise to 500/min in S4 if tripped |
| ed25519 DNS-TXT signature is sufficient anti-spoofing for Mode B | Revisit at Day-21 ship-gate |
| GOAT Network is OK with the `hypermove.dev` domain (vs forcing a `goat.network/hypermove` subpath) | DM Kevin Liu pre-S1 for confirmation |
| OpenAI + Cursor + Claude Desktop + AWS Bedrock all accept Mode B as a valid MCP transport | Smoke test on each runtime Day-22 |

## 8. Release

### 8.1 Timeline

| Sprint | Dates | Anchor | Demoable |
|---|---|---|---|
| **S1** | Jul 1-7 (7 days) | Landing + docs skeleton, 5 routes stubbed, Vercel preview live | All 35 features stubbed; visitor can browse static content; `/portal` wizard step 1 functional |
| **S2** | Jul 8-14 (7 days) | Live agent demo + `/portal` end-to-end + `<LiveAgentDemo>` component | Anonymous visitor can paste URL → get 4-file ZIP in 5 min |
| **S3** | Jul 15-22 (8 days) | Mode B hosted-proxy + `/registry` + `/dashboard` + 5 seed registrations | Public `/registry` with 5+ live Mode B dApps + live USDC ledger |
| **S4** | Jul 23-30 (8 days) | GA launch + Substack #17 + 8 outbound DMs + 4 Vietnamese tutorials | Production DNS + Substack #17 publishes Mon Aug 3 |

### 8.2 What goes in v1 vs future versions

**v1 (Jul 30 GA)** — everything in the 35-feature inventory + 4 Vietnamese tutorials + Substack #17.

**v1.1 (Sprint 5, Aug 1-7 — optional)** — bug fixes from Day-30 retro + 5 more lighthouse Mode B registrations + Substack #18 (Vietnamese audience growth retro).

**v2 (Sep 1-30)** — multi-language SDK ports (Python first, then Rust) + ERC-8004 cross-chain identity bridge (Celo ↔ Base ↔ Arbitrum) + `/registry` paid-listing tier exploration + Vietnamese tutorials #5-#8.

**v3 (Q4 2026)** — Chrome 146 native WebMCP path (drop polyfill) + Anthropic Skills Catalog deep integration + 1 enterprise pilot ship.

### 8.3 Feature flags (rollback contract)

- `FEATURE_HYPERMOVE_DEV=true` — master flag for the new domain. If false, hypermove.dev returns a static landing without the live agent panel.
- `FEATURE_HYPERMOVE_REGISTRY=false` until Sprint 3 → flip true Day-15.
- `FEATURE_HYPERMOVE_DASHBOARD=false` until Sprint 3 → flip true Day-18.
- `FEATURE_HYPERMOVE_LIVE_AGENT=false` until Sprint 2 → flip true Day-12.
- `FEATURE_HYPERMOVE_MODE_B=false` until Sprint 3 → flip true Day-19.

Each flag can be flipped back in <30s via environment variable + `pm2 restart`.

### 8.4 Cross-references to sub-PRDs

- [`07-prd-sub-S1-landing-and-docs-skeleton.md`](./07-prd-sub-S1-landing-and-docs-skeleton.md) — Sprint 1 detail
- [`08-prd-sub-S2-live-agent-demo-and-portal-wizard.md`](./08-prd-sub-S2-live-agent-demo-and-portal-wizard.md) — Sprint 2 detail
- [`09-prd-sub-S3-mode-b-hosted-and-registry.md`](./09-prd-sub-S3-mode-b-hosted-and-registry.md) — Sprint 3 detail
- [`10-prd-sub-S4-ga-launch.md`](./10-prd-sub-S4-ga-launch.md) — Sprint 4 detail
- [`11-implementation-tasks.md`](./11-implementation-tasks.md) — all 94 bite-sized writing-plans tasks consolidated

### 8.5 Risk + pre-mortem reference

See [`12-pre-mortem.md`](./12-pre-mortem.md) for the 5 Tigers + 5 Paper Tigers + 5 Elephants stress test and the Day-21 ship-gate decision rule.

End of master PRD.
