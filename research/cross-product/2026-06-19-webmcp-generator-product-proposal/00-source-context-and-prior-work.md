# 00 — Source Context + Prior Work

> **Methodology:** read 3 prior WebMCP sessions in workspace + grep n-payment src/ for MCP surface + verify Chrome 146 status. Every claim cites file or URL.

---

## 1. Three prior WebMCP sessions

### 1.1 Jun 12 — `mcp-generator` skill (Gstack 42/45)

**Location:** [`../2026-06-12-mcp-generator-skill/`](../2026-06-12-mcp-generator-skill/)

**What was designed:**
- A `manifest.yml` → MCP server skill that emits 8 token-cost optimizations (schema compression, tool search, structured-content, pagination, conditional registration, TOON, caching, schema-version pinning)
- 2 reference deployments planned: `xrpl-mpt.phamnim.dev/mcp` + `flare-fxrp.phamnim.dev/mcp`
- Web MCP companion emitter producing both declarative-API + imperative-API surfaces
- Claimed Day-90 KPIs: 800 installs / 80 production MCPs / 60-90% token cost reduction

**Status today:** designed but NOT shipped to npm (skill file exists; emit logic not yet built)

### 1.2 Jun 14 — Web3 WebMCP PRD package (Gstack 39/45)

**Location:** [`../2026-06-14-web3-webmcp-prd-package/`](../2026-06-14-web3-webmcp-prd-package/)

**What was designed:**
- Portal architecture for Web3-specific WebMCP tools
- Business model: tier-based auth (free / pro / enterprise)
- Implementation tasks + revenue projections

**Status today:** designed but NOT built; portal is a vision document

### 1.3 Jun 17 — WebMCP v0.2 "Honest Web for Agents" (Gstack 43/45 — workspace 1st-tier)

**Location:** [`../2026-06-17-webmcp-honest-web-for-agents/`](../2026-06-17-webmcp-honest-web-for-agents/)

**What was designed (3 sub-PRDs):**
- **F1**: `.well-known/webmcp.json` discovery + ed25519 DNS-TXT publisher signature (~22h, ~600 LOC)
- **F2**: mandatory `{status, confidence, error_proof}` honesty schema on every tool response (~16h, ~350 LOC)
- **F3**: `proxy-webmcp.phamnim.dev` hosted Bright Data wrapper (~14h, ~700 LOC)

**Status today:** designed; 4-week sprint planned for **Oct 14 - Nov 11, 2026**

---

## 2. The gap this new session closes

The 3 prior sessions designed **components**:
- Jun 12 = the SKILL (CLI tool for developers)
- Jun 14 = the PORTAL (vision)
- Jun 17 = the SPEC (.well-known + signature + honesty + proxy)

**What's missing**: the **end-user-facing product** that ties them together. A site at `webmcp.phamnim.dev` where:
1. Site owner pastes a URL
2. We scan it once (Cloudflare Browser Run + Bright Data fallback)
3. LLM analyzes the page semantics + extracts tool primitives
4. Generator emits `.well-known/webmcp.json` (per Jun 17 F1 spec) + `webmcp-tools.js` (Chrome 146 navigator.webMCP.registerTool calls)
5. Site owner downloads OR opts into hosted proxy (per Jun 17 F3)
6. Each tool can be `paidTool({ price: 0.001n })` via n-payment SDK

This is THE product layer above all 3 prior designs.

---

## 3. n-payment MCP surface (ready for integration)

**Verified via grep on `/Users/phamdat/payment/n-payment/src/`:**

| File | Match count | What it provides |
|---|---|---|
| `src/agent/mcp-server.ts` | 20 matches | `createPaidMcpServer({ tools, payTo, chain })` — drop-in MCP-spec server with x402 -32402 JSON-RPC error |
| `src/agent/paid-tool.ts` | 8 matches | `paidTool({ name, price, handler })` — wraps any handler as paid endpoint |
| `src/agent/index.ts` | 5 matches | Public exports: createAgentProvider, paidTool, AgentCard |
| `src/agent/types.ts` | 2 matches | TypeScript types for the agent surface |
| `src/index.ts` | 2 matches | Top-level exports of agent module |
| `src/types.ts` | 1 match | Core PaymentClient types |
| `src/adapters/x402.ts` | 1 match | x402 wire-format compatibility |
| `src/bazaar/client.ts` | 1 match | Bazaar discovery (per agentic.market integration) |

**8 files, 40 matches.** The integration surface for the WebMCP generator is concrete, shipped, and stable since v0.6.

---

## 4. The integration architecture (concrete)

```
   webmcp.phamnim.dev (NEW — this proposal)
   │
   ├── User pastes URL: https://example.com/products
   │
   ├── Scan once (Cloudflare Browser Run + Bright Data fallback per Jun 17 F3)
   │        ↓ HTML + DOM accessibility tree
   │
   ├── LLM analyzes (Claude Sonnet 4.5 via Bedrock per Jun 19 multi-model design)
   │        ↓ Extracts: forms, links, semantic actions, API endpoints, tool primitives
   │
   ├── Generator emits 4 artifacts:
   │   ├── .well-known/webmcp.json  (per Jun 17 F1 — discovery + manifest)
   │   ├── webmcp-tools.js  (Chrome 146 navigator.webMCP.registerTool calls)
   │   ├── webmcp-server.ts  (paidTool + createPaidMcpServer for monetization)
   │   └── README-deployment.md  (self-host instructions)
   │
   ├── Two delivery modes:
   │   │
   │   ├── Self-host: download .zip → publish to your own /.well-known/webmcp.json
   │   │
   │   └── Hosted-proxy: opt-in to proxy-webmcp.phamnim.dev/[your-domain]
   │       (per Jun 17 F3 — Cloudflare Workers + Bright Data wrap)
   │
   └── Paid-tool monetization (n-payment integration):
       │
       ├── manifest.yml field: `monetize: { price: '0.001 USDC', chain: 'base' }`
       │
       ├── Generator wraps tool handler with: paidTool({ price, handler, payTo })
       │
       └── Agent invokes tool → n-payment x402 -32402 envelope → buyer signs → tool returns
```

---

## 5. The composition with existing products

| Pham's existing surface | What it adds to webmcp.phamnim.dev |
|---|---|
| **n-payment SDK v0.28** (paidTool + createPaidMcpServer) | Monetization wiring (one config field generates the integration) |
| **Jun 17 F1 `.well-known/webmcp.json` + ed25519 signature** | Discovery + publisher trust layer |
| **Jun 17 F3 proxy-webmcp.phamnim.dev** | Hosting for sites that can't self-host |
| **Jun 12 mcp-generator skill** | Underlying generator engine (was designed; this proposal builds the WEB UI on top) |
| **Jun 18 paid-mcp.phamnim.dev directory** (per HyperMove session) | Discovery surface for the generated WebMCPs |
| **HyperMove brand recognition** (per Jun 16 GOAT Builder Grants) | Distribution credibility for the launch |

---

## 6. The 4-step user journey (what we're building)

**Step 1 — Site owner visits webmcp.phamnim.dev**
- Pastes a URL (e.g., `https://store.example.com`)
- Selects monetization: free / paid (in USDC)
- Selects deployment: self-host / hosted-proxy

**Step 2 — Scan + LLM analysis runs (60-90 seconds)**
- Site renders via Cloudflare Browser Run
- Bright Data fallback if blocked
- Claude Sonnet 4.5 via Bedrock extracts tool primitives (forms become tools, key links become callable actions, structured data become resources)
- Output: tool list + JSON schemas

**Step 3 — Owner reviews + customizes**
- Edit tool names, descriptions, prices
- Add/remove tools manually
- Test each tool inline (sandbox call)

**Step 4 — Deploy + monetize**
- Self-host: download bundle, publish to /.well-known/webmcp.json
- Hosted-proxy: copy 1-line script tag, paste into site
- Paid tools: agent invocations now produce x402 USDC revenue split (90% owner / 10% platform)

---

## 7. The honest one-line audit

> *"The 3 prior WebMCP sessions designed a skill (Jun 12) + a portal vision (Jun 14) + a discovery+honesty+proxy spec (Jun 17). What's missing is the user-facing product that turns those designs into something a site owner can use in 10 minutes. This proposal builds that product — webmcp.phamnim.dev — and wires n-payment SDK so every generated tool can be paid in USDC. ~1900 LOC additive across 1 new domain + 3 deploy targets, 14-day mini-sprint Aug 11-24."*

End of source context.
