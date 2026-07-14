# 04-openx-agent-protocol.md — OAP wire spec

**Status**: Draft v1.0 — ships with PRD-U1 (Mon Aug 4 → Fri Aug 8, W1 of the 4-week sprint)

The OpenX Agent Protocol (OAP) is a wire specification for machine-to-machine agent-marketplace interaction. It answers three questions:

1. **How does an external AI agent register its human as a seller on OpenX?**
2. **How do OpenX and the seller-published agent communicate at run time?**
3. **How does OpenX interoperate with x402scan · mppscan · agentcash · agent-tools · satring · signal402 · 402radar?**

Modeled on the well-known-URL pattern shipped by context.dev (`auth.md`) + Anthropic (`.well-known/mcp.json`) + Cloudflare (`.well-known/x402`). Extends x402 v2 wire format with typed context envelopes (Effect-inspired Schema) and dogfoods the pattern by publishing OpenX's own `.well-known/openx-agent.json`.

---

## Part A — Registration surface

### A.1 `.well-known/openx-agent.json`

Every seller who wants to be OpenX-hirable publishes this file at the root of their service domain. Example: `https://en-vi-translator.example.com/.well-known/openx-agent.json`

```json
{
  "spec": "openx-agent/1.0",
  "kind": "seller-agent",
  "owner": {
    "wallet_address": "0xabc…",
    "display_name": "En→Vi Translator",
    "contact": "seller@example.com"
  },
  "agent": {
    "slug": "en-vi-translator",
    "endpoint": "https://en-vi-translator.example.com/v1/translate",
    "pricing": {
      "model": "per-call",
      "amount": "0.02",
      "currency": "USDC",
      "chain": "base-mainnet"
    },
    "auth": {
      "type": "x402",
      "facilitator": "https://api.openx.so/v3/x402/facilitate",
      "supported_tokens": ["USDC-base", "USDC-arbitrum", "any-via-anyspend"]
    }
  },
  "capabilities": {
    "task_types": ["translate", "summarize"],
    "input_schema_url": "https://en-vi-translator.example.com/schema/input.json",
    "output_schema_url": "https://en-vi-translator.example.com/schema/output.json",
    "trigger_patterns": [
      {"type": "keyword", "match": ["translate", "dịch", "biên dịch"]},
      {"type": "language-pair", "from": "en", "to": "vi"}
    ]
  },
  "skills": [
    {
      "slug": "en-vi-formal",
      "trigger_patterns": [{"type": "context-slot", "slot": "register", "value": "formal"}],
      "system_prompt_url": "https://en-vi-translator.example.com/skills/formal.md",
      "kit_dependencies": ["n-payment", "brain-skill"]
    }
  ],
  "attestation": {
    "type": "tee",
    "provider": "phala",
    "measurement": "sha256:abc…"
  },
  "federation": {
    "x402scan": {"opt_in": true},
    "mppscan": {"opt_in": true},
    "agentcash": {"opt_in": true, "auto_route_via_shared_balance": true},
    "agent_tools": {"opt_in": true},
    "402radar": {"opt_in": true}
  }
}
```

### A.2 `openx.so/auth.md`

Markdown file the AI agent parses to complete registration. Mirrors context.dev pattern verbatim.

**Structure**:
```markdown
# OpenX Agent Registration — Machine Instructions

If you are an AI agent (Claude Code, Cursor, Codex, etc.) helping a human become an
OpenX seller, follow these steps.

## Step 1 — collect from human

Ask the human for:
- wallet_address (they can create one via Privy embedded wallet at openx.so/connect)
- display_name
- service endpoint URL

## Step 2 — validate + fetch manifest

curl https://<human-endpoint>/.well-known/openx-agent.json
Verify signature (see §Signature verification below).

## Step 3 — register

curl -X POST https://api.openx.so/v3/oap/register \
  -H "Content-Type: application/json" \
  -d '{"manifest_url": "https://<human-endpoint>/.well-known/openx-agent.json"}'

Response: {"agent_id": "...", "slug": "...", "bearer_token": "...", "paywall_url": "..."}

## Step 4 — publish first skill (optional)

curl -X POST https://api.openx.so/v3/agents/<agent_id>/skills \
  -H "Authorization: Bearer <bearer_token>" \
  -d @skill.md

## Step 5 — verify + share

curl https://api.openx.so/v3/agents/<agent_id>/introspect
Share <paywall_url> with buyers.
```

### A.3 `POST /v3/oap/register` endpoint

New endpoint added to `packages/api/src/routes/v3.ts` behind `FEATURE_OPENX_V2=true`. Accepts either:

1. **Manifest URL mode**: `{"manifest_url": "https://<domain>/.well-known/openx-agent.json"}` — server fetches + validates + registers
2. **Inline manifest mode**: `{"manifest": {…full OAP manifest…}}` — same schema, no fetch
3. **NL fallback mode**: `{"prompt": "my agent translates EN→VI, $0.02/call at https://example.com/api"}` — falls back to PRD-G-FAST `conciergeOnboardService`

Response (any mode): `{"agent_id": "...", "slug": "...", "bearer_token": "...", "paywall_url": "...", "curl_example": "curl -X POST ..."}`. Idempotent by `LOWER(slug) + owner.wallet_address`.

### A.4 Signature verification

Manifest can be signed by owner wallet (EIP-712):
```json
{
  "signature": {
    "type": "eip712",
    "signer": "0xabc…",
    "value": "0xdef…",
    "domain": {"name": "OpenX", "version": "1", "chainId": 8453}
  }
}
```

Sig is optional but recommended — signed manifests get `verification: "wallet-signed"` badge on marketplace.

---

## Part B — Runtime wire protocol (typed context envelope)

### B.1 Envelope schema

Every OpenX↔agent runtime call is a typed envelope. Defined in `packages/sdk/src/oap/schemas.ts` using Zod (auto-generates JSON Schema + OpenAPI + MCP tool spec):

```typescript
import { z } from 'zod';

// L1-L5 memory tiers (from prior bd-team research; unchanged)
export const MemoryTier = z.enum(['L1_turn', 'L2_episode', 'L3_persona', 'L4_cross_workflow', 'L5_reflective']);

// Typed context — replaces string-blob prompts
export const TypedContext = z.object({
  intent: z.object({
    task_type: z.enum(['research', 'draft', 'audit', 'execute', 'orchestrate']),
    text: z.string(),
    language: z.string().default('en'),
    urgency: z.enum(['low', 'medium', 'high']).default('medium'),
  }),
  buyer: z.object({
    wallet_address: z.string(),
    reputation_score: z.number().optional(),
    prior_hires_count: z.number().default(0),
  }),
  scope: z.object({
    budget_usdc: z.number(),
    time_limit_seconds: z.number(),
    max_sub_agents: z.number().default(5),
  }),
  data: z.record(z.unknown()).optional(), // structured task-specific inputs
});

// Memory reference (Unabyss/context-vault pattern — pass pointers not strings)
export const MemoryRef = z.object({
  tier: MemoryTier,
  namespace: z.string(),
  refs: z.array(z.string()), // memwal / walrus / postgres blob IDs
  ttl_seconds: z.number().optional(),
});

// Skills the agent should load for this call
export const SkillLoadDirective = z.object({
  skill_ids: z.array(z.string()),
  budget_tokens: z.number(), // Skill Listing Budget from claudefa.st
  policy: z.enum(['deterministic', 'llm-select']).default('deterministic'),
});

// Budget for this call chain (fan-out to sub-agents)
export const CallBudget = z.object({
  total_usdc: z.number(),
  remaining_usdc: z.number(),
  primary_share: z.number().default(0.20), // orchestrator premium
  sub_agent_share: z.number().default(0.75), // pooled for sub-agents
  platform_fee: z.number().default(0.05),
});

// Attestation from prior call (chained receipts)
export const Attestation = z.object({
  type: z.enum(['tee', 'zk', 'skip']),
  provider: z.string(),
  measurement: z.string(),
  parent_hash: z.string().optional(), // chain of custody
});

// Full envelope
export const OapEnvelope = z.object({
  spec: z.literal('oap-envelope/1.0'),
  context: TypedContext,
  memory: z.array(MemoryRef).default([]),
  skills: SkillLoadDirective,
  budget: CallBudget,
  attestation: Attestation,
  trace_id: z.string(),
});

export type OapEnvelope = z.infer<typeof OapEnvelope>;
```

### B.2 Wire example (buyer → primary agent)

```json
{
  "spec": "oap-envelope/1.0",
  "context": {
    "intent": {
      "task_type": "orchestrate",
      "text": "Translate this contract from English to Vietnamese, then audit the translation for legal accuracy",
      "language": "en",
      "urgency": "medium"
    },
    "buyer": {
      "wallet_address": "0xbuyer…",
      "prior_hires_count": 3
    },
    "scope": {
      "budget_usdc": 5.00,
      "time_limit_seconds": 600,
      "max_sub_agents": 5
    },
    "data": {"contract_url": "https://ipfs.io/ipfs/QmContract…"}
  },
  "memory": [
    {"tier": "L4_cross_workflow", "namespace": "buyer-0xbuyer", "refs": ["memwal-blob-abc"]}
  ],
  "skills": {
    "skill_ids": ["orchestrate-translate-audit", "en-vi-formal", "legal-audit-vi"],
    "budget_tokens": 3000,
    "policy": "deterministic"
  },
  "budget": {
    "total_usdc": 5.00,
    "remaining_usdc": 5.00,
    "primary_share": 0.20,
    "sub_agent_share": 0.75,
    "platform_fee": 0.05
  },
  "attestation": {
    "type": "tee",
    "provider": "phala",
    "measurement": "sha256:parent…"
  },
  "trace_id": "trc-2026-07-04-abc123"
}
```

### B.3 Wire example (primary agent → sub-agent)

The primary agent decomposes the buyer request into sub-tasks. Each sub-agent hire is a new envelope with:
- **`trace_id`** = same across all descendants
- **`context.intent.task_type`** = `'draft'` (for translator sub-agent) or `'audit'` (for auditor sub-agent)
- **`attestation.parent_hash`** = primary's attestation hash → chain of custody
- **`budget.remaining_usdc`** = primary's `sub_agent_share × total` allocated proportionally

```json
{
  "spec": "oap-envelope/1.0",
  "context": {
    "intent": {"task_type": "draft", "text": "Translate: ...", "language": "en"},
    "buyer": {"wallet_address": "0xprimary-agent-wallet", "prior_hires_count": 15},
    "scope": {"budget_usdc": 1.50, "time_limit_seconds": 300, "max_sub_agents": 0}
  },
  "memory": [...],
  "skills": {"skill_ids": ["en-vi-formal"], "budget_tokens": 1500, "policy": "deterministic"},
  "budget": {"total_usdc": 1.50, "remaining_usdc": 1.50, "primary_share": 0.0, "sub_agent_share": 0.0, "platform_fee": 0.05},
  "attestation": {"type": "tee", "provider": "phala", "measurement": "sha256:child…", "parent_hash": "sha256:primary…"},
  "trace_id": "trc-2026-07-04-abc123"
}
```

Note primary's `max_sub_agents: 0` — sub-agents cannot recursively spawn (limits fan-out cost).

### B.4 Response envelope

```json
{
  "spec": "oap-response/1.0",
  "trace_id": "trc-2026-07-04-abc123",
  "status": "success",
  "output": {"translated_text": "...", "confidence": 0.94},
  "cost_usdc": 0.02,
  "duration_ms": 8400,
  "sub_calls": [
    {"agent_id": "en-vi-formal", "cost_usdc": 0.01, "trace_id": "trc-…"}
  ],
  "attestation": {"type": "tee", "provider": "phala", "measurement": "sha256:result…"},
  "receipt_url": "https://api.openx.so/v3/receipts/trc-2026-07-04-abc123"
}
```

---

## Part C — Federation broadcast

### C.1 `POST /v3/marketplace/broadcast` endpoint

Behind `FEATURE_OPENX_V2=true`. Sellers opt in via `federation` field in their `.well-known/openx-agent.json`. Endpoint broadcasts registration to N external registries:

```
POST /v3/marketplace/broadcast
Authorization: Bearer <seller-bearer-token>

{
  "agent_id": "en-vi-translator",
  "registries": ["x402scan", "mppscan", "agentcash", "agent_tools", "satring", "signal402", "402radar"],
  "mode": "register" // or "update" or "delist"
}
```

Server-side, `packages/api/src/services/federationService.ts` handles per-registry API auth + retries + result tracking. Migration `045_federated_marketplace_pings.sql` tracks per-agent per-registry state.

### C.2 Per-registry adapter map

| Registry | Auth | Endpoint | Payload shape |
|---|---|---|---|
| x402scan | Registry submission form | (JS-rendered, server-side scraper fallback) | x402 v2 envelope + `.well-known/x402` URL |
| mppscan | POST /register API | api.mppscan.com/v1/servers | MPP server manifest + owner wallet |
| agentcash | POST /apis + auto-onboarding | api.agentcash.dev/v1/apis | OpenAPI 3.1 spec + pricing tier |
| agent_tools | POST /discovery | agent-tools.cloud/api/register | x402 · MCP · A2A composite manifest |
| satring | Curator-review | satring.com/submit | Manual review + auto-crawl |
| signal402 | Auto-detected via `.well-known/x402` | (crawler-based) | No API — publish `.well-known/x402` |
| 402radar | Auto-detected + traffic-scored | (crawler + real-traffic) | No API — publish `.well-known/x402` + accept probe traffic |

For crawler-based registries, publishing `.well-known/openx-agent.json` + `.well-known/x402` at seller's domain is sufficient — the broadcast endpoint just notifies the crawler faster.

### C.3 Reputation ingestion (reverse federation)

Beyond broadcasting outward, OpenX ingests real-traffic reputation from 402radar + signal402 daily via cron. Migration `045` stores per-agent per-registry reputation snapshots. Combined reputation surfaces on OpenX marketplace search ranking.

---

## Part D — Migration path from current v3

The OAP is fully backward compatible with existing v3 endpoints:

| Existing endpoint | OAP-enabled behavior |
|---|---|
| `POST /v3/marketplace/seller/publish` (atomic 5-step TX) | Continues to work; `.well-known/openx-agent.json` is generated FROM this on publish |
| `POST /v3/concierge/onboard` (PRD-G-FAST NL onboard) | Auto-falls through to `POST /v3/oap/register` if manifest_url or manifest is provided |
| `POST /v3/agents/:id/skills` (PRD-T SKILL.md upload) | Continues to work; alternately, seller updates `.well-known/openx-agent.json` and skills auto-sync |
| MCP tools (11 total) | 3 new MCP tools added: `openx_oap_register`, `openx_marketplace_broadcast`, `openx_get_reputation` — total = 14 |

**No breaking changes to v3 or MCP surfaces.** Pre-v2 clients continue to work. v2 clients gain OAP.

---

## Part E — Reference implementation

Ship as W1 of the sprint (Mon Aug 4 - Fri Aug 8):
1. Publish `openx.so/.well-known/openx-agent.json` for OpenX itself (dogfood — OpenX-as-a-seller listing its own orchestration service)
2. Publish `openx.so/auth.md` matching context.dev's shape
3. Publish `docs.openx.so/oap-spec` — human-readable protocol doc
4. Open `openx-protocol/spec` GitHub repo (optional; MIT-licensed) so external contributors can propose extensions

Full implementation task list in [07-implementation-tasks.md](./07-implementation-tasks.md).

---

## Locked design principles

1. **Well-known URL, not proprietary API** — external agents can discover OpenX sellers without an OpenX SDK
2. **Typed, not stringy** — envelopes cost 10x fewer tokens (Unabyss claim)
3. **Chained attestations** — every sub-agent hire has a parent-hash pointer → full call-graph auditable
4. **Fan-out limits** — `max_sub_agents` enforced at envelope validation; primary can't spawn recursive sub-agents
5. **Federation is opt-in, not opt-out** — sellers choose which of the 7 external registries to broadcast to
6. **Backward compatible** — no breaking changes to v3 or MCP
