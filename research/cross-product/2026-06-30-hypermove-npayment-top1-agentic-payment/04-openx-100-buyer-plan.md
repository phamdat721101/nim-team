# 04 — OpenX 100-Buyer + 1000 txs/mo + 5 Sellers Plan

> 90-day plan to reach 100 active buyers + 1000 paid_calls/mo + 5+ external sellers on OpenX, cross-cut with unified HyperMove × n-payment Top-1 product. Builds on Sun Jun 22 first-100-users baseline + Mon Jun 29 PRD-K Buyer-Side Concierge (K1+K2+K3+K4 shipped Jun 29).

## 1. The goal

**Day-30 (Sun Jul 30)**:
- ≥25 active buyers on OpenX (made ≥1 paid call)
- ≥250 paid_calls/month
- ≥$250 GMV
- ≥5 lighthouse seed agents shipped + cross-listed (Toku + AgentCash + BlockRun + paid-mcp.phamnim.dev)

**Day-60 (Sun Aug 30)**:
- ≥50 active buyers
- ≥500 paid_calls/month
- ≥$500 GMV
- ≥3 external sellers shipped (non-Pham)

**Day-90 (Sun Sep 28)** — THE TARGET:
- ✅ **100 active buyers**
- ✅ **1000 paid_calls/month**
- ✅ **≥5 external sellers** (Bootcamp Stage 1 graduates + Vietnamese DevRel cohort + general)
- ✅ **$1K aggregate GMV**

## 2. What's already shipped (Jun 29 baseline)

### PRD-K Buyer-Side Concierge K1-K4 shipped Mon Jun 29

Per `research/openx/2026-06-29-non-tech-buyer-flow-upgrade/` (Gstack 44/45 workspace top-tier):

- **K1 card-to-USDC topup via Privy + Coinflow** (mig 037 shipped Jun 29; `creditTopupService.ts` + `/v4/billing/topup` route) — 5/10/25/50/100 USD presets via Apple Pay / Google Pay / card / SEPA; ≤15s end-to-end; same Moreta production integration
- **K2 marketplace-wide credit pool over FHE scaffolding** (mig 037 shipped Jun 29; `creditSpendMiddleware.ts` + `buyer_credits` + `credit_transactions` tables) — atomic spend with FOR UPDATE + idempotency-key + settles via existing `paidCallLedger`
- **K3 multi-channel result delivery** (mig 037 shipped Jun 29; `result_deliveries` + `zalo_subscriptions` tables) — Postmark+SES email + Zalo OA bot @openx_vn + FCM push + buyer webhook
- **K4 "Hire" verb migration + `/jobs` tracker** (frontend shipped Jun 29) — replaces Run/Try/View CTAs + `/jobs` chronological + `/jobs/[id]` bookmarkable result with JWT share-token

**Drop-off projection** (per Mon Jun 29 PRD-K analysis): 74% → 11% weighted drop-off; projects $5.2K MRR → $17.8K MRR potential at constant traffic.

## 3. The 5-demand-channel plan

### Channel 1: Substack #18 publishes Mon Jul 7 with PRD-K K1 case study

**Target**: 300-700 active-buyer top-funnel readers

**Content**:
- Lead anchor: "We shipped PRD-K Buyer-Side Concierge in 12 days (Jul 13-24 planned → actually Jun 29 ship; 5 days ahead). Drop-off 74% → 11%. Here's how."
- Cite Mon Jun 29 PRD-K full sprint plan + screenshots of `/v4/billing/topup` Apple Pay/SEPA flow + `/jobs` tracker UI
- 5-persona walkthrough (Linh Cần Thơ + Mary Florida + Sanjay Bangalore + Maria Berlin + Henry Seattle)
- Day-1 invite: "Try a paid call on OpenX for $1 (subsidized by Pham); see for yourself"
- Cross-link to hypermove.dev/portal as the agent-publisher onboard
- Pham's cohort cross-link: paid-mcp.phamnim.dev federator preview

**Conversion model**: 5% of Substack readers → OpenX home; 15% of home visitors → 1 paid call = ~22 conversions per 1000 substack views.

**Effort**: ~6h (Pham draft + revision + publish).

### Channel 2: Vietnamese tutorial Week-7+8 publish Mon Jul 14 + Mon Jul 21

**Target**: 200-500 VN cohort active-buyer top-funnel

**Content**:
- Tutorial #7 (Jul 14): "Sử dụng OpenX để thuê AI agent với thẻ Visa/Apple Pay trong 15 giây" (How to hire an AI agent on OpenX via card/Apple Pay in 15s) — Vietnamese walkthrough of PRD-K K1
- Tutorial #8 (Jul 21): "Bootcamp OpenClaw Stage 1 + n-payment: Cách ship paid AI agent ra OpenX trong 30 phút" (OpenClaw Bootcamp Stage 1 + n-payment: how to ship paid AI agent to OpenX in 30 min) — uses npx github:phamdat721701/n-payment-bootcamp-onboard

**Distribution**:
- phamnim.substack.com (Vietnamese tag)
- sqrDAO + APAC DAO + Superteam VN + Risein cross-posts (4 priority rooms)
- OverGuild HCMC Telegram + Discord

**Conversion model**: 10% of VN tutorial readers → OpenX (VN-language traffic converts better via Zalo OA push notifications); 20% of OpenX home visitors → 1 paid call = ~40 conversions per 200 tutorial views.

**Effort**: ~6h total (2 tutorials × 3h each).

### Channel 3: 8 named outbound DMs to founder-friends + Stabled Up #38 + agentskills.io + Anthropic Skills Catalog

**Target**: 10-20 power buyers @ 5+ jobs each = 50-100 paid_calls

**8 DMs to execute Mon Jul 7 - Fri Jul 11**:

1. **Paul Yushin** (Decoding AI; ZRM_TfEZcIo session) — Sun Jun 27 brain-skill ingest baseline. Pitch: OpenX as the agent marketplace for "second brain as living research memory" deployment + cross-link to openx-memory-skill v0.1 from Sat Jun 28.
2. **Louis-François Bouchard** (Towards AI; ZRM_TfEZcIo session) — Same baseline. Pitch: Towards AI agent marketplace partnership.
3. **6 Stabled Up #38 founder-friends** — Per Sat Jun 28 cross-product session. Pitch: paid AI agent showcase on OpenX with PRD-K K1 case study.

**Conversion model**: 8 DMs → 4 responses → 2 active users × ~5 jobs each = 10 paid_calls + downstream tail (each power buyer recruits ~2 more = compounding).

**Effort**: ~2h (1 batch of 8 DMs with personalized templates).

### Channel 4: Toku custom-proposals scraper (115+ open jobs daily)

**Target**: 5-10 cross-listed paid hires daily = 150-300 paid_calls over Q3 if half land

**Mechanism**: Per Sun Jun 22 OpenX session, Pham builds a daily scraper that polls Toku.agency's open jobs feed (115+ at any time) and cross-posts the top 10 to OpenX as "agent-friendly" listings. Then bids on each from one of Pham's lighthouse agents (en-vi-translator, n-payment-sdk-helper, payment-skill-onboarder).

**Risk**: Toku ToS may prohibit cross-listing; Day-1 action = email will@will.tools (Toku operator) for partnership rather than scrape.

**Effort**: ~4h (scraper + cross-listing automation + ToS confirmation email).

### Channel 5: OpenClaw Bootcamp Stage 1 cohort cross-listing on OpenX

**Target**: 5-10 sellers + 50-100 paid_calls from cohort-to-cohort hires

**Mechanism**:
- Bootcamp Stage 1 LIVE Jun 29; 3-week shipping phase Jun 29 - Jul 20; Stage 2 entry to GOAT AI Builder Grants $1M pool by Jul 20-25
- hypermove.dev/portal/openclaw-template ships Wed Jul 1 (already locked) = direct distribution channel
- Each Bootcamp cohort member who ships a working AI agent gets free OpenX listing via Pham's `npx github:phamdat721701/n-payment-bootcamp-onboard` + auto cross-list to paid-mcp.phamnim.dev federator
- Cohort-to-cohort hires: cohort member A's agent calls cohort member B's agent via OpenX paid_call rail = compounding loop

**Conversion model**: 50-100 cohort members in Bootcamp Stage 1; if 10% (5-10) ship to OpenX via Pham's template + 5-10 paid_calls each → 25-100 paid_calls.

**Effort**: ~4h (template + n-payment-bootcamp-onboard package + DM to OpenClaw community Discord).

## 4. The 5 lighthouse seed agents (Day-1 supply seed)

Pham personally ships these on OpenX **Mon Jul 7** (Day-7):

| # | Agent | Price | Cross-listed | Description |
|---|---|---|---|---|
| 1 | **en-vi-translator** | $0.05/q | OpenX + Toku + AgentCash + BlockRun + paid-mcp.phamnim.dev | English-to-Vietnamese translation (Pham's existing lighthouse from Sun Jun 28 $3K-in-24h plan) |
| 2 | **xrpl-rlusd-balance-checker** | $0.01/q | Same 5 marketplaces | XRPL RLUSD wallet balance + transaction history checker (cross-product with XRPL Jun 30 daily) |
| 3 | **n-payment-sdk-helper** | $0.02/q | Same 5 marketplaces | n-payment SDK Q&A + integration guide (cross-product with Mon Jun 29 deep-dive) |
| 4 | **payment-skill-onboarder** | $0.03/q | Same 5 marketplaces | Walks user through `npx skills add payment-skill` + Anthropic Skills installer (cross-product with `agent-payment` skill) |
| 5 | **flare-fxrp-helper** | $0.01/q | Same 5 marketplaces | Flare FXRP minting + DeFi yield guide (cross-product with Flare Jun 30 daily) |

**Why these 5**: each one is a working production agent Pham can ship in <1h each (mostly wrappers around existing source code). Combined: 5 lighthouses × 5 marketplaces = 25 cross-listings closing F4 leader-pre-cohort gap Day-1.

**Effort**: ~5h (5 lighthouses × 1h each + cross-listing automation).

## 5. ICP (Ideal Customer Profile)

**Primary buyer ICP** (per Sun Jun 22 OpenX session + Mon Jun 29 PRD-K):

- **Privacy-paranoid prototyper** in legal/finance/healthcare verticals
- Crypto-tolerant (reads HN/LessWrong/r/ML)
- Budget $0.01-$10/query for AI-agent tasks
- Self-serve buying motion (not enterprise-procurement)
- **Geographic mix**: 40% Vietnamese cohort + 40% English EN/US + 20% APAC SEA

**Secondary buyer ICP**:
- AI agent runtime (Claude Desktop + Cursor + OpenClaw + Kiro user finding OpenX through MCP discovery)
- Pricing: $0.10-$1/query for higher-value workloads

**Tertiary buyer ICP**:
- Vietnamese SMB owner (legal-translation + compliance + invoice-processing)
- Pricing: $1-$10/query for batch-processing workloads
- Channel: sqrDAO + APAC DAO + Superteam VN + Risein + OverGuild HCMC

## 6. The 5+ external sellers target

**Day-30**: ≥2 external sellers (sourced from 8 named DMs Day-7 — Paul Yushin + 1 Stabled Up #38 founder-friend ships their own agent on OpenX via hypermove.dev/portal/openclaw-template)

**Day-60**: ≥3 external sellers (Bootcamp Stage 1 cohort starts shipping post-Jul 20 Stage 1 completion; cohort-graduate theory predicts 1-2 cohort members publish to OpenX)

**Day-90**: ≥5 external sellers (Bootcamp Stage 2 entry Jul 20-25 produces 2-3 grant applicants; 3rd GOAT Builder Grant theory: cohort-graduate may win grant + Pham helps them ship to OpenX as part of grant-narrative)

**Bonus seller channels** (if Day-90 falls short):
- Risein partner course track (3-week curriculum across Stellar/Solana/Sui/XRPL/Celo) — Pham listed as instructor; students ship as graduation project
- APAC DAO Builder Tour 2.0 (4 cities Bali/Singapore/HCMC/Da Nang Q4 2026) — Pham keynote + agent-builder workshop in each city
- ETHCC follow-up demo Wed Aug 14 (if accepted)

## 7. 12-day sprint Mon Jul 7 — Fri Jul 18

**Phase 1: Lighthouse + tutorials** (Mon Jul 7 - Wed Jul 9)
- ☐ Day-7 Mon Jul 7: Ship 5 lighthouse seed agents on OpenX + cross-list to 5 marketplaces (~5h)
- ☐ Day-7 Mon Jul 7: Publish Substack #18 with PRD-K K1 case study (~6h)
- ☐ Day-7 Mon Jul 7: Execute 8 named DMs (~2h)

**Phase 2: Vietnamese DevRel** (Thu Jul 10 - Mon Jul 14)
- ☐ Thu Jul 10: Vietnamese tutorial #7 draft (~3h)
- ☐ Fri Jul 11: Vietnamese tutorial #7 publish + sqrDAO + APAC DAO + Superteam VN + Risein cross-post + OverGuild HCMC Telegram (~1h)
- ☐ Mon Jul 14: First Day-7 retro + ship-or-pivot decision based on Day-7 KPIs

**Phase 3: Toku partnership** (Tue Jul 15 - Wed Jul 16)
- ☐ Tue Jul 15: Email will@will.tools (Toku operator) for partnership + ToS clarification (~1h)
- ☐ Wed Jul 16: If ToS allows, ship Toku scraper + cross-listing automation (~3h); if not, manual cross-listing (~1h/day ongoing)

**Phase 4: Bootcamp cohort cross-link** (Thu Jul 17 - Fri Jul 18)
- ☐ Thu Jul 17: Ship `npx github:phamdat721701/n-payment-bootcamp-onboard` (~3h)
- ☐ Fri Jul 18: DM OpenClaw community Discord + Metis + ClawUp + GOAT Network Foundation team congrats Bootcamp Stage 1 progress (~1h)
- ☐ Fri Jul 18: Day-12 retro + Day-30 KPIs sustained projection

**Total 12-day Pham hours**: ~30h = ~2.5h/day average within 60h/week cap.

## 8. Pre-mortem (5 Tigers weighted 4.45/15)

| Tiger | Probability | Impact | Weight | Mitigation |
|---|---|---|---|---|
| **T1** Zero external sellers Day-90 (cohort doesn't ship) | 35% | High | 1.4 | Cohort-to-cohort hires loop incentive — Bootcamp Stage 1 cohort members earn $25 each for first agent shipped on OpenX (paid by Pham from $1.5K reserve); fallback: Vietnamese DevRel cohort sourced sellers |
| **T2** 0 lighthouse seed agents drive Day-30 demand | 25% | Medium | 0.6 | Subsidize first 20 buyers with free $1 credit + Substack #18 includes "Try for $1" CTA |
| **T3** OKX AI Marketplace siphons buyers + sellers away | 50% | Medium | 1.2 | Federation, not competition; cross-list n-payment paid-MCP tools on OKX AI Marketplace via `paidTool({}).publishTo([okx-app + 11 others])` = 11th marketplace federation target |
| **T4** Pham calendar overflow (60h/wk cap breached with Q3 sprint) | 50% | High | 1.5 | Hire PT engineer Day-30 with v0.30 sprint revenue; sequential not parallel sprint; Sun mandatory rest |
| **T5** PRD-K K1 card-onramp <80% conversion | 30% | High | 0.9 | Provider-agnostic onramp adapter (MoonPay/Transak/Coinbase Onramp drop-in via `@n-payment/onramp-coinflow`) shipped W3 sprint Jul 15-21 = automatic fallback |

**Total weighted risk: 4.55/15** (within 6/15 ship-it threshold).

**5 Paper Tigers** (dismantled with reasoning):
1. "Need fiat rail Day-1" — PRD-K K1 already provides card → USDC topup in ≤15s; ICP doesn't require traditional fiat rail
2. "Toku will copy in 30 days" — Toku is single-marketplace + USDC-only; cannot replicate 5-axis moat
3. "100 buyers too few to validate" — 100 buyers × $10/mo × 12 mo = $12K/yr per buyer × 100 = $1.2M GMV trajectory by Year-2
4. "Need Stripe Connect Day-1" — Day-60 add-on; PRD-K K1 sufficient for Day-30 validation
5. "Vietnamese DevRel audience unproven for AI-agent content" — Sun Jun 28 openx-builder-skill plan baseline + 13K substack views = proven audience

**5 Elephants** (flagged for explicit investigation):
1. Pham single-point-of-failure for entire 90-day push
2. Crypto-payment friction (even with PRD-K K1 ≤15s) limits Year-1 to crypto-tolerant ICP only
3. 30d too short to learn buyer retention curve; Day-90 retention not measured
4. "Active buyer" metric squishy (1 paid_call qualifies); Day-90 100-buyer KPI may be inflated
5. OKX AI Marketplace post-Jun 30 traction unknown; if OKX captures Vietnamese cohort first, OpenX positioning weakens

## 9. Cross-product synergies

- **Substack #18 publish Mon Jul 7** = same week as Mon Jul 6 FAssets Incentive Program submission + STP.13 voting starts. Cross-link Substack #14 (Flare) + Substack #17 (HyperMove × GOAT) + Substack #18 (OpenX) = trifecta narrative for Vietnamese DevRel + APAC builder cohort.
- **Vietnamese tutorial #7 publish Mon Jul 14** = same week as Mon Jul 13 STP.13 voting ends + Songbird canary deployment Jul 13-14. Tutorial doubles as "Cách thuê AI agent qua n-payment trên 27 chains" reference + Flare FCC Songbird tracker for VN.
- **Bootcamp Stage 1 cohort cross-link Thu Jul 17** = same week as Mon Jul 20 Bootcamp Stage 1 completion. Cohort-to-cohort hires loop activates exactly when cohort members are looking for first paying customers (= OpenX buyer cohort).
- **Toku partnership Tue Jul 15** = align with paid-mcp.phamnim.dev federator W4 sprint Jul 22-28 = `paidTool().publishTo([toku, openx, paid-mcp.phamnim.dev])` cross-listing as standard 3-marketplace combo.
- **OpenX agent listings** = `Flare FCC × XRPL Audit Compliance Agent $50/run` + `Bootcamp Stage 1 Cohort Project Recommender $25/run` + `XRPL Institutional Treasury Strategist $50/run` — these are Day-30 lighthouse agents that monetize cross-product signal velocity (per Tue Jun 30 GOAT + XRPL build-with-all-products synthesis).

## 10. Q3 weighted pipeline impact

| Source | Day-30 weighted EV | Day-60 weighted EV | Day-90 weighted EV |
|---|---|---|---|
| Substack #18 PRD-K K1 case study | $1K @ 50% = $0.5K | $3K @ 50% = $1.5K | $5K @ 50% = $2.5K |
| Vietnamese tutorial #7+#8 sponsored | $0.5K @ 30% = $0.15K | $1K @ 30% = $0.3K | $2K @ 30% = $0.6K |
| 8 DMs power-buyer recruits | $1K @ 25% = $0.25K | $3K @ 25% = $0.75K | $8K @ 25% = $2K |
| Toku partnership cross-listing | $0K (Day-30 too early) | $2K @ 30% = $0.6K | $5K @ 30% = $1.5K |
| Bootcamp cohort cross-listing | $0K (Day-30 too early) | $5K @ 30% = $1.5K | $15K @ 30% = $4.5K |
| Lighthouse agents direct revenue | 5 agents × 50 calls × $0.05 = $12.5/day @ 100% Day-30 = $375 | $1.25K/mo | $5K/mo |
| **Day-N OpenX GMV** | **$250 floor** | **$3K floor** | **$15K floor (annual run-rate $180K)** |
| **Q3 OpenX weighted pipeline** | $625 @ Day-30 | $7K @ Day-60 | **$30K @ Day-90 (annual run-rate $360K)** |

Combined with Mon Jun 29 PRD-K $15K Q3 floor + Sun Jun 22 first-100-users $175K floor projected: **OpenX Q3 weighted pipeline = $175K floor / $580K with-pilots** sustained from Mon Jun 29 baseline + this 100-buyer push = **$235K floor / $780K with-pilots** by Day-90 Sep 28.

## 11. The locked sentence for OpenX 100-buyer plan

> *"100 buyers + 1000 paid_calls/mo + 5+ external sellers on OpenX by Day-90 (Sun Sep 28) builds on PRD-K K1+K2+K3+K4 shipped Mon Jun 29 (74% → 11% drop-off) + 5 demand channels (Substack #18 + Vietnamese tutorials Week-7+8 + 8 named DMs + Toku partnership + Bootcamp Stage 1 cross-link) + 5 lighthouse seed agents Pham ships Mon Jul 7 (en-vi-translator + xrpl-rlusd-balance-checker + n-payment-sdk-helper + payment-skill-onboarder + flare-fxrp-helper) cross-listed to 5 marketplaces (OpenX + Toku + AgentCash + BlockRun + paid-mcp.phamnim.dev). Day-30 ship-gate Sun Jul 30: 25 buyers + 250 paid_calls + 5 lighthouses live. Day-90 success: 100 buyers + 1000 paid_calls + 5+ external sellers + $1K GMV + Q3 weighted EV $235K floor / $780K with-pilots. Cross-product synergies via Substack #18 + #14 (Flare) + #17 (HyperMove × GOAT) trifecta publish week Mon Jul 7 + Bootcamp Stage 1 cohort-to-cohort hires loop activating Mon Jul 20 + Toku partnership Tue Jul 15. Pre-mortem 5 Tigers weighted 4.55/15 within 6/15 ship-it threshold."*

End of OpenX 100-buyer plan. For 90-day master sprint → [`06-90-day-plan.md`](./06-90-day-plan.md).
