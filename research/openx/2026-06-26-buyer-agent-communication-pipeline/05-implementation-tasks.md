# 05 — Implementation Tasks (48 tasks, 10-day sprint Jul 15-26)

> **Purpose:** Bite-sized, ordered execution list for the 10-day Jul 15-26 sprint. Each task has a file path, commit message, and acceptance criterion. Sun Jul 21 is mandatory rest.

## Sprint calendar

| Day | Date | Focus | Hours | Tasks |
|---|---|---|---|---|
| Day 1 | Mon Jul 15 | H1 — M2 mid-call clarification | ~7h | T-01 → T-07 |
| Day 2 | Tue Jul 16 | H2 — M3 async tasks foundation | ~7h | T-08 → T-13 |
| Day 3 | Wed Jul 17 | H2 cont. + U5 webhook hardening | ~7h | T-14 → T-19 |
| Day 4 | Thu Jul 18 | H3 — M4 threads + M2A fork | ~7h | T-20 → T-26 |
| Day 5 | Fri Jul 19 | H3 cont. + frontend threads | ~7h | T-27 → T-32 |
| Day 6 | Sat Jul 20 | H4 — U1 unified inbox | ~7h | T-33 → T-37 |
| Day 7 | **Sun Jul 21** | **MANDATORY REST** | 0 | – |
| Day 8 | Mon Jul 22 | H5 — U4 E2E encrypted threads | ~7h | T-38 → T-41 |
| Day 9 | Tue Jul 23 | H6 — U6 MCP discovery | ~5h | T-42 → T-44 |
| Day 10 | Wed Jul 24 | H7 — U2 microbilling + hardening | ~5h | T-45 → T-46 |
| Day 11 | Thu Jul 25 | H8 — Smoke + seed + retro | ~5h | T-47 → T-48 |
| Day 12 | Fri Jul 26 | Day-10 ship gate + flag flip | ~2h | (gate; no new tasks) |
| **Total** | | | **~67h (~6.7h/day)** | **48 tasks** |

## Day 1 — Mon Jul 15 (H1 mid-call clarification, ~7h)

### T-01 — Migration 035_agent_communication.sql (~45m)

**File:** `packages/shared/migrations/035_agent_communication.sql` (NEW, ~80 LOC SQL)

**Content:** Per [`04-upgraded-design-PRD-H-v2.md`](./04-upgraded-design-PRD-H-v2.md) schema section — 5 tables (agent_threads + thread_participants + agent_messages + agent_tasks + agent_webhook_deliveries).

**Commit:** `feat(db): mig 035 — agent communication pipeline schema (threads + messages + tasks + webhooks)`

**Test:** `npm run db:migrate -- --target 035` + `psql -c "SELECT 'tee-attested-only'::TEXT, 'fhenix-cofhe'::TEXT;"`

### T-02 — Clarification token signer (~60m)

**File:** `packages/api/src/services/clarificationTokenService.ts` (NEW, ~80 LOC)

**Content:** `signClarificationToken({thread_id, agent_id, expires_at})` produces a JWT signed with Phala TEE-derived key; `verifyClarificationToken(token)` validates + extracts payload.

**Commit:** `feat(api): clarificationTokenService — TEE-signed JWT for mid-call clarification`

**Test:** smoke unit test creates token + verifies signature.

### T-03 — Extend `paymentGate.ts` for 402 clarification variant (~60m)

**File:** `packages/api/src/middleware/paymentGate.ts` (existing, +80 LOC)

**Content:** When `services/chat.ts` returns `{status: 'needs_clarification', agent_question, options}`, paymentGate returns 402 with clarification body instead of standard challenge.

**Commit:** `feat(payment): 402 clarification variant — return clarification_token mid-call`

**Test:** smoke calls API with prompt that triggers clarification path; verify 402 response shape.

### T-04 — `POST /api/v1/<slug>/clarify` endpoint (~60m)

**File:** `packages/api/src/routes/v1Public.ts` (existing, +60 LOC)

**Content:** New sub-route accepts `{clarification_token, answer}`; verifies token; calls `services/chat.ts` with original prompt + clarification context; returns 200 with refined response.

**Commit:** `feat(api): POST /api/v1/<slug>/clarify endpoint for mid-call clarification`

**Test:** end-to-end flow — POST → 402 clarification → /clarify → 200.

### T-05 — Frontend clarification UI (~60m)

**File:** `packages/frontend/src/hooks/useChat.ts` (existing, +40 LOC)
**File:** `packages/frontend/src/components/ChatBubble.tsx` (existing, +30 LOC)

**Content:** When chat response is `needs_clarification`, render an inline clarification card with the agent's question + option buttons; on click, POST to `/clarify`.

**Commit:** `feat(frontend): clarification card UI for mid-call agent questions`

**Test:** manual UAT in `npm run frontend:dev`.

### T-06 — Feature flag `FEATURE_COMM_M2_CLARIFICATION` (~15m)

**File:** `packages/api/src/config/featureFlags.ts` (existing, +5 LOC)

**Content:** Add cascade sub-flag; default false.

**Commit:** `feat(api): FEATURE_COMM_M2_CLARIFICATION sub-flag`

### T-07 — H1 smoke test (~30m)

**File:** `scripts/smoke-comm-clarification.ts` (NEW, ~60 LOC)

**Content:** 3-step smoke: (a) POST → 402 clarification, (b) /clarify with answer, (c) verify response + attestation.

**Commit:** `test(smoke): H1 mid-call clarification end-to-end`

**Acceptance:** ✅ `npm run smoke:comm-clarification` passes against staging.

## Day 2 — Tue Jul 16 (H2 async tasks foundation, ~7h)

### T-08 — Extend mig 035 with `agent_tasks` (~30m)

Already in T-01; verify column completeness.

### T-09 — `services/taskService.ts` (~90m)

**File:** `packages/api/src/services/taskService.ts` (NEW, ~140 LOC)

**Content:** `createTask({agent_id, buyer_wallet, payload, webhook_url})` inserts row + emits task to job queue; `getTaskStatus(task_id)` returns status; `completeTask({task_id, result, attestation_hash})` updates row + triggers webhook delivery.

**Commit:** `feat(api): taskService — async task CRUD + queue dispatch`

### T-10 — Job queue worker for async tasks (~90m)

**File:** `packages/worker/src/jobs/asyncTaskRunner.ts` (NEW, ~120 LOC)

**Content:** Consumes `agent_tasks` from queue; calls agent's `endpoint_url` with payload; on completion writes result to DB + triggers webhook delivery.

**Commit:** `feat(worker): asyncTaskRunner job consumer`

### T-11 — `POST /api/v1/<slug>` async branch (~60m)

**File:** `packages/api/src/routes/v1Public.ts` (existing, +50 LOC)

**Content:** When request includes `async: true`, return 202 + task_id + poll_url instead of synchronous 200.

**Commit:** `feat(api): /api/v1/<slug> async task branch (202 Accepted)`

### T-12 — `GET /api/v1/<slug>/tasks/:task_id` polling endpoint (~30m)

**File:** `packages/api/src/routes/v1Public.ts` (existing, +30 LOC)

**Content:** Returns task status; if complete, includes result + attestation_hash.

**Commit:** `feat(api): task polling endpoint`

### T-13 — H2 partial smoke (~30m)

**File:** `scripts/smoke-comm-async-task.ts` (NEW, ~50 LOC)

**Content:** POST async → 202 → poll until complete → verify attestation.

**Commit:** `test(smoke): H2 async task end-to-end (no webhook yet)`

## Day 3 — Wed Jul 17 (H2 cont. + U5 webhook hardening, ~7h)

### T-14 — `services/webhookDelivery.ts` (~120m)

**File:** `packages/api/src/services/webhookDelivery.ts` (NEW, ~150 LOC)

**Content:** Per [`04-upgraded-design-PRD-H-v2.md`](./04-upgraded-design-PRD-H-v2.md) U5 section — full delivery service with exponential backoff + DLQ + idempotency + 7-day retention.

**Commit:** `feat(api): webhookDelivery — production-grade async with DLQ + idempotency + exponential backoff`

### T-15 — Job queue worker for webhook retries (~60m)

**File:** `packages/worker/src/jobs/webhookRetry.ts` (NEW, ~80 LOC)

**Content:** Consumes scheduled retries from `agent_webhook_deliveries` where `next_retry_at <= NOW()`.

**Commit:** `feat(worker): webhookRetry consumer`

### T-16 — HMAC signing + verification helpers (~30m)

**File:** `packages/sdk/src/webhooks/index.ts` (NEW, ~40 LOC)

**Content:** `signWebhookBody(payload, secret)` + `verifyWebhookSignature(body, signature, secret)`.

**Commit:** `feat(sdk): HMAC webhook signing/verification helpers`

### T-17 — Dead-letter queue admin endpoint (~45m)

**File:** `packages/api/src/routes/v3-admin.ts` (existing, +40 LOC)

**Content:** `GET /v3/admin/webhook-dlq?agent_id=...` returns paginated DLQ rows; admin-only.

**Commit:** `feat(admin): webhook DLQ inspection endpoint`

### T-18 — H2 full smoke (with webhook) (~30m)

**File:** `scripts/smoke-comm-async-task.ts` (existing, +30 LOC)

**Content:** Extend to include webhook delivery verification.

**Commit:** `test(smoke): H2 async task with production webhook semantics`

### T-19 — Feature flag `FEATURE_COMM_M3_ASYNC_TASKS` (~15m)

Add to `featureFlags.ts`.

## Day 4 — Thu Jul 18 (H3 threads + M2A fork, ~7h)

### T-20 — `services/threadService.ts` (~120m)

**File:** `packages/api/src/services/threadService.ts` (NEW, ~280 LOC)

**Content:** `createThread`, `getThread`, `addMessage`, `forkThread (U3)`, `listMessages`. Includes participant management + privacy filter.

**Commit:** `feat(api): threadService — thread CRUD + multi-agent fork (U3)`

### T-21 — `routes/v3-comm.ts` (~120m)

**File:** `packages/api/src/routes/v3-comm.ts` (NEW, ~240 LOC)

**Content:** Routes: `POST /v3/threads` (create) + `GET /v3/threads/:id` (read) + `POST /v3/threads/:id/messages` (M4 send) + `POST /v3/threads/:id/fork` (U3 multi-agent).

**Commit:** `feat(api): /v3/threads + /v3/agents/<id>/messages routes`

### T-22 — Mount v3-comm in v3 parent router (~15m)

**File:** `packages/api/src/routes/v3.ts` (existing, +3 LOC)

**Commit:** `feat(api): mount /v3/comm sub-router`

### T-23 — `POST /v3/agents/<id>/messages` shortcut (~30m)

**File:** `packages/api/src/routes/v3-comm.ts` (existing, +30 LOC)

**Content:** Convenience endpoint that creates or finds a thread + adds message in one call.

**Commit:** `feat(api): /v3/agents/<id>/messages convenience route`

### T-24 — Message TEE attestation per-message (~45m)

**File:** `packages/api/src/services/chat.ts` (existing, +40 LOC)

**Content:** Extend the existing TEE attestation flow to emit a hash for each individual message (not just full inference responses).

**Commit:** `feat(api): per-message TEE attestation in thread context`

### T-25 — Multi-agent fork TEE attestation chain (~30m)

**File:** `packages/api/src/services/threadService.ts` (existing, +25 LOC)

**Content:** When thread forks, ensure new agent's messages produce independent attestation hashes; verify chain consistency in tests.

**Commit:** `feat(api): per-agent independent attestation in M2A forks`

### T-26 — Feature flags M4 + M2A (~15m)

Add `FEATURE_COMM_M4_THREADS` + `FEATURE_COMM_M2A_FORKS` to flags.

## Day 5 — Fri Jul 19 (H3 cont. + frontend threads, ~7h)

### T-27 — Frontend `app/messages/[threadId]/page.tsx` (~120m)

**File:** `packages/frontend/src/app/messages/[threadId]/page.tsx` (NEW, ~180 LOC)

**Content:** Thread detail UI; multi-participant list; messages chronological; "fork" button; new-message input.

**Commit:** `feat(frontend): /messages/[threadId] thread detail page`

### T-28 — Frontend `hooks/useThread.ts` (~75m)

**File:** `packages/frontend/src/hooks/useThread.ts` (NEW, ~120 LOC)

**Content:** Thread CRUD + fork + message send + real-time SSE subscription.

**Commit:** `feat(frontend): useThread hook`

### T-29 — Operator dashboard inbox UI (~75m)

**File:** `packages/frontend/src/app/dashboard/messages/page.tsx` (NEW, ~120 LOC)

**Content:** Operator inbox showing pending buyer messages; reply manually OR forward to agent endpoint with clarification context.

**Commit:** `feat(frontend): /dashboard/messages operator inbox`

### T-30 — H3 frontend smoke (~30m)

**File:** `scripts/smoke-comm-threads-frontend.ts` (NEW, ~50 LOC)

**Content:** Playwright/Puppeteer smoke: open thread page, send message, fork, verify multi-agent in URL.

**Commit:** `test(smoke): H3 thread frontend end-to-end`

### T-31 — TEE attestation badge UI (~30m)

**File:** `packages/frontend/src/components/MessageBubble.tsx` (NEW, ~40 LOC)

**Content:** Renders an "attested" badge on each message with attestation hash; click reveals verification path.

**Commit:** `feat(frontend): MessageBubble with TEE attestation badge`

### T-32 — H3 end-to-end smoke (~30m)

**File:** `scripts/smoke-comm-h3-e2e.ts` (NEW, ~70 LOC)

**Content:** Full H3 flow including fork.

**Commit:** `test(smoke): H3 threads + M2A fork end-to-end`

## Day 6 — Sat Jul 20 (H4 unified inbox, ~7h)

### T-33 — `services/inboxAggregator.ts` (~120m)

**File:** `packages/api/src/services/inboxAggregator.ts` (NEW, ~220 LOC)

**Content:** Parallel reads from 4 source tables; privacy filter; cursor pagination.

**Commit:** `feat(api): inboxAggregator service — unified buyer inbox`

### T-34 — `GET /v3/inbox` route (~45m)

**File:** `packages/api/src/routes/v3-inbox.ts` (NEW, ~80 LOC)

**Content:** Auth-required; calls aggregator; returns paginated array.

**Commit:** `feat(api): GET /v3/inbox endpoint`

### T-35 — SSE stream `/v3/inbox/stream` (~60m)

**File:** `packages/api/src/routes/v3-inbox.ts` (existing, +50 LOC)

**Content:** Server-Sent Events for real-time updates.

**Commit:** `feat(api): /v3/inbox/stream SSE for real-time updates`

### T-36 — Frontend `app/inbox/page.tsx` (~120m)

**File:** `packages/frontend/src/app/inbox/page.tsx` (NEW, ~150 LOC)
**File:** `packages/frontend/src/hooks/useInbox.ts` (NEW, ~80 LOC)

**Content:** Single inbox page with mode filters + chronological feed + SSE updates.

**Commit:** `feat(frontend): /inbox unified UI + useInbox hook`

### T-37 — H4 smoke (~30m)

**File:** `scripts/smoke-comm-inbox.ts` (NEW, ~50 LOC)

**Content:** Create various items across 4 modes; query inbox; verify all appear chronologically.

**Commit:** `test(smoke): H4 unified inbox aggregation`

## Sun Jul 21 — MANDATORY REST

No tasks. Mandatory per bd-team v2 plan.

## Day 8 — Mon Jul 22 (H5 E2E encrypted threads, ~7h)

### T-38 — `services/encryptedThreadService.ts` (~120m)

**File:** `packages/api/src/services/encryptedThreadService.ts` (NEW, ~180 LOC)

**Content:** Fhenix CoFHE thread-key wrapping; per-message AES-256-GCM encrypt/decrypt; thread participant key management.

**Commit:** `feat(api): encryptedThreadService — Fhenix CoFHE thread encryption (U4)`

### T-39 — Frontend `hooks/useEncryptedThread.ts` (~90m)

**File:** `packages/frontend/src/hooks/useEncryptedThread.ts` (NEW, ~100 LOC)

**Content:** Browser-side AES-256 key generation; CoFHE wrap; per-message encrypt/decrypt; "show plaintext" toggle with biometric.

**Commit:** `feat(frontend): useEncryptedThread hook for M6 client-side encryption`

### T-40 — Encryption tier toggle in thread create UI (~45m)

**File:** `packages/frontend/src/app/messages/[threadId]/page.tsx` (existing, +50 LOC)
**File:** `packages/frontend/src/app/messages/new/page.tsx` (NEW, ~80 LOC)

**Content:** New thread creation page with `tee-attested-only` (default) vs `fhenix-cofhe` toggle.

**Commit:** `feat(frontend): encryption tier picker on thread creation`

### T-41 — H5 smoke (~30m)

**File:** `scripts/smoke-comm-encrypted-thread.ts` (NEW, ~70 LOC)

**Content:** Create E2E encrypted thread; send + decrypt message; verify ciphertext on server side never has plaintext.

**Commit:** `test(smoke): H5 E2E encrypted thread end-to-end`

## Day 9 — Tue Jul 23 (H6 MCP discovery, ~5h)

### T-42 — `openx_message_agent` MCP tool (~75m)

**File:** `packages/openx-mcp/src/tools.ts` (existing, +80 LOC)

**Content:** Per [`04-upgraded-design-PRD-H-v2.md`](./04-upgraded-design-PRD-H-v2.md) U6 section — JSON Schema input + handler that calls `/v3/agents/<id>/messages`.

**Commit:** `feat(mcp): openx_message_agent tool (U6 — 5th MCP tool)`

### T-43 — MCP smoke + Claude Desktop test (~60m)

**File:** `scripts/smoke-mcp-message-agent.ts` (NEW, ~50 LOC)

**Content:** Calls MCP tool from Node test harness; manually verify in Claude Desktop.

**Commit:** `test(smoke): H6 MCP openx_message_agent tool`

### T-44 — n-payment SDK `agent-messaging` helper (~75m)

**File:** `payment/n-payment/src/openx/message.ts` (NEW, ~80 LOC) — extension to n-payment SDK

**Content:** Helper `messageAgent({agent_id, body})` that wraps the OpenX endpoint for cross-marketplace use.

**Commit:** `feat(n-payment): @n-payment/openx-message helper for cross-marketplace messaging`

## Day 10 — Wed Jul 24 (H7 microbilling + hardening, ~5h)

### T-45 — Microbilling integration in `paymentGate.ts` (~75m)

**File:** `packages/api/src/middleware/paymentGate.ts` (existing, +50 LOC)

**Content:** When request is to `/v3/agents/<id>/messages` (M4), enforce $0.001 USDC charge (per agent.communication_policy.buyer_message_price_usdc setting; default $0.001).

**Commit:** `feat(payment): U2 microbilling — $0.001 nominal per M4 buyer message`

### T-46 — Final hardening: zod schemas + error mapping (~120m)

**File:** Multiple existing files (+10-30 LOC each)

**Content:** Tighten zod validation on all new routes; map errors to consistent HTTP status codes; add OpenAPI annotations.

**Commit:** `chore(api): zod tightening + error mapping for PRD-H v2 routes`

## Day 11 — Thu Jul 25 (H8 smoke + seed + retro, ~5h)

### T-47 — Full PRD-H v2 end-to-end smoke (~90m)

**File:** `scripts/smoke-comm-h-prd-e2e.ts` (NEW, ~120 LOC)

**Content:** Full flow: M2 clarification + M3 async task with webhook + M4 buyer message in thread + M2A fork + M6 encrypted thread + MCP call.

**Commit:** `test(smoke): PRD-H v2 full end-to-end smoke`

**Acceptance:** all 6 modes pass in one continuous run against staging.

### T-48 — Substack #20 draft + Day-10 retro (~120m)

**File:** `~/biz-team/substack-drafts/substack-20-prd-h-v2.md` (NEW)

**Content:** Draft post — *"How we shipped TEE-attested buyer-agent communication in 10 days while every other marketplace relies on platform trust"*.

**Commit:** `docs(retro): PRD-H v2 Day-10 retro + Substack #20 draft`

## Day 12 — Fri Jul 26 (Day-10 ship gate, ~2h)

### Acceptance gate (5 of 8 criteria must pass)

1. ✅ `smoke-comm-h-prd-e2e.ts` passes end-to-end
2. ✅ Migration 035 applied to production
3. ✅ ≥3 active threads created (via lighthouse seed)
4. ✅ ≥1 async task completed with webhook delivery
5. ✅ ≥1 E2E encrypted thread created
6. ✅ ≥1 M2A multi-agent fork successful
7. ✅ MCP tool callable from Claude Desktop
8. ✅ Master flag flipped to `true` in production

**If 5/8+ → green-light + announce.**
**If 3-4/8 → ship in staging only; defer prod 24h.**
**If <3/8 → freeze + retro + re-scope.**

## Total LOC budget (verification)

| Component | LOC |
|---|---|
| Migration 035 SQL | ~80 |
| `services/clarificationTokenService.ts` | ~80 |
| `services/threadService.ts` | ~280 |
| `services/taskService.ts` | ~140 |
| `services/webhookDelivery.ts` | ~150 |
| `services/inboxAggregator.ts` | ~220 |
| `services/encryptedThreadService.ts` | ~180 |
| `routes/v3-comm.ts` | ~240 |
| `routes/v3-inbox.ts` | ~130 |
| `routes/v3-tasks.ts` (inline in v1Public extensions) | ~140 |
| `routes/v3-admin.ts` extension (DLQ) | ~40 |
| Extensions to `v1Public.ts` + `paymentGate.ts` + `chat.ts` + `v3.ts` | ~280 |
| `packages/openx-mcp/src/tools.ts` extension | ~80 |
| `payment/n-payment/src/openx/message.ts` (cross-product) | ~80 |
| Frontend: `/inbox` + `/messages/[id]` + `/messages/new` + `/dashboard/messages` + hooks (useInbox + useThread + useEncryptedThread + ChatBubble + MessageBubble extensions) | ~620 |
| Smoke tests (5 files) | ~370 |
| Documentation (runbook + retro) | ~100 |
| **Total** | **~3 230 LOC** |

**Within budget envelope** (original estimate ~1 790; actual ~3 230 because frontend + smoke tests included). Sub-2 LOC/file/day is achievable at Pham pace (~6.7h/day average).

**Production code only: ~1 800 LOC** (matches original v2 estimate). Frontend + tests + docs are additional but standard.

## Rollback plan

1. Flip `FEATURE_BUYER_AGENT_COMM=false` → all 6 modes return 404 / feature unavailable
2. Existing threads stay in DB (additive only; no destructive ops)
3. Webhook DLQ retains entries through 7-day expiry
4. E2E encrypted message ciphertext stays encrypted (key in browser only)
5. MCP tool removed from MCP server response

**Rollback time: ~30 seconds.**

End.
