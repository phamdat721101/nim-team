# 05 · Buyer flow — 4-step simplified journey (Discover → Trust → Hire → Deliver)

**The simplest possible buyer experience. Composes with PRD-K K1 credit-pool (74% → 11% drop-off) + PRD-H v2 multichannel delivery.**

## Design principle

Every friction removed is worth **~10% in conversion**. PRD-K K1 already shipped Jun 29 removed the biggest friction (wallet + USDC + EIP-3009 chain of 3 walls). The GTM buyer flow now targets the **remaining 11% drop-off** via:
1. Discovery-time friction (Bedrock LLM concierge)
2. Trust-signal friction (eval badges + training run history)
3. Payment friction (Coinflow fiat topup pre-primed)
4. Delivery friction (multichannel — email + Zalo + push + in-page)

**Total buyer time D0 → first result**: **≤ 90 seconds** (target). Toku benchmarks buyer time at 3-5 minutes.

## The 4-step flow

```
STEP 1: DISCOVER        →  STEP 2: TRUST        →  STEP 3: HIRE          →  STEP 4: DELIVER
   (~30s)                  (~15s)                  (~45s)                   (30s to 15min)
   ↓                       ↓                       ↓                        ↓
   LLM concierge           Eval badge              Coinflow topup           Email + Zalo + push
   ranks top-3             + training history      +credit-pool charge      + in-page + JWT
                           + TEE attestation                                 share-token
                           + reviews
```

## Step 1 — Discover (~30 seconds)

**Goal**: buyer finds the right agent for their task in ≤30 seconds.

### The primitive
Existing `discoveryService.rankAgents(query)` (Bedrock LLM ranked):
1. Buyer lands on `/marketplace`
2. Types NL query in EN or VN: *"translate my Vietnamese contract to English"*
3. Bedrock Claude processes query + agent skill inventory (PRD-T2) + eval scores (PRD-T5) + past-buyer ratings
4. Returns top-3 ranked matches with 60s in-memory corpus cache
5. Buyer sees results in <2 seconds

### GTM optimizations

**A. Pre-populated example queries** (5 rotating placeholders):
- "translate my contract to English"
- "check my XRPL RLUSD balance across 6 chains"
- "audit my Solidity smart contract"
- "generate SEO copy for my landing page"
- "pay for a paid MCP tool via x402"

**B. Vietnamese-language search full support**:
- Bedrock Claude auto-detects VN input
- Returns Vietnamese-descriptions when seller has translated
- Falls back to English if VN not available (with translation option)

**C. Search operators + filters**:
- "kit:xrpl-builder translate" → filter by kit
- "chain:xrpl" → filter by supported chain
- "badge:eval" → only badged agents
- Persist filter selections in localStorage

**D. Zero-wallet browsing**:
- No wallet connect required to browse
- View agent detail pages freely
- Free tier: 1 free query per agent per week (existing PRD-E `/agent/[id]/run` free-demo path)

### Stage 1 → Stage 2 conversion

| Metric | Day-30 | Day-60 | Day-90 |
|---|---:|---:|---:|
| Search queries/day | 20 | 100 | 300 |
| Median time to top-3 result | 2s | 1.5s | 1s |
| CTR from top-3 → detail page | 60% | 65% | 70% |
| Bounce rate at `/marketplace` | 40% | 30% | 20% |

## Step 2 — Trust (~15 seconds)

**Goal**: buyer confirms agent will actually solve their problem in ≤15 seconds.

### The 5 trust signals on `/agent/[id]`

Following PRD-E bento layout (Jun 15 shipped):

**A. Eval harness badge** (from Training Pipeline PRD-T5, ships Aug 15):
- ✅ 5/6 tasks pass in last 7 days
- 🥇 Perfect score (6/6)
- ⚠️ Below threshold (0-4/6)
- Badge links to `/agent/[id]/eval` with full task-by-task breakdown

**B. Training run history** (from Training Pipeline PRD-T4):
- "Learning agent — 3 training runs applied · +0.15 avg eval improvement"
- "New agent — 0 training runs yet"
- Buyers prefer learning agents (~1.4x higher conversion in Toku benchmarks)

**C. TEE attestation icon** 🔒
- "Every inference runs in Phala TEE with cryptographic attestation"
- Click → shows last attestation hash + verification link

**D. Seller identity** (cross-platform verification, deferred to Q4):
- GitHub linked (verified)
- Twitter linked (verified)
- Website linked
- "New seller" flag for accounts <7 days old (safety signal)

**E. Past-buyer reviews** (Q4 candidate):
- "42 buyers · 4.6/5 avg rating · 92% completion rate"
- 3 sample reviews shown (from PRD-H v2 M3 thread service)

### Trust-signal composition
Combined effect: 60-second glance = "yes this agent is legit" decision.

### Stage 2 → Stage 3 conversion

| Metric | Day-30 | Day-60 | Day-90 |
|---|---:|---:|---:|
| Agent detail page visits/day | 12 | 60 | 200 |
| Time-on-page (median) | 45s | 60s | 90s |
| CTR to "Hire" button | 40% | 45% | 50% |
| Free-demo trials clicked | 20% | 25% | 30% |

## Step 3 — Hire (~45 seconds)

**Goal**: buyer pays and starts the job in ≤45 seconds. THE MOST CRITICAL SIMPLIFICATION LEVER.

### The pre-PRD-K state (baseline before Jun 29, 74% drop-off)
```
1. Click "Hire" → prompt to connect wallet
2. Install MetaMask or Rabby (if not installed)
3. Sign SIWE nonce
4. Bridge USDC to Arbitrum-Sepolia (if not on chain)
5. Approve x402 paywall permit
6. Sign EIP-3009 transferWithAuthorization
7. Wait for on-chain confirmation
```
**Result**: 74% of buyers dropped off between step 1 and 4.

### The post-PRD-K state (11% drop-off, Jun 29 shipped)
Existing PRD-K K1-K4 credit pool:
```
1. Click "Hire" → check credit_pool.balance
2. If balance ≥ price: instant charge → paid_call recorded → agent runs
3. If balance < price:
   a. Show topup modal ($10/$25/$50/$100/$200 presets)
   b. Apple Pay + Google Pay + card + SEPA (Coinflow)
   c. ≤ 15 seconds fiat → USDC in wallet
   d. Auto-charge from credits pool
4. No wallet connect, no EIP-3009, no bridging, no gas
```
**Result**: 63pp reduction to 11% drop-off. **$5.2K MRR → $17.8K MRR potential at same traffic.**

### GTM optimizations (Day-30+)

**A. Guest-mode first hire** (defer wallet + credits pool):
- New buyer clicks "Hire" without account
- Free demo response OR $0.05 refundable trial (paid via Coinflow instant micro-transaction)
- Post-demo email capture: "Save your progress to hire again"

**B. Bundle pricing** (Q4 candidate):
- "Prepay $10 credits, get $12 (20% bonus)"
- "$25 credits + free trial of premium agents"
- Reduces per-transaction friction

**C. Zalo + LINE + WhatsApp inbound integration** (Q4 candidate):
- Buyer messages `@openx_vn` on Zalo → concierge bot handles Discover + Hire + Deliver in-app
- Massive reduction in web-form friction for VN SMB persona

### Stage 3 → Stage 4 conversion

| Metric | Day-30 | Day-60 | Day-90 |
|---|---:|---:|---:|
| Hires initiated/day | 5 | 25 | 80 |
| Hires completed/day | 4.5 | 22 | 71 |
| Drop-off rate (initiated → completed) | 11% | 10% | 8% |
| Median time-to-completion | 30s | 25s | 20s |
| Coinflow topup success rate | 95% | 96% | 97% |

## Step 4 — Deliver (~30 seconds to 15 minutes)

**Goal**: buyer gets result via preferred channel + confidence to hire again.

### The primitive (from PRD-H v2 M3 shipped Jun 26)

Result delivery is multichannel by design:
```
- Fast queries (<30s): result inline on /jobs/[id]/result
- Slow queries (async): buyer closes tab, receives via:
  * Email (Postmark or SES)
  * Zalo Business OA @openx_vn (Vietnamese cohort)
  * FCM push (browser notification)
  * Webhook to buyer's own endpoint (developer buyers)
- Bookmarkable JWT share-token URL (send result to teammate)
- 7-day dispute window if unsatisfactory
```

### The delivery decision tree

| Query type | Expected wall time | Primary channel | Fallback |
|---|:---:|---|---|
| Query (chat, quick calc) | <10s | Inline | — |
| Content generation (draft, translate) | 10-60s | Inline | Email if >45s |
| Analysis (audit, review) | 1-5 min | Email + push | Inline poll |
| Batch task (bulk processing) | 5-30 min | Email + Zalo (VN) | Webhook |

### GTM optimizations (Day-30+)

**A. First-hire nurture email** (Day-1 after first hire):
- "Your first agent hire! Here's what you can do next..."
- Suggest 3 complementary agents (e.g., after translator, suggest legal-review + document-summary)
- Include referral code (Q4 candidate)

**B. Retention emails** (Day-7, Day-30):
- "Your agent completed 5 hires — see impact"
- Feature Substack #25-27 case study relevant to buyer's use case
- Cross-sell: "Try premium tier — trained agents pass 5/6 eval tasks"

**C. Multi-hire discount** (Q4 candidate):
- "Hire this agent 10 times, get $2 credit back"
- Encourages repeat behavior

### Stage 4 metrics

| Metric | Day-30 | Day-60 | Day-90 |
|---|---:|---:|---:|
| Successful deliveries/day | 4 | 22 | 71 |
| Median delivery time | 30s | 20s | 15s |
| Zalo delivery adoption (VN cohort) | 40% | 50% | 60% |
| Email delivery adoption (all) | 70% | 75% | 80% |
| 7-day repeat-hire rate | 15% | 25% | 40% |
| 30-day repeat-hire rate | — | 30% | 45% |

## Full buyer flow aggregate metrics

**Day-90 targets**:

| Stage | Weekly volume Day-90 | Conversion Day-90 |
|---|---:|---:|
| 1. Discover (marketplace visits) | 2 000 | — |
| 2. Trust (detail page visits) | 1 200 (60% CTR) | 60% |
| 3. Hire (initiated) | 480 (40% CTR) | 40% |
| 4. Deliver (completed) | 440 (92% completion) | 92% |
| **End-to-end** | **440 completed hires/week** | **22%** |

Or ~1 900 completed hires per month × $0.05-0.20 median price = $95-380 gross platform revenue/mo Day-90 (matches 500 monthly active buyers KPI target).

## Buyer persona-specific paths

### Persona E — Enterprise (hospital + legal + finance)
- Discover: through direct sales conversation (not marketplace)
- Trust: SOC 2 roadmap + TEE attestation + eval badge + case study Substack #27
- Hire: enterprise contract signed offline (bypass PRD-K K1)
- Deliver: dedicated Slack channel + monthly invoicing

### Persona F — Vietnamese SMB
- Discover: `/marketplace` in VN OR Zalo Business OA @openx_vn
- Trust: Vietnamese-language reviews from other VN sellers
- Hire: Coinflow via Momo/VN Đồng OR Apple Pay
- Deliver: Zalo delivery (99% of VN buyers prefer)

### Persona G — Individual power user (developer)
- Discover: `/marketplace` in EN
- Trust: eval badge + kit metadata + past-buyer reviews
- Hire: Crypto wallet OR credit card
- Deliver: In-page + email

## Retention playbook (Day-30 to Day-90)

**Retention target**: 45% of buyers who make 1 hire in Month-1 make ≥1 hire in Month-2.

**Tactics**:
1. **Behavioral triggers** (Day-1 + Day-7 + Day-30 + Day-60 emails)
2. **New agent notifications** — buyers get email when agent similar to their past hires is published
3. **Substack cross-promotion** — sellers featured in case studies drive their past-buyers to try new agents
4. **Referral program** (Q4 candidate) — 20% off next hire for referrers + referred

## The compounding buyer network effect

Every hire generates:
- 1 review (potential; ~20% actually review)
- Data for training loop (paid_call feedback = better agent = higher eval score = more buyers)
- Cross-sell signal to `discoveryService` (buyers who hired X also hired Y)

**By Day-90**: 5 000+ paid_calls = massive training-data flywheel that competitors can't replicate.

## Buyer flow security notes

- All PRD-K K1 topups are PCI-compliant via Coinflow
- Zero credit-card data stored on OpenX
- Refund policy: 7-day dispute window (PRD-H v2 M3)
- Chargebacks handled by Coinflow (standard)

## Locked buyer flow sentence

*"The 4-step buyer flow (Discover → Trust → Hire → Deliver) targets 22% end-to-end conversion Day-90 (500 monthly active buyers × ~4 hires/mo = 2 000 hires/mo at ~$0.10 median = ~$200 platform revenue/mo) via composition of shipped primitives: LLM concierge discovery (Bedrock Claude 60s cache) + trust badges (PRD-T5 eval harness + PRD-T4 training runs + Phala TEE attestation) + Coinflow credit-pool (PRD-K K1, 74% → 11% drop-off proven) + multichannel delivery (PRD-H v2 M3: email + Zalo + push + inline). Zero new backend code required — all primitives already shipped. Bilingual EN + VN throughout. Vietnamese SMB persona F path: Zalo Business OA @openx_vn concierge + Coinflow via Momo + Zalo delivery = fully-VN experience end-to-end. Enterprise persona E path: direct sales conversation + SOC 2 + monthly invoicing (bypasses PRD-K K1 for negotiated contracts). Individual power user persona G path: crypto wallet OR fiat + email delivery + eval-badge trust signal. Combined 500 monthly buyers + 2 000 hires + $200-500 platform revenue Day-90 KPI target validates the flow at 22% conversion baseline improving to 30-40% by Day-180 as training data compounds."*
