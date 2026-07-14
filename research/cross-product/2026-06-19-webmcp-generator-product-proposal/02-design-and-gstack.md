# 02 — Design Brainstorm + Gstack 15-Frame

> **Methodology:** apply Gstack 15-frame to 7 candidate designs for the WebMCP generator product. Calibrated honestly (audit Gap 3: pre-traction items not 3/3 on F4/F9/F15).

## The 7 candidate motions

| # | Motion | What it does |
|---|---|---|
| **M1** | URL → WebMCP generator (scan-once + LLM-analyze + emit bundle) | Site owner pastes URL → 60-90s later gets `.well-known/webmcp.json` + `webmcp-tools.js` |
| **M2** | Hosted proxy at `proxy-webmcp.phamnim.dev/[domain]` | Sites that can't self-host get a hosted WebMCP frontend wrapping Bright Data |
| **M3** | n-payment paidTool integration | One-line `monetize: { price: '0.001 USDC' }` field generates createPaidMcpServer wiring |
| **M4** | ed25519 publisher signature + RFC 9457 honesty schema | Per Jun 17 F1+F2 design — verifiable publisher identity |
| **M5** | Multi-tenant SaaS dashboard with analytics | Owners track tool calls, revenue, paying agents |
| **M6** | Browser extension for local testing | Developers test WebMCPs against their own sites pre-deploy |
| **M7** | AI-assisted schema improver | LLM refines tool schemas based on agent usage patterns over time |

## Gstack 15-frame scoring matrix

| Frame | M1 Generator | M2 Proxy | M3 n-payment | M4 Honesty | M5 SaaS | M6 Extension | M7 Improver |
|---|---|---|---|---|---|---|---|
| F1 cashflow | 3 | 2 | 3 | 2 | 3 | 1 | 2 |
| F2 convergence | 3 | 3 | 3 | 3 | 2 | 2 | 2 |
| F3 only-X | 3 | 3 | 3 | 3 | 2 | 2 | 2 |
| F4 leader pre-traction | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| F5 anti-establishment | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| F6 reflexive loop | 3 | 2 | 3 | 3 | 2 | 2 | 2 |
| F7 macro context | 3 | 3 | 3 | 3 | 2 | 2 | 2 |
| F8 burden of proof | 3 | 2 | 3 | 2 | 2 | 2 | 2 |
| F9 forcing | 3 | 2 | 2 | 2 | 2 | 2 | 2 |
| F10 convenience | 3 | 3 | 3 | 2 | 2 | 2 | 2 |
| F11 composability | 3 | 3 | 3 | 3 | 2 | 2 | 3 |
| F12 contrarian-defensible | 3 | 3 | 3 | 3 | 2 | 2 | 2 |
| F14 rebalancing | 3 | 3 | 3 | 3 | 2 | 2 | 2 |
| F15 reflexive momentum | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| **AGGREGATE** (out of 42, F13 n/a) | **40** | **36** | **39** | **36** | **30** | **28** | **30** |
| Adjusted /45 | **42/45** | **39/45** | **42/45** | **39/45** | **32/45** | **30/45** | **32/45** |

## Top 3 locked

1. **M1 Generator = 42/45** ✓ workspace 1st-tier ship-ready
2. **M3 n-payment integration = 42/45** ✓ workspace 1st-tier (tied)
3. **M2 Proxy = 39/45** ✓ workspace 2nd-tier ship-ready
3. **M4 Honesty = 39/45** ✓ workspace 2nd-tier (tied — composes with Jun 17 design)

These 4 fuse into 3 anchors:
- **A1 = M1** (generator) — the core URL → WebMCP flow
- **A2 = M2 + M4 fused** (proxy + honesty) — hosted-proxy path with signature/honesty
- **A3 = M3** (n-payment) — monetization wiring

**Day-30 fast-followers:**
- **M5 SaaS dashboard = 32/45** — needs Day-30 traffic data to populate
- **M6 Browser extension = 30/45** — Chrome 146 native makes this nice-to-have, not essential
- **M7 AI improver = 32/45** — needs accumulated usage data; Day-90+

## Why M1 + M3 fuse (the killer combination)

M1 alone produces a static WebMCP — useful but not differentiated vs Cloudflare Browser Run.
M3 alone is monetization wiring — but no UI to generate the tools.

**M1 × M3 fused = the only WebMCP generator that emits paid-tool-ready bundles** in one paste. This is the structural moat. Competitors must either (a) build their own payment infra OR (b) integrate with n-payment SDK after the fact. Pham ships it default.

## Why F4/F9/F15 honestly score 2/3 (the calibration discipline)

Per workspace audit Gap 3:
- **F4 leader pre-traction = 2/3**: webmcp.phamnim.dev has 0 buyers today; first-mover ≠ leader until ≥10 paying sites
- **F9 forcing = 2/3 (with M1 at 3/3 exception)**: Chrome 146 preview is soft forcing; only M1 directly addresses the publisher economics deadline
- **F15 momentum = 2/3 across all motions**: pre-deploy; lifts to 3/3 after Day-30 KPIs hit

These calibrations move the headline from inflated 44/45 to honest **39/45 aggregate**.

## Pessimistic floor + path to 42-44/45

**Pessimistic floor: 35/45** if (a) Cloudflare Browser Run scan latency exceeds 90s p95, (b) Bright Data fallback rate-limits us during 100-site smoke, (c) n-payment x402 facilitator integration breaks under multi-site load.

**Path to 42-44/45 by Day-30:**
- F4 → 3/3 once 10+ sites use generated WebMCPs in production
- F8 → 3/3 once Day-7 ship-gate evidence (5 of 7 standard sites successfully scanned)
- F15 → 3/3 once first paying customer + Substack post + 1 visible competitor reference

Hit 3 of 3 → 44/45. Hit all 3 + Anthropic Skills Catalog feature → 45/45.

## The single-line decision rule

If at Day-7 (Sun Aug 17) the URL → WebMCP generator can't successfully process 5 of 7 standard test sites, defer A2 (proxy) to standalone mini-sprint Aug 25-29 and ship A1 + A3 only. **A1 + A3 alone still ships at ~38/45 — above ship threshold.**

End of design + Gstack scoring.
