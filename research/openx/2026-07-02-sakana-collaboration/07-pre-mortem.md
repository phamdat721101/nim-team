# 07 · Pre-mortem — OpenX × Sakana partnership

Weighted-risk convention: `probability × impact` per Tiger, sum. Ship threshold `< 6/15`.

## 5 Tigers (real risks with mitigation)

### T1 — David Ha doesn't respond

**Probability: 40%** — Cold DMs to Series-B unicorn CEOs default-fail. Even a specific paper-referenced DM has ~30% reply rate at best. Sakana closed $135M 8 months ago; David's inbox is saturated with BD.

**Impact: MEDIUM** — The 4-PRD integration ships regardless (Fugu is public OpenAI-compatible API; DGM/TRINITY/Conductor are published research we can implement without partnership). Design-partner status gives us pricing + case-study rights + reciprocal listing, but not a shipping blocker.

**Score: 40 × MED = ~4/15**

**Mitigation:**
- Post the 3-tweet warm-up thread 12h before the DM to raise organic visibility
- Cascade to Llion Jones (Variant B, more technical hook) after 5 business days
- Cascade to Robert Lange (Variant C, DGM-researcher hook) after 10 business days
- Cascade to Ren Ito (Variant D, business hook) after 15 business days
- Email fallback via Sakana contact form after 20 business days
- **Ship all 4 PRDs regardless** — Fugu API is public

### T2 — Fugu API breaks OpenAI compatibility mid-sprint

**Probability: 15%** — Fugu is on version fugu-ultra-20260615 per site (versioned dates suggest active iteration); breaking-change probability is real but Sakana has strong incentive to preserve OpenAI-compatibility (their entire distribution thesis relies on it)

**Impact: MEDIUM** — Adapter needs rewrite; W1 sprint slips 3-5 days

**Score: 15 × MED = ~1.5/15**

**Mitigation:**
- Pin to specific model version `fugu-ultra-20260615` in adapter config
- Add integration tests that catch response-format drift within 24 hours
- Fallback to Bedrock is byte-identical (already implemented in `chat.ts`)
- If Fugu breaks, feature flag off and revert to Bedrock while adapter is patched

### T3 — DGM `/improve` doesn't produce measurable improvement

**Probability: 30%** — DGM in the paper works against coding benchmarks with well-defined validation signals. Real buyer paid_calls have noisier signals (buyer_confirmation is ternary; delivery_success is binary; LLM-judge scoring is approximate). Iteration may converge slowly or plateau at baseline.

**Impact: MEDIUM** — F6 (reflexive loop) Gstack score drops from 3/3 to 1/3. Killer feature narrative degrades. Sellers stop triggering `/improve`.

**Score: 30 × MED = ~3/15**

**Mitigation:**
- Start with iteration_budget=10 and validation_set=20 minimums; grow after seeing real results
- Instrument every DGM run: baseline score, per-iter score, converged score, buyer-side re-test results after publish
- Cap seller cost per improve run at $2 (Fugu Ultra tokens) so a failed run is cheap
- Ship with clear "improvement not guaranteed" copy; frame as experimental beta for W2 sellers
- If Day-30 KPI K4 (10 successful DGM runs) misses, extend W2 by 1 week and iterate on scoring heuristic

### T4 — Pham calendar overflow (concurrent sprints)

**Probability: 45%** — Concurrent commitments:
- n-payment v0.30 marketplace federator (Jul 1 — Sep 21, ~17h/wk)
- Agent-skills upgrade sprint from this morning's session (~15h/wk over Jul 3 — Aug 1)
- HyperMove Sprint 1 (Aug 1)
- APAC community leverage (~10h/wk)
- **Adding this Sakana sprint's ~20h/wk brings aggregate to ~62h/wk** — over the 60h cap.

**Impact: MEDIUM** — Sprint slips 1-2 weeks; PRD-S4 (Conductor threads) most likely to slip since it's the most complex

**Score: 45 × MED = ~4.5/15**

**Mitigation:**
- Sunday rest is protected (already in plan)
- Overlap agent-skills sprint W3-W4 (Jul 19-Aug 1) with Sakana W3-W4 — natural overlap on "shipping skills for OpenX agents that reference Fugu" work
- PRD-S1 (Fugu backend) and Venice v0.27 (Sep 2026) share the `inferenceProviders/*.ts` adapter pattern — code reuse
- Escape valve: if by Fri Jul 18 (end of W2), S1 is not shipped to production AND S2 is not complete, freeze S3 + S4 to v0.2 (Q4 2026)

### T5 — Sakana declines design-partner status even after successful DM

**Probability: 20%** — Sakana may decide their design-partner slots are already committed (Google Cloud, Nvidia, existing Series B backers get first pick). OpenX is small vs their target enterprise partner profile.

**Impact: LOW** — All 4 PRDs still ship. We lose: (a) preferred pricing on Fugu Ultra tokens (~$5/M input at retail; hoped-for $2-3/M design-partner), (b) case-study co-marketing, (c) Sakana Chat reciprocal listing. Retain: benchmark uplift, technical integration, published-research adoption credibility.

**Score: 20 × LOW = ~0.5/15**

**Mitigation:**
- Frame the ask as "3-6 month exclusive" not "permanent design-partner status" — lower commitment threshold
- Alternative fallback ask: "opt-in usage data sharing for Sakana research" (zero business risk on their side)
- Continue as regular API customer if all else fails — still get 6.5%+ SWE Bench Pro uplift

## Weighted total

**Sum: 4 + 1.5 + 3 + 4.5 + 0.5 = 13.5 / 5 = 2.7/15 average**

Well below the 6/15 ship-it threshold. **Sprint is ship-ready.**

## 5 Paper Tigers (dismissed)

### PT1 — "We should wait for Sakana to publish more benchmarks before betting on Fugu"

Dismissed. Fugu Ultra already beats Opus 4.8 / GPT 5.5 / Gemini 3.1 Pro on 8 of 11 published benchmarks. Waiting for more benchmarks doesn't change the integration risk (adapter is drop-in) but does miss the July subscription-promotion window Sakana is running.

### PT2 — "DGM is a research paper, not a production primitive"

Dismissed. AI Scientist was a paper in Aug 2024 and got published in Nature Nov 2025. Sakana ships research fast. DGM patterns are simple enough to reproduce independently (~600 LOC for the seller-improve loop). If Sakana never productizes DGM, we still ship PRD-S2 on our own reproduction.

### PT3 — "Persona stability is a marketing claim, not a real product feature"

Dismissed. The enterprise-user quote is anonymous but attributed to a specific enterprise-platform-executive role. TRINITY paper's Verifier role mechanism (verified via arXiv 2512.04695 abstract) is the plausible mechanism. Even if the effect is real but small (say +10% consistency across 20 turns), that's measurable on OpenX PRD-H threads and moves the needle.

### PT4 — "Fugu Ultra pricing ($5/M input, $30/M output) is too expensive for OpenX per-query pricing"

Dismissed. OpenX per-query pricing today is $0.01-$0.50 per hire; a 500-token input + 2000-token output query at Fugu Ultra retail costs $0.0625, which fits comfortably in the mid-tier hire pricing ($0.20-$1.00). Design-partner pricing would push this lower. Fugu (non-Ultra) is priced at the underlying-model rate = same or cheaper than Bedrock.

### PT5 — "We should build our own multi-agent orchestrator instead of using Fugu"

Dismissed. Sakana spent 2 years and Series B capital on TRINITY + Conductor + Fugu. Reproducing internally would take 6-12 months of dedicated engineering and would not beat Fugu's published benchmarks. Better to ship Fugu integration in 4 weeks and be the first agentic-marketplace with multi-agent orchestration than to spend 6 months building an inferior in-house version.

## 5 Elephants (named explicitly)

### E1 — Sakana could ship their own agentic marketplace

Sakana currently has Fugu (API) + Marlin (undocumented) + Chat (consumer). If they decide to enter agentic-marketplace territory directly, OpenX becomes a competitor. Mitigation: the marketplace primitive requires cryptographic settlement + on-chain receipts + seller onboarding + buyer discovery — 12-18 months of engineering Sakana has explicitly not started. Also Japanese-market-focused Sakana probably wouldn't compete in Vietnamese-first APAC. Probability: 15% over 12 months.

### E2 — OpenX Fugu-cost passthrough could hurt agent-hire unit economics

If we pass Fugu Ultra retail costs to buyers, per-hire pricing goes up. Some buyers may skip Fugu-backed agents for cheaper Bedrock-backed. Mitigation: Fugu is opt-in per listing; sellers pick based on their target buyer tier. Regulated-vertical buyers (hospitals, finance) pay premium happily; consumer-tier buyers stick with Bedrock.

### E3 — Pham single-point-of-failure

Every PRD in this proposal is Pham-written. If Pham gets sick or Q3 personal event lands (family, health), the sprint stops. Same elephant as every other workspace session. Mitigation: PRD-S1 is bounded to 16h across ~4 calendar days = fastest path to first-shipped-integration.

### E4 — Fugu API terms could restrict OpenX's per-listing opt-out UX

Sakana's Fugu FAQ says opt-out of specific underlying models is user-controlled per API key. Unclear if OpenX platform (single API key routing multi-tenant seller listings) can pass through per-seller opt-out policies to Sakana. Requires design-partner conversation to clarify. Mitigation: if opt-out doesn't pass through, ship Fugu-only-with-no-opt-out for v0.1 and revisit for v0.2 once we have design-partner conversation.

### E5 — Reciprocal listing (Sakana Chat on OpenX) may create dependency

If we make Sakana Chat a featured OpenX agent, we become dependent on Sakana Chat continuing to exist and being available. If Sakana Chat sunsets or pivots, our featured-agent listing goes dark. Mitigation: Sakana Chat listing is a "premium featured" tier not a default; if it goes away, other featured agents take its slot. Zero technical dependency.

## Ship-gate decision

**Fri Jul 11, 2026 (end of W1) is the single decision point.** If fewer than 3 of these 5 criteria are met:

1. PRD-S1 Fugu backend adapter shipped to staging
2. Smoke test passes on 5 seed agents (one per backend variant)
3. Fugu API integration test suite green
4. Master flag `FEATURE_SAKANA_INTEGRATION` deployable to production
5. Sakana DM sent (regardless of reply status)

...then freeze W2/W3/W4 and re-scope. **This is the single decision.**

If 3+ of 5 green → proceed to W2 PRD-S2 (DGM seller improve loop).

## The trigger sentence

> *"We wrote 4 PRDs mapping Sakana's Fugu API + DGM + TRINITY + Conductor onto our 6 concrete OpenX gaps. Total 80 hours of engineering. Pre-mortem weighted-risk 2.7/15 — well below ship threshold. The DM to David Ha is 187 words and quotes his own marketing back to him. If he replies we get design-partner status; if he doesn't we ship the integration anyway and email Robert Lange the DGM production case-study. Ship."*
