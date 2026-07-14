# 04 — PRD: `@openx/mcp` Server

**PRD ID:** OPENX-MCP-2026-06-01
**Status:** Draft → execution Day 3 of sprint
**Owner:** Pham
**Depends on:** PRD 01 (Walrus + SEAL), PRD 03 (4-verb SDK)
**Blocks:** PRD 05 (hackathon submission demo)
**Methodology:** `gstack create-prd` 8-section template

---

## §1. Problem

OpenX has zero agent-discoverable surfaces today. MemWal ships an MCP server, OpenTusk ships an MCP server, Tatum ships an MCP server. **An OpenX brain currently cannot be discovered or paid by an MCP-aware agent host** (Claude Desktop, Cursor, AWS Bedrock AgentCore, Codex, ChatGPT). This is a category-defining gap — the agent-payment Bazaar narrative requires MCP discoverability.

The Tatum × Walrus hackathon explicitly says **"MCP optional but encouraged for AI features"** — and lists it under judging-bonus territory. Shipping `@openx/mcp` in the same Sprint:

1. Closes the discoverability gap.
2. Wins the MCP-encouraged credit in judging.
3. Composes alongside Tatum's MCP server in the same Claude Desktop session — the demo dialogue from PRD 02 §5.5.
4. Establishes OpenX as the **paid** layer in any MCP runtime where MemWal/OpenTusk/Tatum sit.

This PRD ships exactly that.

---

## §2. Objectives

**Primary.** Ship `@openx/mcp` v1.0 — a JSON-RPC 2.0 MCP server (protocol version `2025-11-25`) that wraps the OpenX 4 verbs as MCP tools, with x402 payment gating via JSON-RPC error code `-32402`.

**Secondary.**
- Composes side-by-side with Tatum MCP in Claude Desktop config.
- Supports three transports: standalone Node `listen()`, Express middleware, Fetch-API `handle(req)` (Workers/Bun/Deno).
- Publishes to npm + ships a 5-minute Quickstart in the README.

**Non-objectives.**
- ❌ Don't build an MCP client SDK — Claude Desktop / Cursor / Bedrock are the clients.
- ❌ Don't try to register with Anthropic's MCP catalog in this sprint. File a separate post-hackathon issue.
- ❌ Don't build NemoClaw / OpenClaw plugin variants — same MCP server works for all spec-compliant hosts.

---

## §3. Segments / personas

### P1 — Claude Desktop / Cursor user

Adds OpenX to MCP config in 1 minute. Their AI assistant gains `openx_brain_*` tools alongside whatever else they have. Pays per query via the host's wallet integration. **This is the agent-buyer side of OpenX, productized.**

### P2 — Hackathon judge

Verifies "MCP optional but encouraged" by checking: (a) `@openx/mcp` package exists, (b) demo video shows Claude Desktop calling it, (c) it composes alongside Tatum MCP. Gives bonus credit.

### P3 — Future bundle authors

Compose paid MCP tools across providers: `@openx/brain-search` + `@openx/brain-ask` + `@tatumio/get-balance` + `@memwal/recall` in one bundle prompt. The bundle author monetization narrative from the n-payment session lands here too.

---

## §4. Value propositions

| Persona | Pain | Value |
|---|---|---|
| Claude Desktop user | No paid memory tool in their MCP runtime | Add OpenX in 30 seconds; pay per query in USDC |
| Hackathon judge | "Did they earn the MCP bonus?" | Live demo showing Claude calling `openx_brain_ask`, getting a 402, paying x402, receiving TEE-attested answer |
| Bundle author | No paid MCP server to compose with | OpenX is the paid layer; compose with free Tatum/MemWal MCPs in the same prompt |

---

## §5. Solution

### 5.1 Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│  Claude Desktop  (or Cursor / Bedrock / Codex / ChatGPT)         │
│  MCP config: {tatum, openx} both registered                      │
└──────────────────┬─────────────────────┬─────────────────────────┘
                   │ tools/list           │ tools/call
                   ▼                       ▼
        ┌──────────────────────┐   ┌─────────────────────────┐
        │  Tatum MCP server    │   │  @openx/mcp server      │
        │  (chain primitives)  │   │  Wraps OpenXClient verbs│
        └──────────────────────┘   └────────────┬────────────┘
                                                │
                                                ▼
                                   ┌─────────────────────────┐
                                   │  OpenXClient (PRD 03)   │
                                   │  remember/recall/ask    │
                                   └────────────┬────────────┘
                                                │
                                                ▼
                                   ┌─────────────────────────┐
                                   │  Walrus + SEAL + TEE    │
                                   │  (via PRD 01 + Tatum)   │
                                   └─────────────────────────┘
```

### 5.2 Tools exposed

| Tool name | What it does | Paid? |
|---|---|---|
| `openx_brain_search` | Semantic search across public OpenX brain catalog. Returns brain IDs + descriptions + price. | Free (catalog browsing) |
| `openx_brain_remember` | Store text in caller's own brain (requires `OPENX_BRAIN_OWNER_KEY` env). | Free for owner |
| `openx_brain_recall` | Retrieve memories from a target brain. | **Paid (x402)** |
| `openx_brain_ask` | LLM-answered query with citations + TEE attestation. | **Paid (x402)** |
| `openx_brain_publish` | Publish current brain as a paid product (price + KYA tier). | Free (one-time setup) |
| `openx_brain_cost` | Cost dashboard call (PRD 02). | Free |
| `openx_brain_restore` | Sovereignty proof manifest (PRD 01). | Free for owner |

### 5.3 JSON-RPC dispatch

Following the same pattern as n-payment v0.16 (a clean, well-designed MCP server):

```typescript
// packages/openx-mcp/src/server.ts
import type { OpenXClient } from '@openx/sdk';

const MCP_PROTOCOL_VERSION = '2025-11-25';
const JSONRPC_PAYMENT_REQUIRED = -32402;  // custom code, mirrors HTTP 402

export class OpenXMcpServer {
  constructor(private openx: OpenXClient, private cfg: { payTo: string; pricePerQuery: number }) {}

  async handle(req: Request): Promise<Response> {
    if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });
    const body = await req.json();
    const requests = Array.isArray(body) ? body : [body];
    const responses = await Promise.all(requests.map(r => this.dispatch(r)));
    const out = Array.isArray(body) ? responses.filter(Boolean) : responses[0];
    return new Response(JSON.stringify(out), { headers: { 'content-type': 'application/json' } });
  }

  private async dispatch(req: JsonRpcRequest): Promise<JsonRpcResponse | null> {
    switch (req.method) {
      case 'initialize':
        return ok(req.id, { protocolVersion: MCP_PROTOCOL_VERSION, capabilities: { tools: {} }, serverInfo: { name: 'openx-mcp', version: '1.0.0' } });
      case 'tools/list':
        return ok(req.id, { tools: this.toolsList() });
      case 'tools/call':
        return await this.handleToolCall(req);
      case 'ping':
        return ok(req.id, {});
      case 'notifications/initialized':
        return null;
      default:
        return err(req.id, -32601, 'Method not found');
    }
  }

  private async handleToolCall(req: JsonRpcRequest): Promise<JsonRpcResponse> {
    const { name, arguments: args, _meta } = req.params;
    const callerAddress = _meta?.callerAddress;
    const paymentProof = _meta?.payment;

    // Route to the right verb
    if (name === 'openx_brain_search') {
      return ok(req.id, this.toMcpResult(await this.openx.searchCatalog(args.query)));
    }
    if (name === 'openx_brain_recall' || name === 'openx_brain_ask') {
      // Paid path
      if (!paymentProof) {
        return err(req.id, JSONRPC_PAYMENT_REQUIRED, 'Payment required', {
          tool: name,
          price: this.cfg.pricePerQuery,
          paymentRequired: this.buildPaymentEnvelope(args.brainId, callerAddress),
        });
      }
      // Verify payment + execute
      if (name === 'openx_brain_recall') return ok(req.id, this.toMcpResult(await this.openx.recall(args.query)));
      if (name === 'openx_brain_ask') return ok(req.id, this.toMcpResult(await this.openx.ask(args.query)));
    }
    // ... other tools
    return err(req.id, -32601, `Unknown tool: ${name}`);
  }
}
```

The `JSONRPC_PAYMENT_REQUIRED = -32402` code matches the n-payment v0.16 pattern, so the custom error semantics are consistent across the agent-payment ecosystem.

### 5.4 Three transports

```typescript
// Standalone Node
import { OpenXMcpServer } from '@openx/mcp';
const server = new OpenXMcpServer(openx, { payTo, pricePerQuery: 1000 });  // 1000 = $0.001
await server.listen(3000);

// Express middleware
app.use('/mcp', server.toExpressMiddleware());

// Fetch-API (Cloudflare Workers, Bun, Deno)
export default { fetch(req: Request) { return server.handle(req); } };
```

### 5.5 Claude Desktop config (in README)

```jsonc
// ~/.config/claude-desktop/config.json
{
  "mcpServers": {
    "openx": {
      "command": "npx",
      "args": ["-y", "@openx/mcp"],
      "env": {
        "OPENX_API_URL": "https://api.openx.so",
        "OPENX_BRAIN_OWNER_KEY": "0x...",
        "OPENX_PRICE_PER_QUERY": "1000"  // $0.001 USDC
      }
    },
    "tatum": {
      "command": "npx",
      "args": ["-y", "@tatumio/mcp-server"],
      "env": { "TATUM_API_KEY": "t-..." }
    }
  }
}
```

### 5.6 Demo dialogue (for hackathon video)

Scripted demo showing both servers active in one session:

> **User:** "What's my Sui wallet balance?"
> **Claude:** *(calls `tatum_get_balance`)* "0.342 SUI"
>
> **User:** "Search OpenX for paid agent memories about ZK rollups."
> **Claude:** *(calls `openx_brain_search`)* "Found 3 brains: zk-research-2026 ($0.005/query), rollup-deep-dive ($0.01/query), ..."
>
> **User:** "Pay $0.01 to ask the rollup-deep-dive brain: what are the trust assumptions in optimistic rollups?"
> **Claude:** *(calls `openx_brain_ask`, gets `-32402`, signs x402, retries)* "Optimistic rollups assume at least one honest watcher... [TEE-attested, citing 3 memories]"

This is the 90-second core of the demo video.

---

## §6. Acceptance criteria

- [ ] `@openx/mcp` package exists; passes `npm publish --dry-run`.
- [ ] `OpenXMcpServer.handle(Request)` returns valid JSON-RPC 2.0 responses.
- [ ] `tools/list` returns 7 tools with `_meta.x-x402` annotations on paid ones.
- [ ] `tools/call` for `openx_brain_ask` without payment returns `-32402` with envelope.
- [ ] After payment, `tools/call` returns the TEE-attested answer.
- [ ] Three transport modes (`listen`, `toExpressMiddleware`, `handle`) all tested.
- [ ] Claude Desktop config snippet in README installs cleanly with `npx -y @openx/mcp`.
- [ ] Demo video shows Tatum MCP + OpenX MCP in same Claude Desktop session.

---

## §7. Release plan

| Day | Task |
|---|---|
| Day 3 (Wed Jun 4) AM | Scaffold `packages/openx-mcp/`; implement `dispatch` + `tools/list` |
| Day 3 PM | Wire `OpenXClient` calls into `tools/call`; add 402 envelope |
| Day 4 (Thu Jun 5) | Three-transport tests; Claude Desktop manual smoke test |
| Day 5 (Fri Jun 6) AM | npm publish dry-run; README quickstart |

Total: ~1 person-day for core; 0.5 day for transport tests + docs.

---

## §8. Open questions

| # | Question | Resolution |
|---|---|---|
| 1 | x402 envelope shape — match n-payment v0.16 exactly? | Yes — interop matters; copy structure verbatim |
| 2 | Should `openx_brain_search` require payment for premium results? | No, free for hackathon. Premium-search tier is post-hackathon. |
| 3 | Does Claude Desktop pass `_meta.callerAddress` automatically? | Verify on Day 4 with a real Claude Desktop install; if not, document fallback |
| 4 | Tool naming — `openx_brain_ask` vs `openx_ask`? | Use `openx_brain_*` prefix to clearly namespace from `tatum_*` and future `memwal_*` |
| 5 | Stream long answers via SSE? | Out of scope hackathon; ship blocking responses; SSE in v1.1 |

## §9. Cross-references

- Master PRD: [`00-master-prd.md`](./00-master-prd.md)
- Walrus PRD: [`01-prd-walrus-trustless-tier.md`](./01-prd-walrus-trustless-tier.md)
- Tatum PRD: [`02-prd-tatum-integration.md`](./02-prd-tatum-integration.md) (composes alongside Tatum MCP)
- MemWal compose PRD: [`03-prd-memwal-compose.md`](./03-prd-memwal-compose.md) (this MCP wraps those verbs)
- n-payment v0.16 paid MCP server reference (the architectural template): [`../../n-payment/2026-06-01-sdk-v019-deep-dive/01-sdk-v019-architecture-map.md`](../../n-payment/2026-06-01-sdk-v019-deep-dive/01-sdk-v019-architecture-map.md) §A2 v0.16
- Tatum MCP: https://tatum.io/mcp
