# 01 — Source code context

Direct scan of every load-bearing file Jul 6 2026 morning. Numbers are byte-accurate, not paraphrased.

## HyperMove app (`/Users/phamdat/hypermove/hypermove-app`)

Next.js 14 app router. Latest edits Jul 4 2026 (`page.tsx`, `pricing/page.tsx`, `docs/*`).

### Directory shape (relevant paths)

```
hypermove-app/
├── src/
│   ├── app/
│   │   ├── page.tsx                       # 20.8 KB, Jul 4 — homepage cinematic
│   │   ├── layout.tsx                     # 3.8 KB
│   │   ├── pricing/page.tsx               # 4.1 KB, Jul 4
│   │   ├── portal/
│   │   │   ├── page.tsx                   # 4.8 KB — 4-step wizard
│   │   │   ├── actions.ts                 # 2.2 KB
│   │   │   └── generate/                  # subpage
│   │   ├── docs/
│   │   │   ├── layout.tsx                 # 3.5 KB
│   │   │   ├── n-payment/                 # docs page
│   │   │   └── quickstart/                # docs page
│   │   ├── api/
│   │   │   ├── mcp/route.ts               # 3.1 KB — **90-line mock MCP JSON-RPC**
│   │   │   ├── paid-endpoint/route.ts     # 1.8 KB — canonical 402 + WWW-Authenticate x402-USDC
│   │   │   ├── agent/route.ts             # SSE state machine (used by src/lib/agent.ts)
│   │   │   ├── scan/route.ts              # scanner.ts entrypoint
│   │   │   ├── revenue/route.ts           # analytics
│   │   │   └── download/route.ts          # bundle download
│   │   ├── registry/page.tsx              # 375 B — public-registry stub (S3 pending)
│   │   └── dashboard/page.tsx             # 1.7 KB — dashboard stub
│   ├── lib/
│   │   ├── scanner.ts                     # 28.5 KB — DOM scanner + JS bundle sniffer
│   │   ├── agent.ts                       # 4.2 KB — 9-frame SSE cinematic state machine
│   │   ├── registry.ts                    # 6.2 KB — in-memory registry (S3 pending)
│   │   ├── db.ts                          # 11.9 KB — Supabase Postgres via Supavisor
│   │   ├── wagmi.ts                       # 1.1 KB — wagmi + wallet-connect config
│   │   ├── payment-config.ts              # 872 B
│   │   ├── bundles.ts                     # 1.3 KB — bundle catalog
│   │   └── cache.ts                       # 1.8 KB
│   └── components/
│       ├── Navbar.tsx                     # 3 KB
│       ├── UpgradeModal.tsx               # 6.3 KB
│       ├── WalletConnect.tsx              # 3.3 KB
│       ├── BundleRequestForm.tsx          # 1.8 KB
│       └── Web3Provider.tsx               # 1.1 KB — RainbowKit + Privy provider
├── services/
│   └── llm/
│       └── server.ts                      # 39.4 KB — standalone Lightsail LLM backend (Bedrock/Anthropic/OpenAI)
├── public/
│   └── .well-known/
│       ├── webmcp.json                    # 700 B
│       └── agent.json                     # 531 B
└── (tests/, tracking/, scripts/, Dockerfile, README.md)
```

### The 90-line mock MCP — the critical gap

`src/app/api/mcp/route.ts` is a hand-rolled JSON-RPC 2.0 endpoint that:

1. Declares 2 hardcoded tools inline: `payment.x402` (target-URL param) + `reputation.read` (agent-address param).
2. Answers `tools/list` with a static array; answers `tools/call` with a switch statement.
3. For `payment.x402` — proxies to `/api/paid-endpoint` with a **mock header** `x-payment: 'mock-eip3009-sig-base64'` (literally that string, no signature).
4. For `reputation.read` — returns `{ score: 0.93, attestations: 42, source: 'erc-8004 mock' }` regardless of input.
5. No 402 error handling. No session management. No pricing engine. No delegation. No negotiator. No CAIP-2 chain resolution. No x402 v2 envelope construction. No MCP protocol version handshake (missing `initialize`/`ping`/`notifications/initialized`).

### The `.well-known/` manifest

`webmcp.json` (700 B):

```json
{
  "version": "0.3",
  "name": "hypermove.dev",
  "description": "The HyperMove consolidation surface — independent, MIT-licensed.",
  "endpoints": { "mcp": "/api/mcp", "bundles": "/bundles.json" },
  "tools": [
    { "name": "payment.x402", "monetize": { "priceMicroUsdc": 10000, "asset": "USDC", "chain": "base-sepolia" } },
    { "name": "reputation.read" }
  ]
}
```

`agent.json` (531 B) declares `capabilities.transports: ["http+sse", "http+json-rpc"]` — but no MCP Apps `ui.resources` declaration and no `client_id` OAuth flow.

## n-payment SDK (`/Users/phamdat/payment/n-payment/src`) — v0.29.1

The rail HyperMove is supposed to be a BD-facing surface for. **In production, on npm, 27 chains × 14 protocols × 5 stablecoin rails × 11 OWS wallet families.**

### Directory shape

```
src/
├── index.ts               21.3 KB
├── middleware.ts          25.5 KB — Express + Fetch API x402 middleware
├── types.ts               29.6 KB
├── client.ts              28.4 KB
├── chains.ts              14.5 KB — 27 chains × CAIP-2
├── detect.ts              2.2 KB
├── errors.ts              4.6 KB
├── config.ts              2.7 KB
├── faucet.ts              3.6 KB
├── transactor.ts          2.6 KB
├── analytics.ts           713 B
├── agent/                 14 files — the paid-MCP primitive
│   ├── mcp-server.ts      11.3 KB — production McpServer class
│   ├── paid-tool.ts       7.4 KB — AgentProvider + paidTool() + ToolCallResult
│   ├── index.ts           3.5 KB — barrel export
│   ├── card.ts            1.2 KB
│   ├── client.ts          3.6 KB
│   ├── delegation.ts      2.2 KB
│   ├── reputation-router.ts 2.2 KB
│   ├── negotiator.ts      2.0 KB
│   ├── escrow.ts          3.0 KB
│   ├── session.ts         2.1 KB
│   ├── pricing.ts         2.9 KB
│   └── types.ts           5.8 KB
├── xrpl/                  12 files (~55 KB)
├── flare/                 10 files (~84 KB)
├── goat/                  9 files (~59 KB)
├── stellar/               11 files (~64 KB)
├── initia/                7 files (~40 KB)
├── celo/                  7 files (~26 KB)
├── morph/                 6 files (~28 KB)
├── ows/                   8 files (~56 KB) — 11-chain CAIP-2 wallet primitive
├── aave/                  9 files
├── offramp/               6 files
├── payrouter/             5 files
├── wormhole/              6 files
├── spacerouter/           7 files
├── ap2/                   3 files
├── policy/                3 files
├── settlement/            3 files
├── bazaar/                4 files
└── adapters/              16 files — x402 + Stellar-x402 + Morph-x402 + Solana-x402 + Wormhole-NTT + Circle-Gateway + Aave-GHO + Celo-fee-abstracted + Goat + Stellar-MPP + Initia-iUSD + RLUSD-exact + MPP + Space-router + XRPL
```

### `agent/mcp-server.ts` — the primitive HyperMove is not using

Production `McpServer` class (~300 LOC) that:

1. Pins protocol version `2025-11-25` (`MCP_PROTOCOL_VERSION` constant).
2. Wraps `AgentProvider` from `paid-tool.ts` — SOLID separation, provider owns paid-tool lifecycle.
3. Handles full method set: `initialize` + `tools/list` + `tools/call` + `ping` + `notifications/initialized` + `notifications/cancelled` + batch requests.
4. Exports **`JSONRPC_PAYMENT_REQUIRED = -32402`** — the custom JSON-RPC error code that maps to HTTP 402.
5. When a tool call arrives without `paymentTx` and no active session, returns `-32402` with `data.paymentRequired` carrying the base64 x402 v2 envelope + `data.tool` + `data.price` + `data.envelope.accepts[]`.
6. Runtime-agnostic: `handle(Request): Response` for Cloudflare Workers / Deno / Bun / Node; `toExpressMiddleware()` for Express; `listen(port)` for standalone Node HTTP.
7. Session-based fast path: if `params._meta.sessionId` exists and session has balance, charges session and skips 402.

### `agent/paid-tool.ts` — the tool factory

Exports:
- `paidTool<TIn, TOut>({ name, description, inputSchema, price, handler })` — identity helper for MCP tool defs.
- `AgentProvider` class:
  - `getToolCatalog()` returns MCP `tools/list` shape with `_meta['x-x402']` pricing annotation.
  - `buildPaymentEnvelope(toolName, callerAddress?)` returns `{ envelope, encoded (base64), price }` — the exact x402 v2 accept envelope with correct CAIP-2 `network`, `asset`, `payTo` filled from `chains.ts`.
  - `handleToolCall(name, input, ctx)` — transport-agnostic `ToolCallResult`: 200/402/404/500.
- `createAgentProvider(config)` factory.

### `agent/index.ts` — public barrel

```
export { McpServer, createPaidMcpServer, MCP_PROTOCOL_VERSION, JSONRPC_PAYMENT_REQUIRED } from './mcp-server.js';
export type { McpServerConfig } from './mcp-server.js';
export type { ToolCallResult, PaymentEnvelope } from './paid-tool.js';
export { paidTool, AgentProvider, createAgentProvider } from './paid-tool.js';
export { SessionManager } from './session.js';
export { EscrowManager } from './escrow.js';
export { PaymentNegotiator } from './negotiator.js';
export { ReputationRouter } from './reputation-router.js';
export { DelegationManager } from './delegation.js';
export { AgentClient, createAgentClient } from './client.js';
```

**Everything HyperMove needs to replace the mock MCP is already exported from `n-payment` on npm.**

## Supporting stacks

| Path | Package | Purpose | Version |
|---|---|---|---|
| `/Users/phamdat/openx/brain-skill` | `phamdat721701/brain-skill` | Ingest URL/file/PDF/YouTube/sitemap/image into markdown | shipped (CLI works, tested Jul 6) |
| `/Users/phamdat/openx/fhe-ai-context/packages/openx-mcp` | `@openx/mcp` v1.0.0 | stdio shim for Claude Desktop / Cursor / Bedrock AgentCore | HTTP transport at `api.openx.so/mcp` also works without this package |
| `/Users/phamdat/payment/payment-skill` | payment-skill | Anthropic Skill installer (npx) | shipped |
| `/Users/phamdat/xrpl/_skill-latest` | xrpl-builder | 27 MCP tools for XRPL | v0.26 shipped Jun 30 |
| `/Users/phamdat/openx/sui-memory` | sui-memory | 7 paid MCP tools at `api.openx.so/mcp` | LIVE testnet |
| `/Users/phamdat/openx/fhe-ai-context/packages` | OpenX marketplace | 11 packages, 39 migrations, PRD-K K1 shipped Jun 29 | LIVE |

## mcp-generator — did NOT ship

The Jun 12 session designed a `mcp-generator` NPX template that would emit a token-cost-optimized MCP server for any project. Score: 42/45. Sprint window: Sep 8-15 2026 (after MPT mini-sprint Sep 1-7 in v0.26).

**Status Jul 6: still calendared, not shipped.** The primitives it would generate all already live inside `n-payment/src/agent/*` — so today's session repositions the plan: instead of a generic generator, ship a **web3-vertical `create-hypermove-mcp` template** (D4 in [`04-design-candidates.md`](./04-design-candidates.md)) that composes the same primitives with the HyperMove brand + MCP Apps widget + submission compliance flow baked in.

## The gap in one sentence

HyperMove has the brand, the domain, the wallet integration, the paid endpoint contract, the scanner, and the cinematic — but its `/api/mcp` route ships a mock 2-tool JSON-RPC server, its `.well-known/webmcp.json` declares no MCP Apps `ui.resources`, and it has never been submitted to Claude Connectors, ChatGPT Apps, or Cursor MCP. **The rail underneath (n-payment) is production; the surface on top (hypermove-app) is demo-grade.** The 3-week sprint closes that gap.
