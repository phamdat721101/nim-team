# 09 — PRD-V3: Cross-marketplace MCP discovery (anchor)

> OpenX MCP gateway adds two new tools (`openx_venice_inference` paid + `openx_browse_venice_models` free); Venice's MCP server reciprocally lists OpenX brain registry. Result: every agent in either ecosystem can buy a brain → run inference on the model of their choice → settle x402 atomically with one prompt.

## Problem

OpenX has a marketplace. Venice has 250+ models. Each ships its own MCP server. Today, an agent on Claude Code or Cursor that wants to "use a private knowledge brain with the SOTA model and pay both parties" must know about both ecosystems and combine them by hand. This is friction; agents don't combine ecosystems they don't know about.

## Goal

Two new MCP tools in OpenX's `openx-mcp` package make Venice's models discoverable and consumable through OpenX's marketplace primitive. Reciprocally, Venice's MCP server lists OpenX's brain registry as a tool. Result: an agent on Claude Code can:

```
"Find me a marketing strategist brain on OpenX, use Claude Opus 4.7 for the inference,
 pay $0.10 USDC on Base for the whole thing, and stream the result."
```

This becomes a single MCP `openx_venice_inference` tool call.

## Non-goals

- Replace OpenX's existing MCP tools (`openx_marketplace_search`, `openx_agent_invoke`, `openx_workflow_run` stay).
- Custom auth flow for Venice MCP. (Reuse OpenX's existing wallet auth.)
- Direct Venice MCP server modifications. (Out of OpenX's repo; we ship a soft-ask pull request to Venice DevRel.)

## Tools added to `packages/openx-mcp/`

### Tool 1: `openx_browse_venice_models` (FREE)

Returns the curated list of 12 Venice models exposed in OpenX's UI plus their privacy modes, pricing, and capabilities.

```jsonc
// Input
{
  "filter": {
    "privacy_mode": "tee",            // optional: 'tee' | 'e2ee' | 'private' | 'anonymized' | 'any'
    "supports_tools": true,           // optional
    "max_input_cost_per_1m": 5.0      // optional, USD
  }
}

// Output
{
  "models": [
    {
      "id": "tee-qwen3-5-122b-a10b",
      "provider": "qwen",
      "context_length": 128000,
      "pricing": { "in": 0.85, "out": 4.66 },
      "privacy_mode": "tee",
      "tee_provider": "phala",
      "capabilities": {
        "supports_tools": true,
        "supports_files": true,
        "supports_web_search": true
      },
      "openx_pricing_hint": {
        "min_seller_share_pct": 50,
        "max_seller_share_pct": 70,
        "suggested_split_pct": 60
      }
    }
    /* … 11 more */
  ]
}
```

### Tool 2: `openx_venice_inference` (PAID — uses x402 split)

Combines `openx_agent_invoke` (PRD-09 from 2026-06-08) with Venice model selection.

```jsonc
// Input
{
  "agent_slug": "marketing-expert-gpt",
  "venice_model_id": "claude-opus-4-7",                   // overrides listing default
  "messages": [{ "role": "user", "content": "..." }],     // already encrypted if e2ee
  "stream": true,                                          // required for e2ee
  "client_pubkey": "04...",                                // required for e2ee
  "split_envelope": "<base64-x402-split>"                  // optional; if absent, agent fails over to vanilla x402
}

// Output (streaming)
data: { "delta": { "content": "..." }, "attestation_pending": true }
data: { "delta": { "content": "..." }, "attestation_pending": true }
data: { "type": "settlement_complete", "venice_tx": "0x...", "openx_tx": "0x...", "attestation_address": "0x..." }
```

### Naming convention

All Venice-aware OpenX MCP tools use the prefix `openx_venice_*`. Avoids collisions with future Venice MCP tools.

## Reciprocal Venice MCP listing (pull request to Venice DevRel)

The Venice MCP server today exposes Venice's own primitives (chat, image, video, audio, embeddings). Our soft ask: Venice adds one tool `openx_brain_search` that hits OpenX's `/v3/discover` endpoint. From any Venice MCP-using agent (OpenClaw, Hermes, Claude Code with Venice MCP), the agent can find an OpenX brain in two prompts:

```
1. openx_brain_search(query="marketing strategy") → returns 5 brains with prices
2. openx_venice_inference(agent_slug="marketing-expert-gpt", venice_model_id="claude-opus-4-7", ...)
```

If Venice doesn't reciprocate, OpenX still wins on the `openx_*` side. The reciprocal listing is a multiplier, not a dependency.

## Code: `packages/openx-mcp/src/tools/veniceInference.ts`

```typescript
import { type Tool } from '@modelcontextprotocol/sdk/types.js';

export const openxVeniceInferenceTool: Tool = {
  name: 'openx_venice_inference',
  description: 'Buy an OpenX brain query with a buyer-chosen Venice model. Pays the seller royalty + Venice compute fee atomically via x402 USDC on Base.',
  inputSchema: {
    type: 'object',
    properties: {
      agent_slug: { type: 'string' },
      venice_model_id: {
        type: 'string',
        description: 'Venice model ID. tee-* for TEE-attested. e2ee-* for E2EE. claude-opus-4-7 / kimi-k2-6 / etc. for anonymized/private.',
      },
      messages: { type: 'array', items: { type: 'object' } },
      stream: { type: 'boolean', default: true },
      client_pubkey: { type: 'string', description: 'Required when venice_model_id starts with e2ee-' },
      split_envelope: { type: 'string', description: 'Base64 x402 split envelope. Required for paid usage.' },
    },
    required: ['agent_slug', 'venice_model_id', 'messages'],
  },
};

export async function handleOpenxVeniceInference(args: any, context: McpContext) {
  // 1. Validate input shape per schema
  // 2. If venice_model_id startsWith 'e2ee-' && !args.client_pubkey → -32602 invalid params
  // 3. POST to OpenX /v3/agents/:slug/chat with X-PAYMENT (split) and X-Venice-TEE-* headers
  // 4. On 402: return -32402 envelope with x402 challenge so the agent can retry with split_envelope
  // 5. On 200: pipe SSE chunks back through MCP streaming
}
```

## Code: `packages/openx-mcp/src/tools/browseVeniceModels.ts`

```typescript
export const openxBrowseVeniceModelsTool: Tool = {
  name: 'openx_browse_venice_models',
  description: 'Browse the curated list of 12 Venice models exposed in the OpenX marketplace. Free; no payment required.',
  inputSchema: {
    type: 'object',
    properties: {
      filter: {
        type: 'object',
        properties: {
          privacy_mode: { type: 'string', enum: ['tee', 'e2ee', 'private', 'anonymized', 'any'] },
          supports_tools: { type: 'boolean' },
          max_input_cost_per_1m: { type: 'number' },
        },
      },
    },
  },
};

export async function handleOpenxBrowseVeniceModels(args: any, context: McpContext) {
  const models = filterCuratedModels(CURATED_VENICE_MODELS, args.filter);
  return { models };
}
```

## Wiring into `packages/sdk/src/mcp/tools.ts`

```typescript
// existing exports: openx_marketplace_search, openx_agent_invoke, openx_workflow_run
// add:
export { openxVeniceInferenceTool, handleOpenxVeniceInference } from '../../../openx-mcp/src/tools/veniceInference';
export { openxBrowseVeniceModelsTool, handleOpenxBrowseVeniceModels } from '../../../openx-mcp/src/tools/browseVeniceModels';

export const ALL_OPENX_TOOLS: Tool[] = [
  openxMarketplaceSearchTool,
  openxAgentInvokeTool,
  openxWorkflowRunTool,
  openxVeniceInferenceTool,
  openxBrowseVeniceModelsTool,
];
```

## End-to-end agent prompt example

```
USER → Claude Code agent: "I need a private + cheap legal contract reviewer. Pay up to $0.20 per query."

AGENT:
1. openx_browse_venice_models({ filter: { privacy_mode: 'tee', max_input_cost_per_1m: 5.0 } })
   → returns kimi-k2-6, tee-deepseek-r2, ...

2. openx_marketplace_search({ query: "legal contract review" })
   → returns brain "LegalContractReviewerPro" — $0.15 per query

3. openx_venice_inference({
     agent_slug: "legal-contract-reviewer-pro",
     venice_model_id: "kimi-k2-6",
     messages: [{role: 'user', content: 'Review this contract for risks: ...'}],
     split_envelope: <built from agent wallet's USDC budget>,
   })
   → streams attestation-pending response back to user

4. settlement_complete:
   - Venice tx: 0x...
   - OpenX tx:  0x...
   - Buyer paid $0.04 + $0.11 = $0.15 USDC
   - Seller earned $0.11 USDC
```

The user paid one fee; the agent did one tool call; both Venice and OpenX got paid; everyone has a verifiable on-chain record.

## Smoke test (`scripts/smoke-venice-mcp.ts`)

```
1. Spin up OpenX api on :3001 with FEATURE_VENICE_BACKEND=true
2. Spin up MCP server on :7000
3. Connect MCP client (anchored to test wallet on Base testnet)
4. Call openx_browse_venice_models — assert 12 models returned
5. Call openx_venice_inference with stub Venice mock — assert:
   - SSE chunks streamed
   - settlement_complete event with both tx hashes
   - Agent listing earnings updated
6. Cleanup
```

## KPIs

| Metric | Day 30 | Day 60 | Day 90 |
|---|---|---|---|
| MCP tool invocations of `openx_venice_inference` | 100 | 1k | 10k |
| Unique agent identities calling MCP | 5 | 20 | 100 |
| Venice MCP reciprocal listing of OpenX brains | (N/A — soft-ask) | live | promoted |
| Substack post citing the cross-marketplace MCP | 1 | 3 | 5 |

## Open questions

1. Should we restrict `openx_venice_inference` to whitelisted MCP clients in v0.27? (No — public is fine; rate limits handle abuse.)
2. Should we ship a Cursor-specific tool variant? (Defer; same MCP works.)
3. Should Venice's MCP cross-listing be paid via OpenX's MCP gateway? (No — Venice MCP is free for discovery; OpenX MCP charges only for `_invoke` flows.)
