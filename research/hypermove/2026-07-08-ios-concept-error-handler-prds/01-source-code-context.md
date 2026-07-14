# Source code context — HyperMove + n-payment (2026-07-08)

## HyperMove app source scan

**Location**: `/Users/phamdat/hypermove/hypermove-app/`
**Stack**: Next.js 14 (App Router) + TypeScript + Tailwind CSS + wagmi + Privy + PostgreSQL (Supabase Supavisor pooler)
**Build**: Latest build Jul 4 17:22 (per `.next/` mtime)

### Top-level structure

```
hypermove-app/
├── src/
│   ├── app/                    # Next.js 14 App Router
│   │   ├── page.tsx            # Homepage (20.8KB; 4-step visual flow)
│   │   ├── layout.tsx          # Root layout + Web3Provider
│   │   ├── globals.css         # Tailwind + custom design tokens
│   │   ├── api/                # API routes
│   │   ├── pricing/            # Pricing page
│   │   ├── docs/               # Documentation (MDX)
│   │   ├── portal/             # Seller portal (generate MCP wizard)
│   │   ├── registry/           # Public dApp registry (Mode B hosted-proxy)
│   │   └── dashboard/          # Owner dashboard
│   ├── components/
│   │   ├── Navbar.tsx          # Global nav (3KB)
│   │   ├── BundleRequestForm.tsx
│   │   ├── UpgradeModal.tsx
│   │   ├── WalletConnect.tsx
│   │   ├── UpgradeButton.tsx
│   │   └── Web3Provider.tsx
│   └── lib/
│       ├── db.ts               # Database layer (11.9KB; PostgreSQL via Supavisor)
│       ├── wagmi.ts            # Wallet config
│       ├── payment-config.ts   # n-payment integration
│       ├── scanner.ts          # dApp scanner (28.5KB; linkedom DOM crawler)
│       ├── bundles.ts          # Bundle catalog
│       ├── nav-config.ts       # Nav structure
│       ├── agent.ts            # 9-frame SSE state machine (4.2KB)
│       ├── cache.ts            # Cache layer
│       ├── registry.ts         # dApp registry (6.2KB)
│       ├── wallet-modal-context.tsx
│       └── upgrade-modal-context.tsx
├── services/
│   └── llm/                    # Standalone LLM backend
│       ├── server.ts           # Main LLM server (39.4KB)
│       ├── package.json
│       └── .env.local
├── public/
│   ├── .well-known/
│   │   ├── webmcp.json         # ✅ LIVE WebMCP manifest (700 bytes)
│   │   └── agent.json          # ✅ LIVE agent manifest (531 bytes)
│   ├── favicon.png
│   ├── logo.png / logo-black.png
│   ├── gradient.js             # Homepage gradient animation (40.9KB)
│   ├── bundles.json            # Bundle catalog
│   └── assets/                 # Icons + graphics
├── tests/
│   ├── smoke.test.ts           # Smoke tests
│   └── s2-smoke.test.ts        # Sprint 2 smoke tests
├── tracking/
│   ├── PERFORMANCE.md          # Performance tracking
│   └── task-log.json           # Task log
├── scripts/
│   └── report.mjs              # Report generator
├── Dockerfile                  # Container config
├── package.json
├── tsconfig.json
├── tailwind.config.mjs
├── next.config.mjs
├── vitest.config.ts
└── vercel.json                 # Vercel deployment config
```

### Homepage (src/app/page.tsx — 20.8KB)

Current hero: "Make any web3 dApp agent-callable in 3 lines of HTML"
- 4-step flow: Scan → Register → Sign → Execute
- 27+ chains + 14 protocols + 5 min to first paid call
- BTC on GOAT Network payment
- Contact: phamdat721101@gmail.com + Calendly

### Scanner (src/lib/scanner.ts — 28.5KB)

Extracts from any URL:
- Forms + buttons + links + tables
- JSON-LD structured data
- Headings + hierarchy
- JS-keyword hints (swap/stake/deposit/withdraw/bridge/claim/vote/transfer/approve/mint/burn/connect)
- 8s timeout + 5MB cap per JS bundle (max 5 bundles)

**Uses**: linkedom (Node.js-compatible DOM parser)

### Agent state machine (src/lib/agent.ts — 4.2KB)

9-frame SSE cinematic state machine:
1. `manifest.fetch` — fetch WebMCP manifest
2. `manifest.ok` — validated
3. `paywall.call` — invoke paid endpoint
4. `paywall.402` — receive HTTP 402
5. `paywall.sign` — sign EIP-3009
6. `paywall.tx` — submit transaction
7. `paywall.200` — receive 200 OK
8. `revenue.tick` — record revenue
9. `done` — complete

**Duration**: ~8s end-to-end (per README)

### LLM backend (services/llm/server.ts — 39.4KB)

Standalone Lightsail-hosted backend:
- Receives dApp crawl from scanner
- Sends to Bedrock Claude Sonnet 4.5 (or Anthropic / OpenAI fallback)
- SYSTEM_PROMPT asks for 1-15 user-callable actions as MCP tools
- Each tool: `name` (snake_case) + `description` (1-sentence) + `inputSchema` (JSON Schema)
- Returns MCP-compliant manifest

### WebMCP manifest (public/.well-known/webmcp.json)

Currently 700 bytes; live at hypermove.dev/.well-known/webmcp.json. Contains:
- 2 hardcoded tools: `payment.x402` + `reputation.read`
- Returns mock data (not integrated with n-payment production)

**Gap identified in prior session (2026-07-06 custom MCP integration)**: this is a hand-rolled mock; not using n-payment's production `createPaidMcpServer` primitive. Sprint 1 (Aug 1) or Sprint HM1 (Sep 1) upgrades this.

### Database layer (src/lib/db.ts — 11.9KB)

- PostgreSQL via Supabase Supavisor pooler
- Tables: dApp registry + payment ledger + event log + rate-limit counters
- Migrations tracked in-line

### Deployment

- **Vercel** (Next.js frontend)
- **Lightsail** (LLM backend at services/llm/)
- **Docker** available for self-host
- Environment: `.env.local` (dev) + Vercel env (prod)

## n-payment SDK source scan

**Location**: `/Users/phamdat/payment/n-payment/`
**Version**: v0.29.1 (per package.json Jul 6 2026)
**Stack**: TypeScript + Node.js

### Top-level structure

```
n-payment/
├── src/
│   ├── index.ts                # Public API (21.5KB; 5 primary exports)
│   ├── middleware.ts           # x402 middleware (25.5KB)
│   ├── types.ts                # TypeScript types (29.6KB)
│   ├── client.ts               # fetchWithPayment client (28.4KB)
│   ├── chains.ts               # 27 chain configs (14.5KB)
│   ├── config.ts               # SDK config (2.7KB)
│   ├── errors.ts               # Error taxonomy (4.6KB)
│   ├── detect.ts               # Chain detection (2.2KB)
│   ├── faucet.ts               # Testnet faucet integration
│   ├── analytics.ts            # Analytics stub
│   ├── open-wallet-standard.d.ts  # OWS types
│   ├── stellar.d.ts / xrpl.d.ts  # Chain-specific types
│   ├── transactor.ts           # Transaction execution
│   ├── xrpl/                   # XRPL (12 files)
│   ├── flare/                  # Flare (8 files)
│   ├── goat/                   # GOAT (7 files)
│   ├── stellar/                # Stellar (10 files)
│   ├── celo/                   # Celo (5 files)
│   ├── initia/                 # Initia (5 files)
│   ├── morph/                  # Morph (4 files)
│   ├── wormhole/               # Wormhole NTT (4 files)
│   ├── ows/                    # Open Wallet Standard (7 files)
│   ├── adapters/               # Chain adapters (16 files)
│   ├── agent/                  # Agent SDK (13 files; createPaywall + paidTool primitives)
│   ├── aave/                   # Aave yield (8 files)
│   ├── spacerouter/            # SpaceRouter proxy (6 files)
│   ├── payrouter/              # Multi-corridor payment router (4 files)
│   ├── ap2/                    # AP2 (Agent Payment Protocol) — placeholder
│   ├── policy/                 # PolicyEngine — access control + rate limits
│   ├── settlement/             # Settlement ledger
│   ├── bazaar/                 # Bazaar (marketplace stub)
│   ├── offramp/                # Off-ramp integration
├── docs/                       # 60 PRD/design docs (v028/v029/v030 folders)
├── tests/                      # 37 test files (672/674 passing)
├── examples/                   # 31 example scripts
├── skills/                     # 7 shell scripts (npx-installable)
├── config/                     # SDK config templates
├── public/                     # Integration guide
├── demo/                       # Standalone demo
├── package.json                # ~4.8KB
├── README.md                   # 31.6KB
├── CHANGELOG.md                # 96.5KB (26+ npm versions)
└── LICENSE                     # MIT
```

### Key primitives exposed

**`createPaywall(config)`** — server-side middleware
- Wraps an HTTP endpoint with x402 paywall
- Auto-generates HTTP 402 response with envelope
- Verifies incoming payment + settles on-chain
- Returns 200 OK with resource on success

**`fetchWithPayment(url)`** — client-side SDK
- Fetches a URL; if 402, auto-signs + retries
- Supports 5 stablecoin rails (USDC + USDT + RLUSD + iUSD + MGUSD)
- 27 chains × 14 protocols
- Auto-detects chain preference from OWS wallet

**`paidTool({}).publishTo([])`** — marketplace federator (v0.30 target)
- Publishes a paid MCP tool to multiple marketplaces at once
- Cross-lists to AgentCash + BlockRun + Toku + Smithery + custom
- v0.30 sprint Jul 1-Sep 21 (per prior deep-dive session)

**`createPaidMcpServer(server)`** — MCP server wrapper
- Wraps an MCP server with x402 paid tools
- Emits real `-32402 payment-required` JSON-RPC error
- Full MCP `2025-11-25` spec compliance

**PolicyEngine (src/policy/index.ts)** — access control + rate limits
- `maxPerTx`, `chain.allow`, daily budget
- Extensible via `Policy` interface
- **HyperMove PRD-HM2 extends this with WebMCP-specific policies**

### Test coverage

- 672 of 674 tests passing (99.7%)
- Focus areas: xrpl (5 files), flare (4), stellar (5), goat (2), celo (3), ows (2), rlusd (2), agent (1), core (1)
- Vitest test runner

## HyperMove ↔ n-payment integration state

**Current integration** (`hypermove-app/src/lib/payment-config.ts`, 872 bytes):
- Imports n-payment client
- Configured for GOAT Network testnet + Base sepolia
- Handles Mode A (self-host) + Mode B (hosted-proxy) modes
- BTC payment on GOAT Network via n-payment's `goat/` module

**Gap identified in prior sessions**:
- `/api/mcp/route.ts` uses hand-rolled mock JSON-RPC (2 hardcoded tools)
- Does NOT use n-payment's production `createPaidMcpServer` primitive
- Sprint 1 Aug 1 or Sprint HM1 Sep 1 upgrades this

## Related workspace products

**OpenX** (`/Users/phamdat/openx/fhe-ai-context/`) — App Store for agents (parallel product)
- Homepage: single-input hero pattern
- Marketplace: agent grid
- Studio: seller portal
- Composes with HyperMove-registered dApps via MCP tools

**Kinetic** (`/Users/phamdat/initia/signal/`) — Prediction-card lighthouse dApp
- HyperMove-integrated for agent-callable prediction cards
- Cross-chain via LiFi + Somnia + n-payment

**Sui-memory** (`/Users/phamdat/privacy/sui-memory/`) — Portable memory marketplace
- Composes with HyperMove for agent-callable memory storage
- Q4 candidate for iOS storage primitive

## Cross-product integration surface

HyperMove is the **connectivity layer** in Pham's stack:

```
    ┌─────────────────────────────────────────────────────────────┐
    │                     Human buyers (OpenX)                     │
    └─────────────────────────────────────────────────────────────┘
                              ▲       ▲
                              │       │
    ┌─────────────────────────────────────────────────────────────┐
    │              AI Agents (Claude Desktop / Cursor / Kiro)      │
    └─────────────────────────────────────────────────────────────┘
                              ▲       ▲
                              │       │
    ┌─────────────────────────────────────────────────────────────┐
    │                                                              │
    │            HyperMove — "iOS for AI agents"                   │  ← THIS SESSION
    │                                                              │
    │  ┌───────────┐  ┌───────────┐  ┌────────────┐  ┌──────────┐│
    │  │ WebMCP    │  │ MCP Apps  │  │ Scanner    │  │ Registry ││
    │  │ manifest  │  │ iframes   │  │ + Agent    │  │ + Portal ││
    │  └───────────┘  └───────────┘  └────────────┘  └──────────┘│
    │  ┌──────────────────────────────────────────────────────┐  │
    │  │  🚨 GAP: Error/Observability Layer (this session)   │  │
    │  └──────────────────────────────────────────────────────┘  │
    └─────────────────────────────────────────────────────────────┘
                              ▲       ▲
                              │       │
    ┌─────────────────────────────────────────────────────────────┐
    │      n-payment SDK — 27 chains × 14 protocols × 5 rails     │
    └─────────────────────────────────────────────────────────────┘
                              ▲       ▲
                              │       │
    ┌─────────────────────────────────────────────────────────────┐
    │  Institutional anchors: XRPL + Stellar + GOAT + Flare       │
    └─────────────────────────────────────────────────────────────┘
```

**HyperMove sits between**:
- **Above**: AI agents (Claude / Cursor / Kiro) + human buyers (via OpenX)
- **Below**: n-payment SDK + institutional-anchor chains

**The gap this session addresses**: HyperMove's observability layer — currently missing, blocking enterprise adoption.

## Locked one-liner

*"HyperMove source (Next.js 14 + 6.2KB registry + 4.2KB agent state machine + 28.5KB scanner + 11.9KB db + 39.4KB LLM backend + live webmcp.json) + n-payment SDK v0.29.1 (27 chains × 14 protocols × 5 stablecoin rails + PolicyEngine + createPaywall/fetchWithPayment/paidTool primitives + 672 of 674 tests passing) form the 'iOS for AI agents' platform layer sitting between AI agents/human buyers ABOVE and institutional-anchor chains BELOW. The biggest gap in the stack today is the observability layer — the exact iOS-parallel primitive Apple ships as Crash Reporter + Xcode Instruments. This session ships the 5-sub-PRD package to close that gap."*
