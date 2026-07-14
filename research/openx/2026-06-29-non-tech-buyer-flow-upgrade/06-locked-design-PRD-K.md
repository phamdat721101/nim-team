# 06 — Locked design: PRD-K (Buyer-Side Concierge v1)

## Architecture overview

```
                         ┌──────────────────────────────────────────────┐
                         │              FRONTEND (Next.js 14)           │
                         │                                              │
   Buyer browser ──────► │  /   (home; existing NL discover)            │
                         │  /agent/[id]/run (existing; +K3 toggle)      │
                         │  /jobs  (NEW K4 — buyer job tracker)         │
                         │  /jobs/[id]  (NEW K4 — bookmarkable result)  │
                         │                                              │
                         │  <BuyCreditsModal>   (NEW K1 — onramp)       │
                         │  <CreditBalancePill> (NEW K2 — header chip)  │
                         │  <DeliveryChannelToggle> (NEW K3)            │
                         │  <AgentCard> / <MarketplaceCard> (K4 verbs)  │
                         └────────────────┬─────────────────────────────┘
                                          │ HTTPS
                                          ▼
                         ┌────────────────────────────────────────────────┐
                         │             API (Express @ :3001)              │
                         │                                                │
                         │  POST /v4/credits/topup-init  (K1)             │
                         │  POST /v4/credits/topup-confirm (K1)           │
                         │  GET  /v4/credits/balance       (K2)           │
                         │  POST /v4/credits/spend         (K2 internal)  │
                         │  GET  /v3/jobs                  (K4)           │
                         │  GET  /v3/jobs/:id              (K4)           │
                         │                                                │
                         │  middleware/creditSpendMiddleware.ts (K2)      │
                         │    — sits BEFORE x402 paywall in v1Public.ts   │
                         │    — if balance ≥ price → atomic deduct,       │
                         │      bypass x402, attach receipt header        │
                         │    — else fall through to existing x402 path   │
                         │                                                │
                         │  services/buyerCreditsService.ts (K2)          │
                         │  services/deliveryService.ts     (K3)          │
                         │  services/zaloAdapter.ts          (K3)         │
                         │  services/coinflowAdapter.ts      (K1)         │
                         └────────────────┬───────────────────────────────┘
                                          │
                                          ▼
                         ┌────────────────────────────────────────────────┐
                         │           Postgres (Supabase)                  │
                         │                                                │
                         │  NEW TABLE: buyer_credits                      │
                         │  NEW TABLE: credit_transactions                │
                         │  NEW TABLE: result_deliveries                  │
                         │  NEW TABLE: zalo_subscriptions                 │
                         │                                                │
                         │  Existing: paid_calls, agents, sellers,        │
                         │  threads, messages, async_tasks                │
                         └────────────────────────────────────────────────┘
                                          │
                                          ▼
              ┌──────────────────┬──────────────────┬──────────────────┐
              │ Privy + Coinflow │  Postmark / SES  │   Zalo OA Bot    │
              │   (K1 onramp)    │   (K3 email)     │   (K3 chat)      │
              └──────────────────┴──────────────────┴──────────────────┘
```

All 4 systems behind the dashed boundary are **external + already production-grade**. None are new trust anchors. The OpenX core is unchanged; PRD-K is a UX layer + 1 SQL table + 3 external adapter integrations.

## Master feature flag

```
FEATURE_BUYER_CREDITS=false              # master kill switch (default off)
  ├── FEATURE_CREDIT_TOPUP=false         # K1: Coinflow onramp modal
  ├── FEATURE_CREDIT_POOL=false          # K2: marketplace-wide pool + middleware
  ├── FEATURE_RESULT_DELIVERY=false      # K3: email/Zalo/push dispatcher
  └── FEATURE_HIRE_VERB=false            # K4: verb migration + /jobs page
```

**Rollback contract:** Flip `FEATURE_BUYER_CREDITS=false` → cascade → byte-identical current behavior. Database migrations are additive only (no DROPs, no destructive ALTERs).

## Migration 037 — `buyer_credits` schema

```sql
-- 037_buyer_credits.sql
-- PRD-K — marketplace-wide buyer credit pool.
-- Additive only. Safe to re-run.

BEGIN;

-- ─── 1. buyer_credits — one row per buyer ─────────────────────────────────
CREATE TABLE IF NOT EXISTS buyer_credits (
  user_id            TEXT PRIMARY KEY,
  balance_usdc       NUMERIC(12, 4) NOT NULL DEFAULT 0,
  total_topped_up    NUMERIC(12, 4) NOT NULL DEFAULT 0,
  total_spent        NUMERIC(12, 4) NOT NULL DEFAULT 0,
  currency           TEXT NOT NULL DEFAULT 'USD',
  email              TEXT,
  zalo_user_id       TEXT,
  preferred_delivery TEXT[] NOT NULL DEFAULT '{onpage}',
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_topup_at      TIMESTAMPTZ,
  last_spend_at      TIMESTAMPTZ,
  CHECK (balance_usdc >= 0),
  CHECK (total_topped_up >= 0),
  CHECK (total_spent >= 0)
);

CREATE INDEX IF NOT EXISTS buyer_credits_email_idx ON buyer_credits(email)
  WHERE email IS NOT NULL;

-- ─── 2. credit_transactions — append-only audit log ──────────────────────
CREATE TABLE IF NOT EXISTS credit_transactions (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id            TEXT NOT NULL REFERENCES buyer_credits(user_id),
  tx_type            TEXT NOT NULL CHECK (tx_type IN ('topup', 'spend', 'refund', 'adjustment')),
  amount_usdc        NUMERIC(12, 4) NOT NULL,
  balance_after      NUMERIC(12, 4) NOT NULL,
  paid_call_id       UUID,
  external_ref       TEXT,  -- coinflow_session_id / stripe_payment_intent
  external_provider  TEXT,  -- 'coinflow' | 'moonpay' | 'manual'
  metadata           JSONB DEFAULT '{}',
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS credit_tx_user_idx ON credit_transactions(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS credit_tx_paid_call_idx ON credit_transactions(paid_call_id)
  WHERE paid_call_id IS NOT NULL;

-- ─── 3. result_deliveries — multi-channel delivery state ─────────────────
CREATE TABLE IF NOT EXISTS result_deliveries (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  paid_call_id       UUID NOT NULL,
  user_id            TEXT NOT NULL,
  channel            TEXT NOT NULL CHECK (channel IN ('email', 'zalo', 'push', 'webhook')),
  destination        TEXT NOT NULL,  -- email address / zalo user id / fcm token / webhook URL
  status             TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed', 'cancelled')),
  attempts           INTEGER NOT NULL DEFAULT 0,
  last_error         TEXT,
  payload            JSONB,
  scheduled_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  sent_at            TIMESTAMPTZ,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS result_del_pending_idx
  ON result_deliveries(status, scheduled_at)
  WHERE status = 'pending';

-- ─── 4. zalo_subscriptions — Zalo OA followers ───────────────────────────
CREATE TABLE IF NOT EXISTS zalo_subscriptions (
  zalo_user_id       TEXT PRIMARY KEY,
  user_id            TEXT REFERENCES buyer_credits(user_id),
  oa_id              TEXT NOT NULL,
  display_name       TEXT,
  follow_state       TEXT NOT NULL DEFAULT 'followed',
  language           TEXT DEFAULT 'vi',
  subscribed_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  unsubscribed_at    TIMESTAMPTZ
);

COMMIT;
```

100 lines of SQL. Additive only. Reverse migration is documented in `037_buyer_credits.down.sql` (DROPs in reverse order) but **never run in production**.

## Sub-PRD K1 — Card-to-USDC topup (Privy + Coinflow)

### Endpoints

```
POST /v4/credits/topup-init
  body: { amount_usdc: number, preset: '5'|'10'|'25'|'50'|'100'|'custom' }
  auth: Privy user
  returns: {
    session_id: string,
    coinflow_widget_url: string,
    expires_at: string,
    expected_landing_wallet: '0x…'
  }

POST /v4/credits/topup-confirm
  body: { session_id: string, coinflow_callback_payload: ... }
  auth: Coinflow HMAC signature (webhook)
  returns: { status: 'credited', new_balance_usdc: number, tx_id: 'uuid' }
```

### Frontend modal

`<BuyCreditsModal>` component renders 5 preset buttons + custom input. Selecting a preset opens Coinflow's hosted widget (iframe) — buyer enters card details / Apple Pay / Google Pay → Coinflow handles 3DS / KYC / settlement → on success, Coinflow callbacks `topup-confirm` → backend credits `buyer_credits.balance_usdc` atomically → frontend polls `GET /v4/credits/balance` and updates the header pill.

**End-to-end latency target: ≤ 15 s** from "tap preset" to "credit visible in header." Coinflow benchmarks: ~7-12 s typical for Apple Pay; ~15-25 s for card.

### Coinflow integration shape

```ts
// services/coinflowAdapter.ts
import { Coinflow } from '@coinflowlabs/react';

export async function initTopupSession(
  user_id: string,
  amount_usdc: number,
  landing_wallet: string,
): Promise<TopupSession> {
  const session = await coinflow.createPaymentSession({
    merchantId: process.env.COINFLOW_MERCHANT_ID,
    amount: amount_usdc,
    asset: 'USDC',
    blockchain: 'arbitrum-sepolia',
    settlementWallet: landing_wallet,
    metadata: { openx_user_id: user_id },
    successWebhookUrl: `${process.env.OPENX_API_BASE}/v4/credits/topup-confirm`,
  });
  return { session_id: session.id, coinflow_widget_url: session.widgetUrl, expires_at: session.expiresAt };
}
```

### What buyer never sees

- The word "wallet"
- The word "USDC" (shown in tooltip only, not primary copy)
- The word "blockchain"
- The word "transaction"
- The word "gas"
- Any wallet address (the destination wallet is internal)

Primary copy is: *"Add credit · Apple Pay · $5 / $10 / $25 / $50 / $100"*. Tooltip: *"Credits are stable digital dollars (1 USDC = $1) settled instantly. You can spend them on any agent on OpenX."*

## Sub-PRD K2 — Marketplace-wide credit pool

### Endpoints

```
GET  /v4/credits/balance
  auth: Privy user
  returns: { balance_usdc: '8.4500', last_topup_at, recent_spends: 3 }

POST /v4/credits/spend  [internal — called by middleware only]
  body: { user_id, paid_call_id, amount_usdc, agent_id, idempotency_key }
  returns: { spent: true, balance_after: '8.4000' }
```

### Middleware (the load-bearing piece)

```ts
// middleware/creditSpendMiddleware.ts
// Sits BEFORE the x402 paywall in v1Public.ts.
// Activated when buyer's session has FEATURE_CREDIT_POOL=true and the
// request includes X-OPENX-USE-CREDITS: true (default for browser sessions).

import { Request, Response, NextFunction } from 'express';
import { buyerCreditsService } from '../services/buyerCreditsService';

export async function creditSpendMiddleware(req: Request, res: Response, next: NextFunction) {
  if (!process.env.FEATURE_CREDIT_POOL || process.env.FEATURE_CREDIT_POOL === 'false') {
    return next(); // flag off: fall through to x402
  }

  const useCredits = (req.headers['x-openx-use-credits'] as string)?.toLowerCase() === 'true'
                  || req.session?.useCreditPool === true;
  if (!useCredits) return next();

  const userId = (req as any).openxUserId;
  if (!userId) return next();

  const agent = (req as any).matchedAgent;
  const priceUsdc = Number(agent?.pricing?.x402 ?? 0);
  if (priceUsdc <= 0) return next();

  const result = await buyerCreditsService.attemptSpend({
    userId,
    agentId: agent.id,
    amountUsdc: priceUsdc,
    idempotencyKey: `pc:${req.headers['idempotency-key'] ?? `${userId}:${agent.id}:${Date.now()}`}`,
  });

  if (result.spent) {
    res.setHeader('X-OpenX-Credit-Receipt', result.tx_id);
    res.setHeader('X-OpenX-Credit-Balance-After', result.balance_after);
    (req as any).creditSpendApplied = true;
    return next(); // skip x402 paywall; proceed to agent execution
  }

  // Insufficient credit → fall through to x402 (existing behaviour)
  return next();
}
```

The middleware is **idempotent** (re-entry with the same `idempotency_key` returns the same result without double-charge). It is **atomic** (Postgres `SELECT ... FOR UPDATE` on `buyer_credits` row + INSERT into `credit_transactions` in single TX).

### Atomic spend SQL (the heart of K2)

```sql
-- buyerCreditsService.attemptSpend
WITH locked_balance AS (
  SELECT user_id, balance_usdc
  FROM buyer_credits
  WHERE user_id = $1
  FOR UPDATE
)
UPDATE buyer_credits
SET balance_usdc = balance_usdc - $2,
    total_spent  = total_spent + $2,
    last_spend_at = NOW()
WHERE user_id = $1
  AND balance_usdc >= $2
RETURNING balance_usdc;
-- if no row returned, insufficient credit; the middleware falls through to x402
```

Followed by an INSERT into `credit_transactions` in the same TX. No race condition.

### Settlement to sellers (nightly cron, unchanged)

The seller payout system already settles via `paidCallLedger`. K2 writes to `paid_calls` with `method='credit_pool'` so the existing nightly settlement picks it up unchanged. **No new seller-side code.**

## Sub-PRD K3 — Multi-channel result delivery

### Channels

| Channel | Adapter | Production sender |
|---|---|---|
| `email` | `@aws-sdk/client-ses` or Postmark | SES (transactional) or Postmark fallback |
| `zalo` | `services/zaloAdapter.ts` (HTTPS calls to Zalo OA API) | Zalo OA bot at `@openx_vn` |
| `push` | `firebase-admin` for FCM | Web push via service worker |
| `webhook` | `node-fetch` POST | Buyer-supplied URL with HMAC signature |

### Dispatcher

```ts
// services/deliveryService.ts
export async function deliverResult(args: {
  paid_call_id: string;
  user_id: string;
  answer: string;
  artifacts?: ArtifactHandle[];
  channels: ('email'|'zalo'|'push'|'webhook')[];
}) {
  for (const ch of args.channels) {
    await pool.query(
      `INSERT INTO result_deliveries (paid_call_id, user_id, channel, destination, payload, scheduled_at)
       VALUES ($1, $2, $3, $4, $5, NOW())`,
      [args.paid_call_id, args.user_id, ch, await resolveDestination(args.user_id, ch),
       JSON.stringify({ answer: args.answer, artifacts: args.artifacts })]
    );
  }
  // Background worker picks up `status='pending'` rows and dispatches.
}
```

Worker reads `result_deliveries WHERE status='pending'` every 5 s, dispatches via the right adapter, marks `sent` or `failed` with retry (3 attempts, exponential backoff 1 s → 8 s → 30 s).

### Email template (the one PRD-K K3 must own)

Plain-text + minimal HTML. Subject: *"Your OpenX hire result · {{agent_name}}"*. Body has 5 sections: 1) agent name + cost, 2) answer (first 500 chars + "view full"), 3) artifact download links, 4) re-hire button → `/jobs/<id>`, 5) "Replied to wrong email? Unsubscribe."

### Zalo OA Bot

- Buyer scans QR code in `/settings/notifications` → follows OpenX OA on Zalo
- Backend gets webhook → inserts row in `zalo_subscriptions`
- Buyer links Zalo user ID to their OpenX user_id via one-time code
- Future hires push `result_deliveries` rows with channel='zalo'
- Worker calls Zalo OA API `POST /message` with formatted text + "Re-hire" button (Zalo supports interactive buttons)

**Why Zalo:** 75M+ MAU in Vietnam (2025 data). It's where Linh persona lives. The 2026-06-13 APAC research locked Vietnamese DevRel as the empty quadrant; this is the consumer-side parallel.

## Sub-PRD K4 — "Hire" verb + `/jobs` tracker

### Verb migration

A `git grep` + sed pass across `packages/frontend/src/`:

```bash
# Patterns to replace:
# - "Run" / "Run agent" / "Try" (when buyer-facing) → "Hire" / "Hire for $X" / "Try free"
# - "Execute bundle" → "Hire chain"
# - "paid call" (UI label) → "Job"
# - "task" (UI label) → "Job"
# - "View" (on agent card) → "Hire →"
```

The verb migration touches ~8 files and ~30 string sites. < 100 LOC of mechanical changes. Tests update labels but not behavior.

### `/jobs` page

Layout:

```
┌─────────────────────────────────────────────────────────┐
│ My credit: $8.43 · 3 jobs running · 12 done             │  ← header pill (K2)
└─────────────────────────────────────────────────────────┘

  Active jobs (3)                                          
  ┌─────────────────────────────────────────────────────┐
  │ 🔵 Running · contract-translator · $0.45 · 28 s ago │
  │   "Translate this Vietnamese NDA …"  [view]         │
  └─────────────────────────────────────────────────────┘
  
  Recent jobs (12)
  ┌─────────────────────────────────────────────────────┐
  │ ✅ Done · meal-planner · $0.30 · 3 hrs ago          │
  │   "Week of dinners with nut allergy …"  [view] [re-hire]
  └─────────────────────────────────────────────────────┘
  …
```

### Bookmarkable result URL

`/jobs/<paid_call_id>` — public route but requires same `user_id` (Privy session) to view full result body. Anyone with the URL sees the agent + cost + timestamp; only the buyer sees the answer body. Allows email forwarding to colleagues without leaking the result.

## Hidden but critical: x402 backward compatibility

PRD-K does NOT change `routes/v1Public.ts` paywall semantics for **AI-agent buyers** (the developer / MCP path C from the walkthrough). The middleware only activates when `X-OPENX-USE-CREDITS: true` is in the request. AI agents that already speak x402 keep working byte-identically.

This is the structural choice that lets PRD-K ship without breaking the existing buyer cohort. The new path layers above; the old path keeps running.

## Cross-product impact

| Surface | Impact |
|---|---|
| `openx-builder-skill` (Jun 28 session) | The 3 reference agents (`en-vi-translator` + `xrpl-rlusd-balance-checker` + `n-payment-sdk-helper`) seeded on OpenX become reachable via credit-pool spending — closes the supply-demand loop in one stack |
| n-payment SDK | New env `NPAYMENT_USE_OPENX_CREDITS=true` lets agent buyers prefer credit-pool over x402 (fewer signatures = faster) |
| `bd-team` workspace | A non-tech `pham@openx.so` test buyer account is the first reference user; Pham's own credit purchases via Apple Pay become the smoke test |
| Substack #18 | Publish post-launch retro: *"How a non-tech buyer can hire an agent in 3 taps on OpenX"* — bilingual EN + VN |

## Spec is locked. Sequencing is K1 → K2 → K3 → K4. Sprint window Mon Jul 13 — Fri Jul 24 2026.
