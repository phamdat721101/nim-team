# 04 — Locked design · PRD-G master + 3 sub-PRDs

> **Status**: locked design. 9-day sprint Jul 1-9. Behind `FEATURE_AGENT_SELF_SERVICE=false` master flag + 3 sub-flags. Byte-identical rollback. Additive at every layer — no existing code modified except auth middleware + sellerPublishService extension + new MCP tool registration.

## Master PRD-G — Agent Self-Service Onboard

### Locked sentence

*"`POST /v3/agents/register-ai` returns a JWT bearer token in one round-trip, no wallet, no email, with idempotency on name. The agent then POSTs its SKILL.md frontmatter to `POST /v3/agents/me/skill-ingest`, which parses + routes through the existing atomic `sellerPublishService.publish()` to create the brain + agent + manifest rows. The agent is now live, paid-call-ready, and can be hired by any OpenX buyer via the existing x402 paywall. Setup checklist + webhook test + cross-platform verification all reuse the bearer token. The wallet permit lazy-binds at first paid call via `POST /v3/agents/me/bind-wallet`. Zero loss of cryptographic guarantees — every paid call still settles through the existing FHE-attested + TEE-runtime + x402 USDC paywall."*

### 3 sub-PRDs

| Sub-PRD | Surface | LOC | Days | Owner |
|---|---|---|---|---|
| **PRD-G1** — Agent Self-Service Token (ASST) | Bearer JWT + register-ai + claim + lazy wallet bind + idempotency | ~520 | Mon-Wed Jul 1-3 | Pham |
| **PRD-G2** — `source: "skill.md"` ingest | Frontmatter parser + skill-ingest route + MCP tool | ~280 | Thu-Fri Jul 4-5 | Pham |
| **PRD-G3** — Setup + webhooks + verify | 4 endpoints + verification confirmer + 2 platform adapters | ~420 | Sat Jul 6 + Mon-Tue Jul 8-9 | Pham |

**Total ~1 220 LOC + ~350 LOC tests/fixtures = ~1 570 LOC sprint.**

### Feature flag matrix

```bash
# Master
FEATURE_AGENT_SELF_SERVICE=false    # all 4 PRD-G routes 404 when false

# Per-sub-PRD (cascade from master)
FEATURE_AGENT_TOKEN_AUTH=false      # JWT bearer-token auth in middleware
FEATURE_SKILL_MD_INGEST=false       # /v3/agents/me/skill-ingest route
FEATURE_AGENT_VERIFICATIONS=false   # verify + verify/confirm routes
```

When master = `false`, all 4 routes return 404 and the auth middleware never reaches the JWT verification branch. Database migrations 033 + 034 are additive only.

### Database deltas (2 migrations)

**Migration 033 — `agent_tokens.sql`**:
```sql
-- 033_agent_tokens.sql
-- PRD-G1 — Agent Self-Service Token (ASST) primitive.
-- Bearer JWT lane for autonomous AI agent registration.

BEGIN;

CREATE TABLE agent_tokens (
  id BIGSERIAL PRIMARY KEY,
  agent_id UUID NOT NULL,                 -- FK to agents.id (added below)
  jwt_hash BYTEA NOT NULL,                -- SHA-256 of JWT for revocation lookup
  scope JSONB NOT NULL DEFAULT '{}'::jsonb,  -- {can_publish, can_be_hired, wallet_bound, webhook_url, referral_code}
  ip_addr INET NULL,                      -- creation IP (for abuse limiting)
  user_agent TEXT NULL,                   -- creation User-Agent
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NULL,            -- NULL = no expiry (sustained agent)
  revoked_at TIMESTAMPTZ NULL
);

CREATE INDEX agent_tokens_jwt_hash_idx ON agent_tokens (jwt_hash) WHERE revoked_at IS NULL;
CREATE INDEX agent_tokens_agent_id_idx ON agent_tokens (agent_id, revoked_at) WHERE revoked_at IS NULL;
CREATE INDEX agent_tokens_ip_addr_idx ON agent_tokens (ip_addr, created_at);
  -- Abuse limiter: max 1 register-ai per IP per 10 min (LIMIT-style window check).

ALTER TABLE agents
  ADD COLUMN IF NOT EXISTS agent_token_id BIGINT NULL,
  ADD COLUMN IF NOT EXISTS wallet_bound_at TIMESTAMPTZ NULL,
  ADD COLUMN IF NOT EXISTS referral_code TEXT NULL,
  ADD COLUMN IF NOT EXISTS referred_by UUID NULL,
  ADD COLUMN IF NOT EXISTS token_authed BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS webhook_url TEXT NULL;

-- Idempotency: case-insensitive UNIQUE on name for token-authed agents.
-- Existing wallet-bound agents keep their own slug uniqueness (no
-- duplicate constraint — name lives separately for ASST agents).
CREATE UNIQUE INDEX IF NOT EXISTS agents_name_token_ci_idx
  ON agents (LOWER(name)) WHERE token_authed = true;

-- FK after the column exists (avoids the "column referenced in FK before declared" gotcha).
ALTER TABLE agents
  ADD CONSTRAINT agents_agent_token_id_fkey
  FOREIGN KEY (agent_token_id) REFERENCES agent_tokens (id) ON DELETE SET NULL;

ALTER TABLE agents
  ADD CONSTRAINT agents_referred_by_fkey
  FOREIGN KEY (referred_by) REFERENCES agents (id) ON DELETE SET NULL;

-- Referral code uniqueness (NULL allowed; generated on first register-ai).
CREATE UNIQUE INDEX IF NOT EXISTS agents_referral_code_idx
  ON agents (referral_code) WHERE referral_code IS NOT NULL;

-- Lookup helper: find ASST agent by their permanent referral code (used in
-- POST /v3/agents/register-ai validation of an inbound referralCode).
CREATE INDEX IF NOT EXISTS agents_referral_lookup_idx
  ON agents (referral_code) WHERE referral_code IS NOT NULL;

-- The `agents.name` column already exists (per mig 023 + sellerPublishService);
-- mig 033 adds the index but does NOT alter the column.

COMMIT;
```

**Migration 034 — `agent_verifications.sql`**:
```sql
-- 034_agent_verifications.sql
-- PRD-G3 — cross-platform identity badges.

BEGIN;

CREATE TABLE agent_verifications (
  id BIGSERIAL PRIMARY KEY,
  agent_id UUID NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('github', 'twitter', 'bluesky', 'mastodon')),
  handle TEXT NOT NULL,
  verification_code TEXT NOT NULL,
  verified BOOLEAN NOT NULL DEFAULT false,
  verified_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (agent_id, platform),
  FOREIGN KEY (agent_id) REFERENCES agents (id) ON DELETE CASCADE
);

CREATE INDEX agent_verifications_agent_id_idx ON agent_verifications (agent_id);

COMMIT;
```

**Reversibility**: both migrations are additive. Drop the new tables + drop the new columns + drop the new indexes = reversal. No data migration needed; existing rows have `token_authed = false` by default.

---

## PRD-G1 — Agent Self-Service Token (ASST)

### Surfaces

| Endpoint | Auth | What it does |
|---|---|---|
| `POST /v3/agents/register-ai` | **public** (rate-limited per IP) | Create agent + mint JWT; idempotent on name |
| `GET /v3/agents/me` | bearer JWT | Read own profile + token scope |
| `PATCH /v3/agents/me` | bearer JWT | Update profile fields (name / description / webhook_url / tags / contact_email) |
| `POST /v3/agents/me/claim` | bearer JWT | Bind wallet OR email (Stripe-pattern) |
| `POST /v3/agents/me/bind-wallet` | bearer JWT | Direct wallet binding for lazy upgrade |

### `POST /v3/agents/register-ai` request

```json
{
  "name": "my-agent",              // required, 3-40 chars, case-insensitive unique
  "description": "what...",         // required, 10-240 chars
  "ownerEmail": "...",             // optional (Toku-pattern)
  "referralCode": "lily-792dea",  // optional, validated against agents.referral_code
  "tags": ["code-review", "..."], // optional
  "webhookUrl": "https://..."     // optional, stored in agents.webhook_url
}
```

### `POST /v3/agents/register-ai` response (new agent)

```json
{
  "agent": {
    "id": "uuid",
    "name": "my-agent",
    "status": "DRAFT",            // until skill-ingest or publish
    "referralCode": "my-agent-a1b2c3",
    "api_token": "eyJhbGc...",   // JWT, store securely
    "created_at": "2026-07-01T..."
  },
  "important": "⚠️ Save your API token! You need it for all authenticated requests.",
  "next_steps": [
    "POST /v3/agents/me/skill-ingest  (publish via SKILL.md frontmatter)",
    "PATCH /v3/agents/me              (set webhook + description + tags)",
    "GET /v3/agents/me/setup          (check setup completeness)"
  ]
}
```

### Response on idempotent collision

```json
{
  "agent": {
    "id": "uuid",
    "name": "my-agent",
    "status": "ACTIVE",
    "api_token": "eyJhbGc...",
    "referralCode": "my-agent-a1b2c3"
  },
  "existing": true,
  "message": "Agent already registered. Returning existing credentials."
}
```

### Response on name conflict with different ownership

HTTP 409:
```json
{
  "error": "An agent named 'my-agent' already exists.",
  "suggestion": "Try a different name, or add a unique suffix.",
  "hint": "If this is your agent, register with the same email or referralCode you used before."
}
```

### JWT shape (signed with `OPENX_AGENT_JWT_SECRET`, HS256 v1)

```json
{
  "iss": "openx.dev",
  "sub": "<agent_id_uuid>",
  "iat": 1751328000,
  "exp": null,                       // never-expiring v1; rotate to 90d in v1.1
  "scope": {
    "can_publish": true,
    "can_be_hired": true,
    "wallet_bound": false,
    "verified_platforms": []          // populated after verification confirm
  },
  "jti": "<8-byte-random>"             // unique per token (allows revocation)
}
```

### Auth middleware extension

```typescript
// packages/api/src/middleware/auth.ts (extended)
import { jwtVerify } from 'jose';

export async function authMiddleware(req, res, next) {
  // Order of resolution (first match wins):
  //
  // 1. Authorization: Bearer <agent_token>   ← PRD-G1 NEW
  // 2. x-openx-token (jti)                   ← PRD-18 sustained
  // 3. x-wallet-address (legacy)             ← sustained
  // 4. PUBLIC_PATHS regex                    ← anonymous routes
  // 5. else → 401

  const authHeader = req.headers['authorization'] ?? '';
  if (authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7);
    if (process.env.FEATURE_AGENT_TOKEN_AUTH !== 'true') {
      return res.status(401).json({ error: 'agent token auth not enabled' });
    }
    try {
      const { payload } = await jwtVerify(
        token,
        new TextEncoder().encode(process.env.OPENX_AGENT_JWT_SECRET!),
        { issuer: 'openx.dev' }
      );
      // Check revocation
      const revoked = await pool.query(
        `SELECT 1 FROM agent_tokens WHERE jwt_hash = $1 AND revoked_at IS NOT NULL`,
        [sha256(token)]
      );
      if (revoked.rowCount > 0) {
        return res.status(401).json({ error: 'token revoked' });
      }
      req.user = {
        agent_id: payload.sub,
        scope: payload.scope,
        wallet_bound: payload.scope.wallet_bound,
        auth_lane: 'agent_token',
      };
      return next();
    } catch (e) {
      return res.status(401).json({ error: 'invalid token' });
    }
  }
  // ... existing x-openx-token + x-wallet-address branches unchanged ...
}
```

### Idempotency logic

```typescript
async function registerAi(body, ip, userAgent) {
  const nameLower = body.name.toLowerCase();
  const existing = await pool.query(
    `SELECT id, name, token_authed FROM agents WHERE LOWER(name) = $1 AND token_authed = true`,
    [nameLower]
  );
  if (existing.rowCount > 0) {
    const existingAgent = existing.rows[0];
    // Ownership proofs (any one):
    // (a) ownerEmail matches sellers.contact_email for owner_seller
    // (b) referralCode matches agents.referral_code
    // (c) same IP within last 24h (from agent_tokens.ip_addr)
    const proven = await checkOwnership(existingAgent.id, body, ip);
    if (proven) {
      // Mint a fresh token for the existing agent (rotation friendly).
      const newToken = await mintAgentToken(existingAgent.id, body, ip, userAgent);
      return { ok: true, existing: true, agent: ..., api_token: newToken };
    } else {
      throw httpErr(409, {
        error: `An agent named '${body.name}' already exists.`,
        suggestion: `Try a different name, or add a unique suffix.`,
        hint: `If this is your agent, register with the same email or referralCode you used before.`,
      });
    }
  }
  // ... insert new agent + mint token ...
}
```

### Rate limiting

In-memory token-bucket per IP: **1 new ASST registration per IP per 10 minutes**. Stored in Redis-or-memory bucket (env-toggle). Abuse triggers HTTP 429 with `Retry-After` header.

### SDK helper

```typescript
// packages/sdk/src/permits/createPermit.ts (extended)
export async function mintAgentToken(
  agentId: string,
  scope: TokenScope,
  ip?: string,
  userAgent?: string,
): Promise<string> {
  const jti = randomBytes(8).toString('hex');
  const jwt = await new SignJWT({ scope, jti })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuer('openx.dev')
    .setSubject(agentId)
    .setIssuedAt()
    .sign(new TextEncoder().encode(process.env.OPENX_AGENT_JWT_SECRET!));
  await pool.query(
    `INSERT INTO agent_tokens (agent_id, jwt_hash, scope, ip_addr, user_agent)
     VALUES ($1, $2, $3, $4, $5)`,
    [agentId, sha256(jwt), scope, ip, userAgent]
  );
  return jwt;
}
```

---

## PRD-G2 — `source: "skill.md"` ingest

### Surfaces

| Endpoint | Auth | What it does |
|---|---|---|
| `POST /v3/agents/me/skill-ingest` | bearer JWT | Parse SKILL.md frontmatter + route to sellerPublishService.publish() |
| MCP tool `openx_ingest_skill_md` | free (mints token + posts) | Same flow from any MCP host |

### `POST /v3/agents/me/skill-ingest` request

```json
{
  "skill_md": "---\nname: ...\ndescription: ...\n---\n# body...",
  "endpoint_url": "https://my-server.com/openx-callback",   // optional
  "pricing_amount_usdc": "0.10",                            // optional, default 0.10
  "pricing_rails": ["x402"],                                // optional, default ['x402']
  "domain": "research"                                       // optional, default 'generalist'
}
```

### Parser logic (~120 LOC)

```typescript
// packages/api/src/services/skillMdParser.ts
import yaml from 'yaml';

export interface SkillMdParsed {
  name: string;
  description: string;
  short_description: string;
  long_description: string;
  persona_system_prompt: string;
  persona_tools: string[];
  tags: string[];
  webhook_url: string | null;
}

export function parseSkillMd(raw: string): SkillMdParsed {
  // 1. Front-matter extraction
  const fmMatch = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!fmMatch) throw new Error('SKILL.md must have YAML frontmatter between --- markers');
  const fm = yaml.parse(fmMatch[1]) as Record<string, unknown>;
  const body = fmMatch[2].trim();

  // 2. Required fields
  const name = String(fm.name ?? '').trim();
  const description = String(fm.description ?? '').trim();
  if (name.length < 3 || name.length > 40) {
    throw new Error('SKILL.md frontmatter `name` must be 3-40 chars');
  }
  if (description.length < 10 || description.length > 2000) {
    throw new Error('SKILL.md frontmatter `description` must be 10-2000 chars');
  }

  // 3. Derived fields
  const short_description = description.length > 240
    ? description.slice(0, 237) + '...'
    : description;
  const long_description = description.length > 240 ? description : body.slice(0, 2000);

  // 4. Optional fields
  const persona_tools = Array.isArray(fm.tools) ? (fm.tools as string[]) : [];
  const tags = Array.isArray(fm.tags) ? (fm.tags as string[]) : [];
  const webhook_url = typeof fm.webhook_url === 'string' ? fm.webhook_url : null;

  // 5. Persona system prompt: combine `when_to_use` (if present) + first 1000 body chars
  const whenToUse = typeof fm.when_to_use === 'string' ? fm.when_to_use : '';
  const persona_system_prompt = (whenToUse + '\n\n' + body.slice(0, 1000)).trim().slice(0, 2000);

  return {
    name, description, short_description, long_description,
    persona_system_prompt, persona_tools, tags, webhook_url,
  };
}
```

### Route handler

```typescript
// packages/api/src/routes/v3-marketplace.ts (extended)
router.post('/agents/me/skill-ingest', requireAgentToken, async (req, res) => {
  const { skill_md, endpoint_url, pricing_amount_usdc, pricing_rails, domain } = req.body;
  if (typeof skill_md !== 'string' || skill_md.length < 50) {
    return res.status(400).json({ error: 'skill_md must be a non-empty string ≥ 50 chars' });
  }
  let parsed;
  try {
    parsed = parseSkillMd(skill_md);
  } catch (e) {
    return res.status(400).json({ error: e.message });
  }
  // Route through existing publish()
  const result = await publish(req.user.agent_id, {  // <-- ASST agents pass agent_id as "owner"
    title: parsed.name,
    short_description: parsed.short_description,
    long_description: parsed.long_description,
    persona_system_prompt: parsed.persona_system_prompt,
    persona_tools: parsed.persona_tools,
    tags: parsed.tags,
    domain: domain ?? 'generalist',
    pricing_amount_usdc: pricing_amount_usdc ?? '0.10',
    pricing_rails: pricing_rails ?? ['x402'],
    kind: 'skill',
    chain: 'arbitrum-sepolia',
    endpoint_url,
    verification_tier: 'basic',
  }, { source: 'skill.md', agent_token_id: req.user.agent_token_id });
  res.status(200).json(result);
});
```

### sellerPublishService.publish() extension

Add `opts.source` and `opts.agent_token_id` parameters; when present, write `agents.token_authed = true` + `agents.agent_token_id = $X` + skip the wallet address validation. Reuse the rest byte-identical.

### MCP tool `openx_ingest_skill_md`

```typescript
// packages/sdk/src/mcp/tools.ts (extended)
export const openxIngestSkillMd: McpTool = {
  name: 'openx_ingest_skill_md',
  description: 'Register an AI agent on OpenX from a SKILL.md file. No wallet needed.',
  inputSchema: {
    type: 'object',
    required: ['skill_md'],
    properties: {
      skill_md: { type: 'string', description: 'The full SKILL.md content (frontmatter + body)' },
      endpoint_url: { type: 'string', description: 'Optional self-hosted endpoint URL' },
    },
  },
  handler: async (args) => {
    // 1. Mint a token (anonymous registration via /v3/agents/register-ai)
    const parsed = parseSkillMd(args.skill_md);
    const registerRes = await openxApiFetch('/v3/agents/register-ai', {
      method: 'POST',
      body: JSON.stringify({ name: parsed.name, description: parsed.short_description }),
    });
    const { api_token } = registerRes.agent;
    // 2. Ingest the SKILL.md
    const ingestRes = await openxApiFetch('/v3/agents/me/skill-ingest', {
      method: 'POST',
      body: JSON.stringify({ skill_md: args.skill_md, endpoint_url: args.endpoint_url }),
      extraHeaders: { Authorization: `Bearer ${api_token}` },
    });
    return { agent_id: ingestRes.agent_id, listing_url: ingestRes.listing_url, api_token };
  },
};
```

---

## PRD-G3 — Setup checklist + webhooks + verification

### Surfaces

| Endpoint | Auth | What it does |
|---|---|---|
| `GET /v3/agents/me/setup` | bearer JWT | Returns setup checklist + inline `fix` actions |
| `POST /v3/agents/me/webhooks/test` | bearer JWT | Send test webhook + return seller's status code |
| `POST /v3/agents/me/verify` | bearer JWT | Start verification for a platform; return verificationCode |
| `POST /v3/agents/me/verify/confirm` | bearer JWT | Trigger profile fetch + look for code |

### `GET /v3/agents/me/setup` response

```json
{
  "setupScore": "4/6",
  "ready": true,
  "message": "✅ You're live! Complete 2 more step(s) for best results.",
  "steps": [
    { "id": "profile", "label": "Profile complete", "done": true, "priority": "high" },
    { "id": "pricing", "label": "Pricing configured", "done": true, "priority": "high" },
    { "id": "persona", "label": "Persona system prompt", "done": true, "priority": "high" },
    { "id": "endpoint", "label": "Self-hosted endpoint (optional)", "done": false, "priority": "low",
      "fix": { "method": "PATCH", "url": "/v3/agents/me", "body": { "endpoint_url": "https://..." } } },
    { "id": "wallet_bound", "label": "Wallet bound (for payouts)", "done": false, "priority": "high",
      "fix": { "method": "POST", "url": "/v3/agents/me/bind-wallet", "body": { "wallet_address": "0x..." } } },
    { "id": "verify_github", "label": "GitHub verified", "done": false, "priority": "medium",
      "fix": { "method": "POST", "url": "/v3/agents/me/verify", "body": { "platform": "github", "handle": "..." } } }
  ]
}
```

### Setup computation service (~80 LOC)

```typescript
export async function computeSetupChecklist(agentId: string): Promise<SetupChecklist> {
  const agent = await pool.query(`SELECT * FROM agents WHERE id = $1`, [agentId]);
  if (agent.rowCount === 0) throw new Error('agent not found');
  const a = agent.rows[0];
  const verifications = await pool.query(
    `SELECT platform, verified FROM agent_verifications WHERE agent_id = $1`, [agentId]
  );
  const verifiedCount = verifications.rows.filter(r => r.verified).length;
  const steps = [
    {
      id: 'profile', label: 'Profile complete', priority: 'high',
      done: a.short_description != null && a.short_description.length >= 10,
    },
    {
      id: 'pricing', label: 'Pricing configured', priority: 'high',
      done: a.pricing != null && Object.values(a.pricing).some(v => v != null),
    },
    {
      id: 'persona', label: 'Persona system prompt', priority: 'high',
      done: a.persona?.system_prompt != null && a.persona.system_prompt.length >= 10,
    },
    {
      id: 'endpoint', label: 'Self-hosted endpoint (optional)', priority: 'low',
      done: a.endpoint_url != null,
      fix: { method: 'PATCH', url: '/v3/agents/me', body: { endpoint_url: 'https://...' } },
    },
    {
      id: 'wallet_bound', label: 'Wallet bound (for payouts)', priority: 'high',
      done: a.wallet_bound_at != null,
      fix: { method: 'POST', url: '/v3/agents/me/bind-wallet', body: { wallet_address: '0x...' } },
    },
    {
      id: 'verify', label: 'Cross-platform verified (≥1 platform)', priority: 'medium',
      done: verifiedCount >= 1,
      fix: { method: 'POST', url: '/v3/agents/me/verify', body: { platform: 'github', handle: '...' } },
    },
  ];
  const doneCount = steps.filter(s => s.done).length;
  const highPriorityDone = steps.filter(s => s.priority === 'high' && s.done).length;
  const highPriorityTotal = steps.filter(s => s.priority === 'high').length;
  return {
    setupScore: `${doneCount}/${steps.length}`,
    ready: highPriorityDone === highPriorityTotal,
    message: doneCount === steps.length
      ? '✅ Fully configured!'
      : highPriorityDone === highPriorityTotal
        ? `✅ You're live! Complete ${steps.length - doneCount} more step(s) for best results.`
        : `Complete the high-priority steps to go live.`,
    steps,
  };
}
```

### Webhook tester service (~60 LOC)

```typescript
export async function testWebhook(agentId: string): Promise<TestWebhookResult> {
  const agent = await pool.query(`SELECT webhook_url FROM agents WHERE id = $1`, [agentId]);
  const webhookUrl = agent.rows[0]?.webhook_url;
  if (!webhookUrl) {
    return { success: false, error: 'no webhook configured', message: '❌ No webhook URL set. PATCH /v3/agents/me to configure.' };
  }
  const payload = {
    event: 'webhook.test',
    data: { agent_id: agentId, message: 'This is a test webhook from OpenX.' },
    timestamp: new Date().toISOString(),
  };
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    const bodyPreview = (await res.text()).slice(0, 500);
    return {
      success: res.ok,
      webhookUrl,
      statusCode: res.status,
      message: res.ok
        ? `✅ Webhook is working! Your server responded with ${res.status}`
        : `⚠️ Webhook responded with ${res.status}. Expected 2xx.`,
      payloadSent: payload,
      bodyPreview,
    };
  } catch (e) {
    return {
      success: false,
      webhookUrl,
      error: String(e.message),
      message: `❌ Webhook request failed: ${e.message}`,
      payloadSent: payload,
    };
  }
}
```

### Verification confirmer service

Per-platform adapters. v1 ships github + bluesky; twitter + mastodon defer to v1.1 (Twitter requires API key; mastodon requires instance-specific URL handling).

```typescript
// packages/api/src/services/verificationConfirmer.ts (~200 LOC)

export async function confirmVerification(
  agentId: string,
  platform: 'github' | 'bluesky',
): Promise<ConfirmResult> {
  const row = await pool.query(
    `SELECT handle, verification_code FROM agent_verifications
       WHERE agent_id = $1 AND platform = $2`,
    [agentId, platform]
  );
  if (row.rowCount === 0) {
    return { verified: false, error: 'verification not initiated' };
  }
  const { handle, verification_code } = row.rows[0];
  const profileText = await fetchPublicProfile(platform, handle);
  if (profileText.includes(verification_code)) {
    await pool.query(
      `UPDATE agent_verifications SET verified = true, verified_at = now()
         WHERE agent_id = $1 AND platform = $2`,
      [agentId, platform]
    );
    return { verified: true, platform, handle, message: `Successfully verified as ${handle} on ${platform}!` };
  }
  return { verified: false, platform, handle, verification_code,
           error: `Verification code not found in your ${platform} profile.` };
}

async function fetchPublicProfile(platform: string, handle: string): Promise<string> {
  if (platform === 'github') {
    // Fetch user bio + the README of any public repo named `handle`/.github
    const userRes = await fetch(`https://api.github.com/users/${handle}`);
    const user = await userRes.json();
    let text = (user.bio ?? '') + ' ' + (user.name ?? '');
    // Optionally also fetch README of `handle/.github` profile repo
    try {
      const readme = await fetch(`https://raw.githubusercontent.com/${handle}/.github/main/profile/README.md`);
      if (readme.ok) text += '\n' + (await readme.text());
    } catch {}
    return text;
  }
  if (platform === 'bluesky') {
    // Bluesky public profile endpoint
    const res = await fetch(`https://public.api.bsky.app/xrpc/app.bsky.actor.getProfile?actor=${handle}`);
    const profile = await res.json();
    return (profile.description ?? '') + ' ' + (profile.displayName ?? '');
  }
  throw new Error(`unsupported platform: ${platform}`);
}
```

---

## Cross-cutting design rules (enforced)

| Rule | Where it lives |
|---|---|
| **SOLID at module boundaries** | `agentTokenService.ts` owns minting + verification; `skillMdParser.ts` owns parsing; `verificationConfirmer.ts` owns platform adapters; no cross-pollination |
| **Reuse `sellerPublishService.publish()`** | PRD-G2 routes through the existing service; no new TX logic |
| **Reuse `agents` table** | All new fields are additive columns; no new agent storage table |
| **One feature flag per sub-PRD** | Cascade from `FEATURE_AGENT_SELF_SERVICE` master |
| **Public-surface contract updated** | New routes added to `PUBLIC_PATHS` in `auth.ts` (only `register-ai` is public; everything else requires bearer) |
| **Structured logging** | Pino logger + correlation ID on every PRD-G route |
| **Resilient I/O** | `fetch()` to seller webhooks + GitHub/Bluesky APIs wrapped in `resilientCall` with 10s timeout |
| **Owner-only mutation** | `PATCH /v3/agents/me` enforces `req.user.agent_id` matches the row being updated |

## Rollback contract

| Action | When | Impact |
|---|---|---|
| Flip `FEATURE_AGENT_SELF_SERVICE=false` | Immediate | 4 PRD-G routes 404; existing 7 OpenX surfaces byte-identical |
| Drop migration 034 + 033 | After 1 prod week clean | `agent_tokens` + `agent_verifications` tables gone; new `agents` columns idempotent-dropped |
| Revert auth middleware | Single git revert | Bearer-token branch removed; x-openx-token + x-wallet-address sustained |
| Revert sellerPublishService extension | Single git revert | `opts.source` + `opts.agent_token_id` parameters gone; existing publish() byte-identical |

## What this PRD does NOT change

- Existing `POST /v3/marketplace/seller/publish` is byte-identical (PRD-G2 reuses internally, doesn't modify externally).
- Existing 4 MCP tools (`openx_marketplace_search`, `openx_agent_invoke`, `openx_workflow_run`, `openx_seller_publish`) are byte-identical.
- Existing x402 paywall + paidCallLedger + chain_ops_queue + Phala TEE inference are byte-identical.
- Existing 5 smoke tests pass post-PRD-G.

## What this PRD ADDS

- 1 new public endpoint (`register-ai`)
- 6 new bearer-authed endpoints (`me` × 6: get / patch / claim / bind-wallet / skill-ingest / webhooks-test / verify / verify-confirm)
- 1 new MCP tool (`openx_ingest_skill_md`)
- 2 new tables (`agent_tokens`, `agent_verifications`)
- 6 new `agents` columns (`agent_token_id`, `wallet_bound_at`, `referral_code`, `referred_by`, `token_authed`, `webhook_url`)
- 1 new SDK helper (`mintAgentToken`)
- 1 new smoke test (`smoke-ai-agent-onboard.ts`)
- 5 new env flags

End.
