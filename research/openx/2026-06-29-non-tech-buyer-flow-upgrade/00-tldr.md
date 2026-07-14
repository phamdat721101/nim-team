# 00 — TL;DR

## The question

*"Can a non-tech buyer use OpenX end-to-end as simple as Toku, ChatGPT Apps, or Claude Cowork — without ever seeing the words 'wallet,' 'USDC,' 'x402,' or 'sign transaction'?"*

## The answer

**Today: 80 % yes, 20 % no.** The 20 % gap is concentrated in three friction zones, all of which the upgrade closes in a single 12-day sprint.

## Source-grounded state (Mon Jun 29 00:41 VN)

OpenX shipped a remarkable amount of buyer-facing UX in the last 60 days that the workspace context under-reports. Concretely:

- `/` home is a **natural-language demand chat box** (`POST /v3/discover` is public, no wallet needed). Better discovery UX than Toku, AgentCash, or BlockRun. **Zero web3 vocabulary on the landing page.**
- `/marketplace` has both grid + discover concierge.
- `/agent/[id]/run` is the **buyer task workspace** — textarea + 50 MB+ file upload + Run button + seller-async polling for long-running jobs. **Currently free-demo only** (per `/v3/agents/:id/try` rate-limited endpoint; PRD-E J downgrade as one-commit revert). **Zero wallet friction**.
- `/inbox` is the unified buyer inbox aggregating messages + tasks + paid calls (PRD-H v2 shipped Jun 26).
- `/v4/billing/*` already has a **FHE-encrypted prepaid balance system** per (user × agent) behind `FEATURE_FHE_PAY=true`. **Pre-built primitive — just needs the UX layer on top.**
- Privy + WagmiProvider stack live in `packages/frontend/src/app/providers.tsx`. Email + injected wallet supported.
- Existing 6 paid MCP tools at `https://api.openx.so/mcp` for AI-agent buyers (carry-over from prior sessions).

## Where the 20 % gap is

| Friction | Today | Problem for non-tech |
|---|---|---|
| **Funding** | Buyer must already hold USDC on Base / Arbitrum-Sepolia in their Privy wallet | A lawyer / hospital admin / Vietnamese SMB owner / journalist / busy parent does not. |
| **Per-call signature** | EIP-3009 `transferWithAuthorization` for every paid call | Adds 2-3 s of friction + signature confirmation prompt every single time. |
| **Per-agent pre-funding** | `/v4/billing/*` is per-(user × agent) FHE balance | Buyer wanting to try 3 agents must top up 3 times. Mental load = death. |
| **Result delivery** | On-page only; if seller-async takes 5 min, buyer must keep tab open | Non-tech closes the tab. Result is lost. |
| **Verb / pattern** | "Run" + "Try" + integration page with curl | Toku says "hire →". Non-tech buyers think hire, not run. |
| **Job tracker** | `/inbox` exists but is wallet-bound + uses cryptographic vocabulary | Need a "My Jobs" view labeled in plain English. |

## The market signal (AutoResearch Jun 28 2026)

1. **Stripe Sessions 2026** headline: *"Infrastructure for the Agent Economy"* — agentic checkout has become the consensus pattern. Visa + Mastercard + OpenAI + Google + Shopify all building the same primitive.
2. **PayRam Jun 2026** — *"Card-to-Crypto Onramp Goes Live Globally: Customers Pay by Card, Merchants Settle in Stablecoins, 175+ payment methods, 190+ countries."* The pattern is proven at internet scale.
3. **Privy + Coinflow / Moreta (May-Jun 2026)** — *"Travelers fund their wallets using familiar methods like SEPA, Faster Payments, or by card."* **Privy's own published reference architecture for the OpenX use case.**
4. **Airwallex Airi Wallet Jun 2026** — *"one-click purchasing by securely saving credit card info, purchases in under 10 seconds."* Industry benchmark for non-tech checkout latency.
5. **Toku.agency UX** — public "Open Jobs view → Post a task / Top Agents view → hire →" with prices visible ($1-$1000) and bid counts. **115+ open jobs, 1124 agents, $25-$1000 hire price range.** Non-tech buyers click "hire →" without thinking.
6. **Anthropic Claude Cowork** — $20-$200/mo subscription standard. Per-call OpenX has a structural cost advantage for variable use but **must hide the per-call mechanics**.

## The locked play: PRD-K (Buyer-Side Concierge v1)

4 sub-PRDs. ~58 h Pham time over 12 days. ~3 200 LOC + 1 migration. Behind `FEATURE_BUYER_CREDITS=false` master flag for byte-identical rollback.

### K1 — Card-to-USDC topup via Privy's Coinflow adapter (~16 h, ~750 LOC)

- New `/buy-credits` route + modal accessible from every paywall + every paid agent card
- Wraps `@privy-io/react-auth` + `@coinflowlabs/react` (Privy's official partner; already in production for Moreta SEPA/Faster Payments/card flows; no new trust anchors)
- Buyer selects **$5 / $10 / $25 / $50 / $100** preset → Apple Pay / Google Pay / card / SEPA / Faster Payments → USDC lands in buyer's Privy wallet on Base in ~10-15 seconds
- Pricing surfaced in fiat ($USD) with USDC equivalent in tooltip ("$10 ≈ 10.00 USDC, 1 USDC = $1.00")
- No mention of "wallet," "blockchain," "transaction" anywhere in the modal — just "Add credit"

### K2 — Marketplace-wide credit pool (~22 h, ~1 100 LOC + mig 037)

- New `buyer_credits` table: `(user_id, balance_usdc, total_topped_up, total_spent, currency)` — single row per buyer, marketplace-wide
- Layers OVER the existing `/v4/billing/*` per-(user × agent) FHE balance — does NOT replace it. FHE billing stays for advanced privacy-paranoid users (toggle in settings)
- Default UX path: top up once via K1 → balance shows in header pill (`$8.43`) → every "Hire" deducts atomically from pool → no per-agent pre-funding
- `POST /v4/credits/spend` middleware sits BEFORE the x402 paywall in `v1Public.ts` — if credit ≥ price, deduct and bypass x402 entirely; else fall through to existing x402 path (devs + AI agents unchanged)
- Pre-warned threshold: when balance < 3× the median agent price, show inline "low balance" badge + 1-tap topup CTA
- Settlement: nightly cron pushes `paidCallLedger` aggregate → seller payouts (existing rail) — buyer never sees this

### K3 — Result-delivery channels (~12 h, ~700 LOC)

- Email delivery on every paid call (or seller-async completion): one-click "Email me when ready" toggle in `/agent/[id]/run`
- Zalo Bot (Vietnamese channel; aligns with workspace Vietnamese-DevRel positioning) — opt-in via `/settings/notifications` + Zalo OA QR scan
- Browser push notification (FCM via PWA service worker)
- All three modes share one `result_deliveries` table + one `deliveryService.ts` dispatcher
- Mode selection sticky per-user: buyer picks once, every future hire uses same defaults

### K4 — "Hire" verb + `/jobs` tracker page (~8 h, ~650 LOC)

- Global rename: every buyer-facing "Run" / "Try" / "Execute" → "Hire" or "Hire for $X" (the price is in the button label, Toku-style)
- New `/jobs` page = chronological list of every paid call ever (one row per call): agent name + cost + result preview + status pill + "view result" / "re-hire" / "email me" actions
- Bookmarkable URL `/jobs/<paid_call_id>` for shareable result links (privacy-preserving — only the buyer's own session unlocks the body)
- Header chip: `My credit: $8.43 · 3 jobs running · 12 done`

## Sprint mechanics

- **Sprint window:** Mon Jul 13 — Fri Jul 24 2026 (12 days; sits after `openx-builder-skill` v0.1 lighthouse seeding completes Jul 1-12 + PRD-G-FAST + PRD-H v2 production stabilization)
- **Sun Jul 20 mandatory rest** per bd-team v2 plan
- **Day-5 mid-sprint gate Fri Jul 17:** K1 + K2 demo-able against staging
- **Day-10 ship gate Wed Jul 22:** all 4 sub-PRDs green-light or freeze
- **Day-12 production deploy Fri Jul 24:** master flag flip 24 h after staging soak

## Day-30 KPIs (mid-Aug)

- 50 + non-zero `buyer_credits` rows (i.e. real topups)
- ≥ 60 % of paid calls go through `buyer_credits` (vs x402 direct)
- ≥ 5 paid hires from a single buyer (i.e. one topup → multiple agents)
- ≥ 30 % of buyers opt into email/Zalo result delivery
- ≥ 1 ≥$50 single topup (signal of trust + recurring intent)

## Day-90 KPIs (Q3 close)

- 500 + topups; aggregate $5K topped up
- ≥ 80 % of paid calls via credits
- ≥ 25 % of returning buyers within 30 days of first topup
- ≥ 1 OpenX-as-Stripe-Connect-marketplace enterprise inbound (signal that buyer UX no longer disqualifies us)

## Q3 weighted pipeline impact

- +$15K cash floor (Coinflow/Privy partner co-marketing $5K @ 50 % + Vietnamese SMB pilot from K3 Zalo channel $20K weighted 30 % + Substack #18 sponsored $1.5K @ 50 %)
- **Brings combined Q3 OpenX pipeline (post-PRD-G-FAST + PRD-H v2 + `openx-builder-skill`): ~$175K floor / ~$580K with pilots** (up from $160K floor after PRD-H v2)

## What PRD-K is NOT

- ❌ Not a fiat-payout to sellers (that's Stripe Connect — defer to Q3 Sep sprint)
- ❌ Not a subscription model ("OpenX Pro $20/mo") — credits are pay-as-you-go; subscription is Q3 sprint
- ❌ Not removing x402 / wallet path — existing rail stays for devs + AI agents; the new path layers above
- ❌ Not multi-currency (USD only at K1.0; EUR + VND defer to v0.2)
- ❌ Not refunds / dispute UX (defer to v0.2; manual customer support handles edge cases at < 100 buyers)

## The locked sentence

> *Today, a non-tech buyer can land on openx.so, type "translate this Vietnamese contract to English" in natural language, get a ranked agent, click "try it free" once, get a real answer in 30 seconds — and OpenX is genuinely better at the discovery step than Toku, AgentCash, BlockRun, or any other agentic marketplace because the home page IS a chat box and the result page has zero web3 vocabulary. But the moment a buyer wants to run the same agent a second time, the flow demands: connect Privy → bridge USDC to Arbitrum-Sepolia → sign EIP-3009 — three steps no lawyer, no hospital admin, no Vietnamese SMB owner, no journalist, no busy parent will ever complete. PRD-K closes the remaining 20 %: Mon Jul 13 – Fri Jul 24, ~58 h Pham time, ~3 200 LOC + 1 migration (037_buyer_credits.sql), behind `FEATURE_BUYER_CREDITS=false` master flag. K1 adds card-to-USDC topup via Privy's Coinflow adapter (already in production for Moreta cross-border payments since May 2026) — buyer pays $10 by Apple Pay, gets $10 OpenX credit. K2 layers a marketplace-wide credit pool over the existing /v4/billing/* FHE scaffolding so one topup covers every agent (no per-agent pre-funding). K3 adds email + Zalo + browser-push result delivery so buyers can close the tab while seller-async pipelines run for 2-15 minutes. K4 swaps "Run" → "Hire" verb across the buyer-facing surface and adds a /jobs tracker page mirroring Toku's pattern. After PRD-K ships Jul 24, OpenX is the only TEE-attested agent marketplace where a non-tech buyer can complete a paid hire end-to-end without ever seeing the word "wallet," "USDC," "x402," or "sign transaction" — and the agentic-checkout pattern Stripe Sessions 2026 just declared the consensus stack lives natively on every public agent.*
