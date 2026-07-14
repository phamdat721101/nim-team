# 04 — Designing the `mcp-generator` skill

**Date:** 2026-06-12  ·  **Outputs:** SKILL.md spec + manifest schema + init wizard flow + 8 baked-in optimizations + Web MCP companion + 2 reference servers

## The user-facing flow (the 60-second pitch)

```bash
# Day 1: install once
$ npx skills add mcp-generator
✓ added mcp-generator (~/.kiro/skills/mcp-generator/SKILL.md)

# Day 1: in a target project
$ npx mcp-generator init

? Project name: xrpl-mpt-mcp
? Ecosystem: (XRPL, Flare, both, generic)
  ❯ XRPL
? Source: 
  ❯ Manifest YAML (recommended)
    OpenAPI spec import
    GraphQL schema import
    TypeScript types import
    Scratch (interactive)
? Paid tools via x402? (Y/n) Y
? Settlement chain: (RLUSD-on-XRPL, USDC-on-Base, USDC-on-Flare, USDm-Stellar)
  ❯ RLUSD-on-XRPL
? Token-budget target for tool definitions (tokens):
  ❯ <5K (recommended for new servers)
    <10K
    <20K
? Web MCP companion? (Y/n) N
? Deploy target: (Vercel, Cloudflare Workers, Standalone Node)
  ❯ Vercel

✓ Created xrpl-mpt-mcp/
  ├── manifest.yml          ← canonical source
  ├── server.ts             ← MCP server (token-cost-optimized)
  ├── tools/                ← per-tool handlers
  │   ├── mpt_issue.ts
  │   ├── mpt_send.ts
  │   └── …
  ├── tests/smoke.test.ts
  ├── vercel.json
  ├── package.json
  └── README.md             ← Substack-ready

✓ Installed dependencies (@n-payment/agent, @phamdat/xrpl-builder)
✓ Token-cost report:
  • tools/list overhead: 3 800 tokens (target <5K — passed)
  • per-call avg: 320 tokens
  • estimated cost @ Claude 3.5 Sonnet: $0.012 / 1K calls

✓ Next steps:
  cd xrpl-mpt-mcp
  npm test               # run smoke tests
  npm run dev            # local dev server on :3000
  npm run deploy         # ship to Vercel
```

End-to-end: 60-90 seconds from `npx skills add` to a deployed paid MCP server. **No FastMCP / Cloudflare McpAgent / mcp SDK ergonomics replaced — they sit underneath.**

## The manifest schema (the canonical source)

```yaml
# manifest.yml — the canonical source for an mcp-generator project
mcpVersion: "2025-11-25"            # MCP protocol version (pinned, our default)
serverInfo:
  name: "xrpl-mpt-mcp"
  version: "0.1.0"
  description: "Issue + send + query Multi-Purpose Tokens on XRPL"

# Token-cost defaults — generator enforces these
optimization:
  schemaCompression: true           # Technique 1: strip descriptions in wire schema
  toolSearch: auto                  # Technique 2: auto = enable when toolCount > 12
  structuredContent: true           # Technique 3: JSON-only outputs
  paginationLimit: 25               # Technique 4: default list cap
  conditionalRegistration: true     # Technique 5: per-scope tool filtering
  toonEncoding: false               # Technique 6: opt-in flag
  caching: true                     # Technique 7: read-tool TTL cache
  schemaVersionPin: true            # Technique 8: stable schemas across upgrades
  tokenBudget:
    toolsList: 5000                 # hard fail if generated tools/list exceeds budget
    perCallOutput: 2000

# Stdlib mounts — auto-imports operational libraries
stdlib:
  xrpl: ["mpt_issue", "mpt_send", "mpt_authorize", "mpt_query"]   # subset of xrpl-builder
  # flare: ["fxrp_mint", "fxrp_bridge", "ftso_read"]              # uncomment for Flare project

# Per-tool definitions — what the agent sees
tools:
  - name: search_tools                              # Technique 2: auto-injected
    auto: true                                      # generator emits — don't hand-write
    description: "Find tools relevant to a query"
    when: "user wants to discover what this server can do"
    
  - name: mpt_issue
    description: "Create a new Multi-Purpose Token issuance"
    when: "user wants to mint a new token (T-bill, real-estate, equity, stablecoin)"
    paid:                                           # x402 paid tool config
      asset: "RLUSD"
      chain: "xrpl-mainnet"
      basePrice: "0.05"                             # 0.05 RLUSD per call
    cacheable: false
    scope: "*"                                      # always available
    inputs:
      ticker: { type: string, required: true }
      name: { type: string, required: true }
      assetClass: { type: enum, values: [rwa, memes, wrapped, gaming, defi, other], required: true }
      maxAmount: { type: integer, required: false }
      transferFeeBps: { type: integer, default: 0 }
      flags: { type: array, items: enum, values: [CanLock, CanClawback, RequireAuth, CanEscrow, CanTrade, CanTransfer] }
    
  - name: mpt_send
    description: "Send an MPT amount to a destination address"
    when: "user wants to transfer their MPT to someone else"
    paid:
      asset: "RLUSD"
      chain: "xrpl-mainnet"
      basePrice: "0.001"
    cacheable: false
    inputs:
      issuanceId: { type: string, required: true }
      destination: { type: string, required: true, format: xrpl-address }
      amount: { type: string, required: true }

# Web MCP companion (optional, off by default)
webMcp:
  enabled: false
  declarative: []         # HTML form selectors to expose as declarative tools
  imperative: []          # additional in-browser registerTool calls

# Deploy
deploy:
  target: vercel          # vercel | cloudflare-workers | node
  envSecrets:
    - XRPL_SEED
    - X402_PAYTO_ADDRESS
```

The manifest is the **single source of truth**. Editing it + re-running `npx mcp-generator build` regenerates `server.ts` and tests. Schema changes are atomic and versioned.

## The 8 token-cost optimizations — how the generator implements each

| # | Optimization | Where in generated code |
|---|---|---|
| 1 | Schema compression | `tools/list` handler builds a "wire schema" that strips descriptions; full schema retained in source for `tools/get` and SDK doc generation |
| 2 | Tool search | When `toolCount > 12`, generator emits a `search_tools(query)` tool that returns top-N via local embedding match (built-in Claude haiku via cheap inference) |
| 3 | Structured-content responses | Every emitted tool handler returns `{ structuredContent: ..., content: [{ type: "text", text: JSON.stringify(structuredContent) }] }` — uses MCP `2025-11-25` field |
| 4 | Pagination | List-shape outputs auto-wrap in `{ items, cursor, hasMore, total }`; `limit` parameter defaults to `optimization.paginationLimit` |
| 5 | Conditional registration | `tools/list` filters by `req.params._meta.scope` field; manifest tool's `scope` field is matched |
| 6 | TOON encoding | Off by default. When enabled, outputs > 500 tokens get TOON-encoded with a `Content-Encoding: toon` MCP `_meta` annotation |
| 7 | Caching | Read tools tagged `cacheable: true` get a 30s TTL `Map<canonicalArgs, structuredContent>` in front of the handler |
| 8 | Schema version pin | Generated server emits `schemaVersion: "2025-11-25"` on every response; `initialize` returns this in `serverInfo._meta.schemaVersion` |

The user opts into / out of each via the manifest. Sensible defaults; explicit overrides; transparent token-cost report at build time.

## Web MCP companion emission

When `--web-mcp` is enabled, the generator emits a second file `web-mcp.ts` alongside `server.ts`:

```typescript
// web-mcp.ts — emitted by mcp-generator from the same manifest
//
// Add this to your site as <script type="module" src="/web-mcp.js"></script>
// Tara's Chrome 146+ Web MCP runtime auto-discovers the registerTool calls.

if ('webMCP' in navigator) {
  // Imperative registration for complex flows
  navigator.webMCP.registerTool({
    name: "mpt_issue",
    description: "Create a new Multi-Purpose Token issuance",
    schema: {
      type: "object",
      properties: {
        ticker: { type: "string" },
        name: { type: "string" },
        assetClass: { type: "string", enum: ["rwa","memes","wrapped","gaming","defi","other"] }
      },
      required: ["ticker", "name", "assetClass"]
    },
    execute: async ({ ticker, name, assetClass }) => {
      // Calls the same server-side handler via fetch — single source of truth
      const res = await fetch("/api/mcp", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0", id: 1, method: "tools/call",
          params: { name: "mpt_issue", arguments: { ticker, name, assetClass } }
        })
      });
      const json = await res.json();
      // Update the visible UI so user sees what the agent did (Tara's "tools execute visibly")
      document.querySelector("#last-action").textContent = `Issued ${ticker}: ${json.result.structuredContent.issuanceId}`;
      return json.result.structuredContent;
    }
  });
}

// Declarative API auto-emitted from manifest.webMcp.declarative selectors:
// (no JS needed — browser reads agentic-tool attributes directly)
```

Plus emit declarative-API HTML attribute additions for `<form>` elements the manifest declares.

**Net effect:** the same manifest drives server-side MCP + browser-side Web MCP, with synchronized token-cost optimizations and same tool semantics.

## SKILL.md spec (what the AI assistant sees)

```markdown
---
name: mcp-generator
description: Generate token-cost-optimized MCP servers for XRPL, Flare, and generic Web3 projects in 60 seconds. Use when the user wants to make their product agent-ready, expose paid APIs as MCP tools, or ship an MCP server with x402 settlement, structured outputs, schema compression, and an optional in-browser Web MCP companion.
---

# mcp-generator

Generate a production-ready MCP server from a manifest YAML, OpenAPI spec, GraphQL schema, or TypeScript types. Defaults to token-cost optimization (schema compression + tool search + structured outputs + pagination + caching + schema pinning). Bundles XRPL stdlib (27 tools via xrpl-builder + n-payment v0.26 MPT) and Flare stdlib (8-file operational library covering FAssets + FTSO + state connector + gasless tx + x402). Optional Web MCP companion emits browser-side tools aligned with Chrome 146+ spec.

## When to invoke

- User asks to "make my project agent-ready"
- User wants to ship a paid MCP server (x402-gated)
- User wants to expose XRPL ops as agent tools
- User wants to expose Flare FAssets / FTSO / state-connector ops as agent tools
- User mentions token-cost optimization, MCP context tax, or schema compression

## How to invoke

Run via shell:

```bash
npx mcp-generator init                 # interactive wizard in current dir
npx mcp-generator init --xrpl --paid   # XRPL flavor with x402 paid tools
npx mcp-generator init --flare         # Flare operational MCP
npx mcp-generator build                # regenerate server.ts from manifest.yml
npx mcp-generator deploy               # one-command Vercel/Cloudflare ship
npx mcp-generator audit                # token-cost audit on existing manifest
```

## Configuration

Set via flags or interactively:
- Ecosystem: xrpl | flare | both | generic
- Source: manifest | openapi | graphql | typescript | scratch
- Paid: yes | no (via n-payment x402)
- Web MCP: yes | no (Chrome 146+ in-browser companion)
- Deploy: vercel | cloudflare-workers | node

## Token-cost defaults

Every generated server applies 8 optimizations by default. Build-time reports the projected token cost vs hand-rolled baseline. Target: <5K tokens for tools/list, <2K tokens per call output.
```

## Architecture map (one diagram)

```
                      ┌──────────────────────────────────┐
                      │      manifest.yml                │
                      │   (canonical project source)     │
                      └───────┬──────────────────┬───────┘
                              │                  │
              ┌───────────────┘                  └──────────────────┐
              ▼                                                     ▼
     mcp-generator build                              mcp-generator build --web-mcp
              │                                                     │
              ▼                                                     ▼
   ┌─────────────────────┐                              ┌─────────────────────┐
   │     server.ts       │                              │     web-mcp.ts      │
   │   (server-side MCP) │                              │  (in-browser tools) │
   └─────────┬───────────┘                              └─────────┬───────────┘
             │ uses                                                │ uses
             ▼                                                     ▼
   ┌─────────────────────┐                              ┌─────────────────────┐
   │ @n-payment/agent    │                              │ Chrome Web MCP API  │
   │ (mcp-server +       │                              │ (Chrome 146+)       │
   │  paid-tool)         │                              │                     │
   └─────────┬───────────┘                              └─────────────────────┘
             │ + 8 optimizations layered above
             │
   ┌─────────┴───────────┐
   │                     │
   ▼                     ▼
 xrpl stdlib         flare stdlib
 (xrpl-builder       (n-payment/
  + n-payment/        src/flare/
  src/xrpl/)          8 files)
```

## Two reference deployments (Anchor 3)

### `xrpl-mpt.phamnim.dev/mcp`

```yaml
# manifest.yml
serverInfo:
  name: xrpl-mpt-mcp
  description: Mint, send, and query Multi-Purpose Tokens (XLS-33) on XRPL
stdlib:
  xrpl: [mpt_issue, mpt_authorize, mpt_send, mpt_query, get_account_state, ensure_trustline]
tools:
  - name: search_tools (auto)
  - name: mpt_issue (paid 0.05 RLUSD)
  - name: mpt_authorize (paid 0.001 RLUSD)
  - name: mpt_send (paid 0.001 RLUSD)
  - name: mpt_query (free, cacheable)
deploy:
  target: vercel
```

Lighthouse customer for the v0.26 MPT module. Becomes a citable case study: *"the first agent-callable MPT issuer on XRPL, deployed in 4 hours via mcp-generator."*

### `flare-fxrp.phamnim.dev/mcp`

```yaml
# manifest.yml
serverInfo:
  name: flare-fxrp-mcp
  description: Mint, bridge, and query fXRP via Flare FAssets
stdlib:
  flare: [fxrp_mint, fxrp_bridge, ftso_read, state_connector_attest, gasless_send]
tools:
  - name: search_tools (auto)
  - name: fxrp_mint (paid 0.01 USDC.e on Flare)
  - name: fxrp_bridge (paid 0.005 USDC.e)
  - name: ftso_read (free, cacheable 30s)
  - name: gasless_send (paid 0.0005 USDC.e)
deploy:
  target: cloudflare-workers
```

The first operational Flare MCP in the ecosystem. Becomes the citable case study for the Flare grant ask.

## Build-time token-cost audit (the screenshot in the Substack post)

```
$ npx mcp-generator build

✓ Parsing manifest.yml
✓ Validating schema (manifest version 1.0.0)
✓ Resolving stdlib mounts:
    xrpl-builder → 6 tools imported
✓ Generating tools/list payload
✓ Compressing schemas (Technique 1)        7 200 → 2 800 tokens (-61 %)
✓ Tool count <12, skipping search auto-emit
✓ Conditional registration scopes computed
✓ Schema version pinned: 2025-11-25
✓ Caching layer wired for 1 cacheable tool
✓ Pagination defaults applied (limit=25)
✓ Generating server.ts (487 lines)
✓ Generating tests (3 smoke tests)
✓ Generating vercel.json + package.json + README.md

Token-cost report
─────────────────────────────────────────
tools/list payload (one-time per session)
  baseline (hand-rolled estimate)        7 200 tokens
  generated                              2 800 tokens
  reduction                              61 %
  budget target                       <  5 000 tokens   ✓ passed

per-call output (estimated avg)
  baseline (prose response)                850 tokens
  generated (structured)                   320 tokens
  reduction                              62 %

Cost @ Claude 3.5 Sonnet input ($3/MTok)
  baseline 1 000 calls/day               $25.65 / day
  generated 1 000 calls/day              $9.45 / day
  saved                                  $16.20 / day  ($486 / month)

✓ Build complete. Run `npm run dev` to test locally.
```

This audit screenshot is the **single most important marketing asset** — concrete dollar savings make the pitch self-selling.

## Open questions to resolve in the Sep 8-15 sprint

| Question | Decision needed by |
|---|---|
| Should the search_tools embedding model run locally or call out? | Day 2 |
| Are we OK depending on `@clack/prompts` for the wizard, or self-roll? | Day 1 |
| TOON encoding — wait for Anthropic confirmation or ship behind flag now? | Day 3 |
| Generic ecosystem support (no XRPL/Flare) — v0.1 or v0.2? | Day 1 |
| Cloudflare Workers as Tier-1 deploy or Tier-2? | Day 2 |
| Do we donate generator to xrpl-builder repo or keep separate? | Day 5 |

Each decision is locked or deferred to v0.2 in the pre-mortem (06).
