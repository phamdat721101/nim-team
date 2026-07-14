# 05 — Portal PRD Addendum: `web3-webmcp.phamnim.dev/portal` (v0.2.0)

> **Date:** 2026-06-14 · **Extends**: yesterday's [`02-prd-master.md`](./02-prd-master.md) (`@phamnim/web3-webmcp` v0.1.0 SDK)
>
> **The product extension**: a UI portal where any user (non-developer included) pastes a web3 product URL → system scans it → auto-generates a self-hostable MCP server → user shares the MCP URL for AI agents. **Transforms `web3-webmcp` from a developer SDK into a no-code SaaS.**
>
> **Why this matters**: SDK addressable market = ~5K Vietnamese / 50K APAC / 500K global web3 developers. **Portal addressable market = every web3 product owner**, including non-technical PMs, founders, and community managers. **Order-of-magnitude expansion of TAM** for the same underlying product (15-primitive catalog + MCP emitter).

---

## 1. Problem statement (extension)

The v0.1.0 SDK requires **developer skill**: `npm install`, edit code, deploy. Non-developers (web3 product PMs, founders, community managers) want to make their dApp agent-ready without writing code.

Concretely: if you're the founder of a Vietnamese-built DEX, you want to paste your URL into a portal, see "your dApp has Uniswap-V3-style swap; we detected 5 of 15 primitives; generate MCP?" — click yes — and get a shareable `mcp.phamnim.dev/your-dex-x7k2` URL within 5 minutes.

## 2. Objectives + success metrics

**Primary**: any web3 product owner can paste a URL and receive a working MCP server in ≤5 minutes, no code required.

**Day-30 KPIs (post v0.2.0 ship)**:
- 100+ portal scans/week
- 30+ MCP servers generated
- 10+ "Share" events (user gives URL to AI-agent-using friend)
- 5+ paid Pro-tier conversions ($20-$50/mo)

**Day-90 KPIs**:
- 500+ portal scans/week
- 200+ MCP servers active
- 50+ paid Pro-tier subscribers ($1K-$2.5K MRR)
- Featured in Hacker News + Product Hunt + Anthropic Skills Catalog

**Anti-metrics**:
- Generation rate (some scans should reject if dApp has 0/15 primitives detectable)
- Free-tier abuse (rate-limit per IP/wallet)
- Hosted MCP uptime SLA — defer to v0.3.0 enterprise tier

## 3. Audience segments

| Segment | What they need | Tier |
|---|---|---|
| **Vietnamese dApp PMs / founders** (sqrBUIDL, APAC DAO ABC) | Paste-and-share, free | Free |
| **Hobbyist agent builders** | Quickly generate MCPs to test agent integrations | Free |
| **dApp teams launching publicly** | Custom domain, SLA, branding | Pro ($20-$50/mo) |
| **Crypto product agencies** | Bulk MCP generation for client dApps | Team ($200/mo) |
| **Enterprise web3 teams** | Self-hosted control plane, compliance | Enterprise (custom) |

## 4. The 4-step wizard UX

The portal is a single Next.js page, 4 steps:

### Step 1 — Paste URL

```
┌─────────────────────────────────────────────────────────┐
│  web3-webmcp Portal                                     │
│  Make your dApp agent-ready in 5 minutes                │
│                                                          │
│  Paste your dApp URL:                                   │
│  ┌─────────────────────────────────────────────────┐    │
│  │ https://app.your-dex.com                        │    │
│  └─────────────────────────────────────────────────┘    │
│                                                          │
│  [Scan dApp]                                             │
│                                                          │
│  Examples:                                               │
│  • https://app.uniswap.org                               │
│  • https://app.aave.com                                  │
│  • https://your-favorite-dex.com                         │
└─────────────────────────────────────────────────────────┘
```

Validation: only `https://` URLs accepted. Common ports allowed.

### Step 2 — Scan results

Backend scans (see §5 architecture). Returns a UI like:

```
┌─────────────────────────────────────────────────────────┐
│  We scanned app.your-dex.com                            │
│                                                          │
│  Detected primitives (5 of 15):                          │
│                                                          │
│  ✓ wallet.connect — found wagmi v2 + RainbowKit         │
│  ✓ tx.send — found ethers v6 BrowserProvider            │
│  ✓ tx.signTypedData — EIP-712 detected                  │
│  ✓ swap.execute — Uniswap V3 router 0xE592… detected   │
│  ✓ chain.switch — multi-chain support detected          │
│                                                          │
│  Not detected (we'll skip):                              │
│  ✗ lend.deposit / borrow / repay                         │
│  ✗ bridge.send                                           │
│  ✗ nft.buy / list / transfer                             │
│  ✗ dao.vote                                              │
│  ✗ stake.deposit / withdraw                              │
│  ✗ payment.x402                                          │
│                                                          │
│  Wallet adapter detected: wagmi v2                       │
│  Chains supported: Ethereum (1), Arbitrum (42161),      │
│                     Base (8453), Optimism (10)          │
│                                                          │
│  [← Back]                  [Continue →]                  │
└─────────────────────────────────────────────────────────┘
```

User can override detection (toggle each primitive on/off, add custom).

### Step 3 — Configure & customize

```
┌─────────────────────────────────────────────────────────┐
│  Configure your MCP server                              │
│                                                          │
│  MCP server name:                                        │
│  ┌─────────────────────────────────────────────────┐    │
│  │ Your DEX Trading Tools                          │    │
│  └─────────────────────────────────────────────────┘    │
│                                                          │
│  Description (helps agents pick the right tool):        │
│  ┌─────────────────────────────────────────────────┐    │
│  │ Trading and liquidity tools for [Your DEX] —    │    │
│  │ Uniswap V3 swaps on 4 chains.                   │    │
│  └─────────────────────────────────────────────────┘    │
│                                                          │
│  Hosting:                                                │
│  ○ Free hosted (mcp.phamnim.dev/your-dex-x7k2)          │
│  ○ Custom domain (Pro)                                   │
│  ○ Download zip for self-host (free)                     │
│                                                          │
│  Pricing for AI agent calls:                             │
│  ○ Free (no x402)                                        │
│  ○ Paid: $0.001 per call (x402 USDC) — 70% to you       │
│                                                          │
│  Per-call max payment from agent: $0.01 USDC             │
│                                                          │
│  [← Back]                  [Generate MCP →]              │
└─────────────────────────────────────────────────────────┘
```

Free tier defaults: hosted on `mcp.phamnim.dev`, 100 calls/day rate limit, no x402 paid tools, basic analytics.

### Step 4 — Generate & share

```
┌─────────────────────────────────────────────────────────┐
│  ✓ Your MCP is live                                      │
│                                                          │
│  Share this URL with anyone using AI agents:             │
│  ┌─────────────────────────────────────────────────┐    │
│  │ https://mcp.phamnim.dev/your-dex-x7k2           │    │
│  └─────────────────────────────────────────────────┘    │
│  [Copy] [QR code] [Download zip]                         │
│                                                          │
│  How AI agents use it:                                   │
│                                                          │
│  Claude Desktop: paste this in claude_desktop_config.json│
│  ┌─────────────────────────────────────────────────┐    │
│  │ {                                                │    │
│  │   "mcpServers": {                                │    │
│  │     "your-dex": {                                │    │
│  │       "url": "https://mcp.phamnim.dev/your-dex-x7k2" │ │
│  │     }                                            │    │
│  │   }                                              │    │
│  │ }                                                │    │
│  └─────────────────────────────────────────────────┘    │
│                                                          │
│  Cursor, Gemini in Chrome, OpenAI Agent SDK: similar    │
│  See full integration guide: [Docs →]                    │
│                                                          │
│  [Manage MCP] [Analytics] [Share publicly]               │
└─────────────────────────────────────────────────────────┘
```

User receives:
- Shareable URL (`mcp.phamnim.dev/<slug>`)
- QR code for mobile sharing
- Zip download for self-host
- 3 host-config snippets (Claude Desktop, Cursor, Gemini in Chrome)
- Analytics dashboard (number of agent calls, errors, latency)

## 5. Architecture

```
┌─────────────────────────────────────────────────────────┐
│  Frontend (Next.js 14 at web3-webmcp.phamnim.dev)       │
│  - 4-step wizard                                         │
│  - User auth (Privy embedded wallet OR email)            │
│  - Analytics dashboard                                   │
└──────────────┬──────────────────────────────────────────┘
               │ POST /api/scan
               ▼
┌─────────────────────────────────────────────────────────┐
│  API (Vercel Edge / Cloudflare Workers)                 │
│  - Auth check                                            │
│  - Rate limiter (100 scans/day free)                    │
│  - Scanner orchestrator                                  │
│  - Code generator                                        │
│  - Deployer (Cloudflare Workers / Vercel deploy API)     │
└──────────────┬──────────────────────────────────────────┘
               │ Spawn job
               ▼
┌─────────────────────────────────────────────────────────┐
│  Scanner worker (Playwright on Modal / Replicate)        │
│  - Fetch URL with headless Chromium                      │
│  - Capture HTML + JS bundles + network requests          │
│  - Pattern-match against 15 primitive detectors          │
│  - Detect wallet adapter (wagmi / Privy / WalletConnect) │
│  - Detect chain support from RPC calls                   │
│  - Return JSON detection report                          │
└──────────────┬──────────────────────────────────────────┘
               │ Detection JSON
               ▼
┌─────────────────────────────────────────────────────────┐
│  Generator (Node.js, runs in API)                       │
│  - Reads detection JSON + user config                    │
│  - Emits MCP server TypeScript code                      │
│  - Bundles with web3-webmcp SDK + adapters               │
│  - Deploys to mcp.phamnim.dev/<slug>                     │
└──────────────┬──────────────────────────────────────────┘
               │ Slug
               ▼
┌─────────────────────────────────────────────────────────┐
│  MCP host (Cloudflare Workers)                           │
│  - Routes mcp.phamnim.dev/<slug> → generated MCP         │
│  - Handles JSON-RPC 2.0 (MCP protocol)                   │
│  - Logs agent calls for analytics                        │
│  - Optionally: x402 paywall integration                  │
└─────────────────────────────────────────────────────────┘
```

## 6. Pattern detection — how scanner finds primitives

For each of the 15 primitives, scanner checks:

| Primitive | Detection signal |
|---|---|
| `wallet.connect` | Detect wagmi `useConnect`, RainbowKit `<ConnectButton>`, Privy `usePrivy`, WalletConnect `WalletConnectModal` in JS bundles |
| `chain.switch` | Multi-chain config detected (wagmi `chains` array length > 1) |
| `tx.send` | `eth_sendTransaction` in network requests OR ethers/viem `sendTransaction` calls |
| `swap.execute` | Uniswap V3 SwapRouter address (0xE592…) + ABI signature in code |
| `lend.deposit` | Aave V3 Pool address + `supply(asset,amount,onBehalfOf,...)` ABI |
| `nft.buy` | Seaport address (0x00000…) + `fulfillBasicOrder` ABI |
| `bridge.send` | LayerZero endpoint address OR Wormhole CoreBridge calls |
| `dao.vote` | Snapshot.org URL OR Tally.xyz domain in iframes/links |
| `stake.deposit` | Lido stETH contract / EigenLayer StrategyManager address |
| `payment.x402` | HTTP 402 response in network logs OR `X-PAYMENT` header references |
| `reputation.read` | ERC-8004 contract calls OR `getReputation` function selectors |

Detection runs in ~5-15 seconds per URL. False positives are flagged for user review in Step 2.

## 7. Self-host vs hosted modes

**Hosted (free + Pro)**:
- MCP runs on Cloudflare Workers under `mcp.phamnim.dev/<slug>`
- Free tier: 1,000 agent calls/day per slug
- Pro tier ($20-$50/mo): 100K calls/day + custom domain + analytics + priority routing

**Self-host (free)**:
- User downloads zip with:
  - `mcp-server/` — Node.js MCP server code
  - `package.json` with deps
  - `Dockerfile` for container deploy
  - `vercel.json` / `wrangler.toml` for one-click deploy
  - README with deploy instructions for 3 platforms (Vercel / Cloudflare / Railway)
- User runs `npm install && npm start` or pushes to their cloud

**Why both modes**: hosted = lowest friction (paste-and-share), self-host = full control (no vendor lock-in, no per-call cost).

## 8. Acceptance criteria for v0.2.0 (Oct 14-28, 2026 — 2-week sprint after v0.1.0)

- [ ] Portal UI live at `web3-webmcp.phamnim.dev/portal`
- [ ] 4-step wizard works end-to-end
- [ ] Scanner detects all 15 primitives across 10+ test URLs (Uniswap, Aave, OpenSea, Lido, Snapshot, etc.)
- [ ] Generated MCP servers pass MCP protocol conformance test
- [ ] Hosted mode deploys generated MCP to `mcp.phamnim.dev/<slug>` in ≤30 seconds
- [ ] Self-host zip downloadable with 3 deploy templates (Vercel + Cloudflare + Railway)
- [ ] User auth via Privy embedded wallet (email OR wallet)
- [ ] Free tier rate-limited (100 scans/day, 1K calls/day per MCP)
- [ ] Pro tier paywall functional (Stripe integration via existing arb-mem stack)
- [ ] Analytics dashboard shows per-MCP call counts + errors
- [ ] Substack #X+1 published: "I built a portal that turns any web3 dApp into an agent-callable MCP in 5 minutes"

## 9. Non-goals (v0.3.0+)

- ❌ Solana / Cosmos / Sui scanning (v0.3.0 — needs chain-specific adapters)
- ❌ White-label / agency tier (v0.3.0)
- ❌ MCP marketplace browse (v0.4.0 — directory of public MCPs)
- ❌ Auto-update when dApp source changes (v0.4.0)
- ❌ Custom code injection beyond 15 primitives (v0.3.0)

## 10. Why this transforms the product

**v0.1.0 SDK alone** — addressable market: ~5K-50K developers globally.

**v0.2.0 Portal** — addressable market: **every web3 product owner**, ~50K-500K globally including non-technical roles. **10x TAM expansion.**

**Plus**: portal generates direct revenue (Pro tier $20-$50/mo) vs SDK which is platform-play indirect. The portal is the **monetization layer** for the v0.1.0 platform.

End of portal PRD addendum.
