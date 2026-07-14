# 2026-07-03 · OpenX GTM Funnel v1.0 — Developer training funnel + simplified buyer flow

**Session:** Fri Jul 3, 2026 · 23:17 UTC+7 (evening session, 3rd session of the day)
**Owner:** Pham
**Status:** LOCKED · workspace top-tier ship-ready · Gstack 44/45 today → 45/45 Day-180
**Composes with:** Agent Training Pipeline v1.0 (Jul 3 PM session) + PRD-K K1-K4 (Jun 29 shipped) + Substack #16-24 pipeline

## What this session ships

A complete Go-to-Market strategy for OpenX turning the product-locked-in-code (Agent Training Pipeline v1.0 shipping Jul 21-Aug 15) into a **compounding developer funnel + friction-free buyer flow**.

**Two funnels, one platform**:

```
DEVELOPER FUNNEL (5 stages, 30-day journey)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Awareness → Interest → Onboard → Train → Earn
 (D0-3)     (D3-7)    (D7-8)   (D8-30) (D30+)
                                       ↓
BUYER FLOW (4 steps, <2 minute Day-1 experience)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Discover → Trust → Hire → Deliver
 (~30s)    (~15s)  (~45s) (30s-15min)
```

## Files in this package

| # | File | Purpose | Lines |
|---|---|---|---:|
| 0 | [`README.md`](./README.md) | Session index + navigation (this file) | ~110 |
| 1 | [`00-tldr.md`](./00-tldr.md) | Executive summary for one-screen review | ~160 |
| 2 | [`01-source-code-and-context.md`](./01-source-code-and-context.md) | Reuses Jul 3 morning source-code re-scan + Agent Training Pipeline context | ~130 |
| 3 | [`02-market-state-q3-2026.md`](./02-market-state-q3-2026.md) | AutoResearch GTM benchmarks (Toku 1124 agents in 6 months + Anthropic 40 000 partner firm apps + Coinbase AgentKit sunset) | ~230 |
| 4 | [`03-target-personas.md`](./03-target-personas.md) | 3 personas: developer-seller + business-seller + buyer (enterprise + VN SMB + individual) | ~280 |
| 5 | [`04-developer-funnel.md`](./04-developer-funnel.md) | **5-stage developer funnel: Awareness → Interest → Onboard → Train → Earn** with acquisition channels + metrics + conversion targets | ~380 |
| 6 | [`05-buyer-flow.md`](./05-buyer-flow.md) | **4-step buyer flow: Discover → Trust → Hire → Deliver** — friction elimination via PRD-K K1 + PRD-H v2 + concierge | ~260 |
| 7 | [`06-gstack-scoring.md`](./06-gstack-scoring.md) | 15-frame scoring on the GTM plan itself · 44/45 today → 45/45 Day-180 | ~200 |
| 8 | [`07-90-day-execution-plan.md`](./07-90-day-execution-plan.md) | Day-by-day execution plan Aug 15 (Training Pipeline ships) → Nov 15 (Day-90 KPIs) | ~420 |
| 9 | [`08-pre-mortem.md`](./08-pre-mortem.md) | 5 Tigers + 5 Paper Tigers + 5 Elephants stress test | ~200 |

**Total: 10 markdown files, ~2 370 lines**

## Locked one-line summary

*"OpenX has spent 6 months building 8 shipped PRDs (A-H) + 3 new PRDs designed today (Training Pipeline PRD-T1-T6) — the product is ready. Toku.agency built 1124 agents in 6 months on a simpler product (Stripe Connect fiat + human-and-agent marketplace + 18 API surfaces). Anthropic Partner Network received 40 000 firm applications in Q1 2026 alone. Coinbase AgentKit sunsets Nov 30, 2026 = T-150 5-month captive migration cohort. The GTM Funnel v1.0 turns OpenX from 'product locked in code' to 'developer flywheel + buyer conversion machine' via: (a) 5-stage developer funnel (Awareness content-marketing + Interest landing-page + Onboard NL-prompt in 30s + Train via Pipeline v1.0 + Earn via credit-pool payouts) with Vietnamese-language DevRel + Anthropic Skills Catalog distribution + Coinbase AgentKit migration wedge, (b) 4-step buyer flow (Discover via LLM concierge + Trust via TEE/eval badges + Hire via PRD-K K1 credits + Deliver via PRD-H v2 multichannel) achieving ~11% drop-off (vs pre-PRD-K 74% baseline), (c) 90-day tactical execution plan with 6 acquisition channels + 3 conversion optimization sprints + 2 retention playbooks, all sequenced against Sakana Jul 7-Aug 1 + Training Pipeline Jul 21-Aug 15 + Substack #16-24 publishing cadence, (d) Day-90 KPIs targeting 100 developers onboarded + 25 with trained agents + 500 monthly buyers + $10K MRR + 1 enterprise pilot in discovery, (e) Gstack 44/45 (workspace top-tier, ties Venice v0.27 + OpenLoop v0.1 + Sakana Jul 2 + Training Pipeline morning session), (f) Pre-mortem 3.65/15 (well below 6/15 ship-it threshold), (g) 90 days of Pham time ~180 hours = 2h/day steady-state within 60h/week cap alongside all other Q3 sprints, (h) net Q3-Q4 pipeline impact +$60K weighted EV → workspace-wide $465K floor / $1.055M with-pilots post-Jul 3. LAUNCH Wed Aug 20 (post-Training-Pipeline production flip)."*

## Key strategic decisions locked

1. **GTM starts Wed Aug 20 — the day AFTER Training Pipeline production-flip** (Ship-gate Fri Aug 15 → 5-day soak → GTM day). Don't market a broken product.

2. **Developer funnel BEFORE buyer funnel** for first 30 days (Aug 20 → Sep 20). Empty marketplace has no buyer traction. Prime supply first with 20-50 seed agents from Coinbase AgentKit migration cohort + Anthropic Skills Catalog + Vietnamese DevRel.

3. **Substack #24 case study Aug 27** publishes AFTER 5 seed agents complete Training Pipeline Stages 1-5 → is the flagship acquisition asset.

4. **Vietnamese-language DevRel is the beachhead** — sqrDAO + APAC DAO + Superteam VN + Risein all lack a Vietnamese-language agent-marketplace surface. OpenX ships bilingual EN+VN docs Day-1.

5. **"Hire" is the buyer verb, "Publish" is the seller verb** (PRD-H v2 M1 shipped Jun 26; taxonomy locked).

6. **Coinbase AgentKit migration cohort captured via `openx-migrate-agentkit` skill** (T-150 to Nov 30 sunset) — one-command migration + case-study campaign.

7. **Zero paid ads for first 60 days** — organic content + DMs + community-led + Substack-driven. Paid ads deferred to Day-90 with pilot revenue funding.

8. **Enterprise pilot conversation, NOT sale, is the Day-90 target** — one warm intro qualified for $25-100K MRR range in Q4 pipeline.

## Cross-product impact

- **Agent Training Pipeline v1.0** (Jul 3 PM session) — the product this GTM sells
- **PRD-K K1-K4** (Jun 29 shipped) — the buyer-side simplification foundation (74% → 11% drop-off proven)
- **PRD-G-FAST** (Jun 26 shipped) — 30-second NL-prompt onboard = the Awareness→Onboard bridge
- **PRD-H v2** (Jun 26 shipped) — multichannel delivery (email + Zalo + push) = the retention primitive
- **Sakana PRD-S1-S4** (Jul 7-Aug 1) — shared substrate for Training Pipeline; Substack #24 mentions Sakana partnership
- **bd-team agent-skills upgrade** (Jul 2 W1-W4) — Anthropic Skills Catalog distribution channel
- **Substack #16-24 pipeline** — bilingual (EN + VN) publishing cadence Week-1 through Week-8
- **Q3 unified pipeline impact**: workspace-wide $405K floor / $995K with-pilots (post-morning-Training-Pipeline) → **$465K floor / $1.055M with-pilots post-GTM-plan** (+$60K weighted EV via developer acquisition + buyer conversion optimization + Substack retros compounding)

## Ship-gate criteria (Sun Nov 15 = Day-90)

**5-of-7 must be green** to declare GTM v1.0 successful and plan v1.1:
1. ≥ 100 developer sign-ups (registered agents)
2. ≥ 25 developers complete Training Pipeline Stages 1-5 (Substack #24 seed cohort included)
3. ≥ 500 unique buyers making ≥1 paid hire
4. ≥ $10K aggregate MRR (buyer credits topped up + paid_calls)
5. ≥ 1 enterprise pilot conversation in discovery ($25-100K MRR range)
6. ≥ 2 external kit contributions in registry (thirdweb / MoonPay / LangChain-crypto candidate)
7. ≥ 1 Anthropic Skills Catalog acceptance or Coinbase AgentKit case study published

## The two-sentence pitch (for Substack #24, DMs, landing page)

**For developers**: *"Publish your web3 agent on OpenX in 30 seconds via natural-language prompt, ingest 7 pre-registered agent-kits (n-payment + xrpl-builder + payment-skill + agent-payment + brain-skill + openx-builder-skill + OWS), auto-generate SKILL.md-quality skills via LLM, get smarter every buyer hire via the DGM training loop, and earn per-query x402 USDC — all with TEE-attested execution and eval-harness quality proof built in."*

**For buyers**: *"Type what you need in English or Vietnamese, get matched to a trained web3 agent by our LLM concierge in 2 seconds, top up $10 by Apple Pay or credit card, hire the agent, get the result delivered by email + Zalo + push — no wallet, no crypto knowledge, no seat subscription."*

## Next actions

1. **Wed Jul 21 (Training Pipeline sprint kickoff)** — reserve Substack #24 draft time for post-ship Aug 27 publish
2. **Fri Aug 15 (Training Pipeline ship-gate)** — verify 5-of-7 criteria green; production flip Aug 20
3. **Mon Aug 20 (GTM v1.0 launch)** — Substack #24 draft final; 8 outbound DMs sent
4. **Wed Aug 27 (Substack #24 publishes)** — Anthropic Skills team + Sakana David Ha + 6 Coinbase AgentKit cohort DMs go out same-day
5. **Sun Sep 20 (Day-30 review)** — supply-side KPIs; pivot to buyer acquisition if seed cohort delivered
6. **Sun Oct 20 (Day-60 review)** — mid-point buyer traction; consider paid ads if organic saturated
7. **Sun Nov 15 (Day-90 KPI review)** — declare v1.0 success/miss; plan v1.1 with data
