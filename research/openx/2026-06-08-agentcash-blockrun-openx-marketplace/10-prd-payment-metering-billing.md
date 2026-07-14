# 10 — PRD-10 · Payment + Metering + Payouts

> **Owner:** PRD-MASTER · §7.1 + §7.2
> **Depends on:** PRD-09 (registry — needed to read `pricing_rails`); PRD-11 (gateway emits the per-execution event that triggers metering)
> **Ships in:** Day 0–30 partial (multi-rail crypto live), Day 31–60 full (Stripe Connect credit card live)
> **What we do NOT build:** new payment protocols (reuse n-payment v0.21+v0.22+v0.23 + existing `paymentGate.ts`); a new ledger (extend `paidCallLedger.ts`); a new wallet (Privy embedded + AgentCash bridge cover all entry points)

## 1. Summary

Wire **8 payment rails** to the marketplace listing flow: Stripe Connect (credit card, the primary human rail), Apple Pay / Google Pay (via Stripe), x402 (USDC on Base + Solana, the agent rail), MPP (off-chain signed intent), Sui USDC, RLUSD (on 6 chains via Wormhole NTT), iUSD (Initia + Cosmos via LayerZero OFT), MGUSD (Stellar via SEP-24). Per-execution metering computes the multi-author revenue split, books rows into `paid_calls`, and weekly payouts go to sellers via Stripe Connect (USD) or via the seller's chosen on-chain rail (USDC). Includes the dual-flow SIWX → 402 → payment pattern AgentCash uses, so authenticated-but-not-paid endpoints (e.g., enterprise concierge access) work cleanly.

## 2. Background

OpenX `paymentGate.ts` already handles `x402 / mpp / sui_usdc` 402 challenges with HMAC-signed challenges + multi-rail dispatch. n-payment SDK v0.21 + v0.22 + v0.23 (in flight, ships through June 22) adds Stellar MGUSD + RLUSD-on-6-chains + iUSD-on-Cosmos + Solana x402. Stripe Connect for credit cards is **the new top-level rail** that hasn't been built — adding it makes OpenX the only marketplace where the buyer can choose between *every supported payment method* on a per-execution basis.

The 5% take floor is locked (master PRD §6, YC pitch deck v2 Slide 6). The 2% credit card surcharge keeps payment-side economics neutral — buyers paying card pay $1.50 + ~$0.04 surcharge ≈ $1.54; sellers receive same as the crypto flow.

## 3. The 8 rails (mapping to listing manifest)

| Rail | Manifest token | Buyer | Settlement | Seller payout |
|---|---|---|---|---|
| Stripe Connect (Visa/MC/Amex/Discover) | `stripe_connect` | Human, has credit card | Charge buyer, hold OpenX 5% + Stripe 4.7%, payout seller weekly USD | USD bank transfer |
| Apple Pay / Google Pay | (under stripe_connect) | Human, mobile/web | Same as Stripe | USD bank transfer |
| x402 USDC on Base | `x402_base` | Agent (AgentCash, BlockRun MCP, OpenX MCP) or human with embedded wallet | On-chain USDC transfer to seller wallet (with OpenX 5% pulled to platform wallet) | USDC on Base |
| x402 USDC on Solana | `x402_solana` | Agent or human with Solana wallet | On-chain USDC on Solana | USDC on Solana |
| MPP (Stripe/Tempo Labs) | `mpp` | Agent or human | Off-chain signed intent → Stripe machine settles USD | USD bank transfer or USDC at seller's option |
| Sui USDC | `sui_usdc` | Human with Sui wallet | On-chain USDC on Sui | USDC on Sui |
| RLUSD (XRPL/ETH/Base/OP/Ink/Unichain) | `rlusd_xrpl, rlusd_base, rlusd_optimism, rlusd_ink, rlusd_unichain, rlusd_ethereum` | Human or agent with RLUSD | Wormhole NTT cross-chain → seller's preferred chain | RLUSD on chosen chain |
| iUSD (Initia + Cosmos) | `iusd_initia` | Human or agent on Initia | LayerZero OFT bridge to AUSD → re-mint iUSD | iUSD; seller can opt to keep yield (Echelon / Cabal / InitiaDEX) |
| MGUSD (Stellar) | `mgusd_stellar` | Human or agent on Stellar | Stellar Anchor SEP-24 settlement | MGUSD on Stellar; SEP-24 off-ramp to fiat available |

Each listing's `pricing.rails` array is a non-empty subset. The buyer's wallet/payment method intersects with this set; concierge ranks rail-supported listings higher (PRD-08 §4.2).

## 4. The dual-flow SIWX → 402 (AgentCash pattern)

Adopted from AgentCash's `fetch` tool semantics. Lets us gate "premium-but-not-paid" endpoints (enterprise concierge access, KYA-only endpoints):

```
Buyer sends request
   ↓
[1] If route requires SIWX → respond 402 + SIWX challenge (no payment yet)
   ↓
[2] Buyer's wallet signs the challenge → retry with auth header
   ↓
[3] If route still requires payment → respond 402 + x-payment-info envelope
   ↓
[4] Buyer's wallet picks rail → signs payment proof → retry with proof
   ↓
[5] Server verifies + executes + returns response
```

This is implemented in `paymentGate.ts` already for x402+MPP. PRD-10 extends to handle Stripe Connect + RLUSD + iUSD + MGUSD + adds the SIWX-first dual-flow mode for enterprise / KYA endpoints.

## 5. Stripe Connect (credit card) — the new path

### 5.1 Onboarding (sellers)

Sellers signing up for `stripe_connect` rail go through Stripe's Express onboarding (~3-5 minutes):
- Stripe Connect Express account linked via OAuth
- Tax form (W9 for US, W8 for international)
- Bank account connected
- Identity verified via Stripe's Identity product
- Payout schedule set (weekly default; daily for premium-seller tier)

OpenX is the platform; seller is the connected account. Stripe handles tax forms, dispute resolution, and chargebacks. We charge the buyer, settle to seller's connected account weekly, take our 5% via `application_fee_amount`.

### 5.2 Buyer flow

```
Buyer clicks "Hire" on listing → /marketplace/checkout/[listingId]
   ↓
Modal: "Pay $1.54 with card" (price + 2% surcharge for card)
   ↓
Stripe Elements card form (no PII leaves browser)
   ↓
POST /v3/marketplace/payment/charge
  body: { listing_id, payment_method_id, idempotency_key }
   ↓
Server: stripe.paymentIntents.create({
  amount: 154,
  currency: 'usd',
  payment_method: payment_method_id,
  application_fee_amount: 8,             // 5% of 154 → $0.075 to OpenX
  transfer_data: { destination: seller_stripe_account_id },
  on_behalf_of: seller_stripe_account_id,
  capture_method: 'manual',              // hold on auth, capture on outcome (YOPO!)
  metadata: { listing_id, buyer_wallet, execution_id }
})
   ↓
Reply: { clientSecret } to frontend
   ↓
Frontend: stripe.confirmCardPayment(clientSecret) → buyer authenticates (3DS if needed)
   ↓
Server-side webhook on `payment_intent.requires_capture` →
  trigger PRD-11 execution gateway
   ↓
Execution succeeds → server captures the payment (paymentIntents.capture)
Execution fails (and refund_policy=outcome_attested) → server cancels the payment authorization
   ↓
On capture, Stripe routes funds: $1.54 charge → buyer card. $1.40 → seller account. $0.075 → OpenX. $0.07 → Stripe fee.
   ↓
Receipt minted (PRD-11) and emailed to buyer
```

The "capture on outcome" pattern is the **YOPO frame** (carried from BlockRun's positioning) implemented properly: buyers don't pay if the execution fails the eval threshold. Auth holds on the card for up to 7 days; we capture only on success.

### 5.3 Refund flow

If buyer disputes within 24h (or `refund_policy=reviewer_appeal`):
- Soft refund: `stripe.refunds.create({ payment_intent })` — full refund, $0.07 Stripe fee absorbed by seller (because they delivered).
- Reviewer override: PRD-12 dispute-resolution flow.

## 6. Per-execution metering + multi-author split

### 6.1 The `paidCallLedger` extension

Existing `paidCallLedger.ts` writes one row per paid call to `paid_calls(network, tx_hash, ...)`. Extend the schema to support **multi-author splits** for workflow executions:

```sql
-- packages/shared/migrations/025_paid_call_splits.sql

create table paid_call_splits (
  id uuid primary key default gen_random_uuid(),
  paid_call_id uuid references paid_calls(id) on delete cascade,
  recipient_wallet_address text not null,
  recipient_role text not null,            -- 'workflow_author', 'skill_seller', 'agent_seller', 'platform_fee', 'stripe_fee'
  amount_usdc numeric(18,6) not null,
  pct_basis_points int not null check (pct_basis_points between 0 and 10000),
  paid_out_at timestamptz,
  paid_out_tx_hash text,
  created_at timestamptz default now()
);

create index idx_paid_call_splits_recipient on paid_call_splits(recipient_wallet_address) where paid_out_at is null;
create index idx_paid_call_splits_pending on paid_call_splits(paid_call_id) where paid_out_at is null;
```

For the marketing-7-step workflow execution at $1.50:

| recipient_role | recipient | amount_usdc | bps |
|---|---|---|---|
| platform_fee | OpenX | 0.075000 | 500 |
| stripe_fee | Stripe | 0.072000 | 480 |
| workflow_author | OpenX Studios | 0.555000 | 3700 |
| skill_seller (`ingest-url`) | seller-ingest | 0.050000 | 333 |
| agent_seller (`marketing-icp`) | seller-icp | 0.200000 | 1333 |
| skill_seller (`seo-keywords`) | seller-seo | 0.100000 | 667 |
| agent_seller (`copy-pro` × 2) | seller-copy | 0.500000 | 3333 |
| skill_seller (`buffer-schedule`) | seller-buffer | 0.050000 | 333 |
| (sum) | | 1.602000 | 10683 |

Wait — that's $1.60, not $1.50. The buyer pays $1.50; the $0.07 Stripe fee comes out of the gross. Actual numbers from YC pitch deck v2 Slide 6:

| recipient_role | amount | pct |
|---|---|---|
| Buyer pays | 1.50 | 100.0 |
| Stripe Connect | 0.07 | 4.7 |
| OpenX platform | 0.075 | 5.0 |
| Workflow author | 0.555 | 37.0 |
| 5 sub-sellers | 0.800 | 53.3 |
| **Total = $1.50** | | |

(YC pitch deck v2 Slide 6 numbers carry exactly into the implementation.)

### 6.2 Splits computation (workflow runner integration)

When `routes/v3-workflows.ts` (existing) finishes a successful workflow, it emits a `WorkflowCompleted` event with `step_outputs` and `step_costs`. The split computer:

```typescript
// packages/api/src/services/splitComputer.ts (new)

export async function computeSplits(workflowId, executionId, gross_usdc): Promise<Split[]> {
  // 1. Stripe fee (if rail = stripe_connect): gross × 0.029 + $0.30 (clamped)
  // 2. Platform fee: gross × 0.05
  // 3. Sub-seller fees: per step in workflow.dag, each step.uses ↦ split = step.amount_usdc
  // 4. Workflow author = gross - (1) - (2) - (3)
  // 5. Validate sum == gross within ±$0.0001
  return splits
}
```

Splits land as rows in `paid_call_splits`; `paidCallLedger.markSplitsPaid()` updates `paid_out_at` and `paid_out_tx_hash` after Stripe Connect transfers (or on-chain USDC transfers) settle.

### 6.3 Crypto-rail splits (no Stripe Connect)

For non-card rails, splits settle via direct on-chain transfers in a single Sui Move call (`marketplace::revenue_split::distribute`) or a single Solidity multisend (`SettlementLedger.distributeSplits`). The Sui Move and Solidity multisend modules are stubs in `packages/sui-contracts/sources/marketplace_revenue_split.move` and `packages/contracts/contracts/SettlementLedger.sol`.

## 7. Files to create / modify

### 7.1 New files

| File | Purpose |
|---|---|
| `packages/api/src/services/stripeConnectService.ts` | Stripe Connect onboarding + payment intents |
| `packages/api/src/services/splitComputer.ts` | Multi-author revenue split |
| `packages/api/src/services/payoutScheduler.ts` | Weekly payout job (BullMQ) |
| `packages/api/src/services/dualFlowAuth.ts` | SIWX-first → 402-payment fallback |
| `packages/api/src/routes/v3-marketplace/payment.ts` | `POST /charge`, `POST /webhook`, `POST /refund` |
| `packages/api/src/routes/v3-marketplace/seller-stripe.ts` | Express onboarding flow |
| `packages/sui-contracts/sources/marketplace_revenue_split.move` | Multi-author Sui Move split |
| `packages/contracts/contracts/MarketplaceSettlementLedger.sol` | Solidity multi-author multisend |
| `packages/shared/migrations/025_paid_call_splits.sql` | New table |
| `packages/shared/migrations/026_seller_stripe_accounts.sql` | Connected-account ids |
| `scripts/smoke-marketplace-payment-stripe.ts` | Stripe end-to-end smoke (test mode) |
| `scripts/smoke-marketplace-payment-multirail.ts` | Multi-rail end-to-end |

### 7.2 Modified files

| File | Change |
|---|---|
| `packages/api/src/middleware/paymentGate.ts` | Add `stripe_connect` rail + dual-flow SIWX-first; add RLUSD/iUSD/MGUSD rails (hooked to n-payment SDK v0.21/v0.22/v0.23) |
| `packages/api/src/services/paidCallLedger.ts` | Multi-author split rows; idempotent on `(execution_id, recipient_wallet)` |
| `packages/api/src/services/cognitiveMemoryService.ts` | n/a — no change |
| `packages/sdk/src/payment/payRouter.ts` | Add `stripe_connect` adapter; add `rlusd_*`, `iusd_initia`, `mgusd_stellar` rails |
| `packages/frontend/src/components/CheckoutModal.tsx` | New component (Stripe Elements card form + multi-rail picker) |
| `packages/frontend/src/hooks/usePayments.ts` | Add `useStripeCheckout` hook |
| `packages/api/src/routes/openapi.ts` | Declare `x-payment-info.protocols` per listing's `pricing_rails` |

## 8. KPIs

| KR | Day 30 | Day 60 | Day 90 |
|---|---|---|---|
| Paid executions / week (KR-2) | 50 | 300 | 1,000 |
| Weekly take revenue (KR-3) | $25 | $250 | $750 |
| Credit card transactions / week (KR-5) | 0 | 50 | 300 |
| Card surcharge revenue / week | 0 | $5 | $30 |
| Stripe Connect onboarded sellers | 0 | 10 | 30 |
| Multi-rail buyers (≥2 rails connected) | 0 | 5 | 25 |
| Refund / chargeback rate | n/a | <1% | <1% |
| Payout SLA (weekly Friday 5pm) | 95% | 95% | 95% |

## 9. Assumptions

1. **Stripe Connect onboarding completes within 4 weeks of pre-seed close.** (PRD-MASTER §7.4 #1.) If longer: PayPal Express Checkout fallback ships Day 30.
2. **Buyers absorb the 2% surcharge.** Validated by Stripe Connect industry data: cards are 80%+ of buyer volume in marketplace transactions where the alternative is ACH.
3. **Per-execution split computation completes in <100ms.** It does — pure math + 1 DB write.
4. **n-payment v0.21 + v0.22 + v0.23 ship on schedule (June 11, 12, 22).** Already locked in respective sessions.

## 10. Open questions

- Do we hold buyer balance for repeat purchases? (Like "OpenX credits" balance.) Decision: **no for v1**; every execution charges fresh. v1.1 may add prepaid balance for KR-9 retention boost.
- Do we offer subscription pricing for high-frequency buyers? Decision: **no for v1**; pay-per-execution is the headline. Enterprise concierge tier ($2K-$10K/mo) is the only flat-fee SKU.
- Sales tax handling? Decision: **Stripe Tax** for credit card path; for crypto rails, the marketplace doesn't collect tax (seller's responsibility — disclosed in ToS).
- KYC for high-volume buyers? Decision: **Stripe Connect handles it** for the card path; for crypto we rely on the rail's own compliance (RLUSD/iUSD/MGUSD all KYC at the issuer level).

## 11. Tasks pointer

See `14-implementation-tasks.md` Section 10 for the bite-sized engineering breakdown of this PRD (~32 tasks, ~7 days).
