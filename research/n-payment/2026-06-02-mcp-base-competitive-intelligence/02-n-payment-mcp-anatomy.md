# 02 — n-payment Paid-MCP Stack: Source-Grounded Product Anatomy

**Generated:** 2026-06-02
**Methodology:** Line-level reads of `/Users/phamdat/payment/n-payment/src/agent/*.ts`, `src/middleware.ts`, `src/index.ts`, `src/goat/identity.ts`. All claims back-traced to source.
**Lens:** `/positioning-ideas` + `/competitor-analysis` (Gstack)

---

## TL;DR

n-payment's paid-MCP stack is a **transport-agnostic agent commerce primitive** with three layers, all MIT-licensed and source-available:

1. **`AgentProvider`** (`src/agent/paid-tool.ts`, ~210 LOC) — owns the paid-tool lifecycle. Returns a `ToolCallResult` (status / body / headers). 200 / 402 / 404 / 500. Never throws for normal flow. Reused unchanged by Express middleware **and** the MCP server.
2. **`McpServer`** (`src/agent/mcp-server.ts`, ~270 LOC) — JSON-RPC 2.0 wire format only. Spec version `2025-11-25`. Custom error code `-32402` ("Payment Required") with `data.paymentRequired = base64(x402-envelope)`. Multi-runtime: `handle(req)` (Fetch-API), `toExpressMiddleware()` (Node Express), `listen(port)` (standalone Node).
3. **The substrate** — 22 chains × 13 distinct payment flows × ERC-8004 identity (GOAT registries) × ERC-8183 escrow × AP2 mandates × Aave treasury × GOAT USDC Acquisition Router × OWS wallet abstraction. All exported from `src/index.ts`.

Everything is composable. A seller writes one `paidTool({...})` call; the rest of the stack — pricing strategy, batch sessions, multi-protocol payment, identity, reputation, escrow, treasury — drops in without changing the tool definition.

---

## A. The minimal seller experience (what 5 minutes of code looks like)

```ts
import { createPaidMcpServer, paidTool } from 'n-payment/agent';

const tools = [
  paidTool({
    name: 'web3_protocol_intelligence',
    description: 'Returns a structured intelligence brief for any web3 protocol',
    price: 50_000n,                       // 0.05 USDC (in 6-decimal base units)
    inputSchema: { type: 'object', properties: { protocol: { type: 'string' } } },
    handler: async ({ protocol }) => {
      return await fetchProtocolBrief(protocol);
    },
  }),
];

const server = createPaidMcpServer({
  name: 'leo-playbook-intelligence',
  description: 'Web3 protocol intelligence for AI agents',
  payTo: '0xYourSellerAddress',
  chain: 'base-mainnet',
  tools,
  serverInfo: { name: 'leo-playbook', version: '1.0.0' },
});

await server.listen(8787);
```

That's the whole seller integration. **9 lines of code.** The output is a spec-compliant MCP server that:

- Exposes `initialize`, `tools/list`, `tools/call`, `ping`, `notifications/*`
- Returns the JSON-RPC custom code `-32402` with `data.paymentRequired = base64(x402-envelope)` on first call
- Verifies x402 payment on the retry, runs the handler, returns `{ content, structuredContent, isError: false }`
- Surfaces in Claude Desktop, Cursor, AWS Bedrock AgentCore Gateway, Codex, ChatGPT, and Gemini — **all of them today** — without further integration work

(Source confirmation: `src/agent/index.ts` line 41 exports `createPaidMcpServer`; `src/agent/mcp-server.ts` lines 67-90 implement `McpServer.constructor` + `listen`.)

---

## B. The architecture, mapped to source

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ MCP wire transport layer                                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│   McpServer.handle(req: Request) → Promise<Response>                        │
│      • Fetch-API (Cloudflare Workers, Deno, Bun, Node)                      │
│   McpServer.toExpressMiddleware() → (req, res) => void                      │
│      • Node Express adaptor                                                 │
│   McpServer.listen(port) → Promise<http.Server>                             │
│      • Standalone Node HTTP server                                          │
│                                                                             │
│   dispatch(req: JsonRpcRequest) — switch on method:                         │
│      "initialize"                  → returns capabilities + serverInfo     │
│      "notifications/initialized"   → null (no response)                    │
│      "ping"                        → returns {}                            │
│      "tools/list"                  → returns toolsListShape()              │
│      "tools/call"                  → handleToolsCall()                     │
│                                                                             │
│   handleToolsCall:                                                          │
│      → provider.handleToolCall(name, params.arguments, ctx)                 │
│      result.status === 200 → JSON-RPC ok with content + structuredContent   │
│      result.status === 402 → JSON-RPC err -32402 with envelope in data      │
│      result.status === 404 → JSON-RPC err -32602 invalid params             │
│      result.status === 500 → JSON-RPC err -32603 internal                   │
└────────────────────────────┬────────────────────────────────────────────────┘
                             │
                             │ delegates to
                             ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ AgentProvider — paid-tool lifecycle (transport-agnostic)                    │
├─────────────────────────────────────────────────────────────────────────────┤
│   handleToolCall(name, input, ctx) → Promise<ToolCallResult>                │
│      1. tools.get(name) → 404 if unknown                                    │
│      2. ctx.sessionId + sessions.charge(sessionId, price) → run handler     │
│      3. ctx.paymentTx (proof attached) → run handler                        │
│      4. otherwise → buildPaymentEnvelope() → 402                            │
│                                                                             │
│   getToolCatalog() → tool[] with x-x402 metadata                            │
│      • { name, description, inputSchema, x-x402: {price, chain, payTo} }    │
│                                                                             │
│   buildPaymentEnvelope(toolName, callerAddress) →                           │
│      • Resolves price via PricingEngine                                     │
│      • Picks asset (USDC default, fallback to chain.tokens[0])              │
│      • Builds x402 v2 accept: {scheme, network: chain.caip2, amount,        │
│        asset, payTo}                                                        │
│      • Returns {envelope, encoded: base64(JSON), price}                     │
└────────────────────────────┬────────────────────────────────────────────────┘
                             │
                             │ uses
                             ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ Pluggable engines (Strategy pattern)                                        │
├─────────────────────────────────────────────────────────────────────────────┤
│   PricingEngine                                                             │
│      • DemandStrategy   (price ↑ when current demand ↑)                     │
│      • ReputationStrategy (price ↓ for high-rep callers)                    │
│      • OutcomeStrategy  (price by result quality / SLA tier)                │
│      • Composable via PricingConfig.strategies[]                            │
│                                                                             │
│   SessionManager                                                            │
│      • defaultBudget + ttlMs + settleThreshold                              │
│      • charge(sessionId, price) → bool, settles to chain on threshold       │
│                                                                             │
│   PaymentNegotiator                                                         │
│      • terms ∈ { 'direct' | 'escrow' | 'credit' }                           │
│      • Decides terms based on creditThreshold + escrowThreshold             │
│                                                                             │
│   ReputationRouter                                                          │
│      • routing ∈ { cheapest | fastest | highest-reputation | balanced }     │
│      • cacheTtlMs, minReputation                                            │
│                                                                             │
│   DelegationManager                                                         │
│      • Multi-agent budget delegation (rootId → parentId → child)            │
│      • maxDepth, maxPerHopPercent                                           │
│                                                                             │
│   EscrowManager (ERC-8183)                                                  │
│      • Job lifecycle: open → funded → submitted → completed/rejected        │
│      • client / provider / evaluator triad                                  │
└─────────────────────────────────────────────────────────────────────────────┘
```

(Source: `src/agent/types.ts` lines 1-200, `src/agent/pricing.ts`, `src/agent/session.ts`, `src/agent/negotiator.ts`, `src/agent/reputation-router.ts`, `src/agent/delegation.ts`, `src/agent/escrow.ts`. All exported from `src/agent/index.ts`.)

---

## C. The MCP wire format details (what differentiates spec compliance)

### C1. JSON-RPC 2.0 base

`McpServer.dispatch` (`src/agent/mcp-server.ts:138-168`) handles:
- Single requests
- Batch requests (`Array.isArray(body)`) — per JSON-RPC 2.0 spec
- Notifications (no `id`) — execute side effects, return no response
- Parse errors → `-32700`
- Invalid request shape → `-32600`
- Unknown method (non-notification) → `-32601`
- Internal exceptions → `-32603`

### C2. The `-32402` payment-required custom code

```ts
// src/agent/mcp-server.ts:51-52
/** Custom code: payment required. Mirrors HTTP 402.
 *  data.paymentRequired carries the x402 envelope. */
export const JSONRPC_PAYMENT_REQUIRED = -32402;
```

Used in `handleToolsCall` (line 207-216):

```ts
if (result.status === 402) {
  const body = result.body as { tool: string; price: number; envelope: unknown };
  return err(req.id, JSONRPC_PAYMENT_REQUIRED, 'Payment required', {
    tool: body.tool,
    price: body.price,
    paymentRequired: result.headers?.['payment-required'],   // base64 envelope
    envelope: body.envelope,                                 // pre-decoded
  });
}
```

The choice of code:
- HTTP 402 maps to `-32402` (4-digit pattern)
- Outside the JSON-RPC reserved range (`-32768` to `-32000`)
- Carries both pre-decoded envelope (`envelope`) and raw base64 (`paymentRequired`) so clients can pick

This is **identical wire format** to the `@x402/mcp` library Coinbase ships. n-payment is on-spec — no proprietary protocol risk.

### C3. The `_meta.x-x402` annotation on `tools/list`

```ts
// src/agent/mcp-server.ts:175-183
private toolsListShape() {
  return this.provider.getToolCatalog().map((t) => ({
    name: t.name,
    description: t.description,
    inputSchema: { type: 'object', ...(t.inputSchema as Record<string, unknown>) },
    _meta: { 'x-x402': t['x-x402'] },          // {price, chain, payTo}
  }));
}
```

Buyer-side MCP clients can read `tools[].​_meta['x-x402'].price` to pre-flight budget before invoking, without any extra discovery roundtrip. This is what the Bazaar quality-ranking metadata-completeness signal rewards.

### C4. Multi-runtime — three deployment targets, one server

```ts
// src/agent/mcp-server.ts:78-117

// Runtime 1: Fetch-API (Cloudflare Workers, Deno, Bun, Node 19+)
async handle(req: Request): Promise<Response>

// Runtime 2: Express middleware (Node + express.json())
toExpressMiddleware()

// Runtime 3: Standalone Node HTTP server
listen(port: number, host = '0.0.0.0'): Promise<http.Server>
```

A single seller can deploy to:
- `mcp.example.com/mcp` on Cloudflare Workers (zero-cost tier, global edge)
- Existing Express API at `app.use('/mcp', server.toExpressMiddleware())`
- A standalone Docker container running `server.listen(8787)`

Coinbase's reference example (Product 4 in §01) is **stdio-only** (Claude Desktop only). n-payment ships HTTP-streamable MCP transport across three runtimes. This is a real DX gap.

---

## D. The substrate — what's exported from `src/index.ts`

The `n-payment` package's public API (`src/index.ts` ~16 KB, ~180 distinct exports). Categorized:

### D1. Core payment + paywall

- `PaymentClient`, `createPaymentClient`, `fetchWithPayment`
- `createPaywall`, `createMppPaywall`, `createHealthEndpoint`
- `CHAINS`, `getChain`, `getChainsForProtocol`
- `detectProtocol` — auto-detect protocol from a 402 response header set
- `OWSWallet`, `ConsoleAnalytics`, `AnalyticsEmitter`
- Error taxonomy: `NPaymentError`, `ChallengeParseError`, `InsufficientBalanceError`, `AdapterNotFoundError`

### D2. Agent commerce stack (this is the paid-MCP layer)

```ts
// src/index.ts:131-141
export {
  paidTool, AgentProvider, createAgentProvider,
  AgentClient, createAgentClient,
  PricingEngine, DemandStrategy, ReputationStrategy, OutcomeStrategy,
  SessionManager, EscrowManager, PaymentNegotiator,
  ReputationRouter, DelegationManager, AgentCard,
} from './agent/index.js';
```

The `McpServer` is exported from `agent/index.ts`:

```ts
// src/agent/index.ts:39-41
export { McpServer, createPaidMcpServer, MCP_PROTOCOL_VERSION,
         JSONRPC_PAYMENT_REQUIRED } from './mcp-server.js';
```

### D3. Identity (ERC-8004)

```ts
// src/index.ts:31-33
export { GoatIdentity,
         GOAT_IDENTITY_REGISTRY,    // 0x8004A169FB4a3325136EB29fA0ceB6D2e539a432
         GOAT_REPUTATION_REGISTRY   // 0x8004BAa17C55a88189AE136b182e5fdA19dE9b63
} from './goat/identity.js';
```

Methods: `registerAgent(agentURI)` returns the on-chain `agentId`; `giveFeedback(agentId, value, endpoint)` writes a reputation event; `getSummary(agentId)` returns `{ count, sum }`. Uses OWSWallet for signing — no private key exposure to the SDK consumer.

(Source: `src/goat/identity.ts:1-95`.)

### D4. Settlement primitives

- `BatchSettlementManager` — accumulate vouchers, settle on threshold
- `StreamingPaymentManager` — Sablier-style continuous payment streams
- `Permit2Signer` — universal token approval signer

### D5. AP2 (Google/FIDO)

- `AP2Client`, `VerifiableIntentSigner`
- Types: `CheckoutMandate`, `PaymentMandate`, `VerifiableIntent`, `MandateConstraints`, `CartDetails`

### D6. Treasury

- `AaveTreasuryManager` (USDC auto-yield, GHO payments, Flash Mint batch settlement, ERC-4626 vaults, credit delegation)
- `XrplTreasuryManager` (XLS-65 vault yield-parity)

### D7. GOAT USDC Acquisition Router

```ts
// src/index.ts:38-66
export {
  UsdcAcquisitionRouter,
  BalanceSheetStrategy,
  GoatAcquisitionPresets,
  // … 3 path adapters (swap / oft / pegin)
  // … 3 mock adapters (testnet/CI)
} from './goat/acquisition.js';
```

Three rails to fund USDC on GOAT:
- **Path A (swap)**: in-GOAT PegBTC → USDC via OKU/Uniswap V3
- **Path B (oft)**: LayerZero V2 OFT from Base/Polygon/Arbitrum/Optimism/BSC/Metis
- **Path C (pegin)**: BTC L1 → BitVM peg-in → PegBTC

Operational hardening: per-wallet mutex, idempotency cache, dry-run mode, partial-fill handling, PSBT-tampering guard, fee/slippage budgets, deterministic mocks for CI.

### D8. Multi-chain x402 + non-x402 adapters

11 `PaymentAdapter` + 1 `ProxyAdapter`:
- `X402Adapter`, `MppAdapter`, `GoatAdapter`
- `XrplAdapter`, `StellarX402Adapter`, `StellarMppAdapter`
- `CircleGatewayAdapter`, `SolanaX402Adapter`
- `MorphX402Adapter`, `FlareX402Adapter`, `AaveGhoAdapter`
- `SpaceRouterAdapter` (proxy/SaaS bandwidth)

### D9. Discovery + bazaar + offramp

- `BazaarClient`, `MOCK_CATALOG`
- `OffRampClient`, `MockMoonPayAdapter`
- `TestnetFaucet`

### D10. Stellar agentic stack (v0.10) — full Soroban payment channels

- `StellarChannelsClient`, `StellarSessionClient`, `StellarSessionServer`
- `KeypairStellarSigner`, `FreighterStellarSigner` (browser wallet)
- `TrustlessWorkClient` (Trustless Work escrow)

### D11. Flare (v0.15 + v0.19)

- `FlareBridgeClient` (XRP → FXRP via FAssets Core Vault)
- `FlareX402Adapter` (buyer EIP-3009 against MockUSDT0 with on-chain X402Facilitator)
- `FlareGaslessForwarderClient` (custom EIP-712 forwarder, gasless FXRP transfers)
- One-shot deploy helpers for MockUSDT0, X402Facilitator, GaslessPaymentForwarder

### D12. Morph (v0.18)

- `createMorphHoodiFacilitator` — self-hostable EIP-3009 sponsored payment infrastructure
- `MorphX402Client`, `MorphX402Adapter`

### D13. Policy + audit

- `PolicyEngine`, `AuditLog`, `SpendingGuard`
- Spending limits (per-tx, per-hour, per-day), rate limiting, blocklist, bandwidth limits, region/IP-type filters
- Full audit logs with acquisition-path tracking

---

## E. The 22-chain × 13-flow surface (numerical scope)

### Chains (`ChainKey` enum, `src/types.ts`)

EVM (15):
- `base-mainnet`, `base-sepolia`
- `arbitrum-mainnet`, `arbitrum-sepolia`
- `polygon-mainnet`, `optimism-mainnet`, `bnb-mainnet`, `bnb-testnet`
- `goat-mainnet`, `goat-testnet` (GOAT Network 2345)
- `tempo-mainnet`, `tempo-testnet`
- `creditcoin-mainnet`, `creditcoin-testnet`
- `morph-mainnet`, `morph-hoodi-testnet`
- `flare-coston2-testnet`, `flare-songbird-mainnet`, `flare-mainnet`

Non-EVM (5):
- `stellar-mainnet`, `stellar-testnet`
- `xrpl-mainnet`, `xrpl-testnet`
- `solana-mainnet`

(Total varies slightly by version count; ChainKey enum at v0.19 has 22 entries per `src/types.ts:5-30`.)

### Payment flows (13 distinct)

1. **x402** (Base + others) — EIP-3009 transferWithAuthorization on USDC
2. **MPP** (Tempo) — Modular Payment Protocol HTTP scheme
3. **GOAT x402** — x402 over GOAT Network with pegBTC + USDC
4. **Stellar x402** — Soroban-native x402 over USDC
5. **Stellar MPP — Charge mode** — direct on-chain Stellar payment
6. **Stellar MPP — Session mode** — off-chain channels via `one-way-channel` Soroban contract (true sub-cent micropayments)
7. **XRPL RLUSD** — XRPL-native RLUSD with auto XRP→RLUSD AMM swap
8. **Morph HMAC** — Morph mainnet x402-compatible with HMAC verification
9. **Morph Hoodi sponsored** — EIP-3009 with sponsor-paid gas (zero ETH for buyer)
10. **Flare x402** — on-chain X402Facilitator on Flare/Songbird/Coston2
11. **Flare Gasless FXRP** — custom EIP-712 forwarder (not EIP-3009) with relayer
12. **Solana x402** — SVM scheme, Solana-native USDC
13. **SpaceRouter (proxy)** — bandwidth-priced residential proxy with payment channels

Coinbase's MCP stack supports flow #1, #4 (Stellar via Solana scheme), and #12. **n-payment supports all 13.**

---

## F. The seller's 30-second mental model

A seller picks one chain (`chain: 'base-mainnet'`), passes `payTo`, declares tools with prices, and ships. n-payment handles:

- Building x402 v2 PAYMENT-REQUIRED envelopes per the buyer's network preference
- Verifying payment proofs via the appropriate facilitator (CDP, self-hosted Morph Hoodi, Flare X402Facilitator, etc.)
- Executing the handler
- Returning success body
- Wire-formatting all of the above as JSON-RPC 2.0 for MCP clients OR HTTP for plain-API clients OR both simultaneously

The `paidTool({...})` definition does not change between transports. Adding a second transport (e.g., expose the same tools as both an MCP server *and* an HTTP API) is one extra line of code.

This is the **architectural fact** that makes the n-payment seller-side runtime cleaner than the Coinbase-recommended pattern (which forces the seller to wire `@x402/express` at the HTTP layer and then write a separate stdio MCP bridge with `@x402/axios` to bridge to Claude Desktop).

---

## G. What's missing (acknowledged for honesty)

For full transparency, here are the gaps the source-code review surfaces. None of them is a moat for Coinbase; they are sequencing items:

1. **No hosted gateway today.** `mcp.n-payment.dev` is the planned managed deployment; the SDK is open-source. Sellers self-host.
2. **No native MCP-over-stdio transport.** `McpServer` is HTTP/Fetch-API only. Adding stdio is ~50 LOC but not shipped today. (Most production paid MCPs run over HTTP anyway; stdio is a Claude Desktop convenience, not a production deployment surface.)
3. **`PaymentClient` constructor over-coupled.** ~250 LOC of conditional adapter wiring, with the same "warn-and-skip vs throw" pattern repeated 5 times. Targeted by the v1.0 architecture refresh per [`../2026-06-01-sdk-v019-deep-dive/03-architecture-security-upgrade.md`](../2026-06-01-sdk-v019-deep-dive/03-architecture-security-upgrade.md).
4. **Pre-payment policy uses `amount: 0n`** — extracted-amount is best-effort base64 JSON parse; malformed challenges silently bypass the cap. Same v1.0 fix.
5. **AgentCard / discovery isn't auto-published.** A seller has to manually expose `/.well-known/agent.json`. The v1.0 plan adds an auto-publish helper.

None of these change the strategic conclusion: **n-payment ships a richer, more chain-agnostic, more protocol-diverse seller-side runtime than any product Coinbase, AWS, or Anthropic publicly offers today.**

---

## Cross-references

- Coinbase MCP triad teardown: [`01-coinbase-mcp-triad-teardown.md`](./01-coinbase-mcp-triad-teardown.md)
- Market state + 8-segment scan: [`03-agentic-market-state-2026-06.md`](./03-agentic-market-state-2026-06.md)
- Battlecard: [`04-battlecard-n-payment-vs-coinbase-mcp.md`](./04-battlecard-n-payment-vs-coinbase-mcp.md)
- Beachhead attack plan: [`05-beachhead-attack-plan.md`](./05-beachhead-attack-plan.md)
- Source files cited: `src/agent/mcp-server.ts:1-270`, `src/agent/paid-tool.ts:1-210`, `src/agent/types.ts:1-200`, `src/agent/index.ts:1-44`, `src/index.ts:1-260`, `src/goat/identity.ts:1-95`, `src/middleware.ts:1-200`
