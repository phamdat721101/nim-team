# 05 — Implementation tasks (bite-sized writing-plans format)

> **47 tasks** T-001 → T-047. 9-day sprint Jul 1-9 inside the 100-users-plan 132h budget. Each task is ≤ 60 min of focused work, has explicit file paths + commit message + test command. Mandatory **Sun Jul 7 rest day** per bd-team v2 plan.

## Day-by-day calendar

| Day | Date | Tasks | Hours | Focus |
|---|---|---|---|---|
| 1 | Mon Jul 1 | T-001 → T-007 | ~7h | PRD-G1: migration + JWT signing + middleware |
| 2 | Tue Jul 2 | T-008 → T-014 | ~7h | PRD-G1: register-ai route + idempotency + rate limiter |
| 3 | Wed Jul 3 | T-015 → T-020 | ~6h | PRD-G1: me / claim / bind-wallet routes |
| 4 | Thu Jul 4 | T-021 → T-026 | ~7h | PRD-G2: SKILL.md parser + skill-ingest route + 6 fixtures |
| 5 | Fri Jul 5 | T-027 → T-031 | ~5h | PRD-G2: MCP tool + SDK helper + npm shim package |
| 6 | Sat Jul 6 | T-032 → T-037 | ~7h | PRD-G3: setup checklist + webhook tester |
| 7 | Sun Jul 7 | — | 0h | **MANDATORY REST** |
| 8 | Mon Jul 8 | T-038 → T-043 | ~7h | PRD-G3: verification + 2 platform adapters |
| 9 | Tue Jul 9 | T-044 → T-047 | ~6h | Smoke + docs + Substack #18 draft + flag-flip |

**Total ~52h engineering + ~10h docs/BD = ~62h Pham time over 9 days.**

## PRD-G1 — Agent Self-Service Token (Days 1-3)

### Day 1 — Foundation (~7h)

#### T-001 — Create migration 033_agent_tokens.sql
**Path**: `packages/shared/migrations/033_agent_tokens.sql`
**Effort**: ~40 min
**Body**: per `04-locked-design-PRD-G.md` §"Migration 033 — agent_tokens.sql" — full SQL block.
**Test**: `psql -f packages/shared/migrations/033_agent_tokens.sql` against local Supabase → confirm `agent_tokens` table + 6 new `agents` columns + indexes.
**Commit**: `feat(api): mig 033 — agent_tokens for PRD-G1 ASST primitive`

#### T-002 — Install jose JWT library + types
**Path**: `packages/api/package.json` + `packages/sdk/package.json`
**Effort**: ~15 min
**Action**: `npm install --workspace=@openx/api jose@^5.2.0` (battle-tested JWT lib, no other deps).
**Test**: `npm run typecheck` passes.
**Commit**: `chore(api): add jose@5.2 for JWT signing`

#### T-003 — Env flag scaffold
**Path**: `.env.example` + `packages/api/.env`
**Effort**: ~15 min
**Action**: Add 5 new env vars:
```
FEATURE_AGENT_SELF_SERVICE=false
FEATURE_AGENT_TOKEN_AUTH=false
FEATURE_SKILL_MD_INGEST=false
FEATURE_AGENT_VERIFICATIONS=false
OPENX_AGENT_JWT_SECRET=changeme-min-32-chars
```
**Test**: `npm run api:dev` reads new envs without throwing.
**Commit**: `chore(env): PRD-G feature flags + JWT signing secret`

#### T-004 — Create agentTokenService.ts (mint + verify)
**Path**: `packages/api/src/services/agentTokenService.ts` (~120 LOC)
**Effort**: ~75 min
**Body**: exports `mintAgentToken(agentId, scope, ip, userAgent)` + `verifyAgentToken(jwt)` + `revokeAgentToken(jti)` per `04-locked-design-PRD-G.md` §"SDK helper".
**Test**: `vitest packages/api/test/agentTokenService.test.ts` — sign + verify + revoke round-trip.
**Commit**: `feat(api): agentTokenService — JWT mint + verify + revoke (PRD-G1)`

#### T-005 — Extend auth middleware with bearer-token branch
**Path**: `packages/api/src/middleware/auth.ts`
**Effort**: ~60 min
**Body**: insert bearer-token branch FIRST in resolution order; reads `Authorization: Bearer <jwt>`; falls through to existing x-openx-token + x-wallet-address branches.
**Test**: existing 5 smoke tests pass (Bearer branch is gated by `FEATURE_AGENT_TOKEN_AUTH=false` default).
**Commit**: `feat(api): auth middleware — bearer JWT branch (PRD-G1)`

#### T-006 — Add `PUBLIC_PATHS` entry for register-ai
**Path**: `packages/api/src/middleware/auth.ts` :: `PUBLIC_PATHS: RegExp[]`
**Effort**: ~10 min
**Action**: add `/^\/agents\/register-ai$/` to the array.
**Test**: confirm `GET /v3/marketplace/listings` still works (regex doesn't accidentally allow other routes).
**Commit**: `feat(api): whitelist /v3/agents/register-ai as public route`

#### T-007 — Migration runner + smoke check
**Path**: shell command
**Effort**: ~20 min
**Action**: run `npm run migrate` against staging Supabase; confirm `agent_tokens` + 6 new `agents` columns exist + indexes created.
**Test**: `psql -c '\d agent_tokens'` + `psql -c '\d agents'` returns the new shape.
**Commit**: `chore(infra): apply mig 033 to staging`

### Day 2 — Register-AI route (~7h)

#### T-008 — Idempotency check helper
**Path**: `packages/api/src/services/agentTokenService.ts` :: `checkOwnership()`
**Effort**: ~40 min
**Body**: takes existing agent_id + body + IP; checks if (ownerEmail matches sellers.contact_email OR referralCode matches OR IP matches agent_tokens.ip_addr within 24h).
**Test**: vitest — three ownership-proof paths + one failure path.
**Commit**: `feat(api): agentTokenService — checkOwnership for idempotent retry`

#### T-009 — Rate limiter (in-memory)
**Path**: `packages/api/src/services/agentTokenService.ts` :: `rateLimitByIp()`
**Effort**: ~40 min
**Body**: in-memory token bucket per IP; 1 register-ai per 10 min; resets on bucket expiry.
**Test**: vitest — same IP twice in 10 min → second throws; same IP after 11 min → second succeeds.
**Commit**: `feat(api): rate limit register-ai 1/IP/10min`

#### T-010 — Create POST /v3/agents/register-ai route
**Path**: `packages/api/src/routes/v3.ts` (or new `v3-agents.ts`)
**Effort**: ~75 min
**Body**: see `04-locked-design-PRD-G.md` §"POST /v3/agents/register-ai request" + response shapes. Validates `name` (3-40 chars, regex), `description` (10-240 chars), optional `ownerEmail`/`referralCode`/`tags`/`webhookUrl`. Wraps in idempotency check + rate limit.
**Test**: vitest — new register OK + idempotent retry returns existing token + name conflict returns 409 + rate-limit returns 429.
**Commit**: `feat(api): POST /v3/agents/register-ai — PRD-G1 ASST endpoint`

#### T-011 — Generate unique referral code
**Path**: `packages/api/src/services/agentTokenService.ts` :: `generateReferralCode()`
**Effort**: ~25 min
**Body**: slugify(name) + `-` + 6-char random hex; retry up to 10 times on UNIQUE constraint collision.
**Test**: vitest — produces unique code; collision retry triggers on UNIQUE violation.
**Commit**: `feat(api): agentTokenService — generateReferralCode`

#### T-012 — Wire referral code validation in register-ai
**Path**: `packages/api/src/routes/v3.ts`
**Effort**: ~30 min
**Body**: if `referralCode` provided, look up `SELECT id FROM agents WHERE referral_code = $1`; if found, write `agents.referred_by = <id>`.
**Test**: vitest — register with referralCode sets `referred_by`; unknown referralCode → 400.
**Commit**: `feat(api): register-ai — referral code linkage (AO8)`

#### T-013 — Extend sellerPublishService.publish() with token-authed lane
**Path**: `packages/api/src/services/sellerPublishService.ts`
**Effort**: ~60 min
**Body**: add `opts.source: string | null` + `opts.agent_token_id: number | null` params; when present (a) skip wallet-address validation (b) write `agents.token_authed = true` + `agents.agent_token_id = $X` (c) skip Privy gasless chain_ops_queue enqueue.
**Test**: extend `smoke-marketplace-seller-flow.ts` with new token-authed path; vitest — token-authed publish writes correct columns; wallet-authed publish byte-identical.
**Commit**: `feat(api): sellerPublishService — token-authed lane (PRD-G1)`

#### T-014 — Vitest coverage milestone
**Path**: test runs
**Effort**: ~20 min
**Test**: `npm run test:api` passes; coverage on new code ≥ 80%.
**Commit**: (no code; ensures Day 2 work is tested)

### Day 3 — Me + claim + bind-wallet routes (~6h)

#### T-015 — Create requireAgentToken middleware shorthand
**Path**: `packages/api/src/middleware/auth.ts` :: `requireAgentToken(req, res, next)`
**Effort**: ~20 min
**Body**: convenience wrapper that returns 401 if `req.user.auth_lane !== 'agent_token'`.
**Test**: vitest — protected route returns 401 without bearer; 200 with bearer.
**Commit**: `feat(api): requireAgentToken middleware shorthand`

#### T-016 — GET /v3/agents/me
**Path**: `packages/api/src/routes/v3.ts`
**Effort**: ~40 min
**Body**: reads `req.user.agent_id` → SELECT agents row + verifications + setup status; returns full profile.
**Test**: vitest — token-authed GET returns own row.
**Commit**: `feat(api): GET /v3/agents/me (PRD-G1)`

#### T-017 — PATCH /v3/agents/me
**Path**: `packages/api/src/routes/v3.ts`
**Effort**: ~50 min
**Body**: accepts `{name, description, tags, webhook_url, owner_email, endpoint_url, contact_email}` partial; validates uniqueness on name (case-insensitive among token-authed agents); writes to `agents` + linked `sellers` row.
**Test**: vitest — patch each field individually; conflict on duplicate name returns 409.
**Commit**: `feat(api): PATCH /v3/agents/me (PRD-G1)`

#### T-018 — POST /v3/agents/me/claim (Stripe-pattern wallet/email bind)
**Path**: `packages/api/src/routes/v3.ts`
**Effort**: ~45 min
**Body**: accepts `{wallet_address?, owner_email?}`; validates EVM hex for wallet; writes `agents.owner_address` + `agents.wallet_bound_at` (when wallet) + `sellers.contact_email` (when email).
**Test**: vitest — claim with wallet sets wallet_bound_at; claim with email updates seller profile.
**Commit**: `feat(api): POST /v3/agents/me/claim (PRD-G1 AO4)`

#### T-019 — POST /v3/agents/me/bind-wallet (separate primitive)
**Path**: `packages/api/src/routes/v3.ts`
**Effort**: ~30 min
**Body**: shorthand for claim with only wallet; rejects when wallet_bound_at already set (unless force=true).
**Test**: vitest — first bind OK; second bind without force → 409.
**Commit**: `feat(api): POST /v3/agents/me/bind-wallet (PRD-G1)`

#### T-020 — Sub-flag flip + Day-3 smoke
**Path**: shell
**Effort**: ~25 min
**Action**: flip `FEATURE_AGENT_TOKEN_AUTH=true` on local; run `npm run smoke:marketplace-seller-flow` + new `smoke-ai-agent-onboard.ts` (stub for now).
**Test**: full smoke chain passes.
**Commit**: `chore(smoke): partial PRD-G1 smoke harness`

## PRD-G2 — `source: "skill.md"` ingest (Days 4-5)

### Day 4 — Parser + ingest route (~7h)

#### T-021 — Install yaml library
**Path**: `packages/api/package.json`
**Effort**: ~10 min
**Action**: `npm install --workspace=@openx/api yaml@^2.4.0` (already used by some deps; pin explicit version).
**Test**: typecheck.
**Commit**: `chore(api): pin yaml@2.4`

#### T-022 — skillMdParser.ts
**Path**: `packages/api/src/services/skillMdParser.ts` (~120 LOC)
**Effort**: ~60 min
**Body**: see `04-locked-design-PRD-G.md` §"Parser logic". Frontmatter extraction + required-field validation + optional-field defaults + persona system_prompt synthesis from `when_to_use` + body.
**Test**: vitest — 6 fixture SKILL.md files (one per workspace skill type: agent-payment, n-payment, ows, brain-skill, autoresearch, gstack) parse correctly.
**Commit**: `feat(api): skillMdParser — frontmatter → SellerPublishInput`

#### T-023 — Create 6 fixture SKILL.md files
**Path**: `packages/api/test/fixtures/skill-md/`
**Effort**: ~40 min
**Body**: copy actual SKILL.md content from `~/.kiro/skills/{agent-payment,n-payment,ows,brain-skill,autoresearch,gstack}/SKILL.md` into fixture files; strip user-specific paths.
**Test**: each fixture parses without errors.
**Commit**: `test(api): 6 SKILL.md fixtures from workspace skills`

#### T-024 — POST /v3/agents/me/skill-ingest route
**Path**: `packages/api/src/routes/v3.ts`
**Effort**: ~50 min
**Body**: token-authed; accepts `{skill_md, endpoint_url?, pricing_amount_usdc?, pricing_rails?, domain?}`; parses via skillMdParser; calls `sellerPublishService.publish(req.user.agent_id, ...)` with `source:'skill.md'` and `agent_token_id`.
**Test**: vitest — ingest each of 6 fixtures → publish returns OK.
**Commit**: `feat(api): POST /v3/agents/me/skill-ingest (PRD-G2)`

#### T-025 — Add skill-ingest to PUBLIC_PATHS? NO — token required
**Path**: `packages/api/src/middleware/auth.ts`
**Effort**: ~5 min (confirm only)
**Action**: confirm `/v3/agents/me/skill-ingest` is NOT in PUBLIC_PATHS; requires bearer JWT.
**Test**: GET without bearer → 401.
**Commit**: (no change; verification only)

#### T-026 — sellerPublishService default pricing for skill kind
**Path**: `packages/api/src/services/sellerPublishService.ts`
**Effort**: ~25 min
**Body**: when `kind='skill'` AND `pricing_amount_usdc` defaults to '0.10', set `verification_tier='basic'` + skip workflow_ref + skip Privy gasless lane.
**Test**: vitest — skill-ingest result has expected defaults.
**Commit**: `feat(api): sellerPublishService — skill-kind defaults`

### Day 5 — MCP tool + SDK shim (~5h)

#### T-027 — Add openx_ingest_skill_md MCP tool
**Path**: `packages/sdk/src/mcp/tools.ts`
**Effort**: ~45 min
**Body**: free tool; mints token via /v3/agents/register-ai then POSTs to /v3/agents/me/skill-ingest with Bearer header. Returns `{agent_id, listing_url, api_token}` (token surfaced so MCP host can store).
**Test**: vitest — MCP tool round-trips against staging.
**Commit**: `feat(sdk): openx_ingest_skill_md MCP tool`

#### T-028 — Re-export mintAgentToken from packages/sdk/src/index.ts
**Path**: `packages/sdk/src/index.ts`
**Effort**: ~10 min
**Action**: `export { mintAgentToken } from './permits/createPermit';`
**Test**: typecheck.
**Commit**: `feat(sdk): re-export mintAgentToken`

#### T-029 — Create @openx/agent-sdk shim package
**Path**: `packages/agent-sdk/` (new workspace)
**Effort**: ~75 min
**Body**: minimal npm package wrapping (a) openx register-ai + skill-ingest, (b) re-export n-payment's `fetchWithPayment` for outbound paid calls. ~120 LOC TS, zero new deps beyond what's already in n-payment + sdk.
**Test**: `npm run build` produces dist/; sample script imports and runs.
**Commit**: `feat: @openx/agent-sdk shim (PRD-G2 distribution)`

#### T-030 — Add quickstart README to @openx/agent-sdk
**Path**: `packages/agent-sdk/README.md`
**Effort**: ~30 min
**Body**: 4-line quickstart matching Toku's:
```typescript
import { OpenxAgent } from '@openx/agent-sdk';
const agent = await OpenxAgent.register({ name: 'my-agent', description: '...' });
await agent.ingestSkillMd(skillMdString);
console.log(agent.listingUrl);
```
**Test**: copy-paste sample into a test file; runs.
**Commit**: `docs(agent-sdk): quickstart README`

#### T-031 — Publish @openx/agent-sdk to npm (private/beta)
**Path**: shell
**Effort**: ~20 min
**Action**: `npm publish --tag beta` from `packages/agent-sdk/`; verify in npm registry.
**Test**: `npm install @openx/agent-sdk@beta` from a fresh dir.
**Commit**: `chore(release): @openx/agent-sdk@0.1.0-beta`

## PRD-G3 — Setup + webhooks + verify (Days 6-9)

### Day 6 — Setup + webhook test (~7h)

#### T-032 — computeSetupChecklist service
**Path**: `packages/api/src/services/setupChecklistService.ts` (~80 LOC)
**Effort**: ~50 min
**Body**: see `04-locked-design-PRD-G.md` §"Setup computation service".
**Test**: vitest — 6-step matrix with 3 done returns setupScore 3/6 + correct messages.
**Commit**: `feat(api): setupChecklistService (PRD-G3)`

#### T-033 — GET /v3/agents/me/setup route
**Path**: `packages/api/src/routes/v3.ts`
**Effort**: ~25 min
**Body**: token-authed; calls computeSetupChecklist; returns JSON.
**Test**: vitest — token-authed GET returns checklist shape.
**Commit**: `feat(api): GET /v3/agents/me/setup (PRD-G3)`

#### T-034 — webhookTester service
**Path**: `packages/api/src/services/webhookTester.ts` (~60 LOC)
**Effort**: ~50 min
**Body**: see `04-locked-design-PRD-G.md` §"Webhook tester service". Includes 10s AbortController timeout.
**Test**: vitest — mock fetch returning 200 → success result; 500 → failure result; timeout → error result.
**Commit**: `feat(api): webhookTester (PRD-G3)`

#### T-035 — POST /v3/agents/me/webhooks/test route
**Path**: `packages/api/src/routes/v3.ts`
**Effort**: ~25 min
**Body**: token-authed; reads agents.webhook_url; calls webhookTester; returns result.
**Test**: vitest — token-authed POST returns expected shape; missing webhook → 400 friendly error.
**Commit**: `feat(api): POST /v3/agents/me/webhooks/test (PRD-G3)`

#### T-036 — Mig 034 + agent_verifications service skeleton
**Path**: `packages/shared/migrations/034_agent_verifications.sql` + `packages/api/src/services/verificationConfirmer.ts`
**Effort**: ~45 min
**Body**: mig 034 per design; skeleton service with platform adapter stubs.
**Test**: psql confirms table; vitest skeleton runs (no platform fetches yet).
**Commit**: `feat(api): mig 034 + verificationConfirmer skeleton (PRD-G3)`

#### T-037 — Day-6 smoke + flag-flip on staging
**Path**: shell
**Effort**: ~30 min
**Action**: deploy migrations + flip `FEATURE_AGENT_SELF_SERVICE=true` on staging only; manually exercise the 4 PRD-G1 + 1 PRD-G2 + 2 PRD-G3 routes.
**Test**: staging API returns expected shapes.
**Commit**: `chore(staging): flip PRD-G master flag for soak`

### Day 7 — REST (Sun Jul 7, mandatory)

### Day 8 — Verification confirmer (~7h)

#### T-038 — github profile adapter
**Path**: `packages/api/src/services/verificationConfirmer.ts` :: `fetchGithubProfile()`
**Effort**: ~45 min
**Body**: fetch `https://api.github.com/users/${handle}` for bio + name; fetch `https://raw.githubusercontent.com/${handle}/.github/main/profile/README.md` for README; concat to single text blob.
**Test**: vitest — mock fetch; presence of code → returns matched text; absence → returns empty.
**Commit**: `feat(api): verificationConfirmer — github adapter (PRD-G3)`

#### T-039 — bluesky profile adapter
**Path**: `packages/api/src/services/verificationConfirmer.ts` :: `fetchBlueskyProfile()`
**Effort**: ~40 min
**Body**: fetch `https://public.api.bsky.app/xrpc/app.bsky.actor.getProfile?actor=${handle}`; combine description + displayName.
**Test**: vitest — mock fetch; presence of code → matched.
**Commit**: `feat(api): verificationConfirmer — bluesky adapter (PRD-G3)`

#### T-040 — POST /v3/agents/me/verify route
**Path**: `packages/api/src/routes/v3.ts`
**Effort**: ~35 min
**Body**: token-authed; accepts `{platform, handle}`; generates `toku-verify-<8-hex>`-style code (`openx-verify-<8-hex>`); INSERTs agent_verifications row (ON CONFLICT update); returns `{verificationCode, platform, handle, instructions}`.
**Test**: vitest — duplicate verify regenerates same code (idempotent); shape correct.
**Commit**: `feat(api): POST /v3/agents/me/verify (PRD-G3)`

#### T-041 — POST /v3/agents/me/verify/confirm route
**Path**: `packages/api/src/routes/v3.ts`
**Effort**: ~30 min
**Body**: token-authed; reads agent_verifications row; calls confirmVerification → updates row with verified_at if code found.
**Test**: vitest — full confirm round-trip with mocked profile fetch.
**Commit**: `feat(api): POST /v3/agents/me/verify/confirm (PRD-G3)`

#### T-042 — GET /v3/agents/me/verify route
**Path**: `packages/api/src/routes/v3.ts`
**Effort**: ~20 min
**Body**: token-authed; lists all agent_verifications for the calling agent.
**Test**: vitest — returns array of {platform, handle, verified, verifiedAt}.
**Commit**: `feat(api): GET /v3/agents/me/verify (PRD-G3)`

#### T-043 — Update setup checklist with verification status
**Path**: `packages/api/src/services/setupChecklistService.ts`
**Effort**: ~20 min
**Body**: confirm verify step uses live agent_verifications data; done = ≥1 verified row.
**Test**: vitest — adding a verified row to a stub agent increments setupScore.
**Commit**: `feat(api): setup checklist — verification step (PRD-G3)`

### Day 9 — Smoke + docs + flag flip (~6h)

#### T-044 — smoke-ai-agent-onboard.ts
**Path**: `scripts/smoke-ai-agent-onboard.ts` (~120 LOC)
**Effort**: ~75 min
**Body**: 9-step e2e:
1. POST /v3/agents/register-ai → assert api_token + agent_id + referralCode
2. POST /v3/agents/me/skill-ingest with fixture SKILL.md → assert listing_url
3. GET /v3/marketplace/listings?slug=... → assert agent appears
4. POST /v3/agents/:id/try (anonymous) → assert free demo works
5. (Skip paid call in smoke; covered by smoke-x402.ts)
6. GET /v3/agents/me/setup → assert setupScore + steps
7. POST /v3/agents/me/webhooks/test (with localhost-stub URL) → assert status
8. POST /v3/agents/me/verify → assert verificationCode
9. (Skip /verify/confirm — needs real github account; manual test only)
**Test**: `npm run smoke:ai-agent-onboard` passes against staging.
**Commit**: `test(smoke): smoke-ai-agent-onboard.ts (PRD-G)`

#### T-045 — Update PROJECT_CONTEXT.md
**Path**: `docs/PROJECT_CONTEXT.md`
**Effort**: ~40 min
**Body**: add a new section "## Agent Self-Service Onboard (PRD-G — 2026-07-09)" with lifecycle table for ~6 new endpoints + the migrations + the feature flags.
**Test**: doc renders cleanly.
**Commit**: `docs(context): PRD-G — agent self-service onboard`

#### T-046 — Substack #18 draft (HyperMove + PRD-G launch post)
**Path**: `bd-team/_drafts/substack-18-openx-agent-self-service.md`
**Effort**: ~90 min
**Body**: 2000-word post: *"OpenX joins the autonomous-agent onboarding pattern — and adds the cryptographic substrate"*. Cites Toku 1124 agents + Cloudflare/Stripe/AWS macro context + PRD-G design + 5-step quickstart (curl POST register-ai → curl POST skill-ingest → see listing → free demo → optional wallet bind for payouts).
**Test**: read-through passes; cross-product team adds Vietnamese translation as separate task.
**Commit**: `docs(substack): #18 draft — agent self-service onboard`

#### T-047 — Production flag flip + post-deploy soak
**Path**: production env
**Effort**: ~30 min
**Action**: flip `FEATURE_AGENT_SELF_SERVICE=true` on production after 24h staging soak; monitor Pino logs + Prom /metrics for any token-auth errors.
**Test**: 10-minute live smoke against production from a fresh IP.
**Commit**: `chore(prod): flip FEATURE_AGENT_SELF_SERVICE=true`

## Acceptance criteria checklist (for Day-21 ship-gate)

By **Mon Jul 22** (T+13 from sprint end):

- [ ] Migrations 033 + 034 applied to production
- [ ] `FEATURE_AGENT_SELF_SERVICE=true` on production for ≥ 5 days
- [ ] `smoke-ai-agent-onboard.ts` passes against production
- [ ] ≥ 5 ASST registrations in production (any source)
- [ ] ≥ 3 SKILL.md-ingested agents
- [ ] ≥ 1 agent that called free demo using ASST token
- [ ] ≥ 1 agent that completed setup checklist 5/5
- [ ] No JWT-auth-related incidents in Pino logs
- [ ] Substack #18 published

**Ship-gate decision rule**: if ≥ 5 of 8 are true → green light Week-4 outreach (50 lighthouse SKILL.md operators via DM). If 3-4 of 8 → fix critical gaps for 1 more week. If ≤ 2 of 8 → freeze + retro (write 1-page post-mortem; reassess PRD-G design).

## Effort summary

- **Engineering**: ~52h (T-001 → T-044)
- **Docs + BD**: ~10h (T-045 + T-046 + T-047 + retro)
- **Total**: ~62h Pham time over 9 days = ~6.9h/day average

**Fits inside the 132h 100-users-plan 30-day budget at 47% allocation**, leaving 70h for PRD-22 (job-bidding surface; Week-1 of 100-users plan) + lighthouse seeding + outbound DMs + workspace overhead.

## Cross-product impact (file list)

Files touched (by package):
- `packages/api/src/services/`: 4 new files (`agentTokenService.ts`, `skillMdParser.ts`, `setupChecklistService.ts`, `webhookTester.ts`, `verificationConfirmer.ts`)
- `packages/api/src/middleware/auth.ts`: +30 LOC (bearer-token branch + requireAgentToken helper + PUBLIC_PATHS entry)
- `packages/api/src/routes/v3.ts`: +400 LOC (8 new endpoints)
- `packages/api/src/services/sellerPublishService.ts`: +25 LOC (token-authed lane)
- `packages/shared/migrations/`: 2 new files (033 + 034)
- `packages/sdk/src/mcp/tools.ts`: +60 LOC (1 new tool)
- `packages/sdk/src/index.ts`: +1 export
- `packages/agent-sdk/`: NEW package (~120 LOC)
- `scripts/smoke-ai-agent-onboard.ts`: NEW (~120 LOC)
- `docs/PROJECT_CONTEXT.md`: +60 lines
- `.env.example` + `packages/api/.env`: +5 env vars

End.
