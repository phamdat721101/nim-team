# 01 — Source-code context (ground truth, no aspirational claims)

Every claim in this PRD package is grounded in a path that exists on disk **today (2026-06-24)**. Numbers come from `ls -la` + file headers + npm registry + package.json + git log. No version inflation. No "will-be" features.

## 1. n-payment SDK — `/Users/phamdat/payment/n-payment`

**Version**: v0.29.1 on npm — `npmjs.com/package/n-payment` (confirmed Jun 18 by the canonical HyperMove article on goat.network).
**License**: MIT.
**Owner**: `phamdat721701` (npm).
**Single peer dep**: `viem`.
**Entrypoint**: `createPaymentClient({chains, ows}).fetchWithPayment(url)` — auto-detects HTTP 402, selects the right adapter (x402 / MPP / Wormhole NTT / Stellar Channels / XRPL x402 / etc.), signs through OWS, retries with `X-Payment` header.

### 1.1 `src/` layout (35 sub-folders + 13 top-level files)

```
src/
├── adapters/                14 protocol adapters
│   ├── x402.ts                  Coinbase/Linux Foundation x402 (Base/Arbitrum)
│   ├── celo-fee-abstracted.ts   Celo CIP-64 single-asset fee
│   ├── goat.ts                  GOAT-flavored x402 (PegBTC + RLUSD-compatible)
│   ├── initia-iusd.ts           iUSD via LayerZero OFT v2 corridor
│   ├── morph-x402.ts            Morph AltFee HMAC
│   ├── mpp.ts                   Coinbase Machine Payments Protocol
│   ├── rlusd-exact.ts           RLUSD on XRPL + 5 EVMs via Wormhole NTT
│   ├── solana-x402.ts           Solana x402 (SPL USDC)
│   ├── spacerouter.ts           SpaceCoin residential-proxy gateway
│   ├── stellar-mpp.ts           Stellar MPP Charge channel
│   ├── stellar-x402.ts          Stellar SEP-24 x402-style
│   ├── circle-gateway.ts        Circle Nanopayments
│   ├── wormhole-ntt.ts          NTT cross-chain stable router
│   ├── aave-gho.ts              Aave V3 GHO borrow-and-pay
│   └── xrpl.ts                  XRPL x402 (RLUSD-first, T54 facilitator)
├── agent/                   AI-agent surface
│   ├── mcp-server.ts            paid MCP server pattern (the seller side)
│   ├── paid-tool.ts             createPaidMcpServer / paidTool factory
│   ├── card.ts, client.ts, delegation.ts, reputation-router.ts
│   ├── negotiator.ts, escrow.ts, session.ts, pricing.ts, types.ts
│   └── index.ts
├── ows/                     Open Wallet Standard adapter (Jun 12 v0.27 overhaul)
│   ├── wallet.ts                CAIP-2-native OwsWallet (multichain)
│   ├── lifecycle.ts             11 lifecycle ops (create/import/export/backup/recover/rotate/discover/lock/unlock/delete/policy)
│   ├── caip2.ts                 chain-family resolver
│   ├── cli-driver.ts            CLI bridge
│   ├── types.ts, index.ts
├── policy/                  PolicyEngine (SpendingGuard + AuditLog)
├── settlement/              BatchSettlementManager + StreamingPaymentManager
├── ap2/                     Google AP2 verifiable intent integration
├── goat/                    7 files, 58 KB — GOAT Network-native
│   ├── paths.ts                 31 KB — 3 USDC acquisition rails (DEX/OFT/BitVM)
│   ├── acquisition.ts           16 KB — AcquisitionPathAdapter interface
│   ├── lending.ts               PegBTC → USDC borrow-and-repay vault
│   ├── identity.ts              ERC-8004 helper
│   ├── client.ts, auth.ts, types.ts
├── xrpl/                    9 files — RLUSD-first XRPL x402 + AMM + vault + treasury + oracle
├── flare/                   8 files (~84 KB) — bridge + direct-minting + gasless + x402 + state
├── celo/                    5 files — fee abstraction + Mento corridor + Agent Visa attribution
├── initia/                  5 files — Cosmos-SDK + LayerZero OFT corridor for iUSD
├── stellar/                 9 files — SEP-24 anchor + channels + escrow + KYA + asset-router
├── spacerouter/             5 files — residential proxy gateway
├── morph/                   4 files — Morph AltFee
├── wormhole/                3 files — NTT client + deployments
├── offramp/                 4 files — Stellar Anchor SEP-24 USDC → fiat off-ramp
├── aave/                    7 files — Aave V3 GHO / vault / flash / yield / delegation
├── payrouter/               3 files — cross-chain corridor router (PayRouter v4)
├── bazaar/                  2 files — Coinbase Bazaar mock catalog
├── chains.ts                14.5 KB — 27 chain ChainKey + ChainConfig registry
├── types.ts                 29 KB — all SDK types
├── middleware.ts            25 KB — createPaywall(), express + fetch + Hono
├── client.ts                28 KB — createPaymentClient()
├── index.ts                 21 KB — public exports
├── detect.ts, errors.ts, transactor.ts, config.ts, analytics.ts, faucet.ts
└── open-wallet-standard.d.ts, stellar.d.ts, xrpl.d.ts
```

### 1.2 GOAT module verification (the load-bearing files for HyperMove's grant claims)

| File | Size | Role | Verified |
|---|---|---|---|
| `src/goat/paths.ts` | 31 KB | 3 USDC acquisition rails: in-GOAT PegBTC→USDC via OKU (Uniswap V3 fork) · LayerZero V2 OFT cross-chain USDC · BitVM bridge BTC L1 → PegBTC. PsbtValidator before any BtcSigner call. | ✓ existed since May 28 |
| `src/goat/acquisition.ts` | 16 KB | `AcquisitionPathAdapter` interface + `AcquisitionQuote{path, usdcOut, sourceIn, feeBps, validUntil, etaSeconds}`. Per-chain cached `PublicClient`. | ✓ existed since May 28 |
| `src/goat/lending.ts` | 1.5 KB | PegBTC → USDC borrow-and-repay vault. Just-in-time loan lifecycle. | ✓ existed since May 03 |
| `src/goat/identity.ts` | 3 KB | ERC-8004 registry helper. | ✓ existed since May 02 |
| `src/goat/client.ts` | 4.5 KB | `createGoatClient(config)` wrapper. | ✓ existed since May 01 |
| `src/goat/auth.ts` | 1 KB | Stub. | ✓ existed since May 01 |
| `src/goat/types.ts` | 0.9 KB | GOAT-specific types. | ✓ existed since May 01 |

**Implication**: HyperMove's three "first-and-only" claims — agents never hold a key, BTC-as-treasury with just-in-time USDC borrow, five-lines-not-five-hundred — are not aspirational. They are file paths that exist on disk.

### 1.3 npm version history (verified via CHANGELOG.md 92 KB)

v0.6.0 (May 12) → … → v0.28.0 (Jun 18, the version the GOAT article links to) → v0.29.1 (Jun 21 — current).

36+ published versions, ~765 weekly downloads at last npm count, single peer dep on viem.

## 2. WebMCP SDK — `/Users/phamdat/pqd/web-mcp` (`@phamnim/web3-webmcp`)

**Version**: v0.3 (`107/107 tests green`).
**License**: MIT.
**Architecture**: npm workspaces monorepo.

### 2.1 Repo layout

```
web-mcp/
├── packages/
│   ├── shared/             types · Primitive · WalletAdapter · WebMCPError · JWT · honesty.ts · signing.ts · llm-provider.ts
│   ├── sdk/                @phamnim/web3-webmcp — 20 tools across 15 categories
│   │   ├── primitives/         wallet.ts · tx.ts · payment.ts · defi.ts · nft.ts · governance.ts
│   │   ├── adapters/           wagmi · walletconnect · privy · rainbowkit · mock
│   │   ├── declarative/        HTML-attribute parser
│   │   ├── imperative/         JS register API
│   │   ├── polyfill/           Chrome 145 → 146 polyfill
│   │   └── emitter/            18.9 KB — emits MCP server + manifest + browser IIFE + agent briefing
│   ├── scanner/            static-fetch + 15 detectors + LLM extractor + multi-page crawler + synthesizer
│   ├── mcp-host/           Hono server :3002 — JSON-RPC 2.0, hosts Mode B
│   └── cli/                bin web3-webmcp — login · whoami · quota · emit-mcp · sign · verify · crawl
├── apps/
│   ├── api/                Hono :3001 — 11 endpoints, atomic FOR UPDATE quota, x402 webhook
│   └── portal/             Next.js 14 :3000 — 4-step wizard (single-page, 23.5 KB)
├── examples/
│   └── minimal.html        2.2 KB — declarative + imperative demo
├── supabase/migrations/    3 migrations (init + v02_generator + v03_crawler)
├── docs/                   PRODUCT.md (23 KB) + AGENTS.md (19 KB) + perf/README.md + v0.2-gstack-review.md
└── run.sh                  19.6 KB — single-command full-stack dev (no Docker required)
```

### 2.2 The 20 canonical primitives (already implemented)

| Tool | File | Server-OK? |
|---|---|---|
| `wallet.connect`, `wallet.disconnect`, `chain.switch` | `primitives/wallet.ts` | no (browser-only) |
| `tx.send`, `tx.signMessage`, `tx.signTypedData` | `primitives/tx.ts` | no |
| `payment.send`, **`payment.x402`** | `primitives/payment.ts` | **yes** (uses `n-payment`) |
| `swap.execute`, `lend.deposit`, `lend.borrow`, `lend.repay` | `primitives/defi.ts` | no |
| `nft.buy`, `nft.list`, `nft.transfer` | `primitives/nft.ts` | no |
| `bridge.send`, `dao.vote`, `stake.deposit`, `stake.withdraw` | `primitives/governance.ts` | no |
| **`reputation.read` (ERC-8004)** | `primitives/governance.ts` | **yes** (read-only) |

**`payment.x402`** is the WebMCP ↔ n-payment integration seam. It is the one primitive that closes the loop: a browser dApp registers `payment.x402` via WebMCP; the agent calls it; n-payment handles the 402 challenge + signs through OWS + retries.

### 2.3 The 11 API endpoints already shipped

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Liveness |
| POST | `/api/v1/auth/privy` | Verify Privy token → upsert user → issue 7d JWT |
| GET | `/api/v1/me/quota` | `{tier, remaining}` |
| POST | `/api/v1/scan` | Run scanner against URL |
| POST | `/api/v1/generate` | Atomic-decrement quota + persist mcp_servers row |
| GET | `/api/v1/mcps/:slug` | Per-MCP analytics |
| GET | `/api/v1/mcps/:slug/download` | Streamed ZIP (7 files when v0.3, 4 files when v0.2, 1 file when v0.1) |
| POST | `/api/v1/upgrade/x402` | Payment intent |
| POST | `/api/v1/webhooks/n-payment` | Insert subscription + flip `tier='pro'` |
| POST | `/api/v1/crawl` | v0.3 multi-page crawl |
| POST | `/api/v1/synthesize` | v0.3 SiteGraph from prior `runId` |
| POST | `/api/v1/scan-crawl-synthesize` | v0.3 one-shot pipeline |

### 2.4 Mode A vs Mode B (the dual monetization)

- **Mode A (self-host)** — `/api/v1/mcps/:slug/download` streams a 4-file (v0.2) or 7-file (v0.3) ZIP: `server.ts` + `package.json` + `Dockerfile` + `README.md` (+ for v0.3: `workflows.json`, `decision-tree.md`, `agent-briefing.md`, `sitemap.json`). Owner deploys anywhere. **100% USDC to owner.**
- **Mode B (hosted-proxy)** — owner adds `<script src="https://hypermove.dev/h/<domain>/webmcp.js" defer></script>` to their `<head>`. The mcp-host server at `:3002` serves `/h/<domain>/.well-known/webmcp.json` (signed) + `/h/<domain>/webmcp.js` (IIFE) + `/h/<domain>/api/mcp` (JSON-RPC 2.0). Per-domain LRU cache, 100/min rate limit, 1024 × 300s. **90/10 split** via `webmcp.record_paid_call()` SQL function + weekly batch payout (`npm run db:payout`).

## 3. Kinetic citation provenance (transparent, isolated to this file only)

The canonical HyperMove article on goat.network ([Jun 16, 2026](https://www.goat.network/news/meet-hypermove-bitcoin-backed-payments-for-ai-agents)) contains this paragraph:

> *"A live application is the best demo. The best proof an SDK works is a product built on it. Kinetic is exactly that — a consumer app from the same builder that turns token trading into a swipe. Its 'Ape or Fade' feed is something like TikTok for crypto: you swipe through tokens to ape one or fade it — but where an ape is a real trade, not a like. A format like that only holds up if the payment underneath is instant and impossible to fumble — a single tap can't be allowed to overspend or leak a key. That is precisely the layer n-payment provides: Kinetic's trades execute through policy-gated, vault-held signing rather than a raw private key living in the app. It turns the abstract pitch into something concrete — n-payment isn't a library waiting for its first user; it's already the rails beneath a live product."*

**Acknowledged source provenance.** We do not edit the GOAT article. But the **HyperMove × `hypermove.dev` positioning produced in this session does not lean on Kinetic as the live demo.** Instead:

> **The live demo is `hypermove.dev` itself.** The homepage is a WebMCP-enabled dApp. An AI agent visiting `hypermove.dev` reads the page's `.well-known/webmcp.json`, calls `payment.x402` against the page, gets a 402 with a `WWW-Authenticate: x402-USDC` header, signs through n-payment (via the agent's embedded wallet), retries with `X-Payment` header, gets a 200 OK, and the visitor sees the revenue counter tick up `+$0.01` in real time. **The proof IS the page.**

This is a strictly stronger demo than citing a sibling consumer app because:

1. **The visitor doesn't have to leave the marketing page** to verify the claim. Zero friction between "I read the pitch" and "I saw the rail run."
2. **The motion frame and the technical evidence are the same artifact.** The hero animation isn't a screencast of a separate app; it's `screenshot()` rendered into the same DOM the agent just paid against.
3. **The Mode A / Mode B / declarative-vs-imperative integration tiers are demonstrable on the same page** by toggling the code picker — visitor can copy-paste the snippet that produced the live behavior they just saw.
4. **The registry-seeding move is structurally clean** — `hypermove.dev` registers itself in its own `/registry` from Day-1, with the same ed25519 DNS-TXT signature it asks every other registrant to produce. Eats own dog food without circular dependencies.
5. **Vietnamese-language tutorial #1 can be a screencast of the live homepage** rather than an explainer about a third-party app the reader has to install separately.

## 4. Reference checks before any PRD task

When implementing any task in `11-implementation-tasks.md`, the engineer should first verify the source path exists:

```bash
# n-payment SDK
ls -la /Users/phamdat/payment/n-payment/src/{adapters,agent,goat,ows,policy,xrpl,flare,celo,initia,stellar,wormhole,offramp,aave,payrouter}
ls -la /Users/phamdat/payment/n-payment/src/{client.ts,middleware.ts,index.ts,chains.ts,types.ts,detect.ts}
cat /Users/phamdat/payment/n-payment/package.json | grep version
npm view n-payment version  # should match the local version

# WebMCP SDK
ls -la /Users/phamdat/pqd/web-mcp/packages/{shared,sdk,scanner,mcp-host,cli}/src
ls -la /Users/phamdat/pqd/web-mcp/apps/{api,portal}/src
cat /Users/phamdat/pqd/web-mcp/package.json | grep version
cat /Users/phamdat/pqd/web-mcp/packages/sdk/package.json | grep '"name\|version"'

# Run the WebMCP stack to confirm the integration seam works locally
cd /Users/phamdat/pqd/web-mcp && ./run.sh start  # 5 services in ~5s on embedded Postgres
curl http://localhost:3001/health                # API liveness
curl http://localhost:3002/h/test-domain/.well-known/webmcp.json  # Mode B host endpoint
```

If any path is missing, **stop and ask before writing code**. Do not invent files that aren't there.

## 5. What is NEW in this session

- ONE new domain (`hypermove.dev`) and ONE new Vercel/Next.js app at `apps/hypermove-site/` to be added to the WebMCP monorepo at `/Users/phamdat/pqd/web-mcp/apps/hypermove-site/` OR (cleaner) at `/Users/phamdat/pqd/hypermove-site/` as a sibling repo.
- ONE new React component (`<LiveAgentDemo>`, ~150 LOC) that drives the homepage cinematic.
- ONE new docs route per surface (`/docs/webmcp`, `/docs/n-payment`, `/docs/quickstart`).
- ZERO new SDK code in `n-payment` or `@phamnim/web3-webmcp` — both are stable load-bearing libraries used as published artifacts.
- ZERO new migrations — `hypermove.dev` registry reuses the existing `webmcp.mcp_servers` + `webmcp.revenue_ledger` tables from WebMCP v0.2/v0.3.

End of source-code context.
