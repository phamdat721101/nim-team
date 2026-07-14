# 04 — Implementation Tasks (22 tasks ready Jul 1)

> **Purpose:** Bite-sized, ordered execution list for the 3-day Jul 1-3 sprint. Each task has a file path, commit message, test command, and acceptance criterion.

## Sprint calendar

| Day | Date | Focus | Hours | Tasks |
|---|---|---|---|---|
| **Day 1** | **Mon Jul 1** | Backend foundation: migration + service + sign permit | ~7h | T-01 → T-08 |
| **Day 2** | **Tue Jul 2** | Backend route + frontend + Cloudflare Turnstile | ~7h | T-09 → T-16 |
| **Day 3** | **Wed Jul 3** | Smoke test + seed + flag-flip + retro | ~6h | T-17 → T-22 |
| Total | | | **~20h** (~6.7h/day) | **22 tasks** |

## Day 1 — Mon Jul 1 (~7h)

### T-01 — Migration 033_public_agents.sql (~45 min)

**File:** `packages/shared/migrations/033_public_agents.sql` (NEW, ~30 LOC)

**Content:** Per [`03-fast-path-design.md`](./03-fast-path-design.md) migration section.

**Commit:** `feat(db): mig 033 — public agent kind + service-signed permit + lazy-bind`

**Test:**
```bash
npm run db:migrate -- --target 033
psql $DATABASE_URL -c "SELECT 'public'::agent_kind;"  # should not error
```

**Acceptance:** Migration applies cleanly + new columns + audit table exist.

### T-02 — Wire `kind='public'` into `agents` enum (~30 min)

**File:** `packages/api/src/db/schemas/agents.ts` (existing, +5 LOC)

**Change:** Add `'public'` to `AGENT_KIND` const union type.

**Commit:** `feat(db): expand agent_kind enum with public`

**Test:** TypeScript compiles + `npm run sdk:build` succeeds.

### T-03 — `agentConciergeService.extractManifest()` skeleton (~1h)

**File:** `packages/api/src/services/agentConciergeService.ts` (NEW, ~80 LOC initial)

**Content:** Skeleton with system prompt + Bedrock client wire-up via existing `services/chat.ts`. Returns `Promise<{name, description, endpoint_url, price_usdc, extraction_confidence}>` or `{extraction_confidence: <0.7, clarification: string}`.

**Commit:** `feat(api): agentConciergeService.extractManifest skeleton`

**Test:**
```bash
npm run api:dev
# In another shell:
curl -X POST http://localhost:3001/internal/concierge/test-extract \
  -d '{"prompt":"my translator agent..."}'
# Expect 200 JSON with extracted manifest
```

**Acceptance:** Skeleton returns a JSON object with all required fields for a clear test prompt.

### T-04 — Zod schemas for input + output (~30 min)

**File:** `packages/sdk/src/concierge/types.ts` (NEW, ~40 LOC)

**Content:** `ConciergeOnboardRequest` + `ConciergeManifestExtracted` + `ConciergeOnboardResponse` zod schemas. Re-export from `packages/sdk/src/index.ts`.

**Commit:** `feat(sdk): zod schemas for concierge onboard`

**Test:** `npm run sdk:build` + import resolution works in api package.

### T-05 — Service-key signing helper (~45 min)

**File:** `packages/api/src/services/agentConciergeService.ts` (append, +50 LOC)

**Content:** `signServicePermit(manifest)` function per [`03-fast-path-design.md`](./03-fast-path-design.md) "Service-key signing scheme" section. Reads `OPENX_SERVICE_KEY_*` env vars.

**Commit:** `feat(api): service-key permit signer (HMAC-SHA256 + ECDSA over manifest)`

**Test:**
```bash
OPENX_SERVICE_KEY_PRIVATE=0x... OPENX_SERVICE_KEY_ID=svc-001 \
  npm run smoke:service-key-sign
# Should output: 0x<64-hex-chars-deterministic>
```

**Acceptance:** Same input manifest → same signature output (deterministic).

### T-06 — Wire concierge service to `sellerPublishService.publish()` (~1h)

**File:** `packages/api/src/services/agentConciergeService.ts` (append, +60 LOC)

**Content:** Main entry `onboardPublicAgent(prompt, operator_email): Promise<ConciergeOnboardResponse>`:
1. Call `extractManifest(prompt)`
2. If confidence < 0.7 → return `needs_clarification`
3. Sign service permit
4. Call `sellerPublishService.publish({...manifest, kind:'public', service_signed_permit_hash, lazy_bind_email})`
5. Insert into `concierge_publish_events` audit table
6. Return success response

**Commit:** `feat(api): agentConciergeService.onboardPublicAgent end-to-end`

**Test:**
```bash
npm run smoke:concierge-internal  # internal-only smoke; bypasses HTTP route
```

**Acceptance:** Internal function call with test prompt produces a row in `agents` table with `kind='public'`.

### T-07 — Mount concierge service in module index (~15 min)

**File:** `packages/api/src/services/index.ts` (existing, +1 LOC)

**Change:** Add `export { agentConciergeService } from './agentConciergeService'`.

**Commit:** `feat(api): export agentConciergeService from services barrel`

**Test:** TS compiles + existing tests still pass.

### T-08 — Feature flag wiring (~30 min)

**File:** `packages/api/src/config/featureFlags.ts` (existing, +5 LOC)

**Change:** Add `FEATURE_PUBLIC_AGENT_ONBOARD: process.env.FEATURE_PUBLIC_AGENT_ONBOARD === 'true' || false` (default false).

**Commit:** `feat(api): FEATURE_PUBLIC_AGENT_ONBOARD master flag (default false)`

**Test:** `process.env.FEATURE_PUBLIC_AGENT_ONBOARD=true` flips the flag on.

**End of Day 1:** ~6h on T-01 → T-08; ~1h buffer for any unexpected debug.

## Day 2 — Tue Jul 2 (~7h)

### T-09 — `routes/v3-concierge.ts` route handler (~1h)

**File:** `packages/api/src/routes/v3-concierge.ts` (NEW, ~120 LOC)

**Content:** Express Router with single POST `/v3/concierge/onboard`. Validates request, checks feature flag, calls `agentConciergeService.onboardPublicAgent()`, returns response with appropriate status code.

**Commit:** `feat(api): POST /v3/concierge/onboard endpoint`

**Test:**
```bash
FEATURE_PUBLIC_AGENT_ONBOARD=true npm run api:dev
curl -X POST http://localhost:3001/v3/concierge/onboard \
  -H 'Content-Type: application/json' \
  -d '{"prompt":"My agent translates English to Vietnamese, $0.05/query, hosted at example.com/api"}'
# Expect 200 with status:"live"
```

**Acceptance:** Endpoint returns 200 with full response JSON for a clear test prompt.

### T-10 — Mount `/v3/concierge` in v3 router (~15 min)

**File:** `packages/api/src/routes/v3.ts` (existing, +2 LOC)

**Change:** `import conciergeRouter from './v3-concierge'; v3Router.use('/concierge', conciergeRouter);`

**Commit:** `feat(api): mount /v3/concierge router under /v3`

**Test:** Route table includes `/v3/concierge/onboard` (verify via `npm run api:routes`).

### T-11 — Rate limiter middleware (~30 min)

**File:** `packages/api/src/middleware/rateLimitConcierge.ts` (NEW, ~25 LOC)

**Content:** Express-rate-limit per-IP 1 request / 5 minutes for `/v3/concierge/onboard`.

**Commit:** `feat(api): rate limit /v3/concierge/onboard at 1/IP/5min`

**Test:**
```bash
# Hit endpoint twice in quick succession
curl ... && curl ...
# Second should return 429
```

### T-12 — Frontend `/onboard` page (~1.5h)

**File:** `packages/frontend/src/app/onboard/page.tsx` (NEW, ~120 LOC)

**Content:** Per [`03-fast-path-design.md`](./03-fast-path-design.md) "Frontend /onboard chat surface" section. Tailwind styling matching existing OpenX UI conventions.

**Commit:** `feat(frontend): /onboard NL-driven public agent onboarding page`

**Test:**
```bash
npm run frontend:dev
# Open http://localhost:3000/onboard
# Type a test prompt and submit
# Expect "Your agent is live!" panel with agent URL + curl example
```

**Acceptance:** Frontend successfully calls the backend endpoint and renders success state.

### T-13 — Cloudflare Turnstile integration (~45 min)

**File:** `packages/frontend/src/app/onboard/page.tsx` (append, +25 LOC) + `packages/api/src/middleware/turnstile.ts` (NEW, ~30 LOC)

**Content:** Embed Turnstile widget on form; verify token on backend before LLM call.

**Commit:** `feat(security): Cloudflare Turnstile bot challenge on /onboard`

**Test:**
```bash
# Without Turnstile token → 403
curl -X POST .../v3/concierge/onboard -d '{"prompt":"..."}'  # 403

# With valid token → 200
curl -X POST .../v3/concierge/onboard -H 'CF-Turnstile-Token: ...' -d '{"prompt":"..."}'
```

### T-14 — Add `/v3/admin/concierge-publish-events` audit endpoint (~30 min)

**File:** `packages/api/src/routes/v3.ts` (existing, +25 LOC) — internal admin-only

**Content:** GET endpoint returning paginated `concierge_publish_events` rows. Behind `OPENX_ADMIN_SECRET` header.

**Commit:** `feat(api): admin audit endpoint for concierge publish events`

**Test:**
```bash
curl -H "X-Admin-Secret: ..." http://localhost:3001/v3/admin/concierge-publish-events
# Expect JSON array of audit events
```

### T-15 — Update `discoveryService` corpus to include `kind='public'` (~30 min)

**File:** `packages/api/src/services/discoveryService.ts` (existing, +5 LOC)

**Change:** `SELECT ... FROM agents WHERE kind IN ('api', 'workflow', 'public')` (add 'public' to corpus query).

**Commit:** `feat(api): include public agents in discovery corpus`

**Test:** New public agent appears in `/v3/discovery/search` results after corpus cache TTL (60s).

### T-16 — Update `paymentGate.ts` to accept service-signed permits (~45 min)

**File:** `packages/api/src/middleware/paymentGate.ts` (existing, +30 LOC)

**Change:** Accept agents with `kind='public' AND service_signed_permit_hash IS NOT NULL` as valid paywall targets. Validate the service-key signature on first call per agent (cached after).

**Commit:** `feat(payment): paymentGate accepts service-signed permits for public agents`

**Test:**
```bash
# Make x402 paid call to a public agent
curl -X POST -H "X-PAYMENT: ..." .../api/v1/<slug>
# Expect 200 + paid_calls row inserted
```

**End of Day 2:** ~6.5h on T-09 → T-16; ~30min buffer.

## Day 3 — Wed Jul 3 (~6h)

### T-17 — Smoke test `smoke-concierge-onboard.ts` (~1h)

**File:** `scripts/smoke-concierge-onboard.ts` (NEW, ~80 LOC)

**Content:** Per [`03-fast-path-design.md`](./03-fast-path-design.md) "Smoke test" section. 4 stages: onboard → detail page → free demo → audit verify.

**Commit:** `test(smoke): concierge onboard end-to-end smoke test`

**Test:**
```bash
SMOKE_API_URL=https://staging.openx.com FEATURE_PUBLIC_AGENT_ONBOARD=true \
  npm run smoke:concierge-onboard
# Expect "✅ smoke-concierge-onboard PASSED"
```

**Acceptance:** Full smoke test passes against staging environment.

### T-18 — Seed 10 lighthouse SKILL.md → public agents (~1.5h)

**File:** `scripts/seed-public-agents.ts` (NEW, ~50 LOC)

**Content:** Reads `/Users/phamdat/.kiro/skills/*/SKILL.md`, generates NL-prompt for each (extracts name + description + price from SKILL.md frontmatter), POSTs to `/v3/concierge/onboard`.

**Commit:** `feat(seed): seed lighthouse public agents from .kiro/skills SKILL.md files`

**Test:**
```bash
SMOKE_API_URL=https://staging.openx.com npm run seed:public-agents
# Expect 10+ agents created with kind='public'
```

**Acceptance:** 10 lighthouse public agents live on staging.

### T-19 — Flag-flip checklist + production deploy (~1h)

**File:** `docs/runbooks/prd-g-fast-flag-flip.md` (NEW, ~50 LOC)

**Content:** Runbook with steps to:
1. Confirm migration 033 applied to prod
2. Set `OPENX_SERVICE_KEY_PRIVATE/PUBLIC/ID` in prod env
3. Set `CF_TURNSTILE_SITE_KEY/SECRET_KEY` in prod env
4. Set `OPENX_CONCIERGE_ALLOWLIST_ONLY=true` for early Beta
5. Deploy backend + frontend
6. Flip `FEATURE_PUBLIC_AGENT_ONBOARD=true`
7. Run smoke test against prod
8. Monitor `/health` + `/metrics` for 30 minutes

**Commit:** `docs(runbook): PRD-G-FAST flag-flip checklist`

**Test:** Pham executes checklist; smoke test passes against prod.

### T-20 — Day-3 retro + KPI baseline (~30 min)

**File:** `docs/prd/PRD-G-FAST-day3-retro.md` (NEW, ~30 LOC)

**Content:**
- Did all 22 tasks complete on time?
- How many lines of code shipped (target ~570, actual ?)
- Smoke test pass/fail
- Day-1 KPI baseline (registrations from internal seed + any organic)
- 3 lessons learned

**Commit:** `docs(retro): PRD-G-FAST Day-3 retro + Day-1 KPI baseline`

### T-21 — Substack #18 draft (~1h)

**File:** `~/biz-team/substack-drafts/substack-18-prd-g-fast.md` (NEW)

**Content:** Draft post per [`02-toku-refresh-and-industry-convergence.md`](./02-toku-refresh-and-industry-convergence.md) "Locked positioning paragraphs" Substack #18 section. ~1500 words.

**Commit:** (in `bd-team` repo, not `fhe-ai-context`)

**Acceptance:** Draft ready for revision Sat Jul 4-6 + publish Mon Jul 7.

### T-22 — Notify @kevinliu + @0x1164 + @bxHyperMove (~30 min)

**File:** DMs / email drafts (not committed)

**Content:** 3 DMs:
1. @kevinliu (GOAT Foundation): "PRD-G-FAST ships Jul 3 = OpenX's NL-driven agent onboard primitive. Reference impl for the broader GOAT/HyperMove agent-marketplace narrative."
2. @bxHyperMove: "Sprint 1 H-01 deliverable now has a sister product on the cryptographic web."
3. @SOIL (carryover from Jun 25-26): "Post-Halborn-clear + PRD-G-FAST, we can integrate XRPL lending into OpenX public agents as a v0.27 candidate."

**Acceptance:** 3 DMs sent same-day Wed Jul 3.

**End of Day 3:** ~6h on T-17 → T-22.

## Total LOC budget verification

| File | NEW or extended | LOC |
|---|---|---|
| `migrations/033_public_agents.sql` | NEW | ~30 |
| `services/agentConciergeService.ts` | NEW | ~180 |
| `routes/v3-concierge.ts` | NEW | ~150 |
| `middleware/rateLimitConcierge.ts` | NEW | ~25 |
| `middleware/turnstile.ts` | NEW | ~30 |
| `sdk/concierge/types.ts` | NEW | ~40 |
| `frontend/app/onboard/page.tsx` | NEW | ~145 (120 base + 25 Turnstile) |
| `scripts/smoke-concierge-onboard.ts` | NEW | ~80 |
| `scripts/seed-public-agents.ts` | NEW | ~50 |
| Extensions to existing files | (paymentGate +30, discoveryService +5, v3.ts +25 admin route + 2 mount, agents.ts +5, featureFlags.ts +5, services/index.ts +1) | ~73 |
| Documentation (runbook + retro) | NEW | ~80 |
| **Total** | | **~888 LOC** (~750 code + ~140 docs/tests; ~30% larger than initial 570 estimate due to admin endpoint + Turnstile + retro doc) |

**Within budget.** Original estimate ~570 was code-only; total including tests + docs is ~888 LOC over 3 days = ~296 LOC/day = comfortable Pham pace.

## Acceptance gate (end of Day 3)

5 criteria must be true to ship to production:

1. ✅ Smoke test `smoke-concierge-onboard.ts` passes against staging
2. ✅ Migration 033 applied to staging + production
3. ✅ Service-key signing deterministic (T-05 acceptance)
4. ✅ Frontend `/onboard` page successfully renders success state
5. ✅ At least 1 of the 10 seeded lighthouse public agents has earned ≥1 paid call via x402

**If 5/5 → flip `FEATURE_PUBLIC_AGENT_ONBOARD=true` in production Wed Jul 3 evening.**

**If 4/5 → flip in staging only; defer prod to Thu Jul 4 morning after debug.**

**If 3/5 or less → freeze + write 1-page retro + re-scope Jul 4 launch.**

## Cross-product dependency check

- **PRD-22 (Jun 22 100-users plan job-bidding)** — ships Jul 1 in parallel; no shared files; no merge conflicts expected
- **PRD-G (Jun 25 full token + skill.md + verify)** — sequenced Jul 4-9; depends on PRD-G-FAST's `kind='public'` migration + `agentConciergeService` primitive
- **hypermove.dev Sprint 1 (Aug 1)** — Aug 1 demo cites PRD-G-FAST as live primitive on cryptographic web
- **n-payment v0.30** — Q4 candidate; PRD-G-FAST endpoint becomes referenceable from n-payment SDK as `npm:n-payment-openx-onboard` helper

## Rollback plan (if Day-3 ship-gate fails)

1. **Flag stays false in production** — no public-agent-onboard surface exposed
2. **Migration 033 stays in DB** — additive only; no impact on existing flows
3. **Service key remains rotated weekly** — independent of flag state
4. **`/onboard` frontend page** — renders "Coming soon" placeholder behind flag check
5. **PRD-G G1 (Jul 4) can still proceed** — adds JWT token endpoint that does not depend on concierge primitive
6. **Re-attempt PRD-G-FAST Jul 8-10** — buffer window after Sun Jul 7 mandatory rest

End.
