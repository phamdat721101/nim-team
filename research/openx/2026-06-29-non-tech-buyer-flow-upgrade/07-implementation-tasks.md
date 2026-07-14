# 07 — Implementation tasks (T-001 → T-058)

## Sprint calendar — Mon Jul 13 → Fri Jul 24 2026 (12 days)

| Day | Date | Focus | Task IDs | Hours |
|---|---|---|---|---:|
| 1 | Mon Jul 13 | K1 Coinflow scaffolding | T-001…T-007 | 6.0 |
| 2 | Tue Jul 14 | K1 frontend modal + adapter | T-008…T-014 | 6.5 |
| 3 | Wed Jul 15 | K1 smoke test + flag wiring | T-015…T-019 | 4.5 |
| 4 | Thu Jul 16 | K2 schema + service | T-020…T-026 | 6.5 |
| 5 | Fri Jul 17 | **Mid-sprint gate** — K1+K2 staging demo | T-027…T-031 | 6.0 |
| 6 | Sat Jul 18 | K2 middleware + frontend hook | T-032…T-036 | 5.5 |
| 7 | Sun Jul 19 | **Mandatory rest** | — | 0 |
| 8 | Mon Jul 20 | K3 delivery service + Postmark/SES | T-037…T-042 | 6.0 |
| 9 | Tue Jul 21 | K3 Zalo adapter + push + worker | T-043…T-047 | 6.5 |
| 10 | Wed Jul 22 | K4 verb migration + `/jobs` page | T-048…T-053 | 5.5 |
| 11 | Thu Jul 23 | K4 bookmarkable result + integration | T-054…T-056 | 4.0 |
| 12 | Fri Jul 24 | **Ship gate** — E2E smoke + flag flip 24h soak | T-057…T-058 | 3.0 |
| **Total** | | | **58 tasks** | **~60 h** |

`SUN Jul 19` is **mandatory rest** per bd-team v2 plan. The total ~60 h leaves ~12 h of buffer.

## K1 — Card-to-USDC topup (T-001 → T-019)

### Day 1 — Mon Jul 13 (6.0 h)

- **T-001** [scaffold] (45 min) Create `packages/api/src/routes/v4-credits.ts` + register in `server.ts`. Skeleton routes `POST /v4/credits/topup-init` + `POST /v4/credits/topup-confirm` + `GET /v4/credits/balance`. Commit: *"chore(api): scaffold v4-credits router"*.
- **T-002** [adapter] (75 min) Create `packages/api/src/services/coinflowAdapter.ts` (~160 LOC). Implements `initTopupSession` + `verifyCallback` + `decodeAmount` against Coinflow's Node SDK. Wrap env vars: `COINFLOW_MERCHANT_ID`, `COINFLOW_API_KEY`, `COINFLOW_WEBHOOK_SECRET`. Commit.
- **T-003** [adapter test] (45 min) `scripts/smoke-coinflow.ts` — calls `initTopupSession` against Coinflow's sandbox; asserts the widget URL is `https://*.coinflow.cash/*`. Commit.
- **T-004** [TS types] (30 min) Update `packages/shared/src/types.ts` with `TopupSession` + `CreditTransaction` + `BuyerCredit`. Export from index.
- **T-005** [feature flag] (30 min) Wire `FEATURE_CREDIT_TOPUP=false` in `packages/api/src/env.ts` + frontend's `lib/featureFlags.ts`. Document in `.env.production.example`.
- **T-006** [migration draft] (60 min) Write `packages/shared/migrations/037_buyer_credits.sql` (full schema from PRD-K design doc). Test apply locally + rollback.
- **T-007** [migration apply] (30 min) Apply mig 037 to local Postgres + Supabase staging. Verify `buyer_credits` empty table exists + indexes.

### Day 2 — Tue Jul 14 (6.5 h)

- **T-008** [frontend modal scaffold] (60 min) Create `packages/frontend/src/components/BuyCreditsModal.tsx` skeleton: 5 preset buttons + custom input + close button. Tailwind classes from existing OpenX tokens.
- **T-009** [Coinflow widget embed] (90 min) Implement `<Coinflow Purchase />` widget from `@coinflowlabs/react`. Listen for `onSuccess` / `onCancel` / `onError`. Test against Coinflow sandbox.
- **T-010** [topup hook] (60 min) Create `packages/frontend/src/hooks/useBuyerCredits.ts` — exposes `{ balance, topupInit, refresh }`. Calls v4 endpoints.
- **T-011** [trigger flow] (45 min) Wire `BuyCreditsModal` open from `<CreditBalancePill>` placeholder + from any "Low balance" inline badge. Modal opens, completes a sandbox topup, modal closes.
- **T-012** [webhook handler] (75 min) Implement `POST /v4/credits/topup-confirm` — verify Coinflow HMAC + increment `buyer_credits.balance_usdc` atomically + INSERT `credit_transactions` row.
- **T-013** [idempotency] (30 min) Add `external_ref` UNIQUE constraint check on `credit_transactions` so re-delivered webhooks don't double-credit.
- **T-014** [unit tests] (30 min) Jest tests for `coinflowAdapter.verifyCallback` + `buyerCreditsService.processTopup`.

### Day 3 — Wed Jul 15 (4.5 h)

- **T-015** [frontend balance fetch] (30 min) Add `GET /v4/credits/balance` call in `<AppShell>` on mount when authenticated. Cache in react-query.
- **T-016** [E2E smoke] (90 min) `scripts/smoke-credit-topup.ts` — opens Coinflow sandbox, completes $5 topup, polls balance until ≥ $5, asserts `credit_transactions` row exists with `tx_type='topup'`. Commit.
- **T-017** [copy review] (30 min) Walk every string in the modal + tooltip. Replace any "wallet" / "USDC" / "blockchain" / "transaction" / "gas" with non-tech words. Brief Pham on the copy decisions.
- **T-018** [Apple Pay test] (45 min) Use Apple Pay sandbox card on Mac Safari; confirm 10-15 s end-to-end latency. Document in `docs/runbooks/credit-topup-e2e.md`.
- **T-019** [flag flip to staging] (30 min) Set `FEATURE_CREDIT_TOPUP=true` on staging. Smoke from a real browser session. Confirm flag-off cascade still works.

## K2 — Marketplace-wide credit pool (T-020 → T-036)

### Day 4 — Thu Jul 16 (6.5 h)

- **T-020** [service] (90 min) Create `packages/api/src/services/buyerCreditsService.ts` (~380 LOC). Methods: `getBalance` / `attemptSpend` (atomic with `FOR UPDATE`) / `processTopup` / `listTransactions`.
- **T-021** [middleware] (75 min) Create `packages/api/src/middleware/creditSpendMiddleware.ts` (~90 LOC). Plug into `v1Public.ts` BEFORE the existing x402 paywall logic.
- **T-022** [v1Public integration] (45 min) Modify `routes/v1Public.ts` to call `creditSpendMiddleware` before 402 challenge. Confirm the new path attaches `X-OpenX-Credit-Receipt` header on success.
- **T-023** [paid_calls extension] (30 min) Update `paidCallLedger.ts` to accept `method='credit_pool'` and link to `credit_transaction_id` in metadata.
- **T-024** [feature flag] (30 min) Wire `FEATURE_CREDIT_POOL=false`. Cascade off makes middleware a no-op.
- **T-025** [TS types] (15 min) Update shared types for `CreditSpendResult`.
- **T-026** [unit tests] (60 min) 5 Jest tests for `buyerCreditsService.attemptSpend`: success / insufficient / idempotent / concurrent / negative-amount. Confirm atomicity.

### Day 5 — Fri Jul 17 (6.0 h) — **MID-SPRINT GATE**

- **T-027** [E2E smoke against staging] (90 min) `scripts/smoke-credit-spend.ts` — top up $5, hire 3 different agents at $0.05 each, assert balance = $4.85, assert 3 `credit_transactions` rows + 3 `paid_calls` rows with `method='credit_pool'`.
- **T-028** [concurrent spend test] (45 min) Race condition test: 10 parallel hires at $0.50 from a $3 balance. Expect 6 success + 4 fall-through-to-x402. No double-spend.
- **T-029** [mid-sprint demo] (90 min) Live demo to Pham: top up $10 via Apple Pay → hire 3 agents → close tab → return → balance shows $9.85 in header. **DECISION GATE:** if E2E green + Pham approves UX, continue. If not, freeze + 1-day retro.
- **T-030** [low-balance UX] (75 min) Inline "Low balance · top up" badge appears when `balance < 3 × agent_price`. One-tap re-opens `BuyCreditsModal`.
- **T-031** [credit pill polish] (30 min) `<CreditBalancePill>` shows `$8.43` with hover tooltip *"Tap to add credit"*. Updates on every spend via react-query refetch.

### Day 6 — Sat Jul 18 (5.5 h)

- **T-032** [agent run integration] (75 min) Modify `/agent/[id]/run` page to send `X-OPENX-USE-CREDITS: true` header on submit. Show "Hire for $X · pays from credit ($Y left)" CTA.
- **T-033** [bundle integration] (45 min) `/bundles/[id]` — atomic multi-spend across N agents. One DB TX deducts the sum.
- **T-034** [error UI] (45 min) When credit-spend fails AND x402 also fails (e.g., user is non-Privy + no card), surface a clean "Add credit to continue" CTA instead of generic error.
- **T-035** [free-demo precedence] (30 min) Free-demo path (`paid_calls.method='demo'`) keeps precedence — credit pool only kicks in for paid calls. Test.
- **T-036** [seller payout invariance] (90 min) Verify nightly settlement cron in `services/sellerPayoutService.ts` correctly aggregates `paid_calls` regardless of `method='credit_pool'` vs `method='x402'`. Add unit test.

### Day 7 — Sun Jul 19 — **MANDATORY REST**

## K3 — Multi-channel result delivery (T-037 → T-047)

### Day 8 — Mon Jul 20 (6.0 h)

- **T-037** [delivery service] (75 min) Create `packages/api/src/services/deliveryService.ts` (~260 LOC). `dispatchDelivery(args)` writes pending rows to `result_deliveries`; `processPending()` is the worker tick.
- **T-038** [Postmark adapter] (60 min) `services/emailAdapter.ts` (~120 LOC) — Postmark client (env `POSTMARK_TOKEN`); fallback to SES via `@aws-sdk/client-ses` if Postmark fails.
- **T-039** [email template] (45 min) HTML + plain-text template for "Your OpenX hire result · {{agent_name}}." React-email or hand-rolled MJML.
- **T-040** [worker tick] (60 min) Add `processPendingDeliveries` to `packages/worker/src/index.ts`; runs every 5 s. Marks `sent` / `failed` with retry.
- **T-041** [delivery toggle UX] (60 min) `<DeliveryChannelToggle>` component on `/agent/[id]/run` — checkbox list "Email me · Browser push · Zalo (Vietnam)." Persists per-user via `buyer_credits.preferred_delivery`.
- **T-042** [smoke test] (30 min) `scripts/smoke-delivery-channels.ts` — hire an agent with email checked → assert email lands in test inbox within 30 s.

### Day 9 — Tue Jul 21 (6.5 h)

- **T-043** [Zalo adapter] (90 min) `services/zaloAdapter.ts` (~160 LOC) — `getOAAccessToken` (cached) + `sendMessage(zalo_user_id, text, buttons[])`. Use Zalo OA Open API v3 (June 2026 stable).
- **T-044** [Zalo follow flow] (60 min) `/settings/notifications` shows QR code → buyer scans → Zalo callback hits `POST /v3/zalo/webhook` → INSERT `zalo_subscriptions` row → buyer enters one-time link code in OpenX → `user_id` linked. Document the flow in `docs/runbooks/zalo-link.md`.
- **T-045** [FCM web push] (75 min) Set up Firebase Cloud Messaging on a `pwa-service-worker.js` + `/api/v4/push/subscribe` endpoint. Sends a push to the buyer's browser when result is ready.
- **T-046** [webhook delivery] (30 min) `channel='webhook'` — POSTs to buyer-supplied URL with HMAC-signed payload. Useful for AI-agent buyers who want async delivery to their own infrastructure.
- **T-047** [E2E delivery test] (60 min) Hire 1 long-running async agent (mock seller delay 30 s); assert all 3 channels (email + Zalo + push) deliver in correct order with correct payload.

## K4 — "Hire" verb + `/jobs` tracker (T-048 → T-056)

### Day 10 — Wed Jul 22 (5.5 h)

- **T-048** [verb migration] (60 min) `git grep` "Run" / "Try" / "View" / "Execute" / "task" / "paid call" across `packages/frontend/src/` buyer-facing files. Replace with "Hire" / "Hire for $X" / "Job" / "Job result." ~30 sites, ~100 LOC of edits. Commit per surface.
- **T-049** [AgentCard polish] (30 min) Show price prominently in CTA: `Hire — $0.05` or `Try free` (for free-tier agents). Strip "USDC" suffix from card body.
- **T-050** [MarketplaceCard polish] (30 min) Same as AgentCard for `/marketplace` cards.
- **T-051** [/jobs page] (90 min) Create `packages/frontend/src/app/jobs/page.tsx` (~280 LOC). Chronological list of `paid_calls` for the logged-in buyer + status pills + "view" / "re-hire" buttons. Lists active (running/pending) + recent (last 30).
- **T-052** [/jobs API] (45 min) New `GET /v3/jobs` endpoint in `v3.ts` — returns `{ active: [], recent: [] }` paginated. Joins `paid_calls` + `agents` + `result_deliveries`.
- **T-053** [job filter chips] (30 min) Filter `/jobs` by category / agent / status. Reuses existing OpenX chip patterns.

### Day 11 — Thu Jul 23 (4.0 h)

- **T-054** [/jobs/[id] result page] (90 min) Create `packages/frontend/src/app/jobs/[paid_call_id]/page.tsx` (~180 LOC). Renders full answer + artifacts + cost + agent + timestamp + "Re-hire same task" button. Public route but body redacted if `req.session.user_id !== row.user_id`.
- **T-055** [bookmarkable URL] (45 min) Generate share URLs `/jobs/<id>?token=…` — token-signed JWT (HS256, 7-day expiry) that lets a colleague view the answer without OpenX login. Optional opt-in by the buyer.
- **T-056** [header pill final wire] (45 min) `<CreditBalancePill>` final styling + "3 jobs running · 12 done" companion text. Click-through navigates to `/jobs`.

## Final integration + ship (T-057 → T-058)

### Day 12 — Fri Jul 24 (3.0 h) — **SHIP GATE**

- **T-057** [full E2E smoke] (90 min) `scripts/smoke-buyer-full-flow.ts` — full path from cold session: open `/` → discover "translate Vietnamese contract" → click candidate → free-demo answer → top up $5 → hire same agent → 3 deliveries (email + push) → return to `/jobs` → click prior job → see body. Exits 0 on green.
- **T-058** [staging soak + production flip] (90 min) Run smoke 3× on staging. After 24h soak with no error logs, flip `FEATURE_BUYER_CREDITS=true` + 4 cascade flags on production. Tweet from `@openxso` + post Substack #18 retro the same evening.

## Test coverage map

| File | New tests |
|---|---|
| `services/buyerCreditsService.test.ts` | 5 tests (success / insufficient / idempotent / concurrent / negative) |
| `services/deliveryService.test.ts` | 4 tests (per channel × success / fail with retry) |
| `services/coinflowAdapter.test.ts` | 3 tests (init / verify-callback HMAC / decode-amount) |
| `services/zaloAdapter.test.ts` | 2 tests (token-cache / message-send) |
| `middleware/creditSpendMiddleware.test.ts` | 4 tests (flag-off / ample-balance / insufficient-fallthrough / wallet-only-user) |
| `scripts/smoke-credit-topup.ts` | E2E against Coinflow sandbox |
| `scripts/smoke-credit-spend.ts` | E2E against staging API |
| `scripts/smoke-delivery-channels.ts` | E2E with mocked email + Zalo + FCM |
| `scripts/smoke-buyer-full-flow.ts` | Full buyer flow end-to-end |

**Cumulative new test coverage: 18 unit tests + 4 E2E smoke scripts.**

## Out of scope for PRD-K v1 (defer list)

- Multi-currency UI (USD only at v1)
- Refunds / dispute resolution (manual via support ticket; cron mark `tx_type='refund'`)
- Stripe Connect seller fiat payouts (Q3 Sep sprint)
- SMS delivery (iMessage / WhatsApp; defer to v0.2)
- Subscription tier ($20/mo unlimited)
- Per-agent FHE balance migration to new pool (FHE path stays parallel)
- Multiple buyer wallets (one user_id → one credit balance for now)
- Tax / VAT handling (defer to v0.2; ToS update)
- Vietnamese / Spanish / Mandarin UI localization (defer; Zalo bot is the VN entry channel)

## Pham-time accounting

| Category | Hours |
|---|---:|
| K1 — Card-to-USDC topup | ~17 h (D1 + D2 + D3) |
| K2 — Credit pool middleware + service | ~22 h (D4 + D5 + D6) |
| K3 — Multi-channel delivery | ~12 h (D8 + D9) |
| K4 — Verb migration + /jobs page | ~10 h (D10 + D11) |
| Final E2E + ship | ~3 h (D12) |
| **Subtotal engineering** | **~64 h** |
| Substack #18 retro + 6 DMs | ~6 h |
| **Total Pham time** | **~70 h over 12 days = 5.8 h/day** |

**Sustainable.** 60 h/week cap is preserved with ~10 h of buffer + Sun Jul 19 rest.
