# 01 — Source-code context: buyer surfaces inventory (Mon Jun 29 00:41 VN)

Source-grounded scan of `/Users/phamdat/openx/fhe-ai-context/`. All paths are relative to the monorepo root.

## Frontend buyer-facing routes

| # | Route | Status | LOC | Lifecycle | Auth requirement |
|---|---|---|---:|---|---|
| 1 | `/` | shipped | 360 | live | none (public discovery via `POST /v3/discover`) |
| 2 | `/marketplace` | shipped | 299 | live | none |
| 3 | `/marketplace/workflow/[slug]` | shipped | n/a | live | none |
| 4 | `/agent/[id]` | shipped | 658 | live | none for read; Privy for "Run paid" CTA |
| 5 | `/agent/[id]/run` | shipped | 713 | live | **none currently** (free-demo path; PRD-E J downgrade) |
| 6 | `/agent/[id]/integrate` | shipped | 439 | live | none (developer-facing curl + agent.json) |
| 7 | `/bundles/[id]` | shipped | n/a | live | Privy |
| 8 | `/inbox` | shipped (PRD-H v2) | 209 | live | Privy (wallet-bound aggregator) |
| 9 | `/messages/[threadId]` | shipped (PRD-H v2) | n/a | live | Privy |
| 10 | `/dashboard` | shipped | n/a | live | Privy |
| 11 | `/settings` | shipped | 228 | live | Privy |
| 12 | `/docs` | shipped | n/a | live | none |
| 13 | `/onboard` | shipped (PRD-G-FAST) | 235 | live | **SELLER-side** — NL → live `kind='public'` agent (NOT a buyer surface) |
| 14 | `/seller/onboard` | shipped | n/a | live | Privy (legacy seller wizard; PRD-G-FAST is the fast path) |

**Buyer-relevant surfaces are #1, #2, #3, #4, #5, #7, #8, #9, #10, #11, #12.** Surfaces #6 + #13 + #14 are seller / developer / integrator.

## Critical observation: the buyer flow is more advanced than the workspace context tracks

The home page comment header says:

```
* Home — PRD-F redesign matching `home-page/code.html`.
*
* Layout (top → bottom):
*   1. Onboarding breadcrumb: 01 DESCRIBE OUTCOME › 02 MATCH AGENT
*                              › 03 EXECUTE IN SANDBOX › 04 DELIVER
*   2. Hero: "What outcome do you need delivered today?"
*   3. Glass chat box (POST /v3/discover).
*   4. Three click-to-fill sample-prompt cards (idle state).
*   5. Ranked candidate cards (post-submit, replaces sample cards).
*
* No agent list / "top agents" grid — buyers want to type a task and see
* results, not browse a directory. The marketplace lives at /marketplace.
```

This is a **professionally-designed non-tech buyer surface** that drops users straight into NL discovery. The 4-step breadcrumb (DESCRIBE → MATCH → EXECUTE → DELIVER) is exactly the Toku / ChatGPT Apps / Stripe Agentic checkout pattern. **The discovery half is solved.**

## Backend API routes — buyer-relevant

| Method + path | Auth | Function |
|---|---|---|
| `POST /v3/discover` | **public** | NL demand → ranked candidates + signed bundle (`discoveryService.ts` 382 LOC, primary = Bedrock Claude LLM rank with TF-IDF floor fallback) |
| `GET /api/v1/<slug>/.well-known/agent.json` | public | Agent card metadata for AI-integrator MCP discovery |
| `GET/POST /api/v1/<slug>` | x402 paywall | Paid call — challenges with HTTP 402 + WWW-Authenticate `x402-USDC`; settles via EIP-3009 `transferWithAuthorization` |
| `POST /v3/agents/:id/try` | **public, rate-limited** | Free demo path — `paid_calls.method='demo'`, max ~1/min/IP |
| `GET /v3/inbox` | Privy | Unified buyer inbox (messages + tasks + paid calls) |
| `GET /v3/comm/threads/:id` | Privy | Thread detail (PRD-H v2) |
| `POST /v3/agents/:id/run-async` | x402 OR demo | Long-running seller-async path; returns poll_url |
| `GET /v4/billing/balance/:user` | flag-gated FHE | **Encrypted balance handle + freemium remaining** — pre-built primitive behind `FEATURE_FHE_PAY=true` |
| `GET /v4/billing/top-up-info` | flag-gated FHE | Contract metadata for client-side FHE top-up |
| `POST /v4/billing/top-up` | flag-gated FHE | Build silent-sign calldata for Privy auto-sign top-up |

## The hidden gem: `/v4/billing/*` is the missing primitive 30 % built

From `packages/api/src/routes/v4.ts` header:

```
* /v4/billing/balance/:user      — encrypted balance handle + free-preview state
* /v4/billing/top-up-info        — calldata-ready contract metadata
* /v4/billing/top-up             — build silent-sign calldata for Privy
```

And from the OpenAPI declaration in `routes/openapi.ts`:

```
'/v4/billing/balance/{user}':
  summary: 'Encrypted balance handle + freemium remaining'
  description: 'Returns the FHE-encrypted prepaid balance handle for
                (user × agent) plus per-brain free-preview state. Frontend
                decrypts the handle client-side via permit. Available when
                FEATURE_FHE_PAY=true.'

'/v4/billing/top-up':
  summary: 'Build calldata for an encrypted top-up (Privy auto-sign)'
```

**Two structural observations:**

1. The primitive is **per-(user × agent) FHE**. That's too granular for a non-tech buyer who wants one balance across all agents. PRD-K **layers a flat marketplace-wide credit pool on top** of (not replacing) this primitive — the FHE per-agent path stays for privacy-paranoid use cases.

2. The "silent-sign calldata for Privy auto-sign top-up" path is **already designed** in the v4 router. Connecting Coinflow → USDC mint → silent-sign Privy → balance increment is a 4-hop path where 3 of 4 hops are already in code. PRD-K K1 adds the Coinflow front-door + maps it to the existing top-up calldata builder.

## Existing components reused by PRD-K

| Component | File | Reused by |
|---|---|---|
| `AppShell` | `components/AppShell.tsx` | K2 header credit pill |
| `MarketplaceCard` | `components/MarketplaceCard.tsx` | K4 "Hire" verb migration |
| `AgentCard` | `components/AgentCard.tsx` | K4 "Hire for $X" CTA |
| `usePrivy` | `@privy-io/react-auth` | K1 + K2 auth |
| `usePrivyEvmAddress` | `hooks/useActiveWallet.ts` | K2 credit balance fetch |
| `usePay` (stub) | `hooks/usePay.ts` | K2 EVM dispatch fallback |
| `pool` (Postgres) | `packages/api/src/db.ts` | K2 + K3 new tables |
| `chat.ts` (TEE service) | `packages/api/src/services/chat.ts` | K3 receipt summary for delivery |

## Existing files PRD-K modifies (additive only)

| File | Current LOC | Delta after PRD-K |
|---|---:|---|
| `packages/frontend/src/components/AppShell.tsx` | ~120 | +20 (header credit pill) |
| `packages/frontend/src/components/AgentCard.tsx` | ~80 | +15 ("Hire for $X" verb migration) |
| `packages/frontend/src/components/MarketplaceCard.tsx` | ~90 | +15 (same) |
| `packages/frontend/src/app/agent/[id]/run/page.tsx` | 713 | +50 (delivery-channel toggle + credit-pool spend) |
| `packages/api/src/routes/v1Public.ts` | 1310 | +40 (credit-pool middleware BEFORE x402 paywall) |
| `packages/api/src/middleware/auth.ts` | ~150 | +12 (credit-spend permission branch) |

## New files PRD-K introduces

| File | Estimated LOC | Purpose |
|---|---:|---|
| `packages/frontend/src/app/jobs/page.tsx` | 280 | K4 buyer job tracker |
| `packages/frontend/src/app/jobs/[paid_call_id]/page.tsx` | 180 | K4 bookmarkable job result |
| `packages/frontend/src/components/BuyCreditsModal.tsx` | 320 | K1 Coinflow + Privy onramp modal |
| `packages/frontend/src/components/CreditBalancePill.tsx` | 80 | K2 header chip |
| `packages/frontend/src/components/DeliveryChannelToggle.tsx` | 120 | K3 email/Zalo/push opt-in |
| `packages/frontend/src/hooks/useBuyerCredits.ts` | 90 | K2 balance + spend hook |
| `packages/api/src/services/buyerCreditsService.ts` | 380 | K2 atomic spend + topup + audit |
| `packages/api/src/services/deliveryService.ts` | 260 | K3 multi-channel dispatcher |
| `packages/api/src/services/zaloAdapter.ts` | 160 | K3 Zalo OA bot adapter |
| `packages/api/src/routes/v4-credits.ts` | 240 | K2 + K1 routes (`/v4/credits/*`) |
| `packages/api/src/middleware/creditSpendMiddleware.ts` | 90 | K2 pre-x402 layer |
| `packages/shared/migrations/037_buyer_credits.sql` | 100 | K2 schema |
| `scripts/smoke-buyer-credits.ts` | 120 | K2 E2E test |
| `scripts/smoke-delivery-channels.ts` | 90 | K3 E2E test |
| `docs/prd/PRD-K-BUYER-FLOW-V1.md` | 800 | Spec |

**Total new code: ~3 200 LOC. Total touched: ~3 350 LOC.**

## Behind 1 master flag + 4 cascading sub-flags

```
FEATURE_BUYER_CREDITS=false              # master kill switch
  ├── FEATURE_CREDIT_TOPUP=false         # K1: Coinflow onramp modal
  ├── FEATURE_CREDIT_POOL=false          # K2: marketplace-wide pool middleware
  ├── FEATURE_RESULT_DELIVERY=false      # K3: email/Zalo/push dispatcher
  └── FEATURE_HIRE_VERB=false            # K4: verb migration + /jobs page
```

Rollback contract: flip master flag to `false` → all 4 cascade off → byte-identical to today's flow. Migrations are additive only (new tables; no DROPs).

## What this means for design

- **The substrate exists.** PRD-K is a UX layer + 1 new SQL table + 1 onramp integration. Not a new core system.
- **Zero new trust anchors.** Privy + Coinflow + Fhenix CoFHE + Phala TEE + Arbitrum are all already in production.
- **Backward compatible.** Devs + AI agents who already speak x402 keep working. Privacy-paranoid users keep the per-agent FHE path. The new credit-pool is the **default for new users only**.
- **The discovery half (`/v3/discover` + home chat) needs zero changes.** Non-tech buyers already love it; the bug was in steps 2-4 of the breadcrumb (MATCH → EXECUTE → DELIVER).

## Confidence in source-grounding

| Claim | Evidence |
|---|---|
| Home is NL chat box, public, no wallet | `packages/frontend/src/app/page.tsx` lines 1-50, calls `POST /v3/discover` |
| `/v4/billing/*` prepaid system exists | `packages/api/src/routes/v4.ts` lines 5-7 + `routes/openapi.ts` lines 104-130 |
| Free-demo path at `/agent/[id]/run` works | `packages/frontend/src/app/agent/[id]/run/page.tsx` line 11 says "Free preview tier (PRD-E J)" + `callTry({})` function |
| Privy + Wagmi stack | `packages/frontend/src/app/providers.tsx` lines 1-25 |
| PRD-H v2 inbox shipped | `packages/frontend/src/app/inbox/page.tsx` lines 1-40 + `packages/api/src/routes/v3-comm.ts` 205 LOC |
| x402 paywall in `v1Public.ts` | `packages/api/src/routes/v1Public.ts` line 2 + grep `402` matches lines 153, 156, 165, 1229, 1265 |
| Discovery uses Bedrock Claude + TF-IDF fallback | `packages/api/src/services/discoveryService.ts` lines 1-50 |
