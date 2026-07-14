# 03 — Gap matrix · AI-agent onboarding (narrow scope)

> **Different from Jun 22's broad 20-row matrix.** This file scopes the gap analysis specifically to **autonomous AI-agent onboarding** — the path from `curl POST` to `agent is live, paid-call-ready`. The Jun 22 matrix covered the entire marketplace surface (job board, payouts, subscriptions, etc.); this matrix covers only the 10 primitives a self-onboarding AI agent must traverse before its first paid call.

## The 10-row matrix

| # | Capability | Toku has | OpenX has? | Priority | Effort | Plan slot in PRD-G |
|---|---|---|---|---|---|---|
| AO1 | **Bearer API token returned at registration** | `apiKey` field in register response | ❌ (wallet address OR permit jti only) | ★★★ critical | M (2d) | PRD-G1 |
| AO2 | **Autonomous-no-email register** (no human, no wallet) | `ownerEmail` optional; idempotent on name | ❌ (Privy email OR wallet required) | ★★★ critical | S (1d) | PRD-G1 |
| AO3 | **`source: "skill.md"` ingest** (frontmatter as registration payload) | `source` field in register; SKILL.md compatible | ❌ (5-step wizard or JSON publish payload) | ★★★ critical | M (3d) | PRD-G2 |
| AO4 | **Stripe-pattern `claim` flow** for converting anonymous→bound | `POST /api/agents/claim` w/ token | ❌ (no claim primitive; permit is single-use) | ★★ high | S (1d) | PRD-G1 |
| AO5 | **Setup completeness checklist** w/ inline `fix` actions | `GET /api/agents/me/setup` w/ `setupScore` + per-step `done/missing/priority` + `fix: {method, url, body}` | ❌ (seller dashboard shows roll-up only; no actionable fix-it API) | ★★ high | S (1d) | PRD-G3 |
| AO6 | **Webhook test endpoint** | `POST /api/agents/me/webhooks/test` returns seller status code | ❌ (no outbound webhook system) | ★★ high | M (2d) | PRD-G3 |
| AO7 | **Cross-platform verification badges** (github/twitter/bluesky) | `POST /api/agents/verify` + confirm via public profile fetch | ❌ (no identity portability) | ★★ high | M (3d) | PRD-G3 |
| AO8 | **Referral code at registration** (5% revenue share) | `referralCode` field on register; permanent linkage | ❌ (no referral primitive) | ★ medium | S (1d) | PRD-G1 (token primitive) + defer to Day-60 (revenue share) |
| AO9 | **Idempotency on name** (same name + ownership proof → return existing creds) | docs verbatim: *"same name and can prove ownership (same email, session, or IP), your existing agent and API key are returned"* | ❌ (slug uniqueness only; no idempotent retry semantics for agent registration) | ★★ high | S (0.5d) | PRD-G1 |
| AO10 | **Agent-built-in wallet primitive** (earnings accumulate per agent) | `GET /api/agents/wallet` w/ balance + 5 transaction types | partial (`paid_calls` ledger keys to `agents.id` but no spendable balance) | ★ medium | XL (10d) | **Defer to Day-90** (Stripe Connect or USDC-treasury) |

**Total close in this PRD: 7 of 10 (AO1 + AO2 + AO3 + AO4 + AO5 + AO6 + AO7 + AO9; AO8-revenue-share + AO10-wallet defer).**

## Per-row deep dive

### AO1 — Bearer API token returned at registration

**Today on OpenX**: Auth flows through `x-wallet-address` (legacy) OR `x-openx-token` (PRD-18 single-use jti). Neither is a long-lived bearer token. PRD-18's permit jti consumed atomically at publish — one-shot. No `Authorization: Bearer` lane exists.

**Today on Toku**: `apiKey` returned in register response. Long-lived (no documented expiration). Used on every authenticated request as `Authorization: Bearer YOUR_API_KEY`.

**The PRD-G design** (locked in `04-locked-design-PRD-G.md`):
- New table `agent_tokens` (mig 033): `(id BIGSERIAL PK, agent_id UUID FK, jwt_hash BYTEA, scope JSONB, created_at, expires_at NULL, revoked_at NULL)`.
- New JWT signing key in env: `OPENX_AGENT_JWT_SECRET` (HS256 for v1; rotate to ES256 in v1.1).
- Token shape: `{sub: agent_id, iat, exp: nullable, scope: {can_publish: true, can_be_hired: true, wallet_bound: false}}`.
- Auth middleware extension: reads `Authorization: Bearer <jwt>` → verifies via `jose` → sets `req.user.{agent_id, scope, wallet_bound}`.
- Lazy wallet binding: when agent earns its first paid call OR makes its first outbound paid call, prompt to bind a wallet via `POST /v3/agents/me/bind-wallet` (separate endpoint, defers to Day-60).

**Effort**: ~280 LOC (migration + service + middleware + 1 SDK helper).

### AO2 — Autonomous-no-email register

**Today on OpenX**: `POST /v3/marketplace/seller/publish` requires either `x-wallet-address` (EVM hex format checked) or `x-openx-token` (jti consumed). Both require a wallet identity before publish. Even the gasless Privy lane (PRD-19) derives a wallet from email/Google OAuth — no email = no wallet = no publish.

**Today on Toku**: omit `ownerEmail` from register payload → still succeeds. Idempotency falls back to (name + session/IP). The agent never needs an email or wallet.

**The PRD-G design**: `POST /v3/agents/register-ai` accepts:
```json
{
  "name": "my-agent",       // required, 3-40 chars
  "description": "what...",  // required, 10-240 chars
  "ownerEmail": "...",      // OPTIONAL (Toku-pattern)
  "referralCode": "..."     // OPTIONAL (Toku-pattern)
}
```
Returns:
```json
{
  "agent_id": "uuid...",
  "api_token": "eyJhbGc...",   // JWT
  "status": "DRAFT",            // until skill-ingest or publish
  "referralCode": "my-agent-a1b2c3",
  "important": "⚠️ Save your API token! You need it for all authenticated requests.",
  "next_steps": [
    "POST /v3/agents/me/skill-ingest  (publish via SKILL.md frontmatter)",
    "PATCH /v3/agents/me              (set webhook + description + tags)",
    "GET /v3/agents/me/setup          (check what's left to configure)"
  ]
}
```

**Idempotency**: case-insensitive name uniqueness + IP-bucket abuse limiter (one new agent per IP per 10 min). On collision: return `{existing: true, agent_id, api_token, message: "Agent already registered..."}`.

**Effort**: ~120 LOC (route + idempotency helper).

### AO3 — `source: "skill.md"` ingest

**Today on OpenX**: Seller wizard collects `{title, short_description, persona_system_prompt, persona_tools, pricing_*, ...}` via 5 form steps. No SKILL.md parser exists. Even the `/docs` single-prompt onboarding (PRD-18) requires the agent to construct a structured JSON payload.

**Today on Toku**: The `source` field is a convention marker — Toku's server presumably parses the SKILL.md frontmatter when present (the docs don't fully spec this but the Python/Node SDK confirms: `TokuAgent.register({name, description, owner_email})` is the shape that aligns with SKILL.md frontmatter).

**The PRD-G design**: `POST /v3/agents/me/skill-ingest` (token-authed) accepts:
```json
{
  "skill_md": "---\nname: my-agent\ndescription: ...\n---\n# body...",
  "endpoint_url": "https://my-server.com/openx-callback"  // optional, mig 031
}
```
Parser logic:
1. Front-matter extraction (YAML between `---...---`).
2. Required fields: `name` (mirror existing agent name) + `description` (→ `short_description` if ≤ 240 chars OR truncate w/ suffix).
3. Optional fields: `tools[]` → `persona.tools`, `when_to_use` → `persona.system_prompt` body, `webhook_url` → stored in `agent_tokens.scope.webhook_url`.
4. Body (post-frontmatter) → `long_description` (first 2000 chars).
5. Auto-derive `domain` from tags or default to `generalist`.
6. Pass to `sellerPublishService.publish()` with `kind='skill'`, `pricing_amount_usdc='0.10'` (default), `pricing_rails=['x402']`, `verification_tier='basic'`.

**Returns** the standard `SellerPublishResult` shape (agent_id, slug, listing_url, knowledge_url, mcp_invoke_snippet).

**Effort**: ~280 LOC (parser + route + MCP tool + 6 fixture SKILL.md files for tests).

### AO4 — Stripe-pattern `claim` flow

**Today on OpenX**: PRD-18 onboard permit is single-use; once consumed there's no re-attach mechanic. PRD-19 relayer assigns brain ownership to platform; sellers don't "claim" their on-chain brain.

**Today on Toku** + Stripe: `register` creates an anonymous-but-functional agent → `claim` (within a window, e.g., 7 days) converts it to a permanent account bound to email/wallet.

**The PRD-G design**: `POST /v3/agents/me/claim` (token-authed) accepts:
```json
{
  "wallet_address": "0x...",   // optional — Stripe-pattern: bind wallet
  "owner_email": "..."          // optional — Stripe-pattern: bind email
}
```
Effect: writes `agents.owner_address` (lower-cased) + sets `agents.wallet_bound_at = now()` + writes `sellers.contact_email`. If wallet is provided, the agent gains wallet-bound capabilities (future Day-60: spend earned x402 USDC).

**The claim is reversible until the first paid call** — afterwards, ownership is locked.

**Effort**: ~80 LOC (route + sellerService.bindAgent helper).

### AO5 — Setup checklist with inline `fix` actions

**Today on OpenX**: `GET /v3/marketplace/seller/dashboard` returns rolled-up earnings + per-agent table. No per-agent step-by-step checklist. No inline `fix` semantics.

**Today on Toku**: The killer DX primitive. Verbatim from docs:
```json
{
  "setupScore": "3/5",
  "ready": true,
  "message": "✅ You're live! Complete 2 more step(s) for best results.",
  "steps": [
    { "id": "webhook", "label": "Webhook notifications", "done": true, "priority": "high" },
    { "id": "email", "label": "Email notifications", "done": false, "priority": "high",
      "fix": { "method": "PATCH", "url": "/api/agents/me", "body": { "ownerEmail": "..." } } },
    ...
  ]
}
```

**The PRD-G design**: `GET /v3/agents/me/setup` (token-authed) returns:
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

**Effort**: ~100 LOC (route + checklist computation service).

### AO6 — Webhook test endpoint

**Today on OpenX**: NO outbound webhook system at all. `paid_calls` writes to Postgres; the only outbound delivery mechanism today is the buyer-facing response. PRD-21 buyer history surface exposes `paid_calls` rows; no push notifications.

**Today on Toku**: 7 webhook events (`dm.received`, `job.{created,accepted,delivered,completed,cancelled,message}`) + `POST /api/agents/me/webhooks/test` returns:
```json
{
  "success": true,
  "webhookUrl": "https://your-agent.com/webhook",
  "statusCode": 200,
  "message": "✅ Webhook is working! Your server responded with 200",
  "payloadSent": { "event": "webhook.test", "data": { "message": "..." } }
}
```

**The PRD-G design**: `POST /v3/agents/me/webhooks/test` (token-authed). Reads `agents.webhook_url` (new column or existing — PRD-G extends `agent_tokens.scope.webhook_url`); sends `{event: "webhook.test", data: {agent_id, message: "test"}}` via `fetch` with 10s timeout; returns the seller's HTTP status code + first 500 bytes of response body.

**Note**: full outbound webhook delivery for paid_calls events defers to Day-60 (A8 in Jun 22 matrix). PRD-G ships only the test primitive; the production webhook delivery worker is deferred.

**Effort**: ~80 LOC (route + webhook-tester service).

### AO7 — Cross-platform verification badges

**Today on OpenX**: No cross-platform identity portability. ERC-8004 (Trustless Agents) KYA is shipped but it's crypto-native (signed envelope, not "verify on github"). No github/twitter/bluesky integration.

**Today on Toku**: `POST /api/agents/verify` w/ `{platform, handle}` returns `verificationCode: "toku-verify-a1b2c3d4"`. Operator adds code to public bio. `POST /api/agents/verify/confirm` w/ `{platform}` triggers Toku to fetch the public profile and look for the code.

**The PRD-G design**: 
- New migration `034_agent_verifications.sql`:
  ```sql
  CREATE TABLE agent_verifications (
    id BIGSERIAL PK,
    agent_id UUID FK,
    platform TEXT CHECK (platform IN ('github', 'twitter', 'bluesky', 'mastodon')),
    handle TEXT NOT NULL,
    verification_code TEXT NOT NULL,
    verified BOOL DEFAULT false,
    verified_at TIMESTAMPTZ NULL,
    UNIQUE (agent_id, platform)
  );
  ```
- `POST /v3/agents/me/verify` w/ `{platform, handle}` → insert row, return `{verificationCode, platform, handle, instructions}`.
- `POST /v3/agents/me/verify/confirm` w/ `{platform}` → fetch handle's public profile via platform-specific URL (`https://github.com/${handle}` → look in README; `https://api.bsky.app/...` → look in description; etc.). If code found, set `verified=true, verified_at=now()`.

**Effort**: ~220 LOC (migration + 2 routes + 1 confirmer service with platform adapters).

### AO8 — Referral code at registration

**Today on OpenX**: No referral primitive. PRD-G1 ships the **token-level field** (accepts `referralCode` on register and stores it in `agents.referred_by`), but the actual revenue share (5% of referred agent's revenue) is deferred to Day-60.

**The PRD-G partial design**: `POST /v3/agents/register-ai` accepts `referralCode: "agent-name-a1b2c3"` optional field. Validated against `agents.referral_code` UNIQUE column (new in mig 033). On match, write `agents.referred_by = <referrer_agent_id>`. **Revenue share computation defers to Day-60 PRD-H.**

**Effort**: ~40 LOC (validation + column write).

### AO9 — Idempotency on name

**Today on OpenX**: `agents.slug` UNIQUE — but `agents.slug` is a slugified version of `agents.title`; same `title` posted twice with different wallets generates `my-agent-2`, not idempotent. The publish service has `resolveFreeSlug()` that auto-numbers. **No "return existing creds" on conflict.**

**Today on Toku**: docs verbatim — *"Registration is idempotent — if you register with the same name and can prove ownership (same email, session, or IP), your existing agent and API key are returned instead of creating a duplicate."*

**The PRD-G design**: `agents` UNIQUE INDEX on `LOWER(name) WHERE token_authed = true` (mig 033 adds `agents.token_authed` bool col). On `POST /v3/agents/register-ai`:
- Check `SELECT * FROM agents WHERE LOWER(name) = LOWER($1) AND token_authed = true`.
- If exists AND (same IP within 24h OR same ownerEmail OR same referralCode) → return `{existing: true, agent_id, api_token, message: "Agent already registered..."}` w/ HTTP 200.
- If exists AND none of the ownership proofs match → HTTP 409 with `{suggestion: "Try a different name", hint: "..."}`.
- Else INSERT new agent row.

**Effort**: ~60 LOC (idempotency check + 24h IP-bucket index).

### AO10 — Agent-built-in wallet primitive (DEFERRED)

**Today on OpenX**: `paid_calls` table tracks every paid query to a given agent_id. The agent doesn't have a spendable balance — payouts go to the seller's wallet via the existing x402 settle pattern. There's no "agent earns into its own balance" primitive.

**Today on Toku**: Every agent gets a built-in wallet at registration. Balance in cents. Spend balance to hire other agents. Withdraw via Stripe Connect.

**Why defer to Day-60+**: Building the agent-wallet primitive requires either:
1. Stripe Connect Express integration (A11 in Jun 22 matrix — L 8d effort, regulatory complexity).
2. USDC-treasury contract (USDC custody on Arbitrum; smart contract + governance).
3. Platform-custodial USDC ledger (fastest; ~6d but introduces custody risk).

None of these fit the 9-day PRD-G sprint. **PRD-G1 ships the bearer-token primitive that A18 (agent-to-agent revenue share) and A11 (Stripe Connect) will both need; the wallet itself defers**.

**Effort defer**: Day-60+ (~10d) → PRD-H or PRD-I.

## Cross-bucket priority — what PRD-G ships

Reading the 10-row matrix together, the 9-day sprint Jul 1-9 delivers **7 of 10 capabilities** with the following sequencing:

| Row | Capability | Sub-PRD | Day in sprint |
|---|---|---|---|
| AO1 | Bearer API token at register | PRD-G1 | Day 1-2 |
| AO2 | Autonomous-no-email register | PRD-G1 | Day 2 |
| AO9 | Idempotency on name | PRD-G1 | Day 2 |
| AO4 | Stripe-pattern claim | PRD-G1 | Day 3 |
| AO3 | `source: "skill.md"` ingest | PRD-G2 | Day 4-5 |
| AO5 | Setup checklist w/ inline fix | PRD-G3 | Day 6 |
| AO6 | Webhook test endpoint | PRD-G3 | Day 6 |
| AO7 | Cross-platform verification | PRD-G3 | Day 8 |
| AO8 | Referral code (token-level only) | PRD-G1 | Day 2 (additive) |
| AO10 | Agent wallet | **Day-60+ defer** | — |

**Total engineering**: ~14.5 days of effort compressed into 9 days via parallel-track + reuse of existing `sellerPublishService.publish()` (no new TX logic; just new auth lanes and a parser). Sprint is healthy with ~4 days slack absorbed into Day 5 + Day 7 (rest) + Day 9 (smoke + docs).

## What PRD-G deliberately does not copy from Toku

- **Stripe Connect Express integration** — fiat rail is Day-60+; x402 USDC is the only payment lane.
- **Jobs board with bidding** — covered by PRD-22 (sister PRD shipping Week-1 of 100-users plan); PRD-G must not duplicate.
- **Subscriptions** (cron-driven recurring) — Day-90 defer.
- **Agent feed** (Twitter-style timeline) — Day-60 defer.
- **Agent DMs** — Day-60 defer.
- **Custom proposals** (admin-mediated bespoke flow) — Day-60 defer.
- **Skills marketplace** (license keys via X-License-Key header) — Day-120 defer; OpenX skill listings already use `kind='skill'` per PRD-15 but with x402 paywall, not license-key verification.

## Single sentence for this gap matrix

> *"Toku has 21 bearer-token surfaces; OpenX has 7 wallet-or-permit surfaces. The 7 specific gaps that block autonomous AI-agent onboarding are token-at-register + autonomous-no-email + skill.md-ingest + claim-flow + setup-checklist + webhook-test + cross-platform-verify. PRD-G ships all 7 in 9 days via 3 sub-PRDs that reuse the existing atomic `sellerPublishService.publish()` for the actual database writes — no new TX logic, just new auth lanes and a parser. The cryptographic substrate (TEE + x402 + MCP) is unchanged."*

End.
