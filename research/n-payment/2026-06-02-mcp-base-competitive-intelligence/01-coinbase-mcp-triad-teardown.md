# 01 — Coinbase MCP Triad Teardown ("Base MCP" as it actually exists, June 2026)

**Generated:** 2026-06-02
**Methodology:** Primary-source web fetch of all four product surfaces + GitHub repo state inspection
**Lens:** `/competitor-analysis` (Gstack)

---

## TL;DR

The user's question targets "Base MCP" as if it were one product. As of June 2, 2026, "Base MCP" is **not one product** — it is **four moving parts, three of which are buyer-side**, and **none of which is a seller-hosted paid-MCP runtime**:

| # | Surface | Status | Side | What it actually is |
|---:|---|---|---|---|
| 1 | `github.com/base/base-mcp` | **DEPRECATED** May 13 2026 | Buyer-side | A wallet+DeFi tool MCP server. **Dead.** |
| 2 | Bazaar MCP Server (`/v2/x402/discovery/mcp`) | LIVE | Buyer-side discovery | Two tools: `search_resources` + `proxy_tool_call` |
| 3 | Agentic Wallet MCP (`@coinbase/payments-mcp`) | LIVE BETA | Buyer-side wallet | Embedded wallet + onramp + auto-pay companion |
| 4 | x402+MCP reference example (`/x402/mcp-server` doc) | Documentation only | Buyer-side bridge | One-tool stdio bridge using `@x402/axios` |

The clear pattern: **Coinbase has decided the seller side runs on whatever the seller wants to build**, and Coinbase ships only (a) the discovery layer (Bazaar), (b) the buyer's wallet+payment runtime (Agentic Wallet MCP), and (c) the underlying standard (`@x402/mcp` library). There is no Coinbase-hosted "publish your tool as a paid MCP server in 5 minutes" surface.

This is a feature, not a bug, of Coinbase's strategy: **Bazaar is the canonical neutral discovery layer**, and shipping a seller runtime would compete with the sellers Coinbase needs to attract (per `agentic-market-research` synthesis: agentic.market earns ~$30K/mo from facilitator fees and treats sellers as aligned partners, not as a tax base).

That decision *creates* the n-payment beachhead. The rest of this teardown details each Coinbase product, then maps the gap.

---

## Product 1 — `github.com/base/base-mcp` (DEPRECATED)

### State as of June 2, 2026

- Repository **archived** by owner on May 13, 2026
- README banner: *"This repository has been archived and is no longer maintained."*
- npm package `base-mcp` deprecated: *"Do not use `npx base-mcp` or `npm install base-mcp`."*
- Final release: *"Final Release — Package Deprecated"*, May 12, 2026
- Final stats: 347 stars, 134 forks, 8 watchers
- Replacement: redirects to **`docs.base.org/ai-agents`** — *"For the latest tools, docs, and quickstarts for building AI agents on Base"* with two quickstarts (Payments + Trading), but **no hosted MCP server** at the new docs URL — it's tutorial content, not a product.

### What it was

A buyer-side MCP server connecting Claude Desktop / ChatGPT to a wallet + 6 DeFi protocols on Base. Per coverage in *memeburn* and *kucoin* (May 2026 launch coverage):

> *"Base MCP — launched May 26, 2026 — connects AI agents like ChatGPT and Claude directly to crypto wallets on Coinbase's Base network. Users can swap tokens, send funds, and interact with six DeFi protocols through plain-language chat."*

Primary tool surface (typical of buyer-side wallet MCPs):
- `get_balance`
- `transfer_tokens`
- `swap_tokens` (via Aerodrome / Uniswap routes)
- `lend_tokens` / `borrow_tokens` (Aave, Moonwell)
- `view_positions`

Single chain (Base only). Single use case (wallet operations, not paid API discovery).

### Why it was archived

The publicly-stated migration path to `docs.base.org/ai-agents` indicates Coinbase split the product:
- **Wallet operations** → moved into the new **Agentic Wallet MCP** (`@coinbase/payments-mcp`), which adds Polygon + Solana support
- **Onchain trading + payments** → became standalone quickstarts in the docs (no hosted product)
- **Open-source repo** → archived because the canonical surface is now Coinbase-hosted, not GitHub-distributed

This is significant: the "Base MCP" the user is asking about **no longer exists as a product**. Treating it as the competitive baseline misses the actual June 2026 surface.

### Implication for n-payment

The most-cited competitor the BD team has been benchmarking against (per the May 27 session and the June 1 plan) is **defunct as of three weeks ago**. The competitive comparison must shift to the three live products below.

---

## Product 2 — Bazaar MCP Server (CURRENT, the most strategically important one)

### Endpoint

```
https://api.cdp.coinbase.com/platform/v2/x402/discovery/mcp
```

Hosted by Coinbase. No API key required for read-only discovery, CDP API keys required only on the seller-side resource server for verify/settle. AWS Bedrock AgentCore Gateway ships a **pre-populated "Coinbase x402 Bazaar" target** that lets Bedrock agents call this endpoint out of the box.

### What it ships — TWO tools, exactly

```
1. search_resources      → semantic search across the Bazaar index
2. proxy_tool_call       → invoke a discovered resource by toolName + args
```

That's the entire surface. It is a **proxy + search**, not a tool catalog and not a server runtime.

### How `proxy_tool_call` actually works (the architecture is clever)

The Bazaar MCP Server doesn't host anyone's tools. It forwards calls to the seller's *own* x402 endpoint:

1. Agent calls `proxy_tool_call(toolName="weather_tool", city="SF")` on the Bazaar MCP endpoint.
2. Bazaar looks up the registered seller's resource URL.
3. Bazaar forwards the call. If the seller's endpoint returns 402, Bazaar passes the payment-required envelope back to the agent's MCP client (via the `@x402/mcp` package's `_meta` field convention).
4. The `@x402/mcp` client signs payment, retries the proxy_tool_call with payment attached.
5. Bazaar verifies payment via CDP Facilitator, settles, then forwards the request to the seller's endpoint.
6. Seller's endpoint returns 200 + data; Bazaar relays to agent.

Translation: **the seller still hosts their own MCP / x402 server.** Bazaar is a discovery + proxy layer. Indexing is automatic for any seller whose endpoint settles a payment through CDP Facilitator with `paymentPayload.resource` set.

### Quality ranking signals (what determines visibility)

Per the docs:
- **Buyer reach** — distinct buyers in the last 30 days
- **Transaction volume** — successful payments in the last 30 days
- **Recency** — how recent the last call was
- **Metadata quality** — JSON Schema completeness, descriptions, examples

Recomputed on a 6-hour schedule. **30-day rolling window** — endpoints with no settlement in 30 days are excluded from results. Newly indexed (zero-call) resources are exempt from the recency filter.

### What this means competitively

Bazaar MCP Server is a **distribution channel**, not a runtime. A seller still needs to:
1. Deploy their own paid API (or paid MCP server) somewhere.
2. Configure x402 v2 with `bazaarResourceServerExtension` + `declareDiscoveryExtension()`.
3. Settle at least one payment through CDP Facilitator.
4. Maintain monthly traffic (or be excluded after 30 days).

For an n-payment-Gateway-hosted MCP server, all four steps are *automated*. The Gateway routes settlement through CDP Facilitator (free tier) or a self-hosted facilitator (Morph Hoodi / Flare for premium tiers), declares the Bazaar extension on every paid tool, and surfaces the activity dashboard. n-payment customers therefore **inherit Coinbase Bazaar distribution for free** — Bazaar discovery is complementary, not competitive.

### Companion library: `@x402/mcp`

The Bazaar MCP Server has a sibling NPM package:

```bash
npm i @x402/mcp
```

It wraps a standard `@modelcontextprotocol/sdk` client with auto-payment:

```ts
const mcpClient = new Client({ name: "my-agent", version: "1.0.0" });
const client = createX402MCPClient(mcpClient, paymentClient, { autoPayment: true });
const results = await client.callTool("search_resources", { query: "weather" });
const data = await client.callTool("proxy_tool_call", { toolName: "weather_tool", city: "SF" });
// Payment handled automatically
```

This is the **buyer-side counterpart** to n-payment's `paidTool` / `AgentClient`. Coinbase's library is x402-only and lives entirely on the buyer side. n-payment's `AgentClient` is multi-protocol (auto-detect via `detectProtocol`) and powers both buyer and seller sides.

### Key facts to remember

- **Endpoint exists, is live, takes traffic.**
- **Two tools only.** Search + proxy. No `tools/list` of seller-defined tools at the Bazaar level.
- **Sellers self-host.** Bazaar indexes via settle event, not via registration.
- **Seller side is where the gap is.**
- **AgentCore Gateway pre-integration** = Coinbase's distribution into AWS-hosted agent platforms.

---

## Product 3 — Agentic Wallet MCP (`@coinbase/payments-mcp`, BETA)

### What it is

> *"Agentic Wallet MCP is an MCP server & companion wallet app that combines wallets, onramps, and payments via x402 into a single solution for agentic commerce."*

Buyer-side. Single command install:

```bash
npx @coinbase/payments-mcp
```

Sign-in via **email/OTP** → creates an embedded wallet. Onramp via Coinbase Onramp. Auto-pay via x402.

### Networks supported

**Three. Only three.**
- Base
- Polygon
- Solana

Not: Arbitrum, Optimism, BNB, World, Stellar, XRPL, GOAT, Morph, Flare, Tempo, Creditcoin.

### Tool surface

Per the official docs:

**Wallet management:**
- Check balance
- Get wallet address
- Open wallet UI (embedded Bazaar explorer)

**Payments:**
- Discover x402 services
- Make automatic payments on Base, Polygon, and Solana
- Access paid APIs

**Spending controls (user-held, not agent-held):**
- Max per-call
- Max per-session
- Fund transfers stay manual
- Onramp flows stay manual

### Supported clients

- Claude Desktop
- Claude Code
- Codex CLI
- Gemini CLI
- Cherry Studio
- *"and most stdio-compatible MCP clients"*

### What this means

Agentic Wallet MCP is **the buyer-side runtime Coinbase wants to consolidate around** — one app, one wallet, one onramp, three chains, all the major MCP clients. It is *not* a seller-side runtime. A seller cannot use Agentic Wallet MCP to publish a paid tool. They use it only to *call* paid tools from someone else's MCP server.

For n-payment, this is the **buyer fleet that automatically discovers n-payment-Gateway-hosted MCPs** — every Agentic Wallet MCP user is a potential buyer of any seller listed in Bazaar (which, for a Gateway-hosted seller, is automatic).

### Notable limits (the gap n-payment fills on the buyer side too)

1. **Three chains only.** A buyer agent that holds RLUSD on XRPL or has BTC on GOAT cannot call paid tools on those chains via Agentic Wallet MCP. They need n-payment's `AgentClient` (multi-protocol auto-detect, 22 chains).
2. **x402 only.** A seller who prices in MPP (Stellar Charge), Stellar Session vouchers, or Morph HMAC cannot be paid by an Agentic Wallet MCP buyer. n-payment buyers cover all 13 flows.
3. **No agent identity.** No ERC-8004 registration helper. Spending controls are user-side, not agent-portable.
4. **No agent commerce primitives.** No PaymentNegotiator, no DelegationManager, no ReputationRouter — the Agentic Wallet MCP is a wallet, not a multi-agent commerce stack.

There's a smaller secondary opportunity to ship `@n-payment/wallet-mcp` (a buyer-side wallet MCP that supports 22 chains + 13 flows) but the primary beachhead remains seller-side.

---

## Product 4 — Generic x402+MCP Reference Example (`/x402/mcp-server` doc)

### What it is

A documentation page on `docs.cdp.coinbase.com/x402/mcp-server` showing how to build a single-tool stdio MCP bridge between Claude Desktop and any paid x402 endpoint.

```ts
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { x402Client, wrapAxiosWithPayment } from "@x402/axios";
import { registerExactEvmScheme } from "@x402/evm/exact/client";

const client = new x402Client();
registerExactEvmScheme(client, { signer: privateKeyToAccount(EVM_PRIVATE_KEY) });
const api = wrapAxiosWithPayment(axios.create({ baseURL }), client);

const server = new McpServer({ name: "x402 MCP Client Demo", version: "2.0.0" });
server.tool("get-data-from-resource-server", "...", {}, async () => {
  const res = await api.get(endpointPath);
  return { content: [{ type: "text", text: JSON.stringify(res.data) }] };
});
await server.connect(new StdioServerTransport());
```

This is a **buyer-side bridge example**. It runs locally next to Claude Desktop, exposes one tool, calls one paid endpoint, and routes payment through `@x402/axios`. It's an integration tutorial, not a hosted product.

### Why it matters

- It's the simplest shape of "use MCP + x402" that Coinbase recommends.
- It's stdio-only (Claude Desktop / Codex / Gemini CLI). No HTTP/SSE transport.
- It exists alongside the v0.16 n-payment shape but in reverse — n-payment lets you *publish* paid MCPs; this lets you *consume* paid endpoints from MCP.
- It validates the architectural pattern n-payment adopts (custom JSON-RPC payment-required code + base64 envelope) is the canonical approach.

---

## Product 5 (the indirect competitor) — AWS Bedrock AgentCore Gateway

### What it is

> *"AgentCore Gateway lets you connect to paid MCP servers and API endpoints. You can add the Coinbase x402 Bazaar MCP server as a target in a Gateway to discover 10,000+ existing paid MCP tools that support x402 microtransactions."*

A managed AWS service that lets Bedrock-hosted agents discover and call MCP-exposed tools. Comes pre-populated with a **Coinbase x402 Bazaar** target — meaning every Bedrock-hosted enterprise agent can call any Coinbase-Bazaar-indexed seller out of the box.

### Implication

This is the **enterprise distribution wedge** for any seller listed in Bazaar. AgentCore Payments + AgentCore Gateway are managed by AWS, not Coinbase. A paid MCP server hosted on `mcp.n-payment.dev`, listed in Bazaar (via CDP Facilitator settlement), automatically becomes callable by every Bedrock agent at every AWS-hosted enterprise. Distribution comes for free.

### What's missing on the seller side

AgentCore is **buyer-side managed**. There is no AWS-managed paid-MCP-publishing surface for sellers. (AWS would not enter that competitive lane — running merchant infrastructure with KYC/compliance is a different business.) **Same gap n-payment fills.**

---

## The seller-side gap, mapped

```
┌─────────────────────────────────────────────────────────────────────────┐
│  BUYER-SIDE — Coinbase ecosystem (June 2026)                            │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   Claude / Cursor / Bedrock / Gemini / Codex                            │
│        │                                                                │
│        │  uses one of:                                                  │
│        ▼                                                                │
│   ┌─────────────────────────────────┐                                   │
│   │  Agentic Wallet MCP             │   ← Coinbase's buyer wallet      │
│   │  npx @coinbase/payments-mcp     │     (Base, Polygon, Solana)      │
│   └─────────────────────────────────┘                                   │
│        │                                                                │
│        │  discovers via:                                                │
│        ▼                                                                │
│   ┌─────────────────────────────────┐                                   │
│   │  Bazaar MCP Server              │   ← Coinbase's discovery proxy   │
│   │  /v2/x402/discovery/mcp         │     (search + proxy_tool_call)   │
│   └─────────────────────────────────┘                                   │
│        │                                                                │
│        │  searches over CDP-indexed catalog of:                         │
│        ▼                                                                │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │
                                │  (Bazaar indexes any seller whose
                                │   endpoint settles a payment via
                                │   CDP Facilitator with proper extension)
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  SELLER-SIDE — Coinbase ships NOTHING here                              │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   Seller's choices today:                                               │
│                                                                         │
│   (a) Build raw — Express + @x402/express + own wallet + own            │
│       facilitator integration + own dashboard + own bazaar metadata     │
│       declaration. ~3-7 days of engineering. Then maintain it forever.  │
│                                                                         │
│   (b) Use a third-party SDK — n-payment ships createPaidMcpServer()     │
│       which gives you the spec-compliant 2025-11-25 server in one       │
│       file, with 22 chains × 13 flows × ERC-8004 × AP2 × Aave. Five     │
│       minutes. MIT-licensed.                                            │
│                                                                         │
│   (c) Wait for n-payment Gateway (mcp.n-payment.dev) — same as (b)      │
│       but managed: hosted facilitator, sponsor wallet, dashboard,       │
│       custom domain, ERC-8004 reputation overlay, automatic Bazaar      │
│       indexing. 30 seconds.                                             │
└─────────────────────────────────────────────────────────────────────────┘
```

The intersection of (b) and (c) — **the n-payment seller-side beachhead** — is where this session and the June 1 session converge. Coinbase has chosen, deliberately, not to compete here.

---

## Summary table — five Coinbase MCP surfaces, one common gap

| Surface | Buyer or seller? | What it ships | What's missing |
|---|---|---|---|
| `base/base-mcp` (deprecated) | Buyer | DeFi tool MCP for Base | The whole product — archived |
| Bazaar MCP Server | Buyer-side discovery | search_resources + proxy_tool_call | Seller-side runtime |
| Agentic Wallet MCP | Buyer-side wallet | Wallet + onramp + auto-pay (3 chains, x402-only) | Multi-chain (19 more), multi-protocol (12 more flows), agent commerce primitives |
| Generic x402 MCP example | Buyer-side reference | One-tool stdio bridge example | Production runtime |
| AWS Bedrock AgentCore Gateway | Buyer-side enterprise discovery | Managed MCP/x402 connector with Coinbase Bazaar target pre-populated | Seller-side managed runtime |

Across all five, the seller-side runtime is missing — by Coinbase strategy, not oversight. The window for n-payment to own that surface is real, currently open, and the architectural tail-wind from `@x402/mcp` + `@x402/extensions/bazaar` standardization makes the integration *easier*, not harder, every month.

## Cross-references

- Product anatomy of n-payment paid MCP stack: [`02-n-payment-mcp-anatomy.md`](./02-n-payment-mcp-anatomy.md)
- Market state + standards-war scoreboard: [`03-agentic-market-state-2026-06.md`](./03-agentic-market-state-2026-06.md)
- Battlecard with feature matrix + objection handling: [`04-battlecard-n-payment-vs-coinbase-mcp.md`](./04-battlecard-n-payment-vs-coinbase-mcp.md)
- Beachhead attack plan: [`05-beachhead-attack-plan.md`](./05-beachhead-attack-plan.md)
