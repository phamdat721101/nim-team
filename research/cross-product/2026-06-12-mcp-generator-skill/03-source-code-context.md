# 03 — Source-code context (what we already ship)

**Date:** 2026-06-12  ·  **Re-scanned:** `n-payment/src/agent/` (12 files), `n-payment/src/flare/` (8 files), `n-payment/src/xrpl/` (9 files), `xrpl-builder` (separate repo, 23 MCP tools), `payment-skill` (separate repo, npm-published)  ·  **Critical inventory:** every primitive needed for `mcp-generator` v0.1 is already in production code

## The headline finding (the "we own all 4 primitives" moment)

Out of the 4 ingredients `mcp-generator` v0.1 needs:

1. **Server-side MCP framework with x402 payment** ✅ `n-payment/src/agent/mcp-server.ts` — 280 LOC, MCP `2025-11-25`, JSON-RPC `-32402` for paid tools
2. **XRPL operational stdlib** ✅ `xrpl-builder` (23 MCP tools) + `n-payment/src/xrpl/` (9 files including `vault.ts` returning `MPTokenIssuanceID`)
3. **Flare operational stdlib** ✅ `n-payment/src/flare/` (8 files: `bridge.ts`, `direct-minting.ts`, `gasless.ts`, `x402.ts`, `state.ts`, `client.ts`, `abis.ts`, `index.ts`)
4. **npx-installable skill distribution channel** ✅ `payment-skill` (already on npm; the same channel the user can extend with `mcp-generator`)

We don't need to build any new primitives — we need to **wire them into a single generator command** and ship.

## `n-payment/src/agent/mcp-server.ts` — what we already have (the foundation)

Reading the source directly (re-scanned 2026-06-12):

```typescript
// MCP protocol version pinned
export const MCP_PROTOCOL_VERSION = '2025-11-25';

// JSON-RPC error code custom for paid tools
export const JSONRPC_PAYMENT_REQUIRED = -32402;

// Class
export class McpServer {
  // Methods supported per dispatch():
  //  - initialize          (returns capabilities + serverInfo)
  //  - notifications/initialized + notifications/cancelled
  //  - ping
  //  - tools/list          (wraps provider.getToolCatalog with x-x402 metadata)
  //  - tools/call          (delegates to AgentProvider; emits 402 envelope on payment-required)
  
  // Three transport modes:
  async handle(req: Request): Promise<Response>      // Fetch API — Cloudflare Workers / Deno / Bun / Node
  toExpressMiddleware()                              // Express compat
  listen(port, host)                                 // Standalone Node http.createServer
}

export function createPaidMcpServer(config: McpServerConfig): McpServer
```

What's already wired:
- Single + batch JSON-RPC support
- Notifications (no response when `id` is absent)
- 402 path: returns `JSONRPC_PAYMENT_REQUIRED` (-32402) with `data.paymentRequired` carrying the base64 x402 v2 envelope
- Compatible with **Base MCP, AWS Bedrock AgentCore, Claude Desktop, Cursor** (per file comments)
- Pinned protocol version means stable schema across model upgrades

What's NOT yet wired (gaps the generator fills):
- ❌ `resources/list` and `prompts/list` (one switch case each in `dispatch()`)
- ❌ Tool search (`tools/search`) — for token-cost optimization at scale
- ❌ Conditional registration by scope
- ❌ TOON output encoding
- ❌ Pagination defaults / token-budget enforcement
- ❌ Caching layer
- ❌ Web MCP companion code emit

The generator adds all 7 gaps without modifying `mcp-server.ts` — they layer above as middleware + manifest-driven configuration.

## `n-payment/src/agent/paid-tool.ts` — the AgentProvider (the brain)

Reading the source directly:

```typescript
export class AgentProvider {
  // Tool catalog with x-x402 pricing metadata (MCP / A2A discovery shape)
  getToolCatalog()
  
  // Build the base64 x402 v2 PAYMENT-REQUIRED envelope for a tool's 402 challenge
  buildPaymentEnvelope(toolName: string, callerAddress?: string): PaymentEnvelope
  
  // Transport-agnostic tool invocation. Returns structured 200/402/404/500
  async handleToolCall(name, input, ctx: ToolCallContext): Promise<ToolCallResult>
  
  // Express middleware (sync 402 fast-path; async session-charge fallback)
  middleware()
}

export function paidTool<TIn, TOut>(def: PaidToolDef<TIn, TOut>): PaidToolDef<TIn, TOut>
```

The `paidTool` factory means a developer's tool definition is **already x402-compatible** without any custom wiring. The generator's manifest schema maps directly to `PaidToolDef` shape.

## `xrpl-builder` MCP — 23 tools we ship today (the XRPL stdlib)

The 23-tool surface (per repo docs):
- Wallet ops: create / import / list / set-default
- Network ops: connect / disconnect / health
- Account ops: account_info / account_lines / account_objects
- Trust line ops: trust_set / trust_lines
- Payment ops: payment / cross-currency-payment
- DEX ops: offer_create / offer_cancel / order_book
- AMM ops: amm_create / amm_deposit / amm_withdraw / amm_info
- NFT ops: nft_mint / nft_offer / nft_accept / nft_cancel / nfts_for_account
- Vault ops: vault_create / vault_deposit / vault_withdraw (XLS-65)
- Oracle ops: oracle_set / oracle_read

When `mcp-generator` is invoked with `--xrpl`, it imports `xrpl-builder` as a stdlib and exposes any subset the manifest declares. New ones we'll add in v0.26 (per yesterday's MPT session):
- MPT ops: `mpt_issue` / `mpt_authorize` / `mpt_send` / `mpt_query`

That brings the XRPL stdlib to **27 tools** by Sep 7 ship.

## `n-payment/src/flare/` — the Flare stdlib (8 files, ~88 KB)

Reading the directory:

```
flare/
├── index.ts          (2.3 KB) — public exports
├── bridge.ts        (17.4 KB) — FAssets bridge ops
├── direct-minting.ts (12.2 KB) — direct fXRP / fBTC minting
├── gasless.ts       (16.3 KB) — gasless tx via FAssets relayer
├── x402.ts          (20.1 KB) — x402 payment integration
├── state.ts          (5.2 KB) — FAssets state connector reads
├── client.ts         (5.5 KB) — Flare RPC client
└── abis.ts           (5.0 KB) — contract ABIs for FAssets/FTSO/state-connector
```

This is **the most complete operational Flare TS library outside Flare Foundation's own codebase**. Capabilities exposed:
- **Mint fXRP / fBTC / fALGO / fXLM / fDOGE** via direct minting
- **Bridge XRP ↔ Flare** via FAssets
- **Read FTSO price feeds** (oracle client)
- **Submit gasless txs** via FAssets relayer
- **Read state-connector attestations** (for cross-chain proofs)
- **x402 paywall settlement on Flare** (RLUSD on Flare or USDC.e)

When `mcp-generator` is invoked with `--flare`, it imports our `n-payment/src/flare/` as a stdlib. Generator emits an MCP server with 12-15 Flare tools out of the box. **No competitor has this.**

## `payment-skill` — the distribution channel (the npx-installable pattern)

`payment-skill` is published on npm and installable as:

```bash
npx skills add payment-skill
```

It registers a `SKILL.md` in the user's `.kiro/skills/` directory, plus support files. The skill becomes available to Claude Desktop / Cursor / Antigravity / Kiro CLI as a callable surface.

`mcp-generator` uses the **same pattern**:

```bash
npx skills add mcp-generator        # one-time install
npx mcp-generator init              # invoke in a target project
```

The skill SKILL.md teaches the AI assistant when to invoke `npx mcp-generator init` — e.g., "when the user wants to make their project agent-ready" or "when the user wants to ship a paid MCP server."

## Inventory map

```
Component                       Status      Used by mcp-generator
─────────────────────────────────────────────────────────────────
n-payment/src/agent/
  mcp-server.ts                 production  ✓ as the runtime
  paid-tool.ts                  production  ✓ as the AgentProvider
  pricing.ts                    production  ✓ for paid tool pricing
  session.ts                    production  ✓ for session-based payments
  negotiator.ts                 production  ✓ for terms negotiation
  escrow.ts                     production  ✓ for outcome-deferred payment
n-payment/src/xrpl/             production  ✓ via xrpl-builder import
n-payment/src/flare/            production  ✓ direct import
xrpl-builder (separate repo)    production  ✓ stdlib mount
payment-skill (separate repo)   production  ✓ template for skill packaging

NEW (mcp-generator):
manifest.yml schema             new
init wizard                     new
8 token-cost optimizations      new (compose existing primitives)
Web MCP companion emitter       new (small, mostly templates)
deploy templates                new (Vercel / Cloudflare / Node)
```

## What v0.26 (yesterday's MPT session) adds before mcp-generator ships

Yesterday's pre-mortem locked v0.26 sprint **Sep 1-7 2026** with these outputs:
- `n-payment/src/xrpl/mpt.ts` — 6 functions wrapping XLS-33 ops (~250 LOC)
- `n-payment/src/xrpl/xls89.ts` — XLS-89 metadata helper (~120 LOC)
- `adapters/xrpl.ts` — patched to accept MPT issuance ID in paywall challenge (~60 LOC delta)
- 4 new MCP tools added to `xrpl-builder` (`mpt_issue`, `mpt_authorize`, `mpt_send`, `mpt_query`)

When `mcp-generator` ships **Sep 8-15** (the week immediately after), it can import these new primitives. The reference deployment `xrpl-mpt.phamnim.dev/mcp` becomes the showcase that demonstrates both v0.26 and `mcp-generator` v0.1 together.

## Operational facts (for grant + DM use)

| Fact | Value | Source |
|---|---|---|
| n-payment npm versions shipped | 36 (v0.6.0 → v0.23.0) | npm registry |
| n-payment weekly downloads | ~765 | npm registry |
| `mcp-server.ts` line count | ~280 LOC | local re-scan |
| `paid-tool.ts` line count | ~210 LOC | local re-scan |
| `xrpl-builder` MCP tool count | 23 (→ 27 post v0.26) | github.com/phamdat721701/xrpl-builder |
| `xrpl-cli-ng` commits diverged from upstream | 270 | github.com/phamdat721701/xrpl-cli-ng |
| `n-payment/src/flare/` total bytes | ~88 KB across 8 files | local stat |
| `payment-skill` install command | `npx skills add payment-skill` | published npm |
| MCP service gateway live demo | https://mcp-service-gateway.vercel.app | direct |
| Existing XRPL MCP servers in market | 7 (5 community + Ripple Starter Kit + ours) | search Q2 2026 |
| Existing operational Flare MCP servers | **0** | search Q2 2026 |

## What this means for `mcp-generator` v0.1 scope

The generator is **smaller than it looks** because most components are reused:

| Generator output | Source |
|---|---|
| `server.ts` runtime | imports from `@n-payment/agent` (mcp-server + paid-tool) |
| XRPL tools | imports from `@phamdat/xrpl-builder` |
| Flare tools | imports from `@n-payment/flare` |
| x402 paid wiring | uses `paidTool` factory directly |
| Token-cost optimizations | new middleware layer (~600 LOC) |
| Manifest YAML schema + parser | new (~200 LOC + zod schema) |
| Init wizard | new (~300 LOC, prompts via @clack/prompts) |
| Web MCP companion emit | template files + ~150 LOC of generation logic |
| Deploy templates | static files (Dockerfile + vercel.json + wrangler.toml) |

**Total new code: ~1 250 LOC + ~12 template files.** Net engineering effort: ~28h (per Anchor 1 in the TLDR), assuming we're not also fighting infrastructure or specs.
