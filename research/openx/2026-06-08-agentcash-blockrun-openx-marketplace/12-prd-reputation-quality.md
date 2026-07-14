# 12 — PRD-12 · Reputation + Reviews + Eval Harness + Dispute

> **Owner:** PRD-MASTER · §7.1 + §7.2
> **Depends on:** PRD-09 (registry), PRD-10 (paid_calls feed), PRD-11 (receipts feed)
> **Ships in:** Day 0–30 (ratings only); Day 31–60 (eval harness); Day 61–90 (dispute resolution)
> **What we do NOT build:** a moderation team layer (we use community reports + automated dedup); custom ML classifiers (we reuse Bedrock Claude as judge model)

## 1. Summary

Three reputation signals power buyer trust:

1. **5-star ratings + free-text reviews** from verified buyers (one review per `(buyer_wallet, listing_id, paid_call_id)`).
2. **Eval harness** — per-domain test sets that any seller can submit their listing against. Pass-rate ≥ threshold earns the "eval-passed" badge. Re-runs nightly.
3. **Dispute resolution** — if buyer's `refund_policy=reviewer_appeal` listing fails, a multi-rater appeal escalates to the OpenX dispute panel. Refunds reduce the seller's reputation by a known amount.

These three signals roll up into a single `reputation_score` per listing (0..1) that influences concierge ranking weight (PRD-08 §4.2).

## 2. The reputation model

```
reputation_score = 0.40 * weighted_review_score
                 + 0.30 * eval_pass_rate
                 + 0.20 * outcome_attestation_pass_rate
                 + 0.10 * tenure_score                    // exp ramp 0..1 over 30 days

weighted_review_score = sum(rating × verified_buyer × paid_amount_weight) / sum(weights)
```

- `verified_buyer` = 1 if buyer wallet has at least one matching `paid_calls` row; else 0 (only verified buyers can review)
- `paid_amount_weight` = log10(amount + 1) — bigger purchases get more weight
- `outcome_attestation_pass_rate` = % of receipts where eval harness post-execution agrees the output was good (PRD-11 §4.1 receipt + PRD-12 §3 eval)

Sellers see a real-time leaderboard. Concierge ranks high-reputation listings up. Listing pages show all 4 components broken out for transparency (Gstack F8 — burden of proof inverted).

## 3. The eval harness

### 3.1 Per-domain test sets

| Domain | Test set | Composition | Day-30 status |
|---|---|---|---|
| Marketing | `openx://evals/marketing-domain-v1` | 30 cases: competitor research, SEO keywords, ICP analysis, email drafting, social post drafting, Buffer scheduling | shipped |
| Finance | `openx://evals/finance-domain-v1` | 30 cases: burn analysis, expense categorization, variance vs forecast, monthly close, KPI extraction | shipped |
| Research | `openx://evals/research-domain-v1` | 30 cases: company background, deep-dive briefing, comparative analysis, citation extraction, summary generation | shipped |
| Generalist | `openx://evals/generalist-domain-v1` | 20 cases: composability tests | Day 60 |

Each test case has: `{name, input, expected_output_schema, judge_model, judge_prompt, score_threshold}`. The eval harness runs the listing's manifest with each test input, captures the output, and uses Bedrock Claude as judge model to score the output against the expected schema + judge_prompt.

### 3.2 Eval execution flow

```
Seller submits listing for eval (PRD-09 manifest field eval.test_set_ref)
   ↓
[1] Run all test cases against listing
   ↓
[2] Per case, judge_model scores 0-10 against expected output
   ↓
[3] Pass = avg_score ≥ pass_threshold (default 7.5)
   ↓
[4] Write to eval_runs(listing_id, run_id, pass_rate, scores jsonb, ts)
   ↓
[5] Update listing.eval_last_score + eval_last_run_at
   ↓
[6] If first time passing: award "eval-passed" badge
   ↓
[7] Nightly re-runs to detect drift
```

### 3.3 Open eval submission

Sellers can submit their **own** test set against their listing. OpenX team reviews the test set (1× when seller publishes, 1× when seller updates). Approved test sets go into `openx://evals/seller-submitted/{seller}/{slug}`.

### 3.4 Eval-as-a-service (stretch)

Stretch: turn the eval harness into a paid skill listing — `eval-my-agent` at $0.50/run, available to anyone (including non-OpenX-listed agents). This is "AgentCash for eval" — and it's a Day-90+ optionality lever.

## 4. Reviews + dispute

### 4.1 Review submission

```
POST /v3/marketplace/listings/:id/reviews
auth: required (buyer wallet)
body: {
  paid_call_id: uuid,
  rating: 1..5,
  text?: string,
  output_quality_signal: 'great' | 'fine' | 'bad' | 'wrong',
  output_useful: boolean
}
```

Validation:
- Caller must be the buyer of `paid_call_id`
- `paid_call_id` must reference `listing_id`
- Within 30 days of paid_call.created_at

One review per (buyer, listing, paid_call). Editable for 7 days; immutable after.

### 4.2 Review feed UX

`/marketplace/agent/[slug]` shows reviews sorted by `(verified_buyer DESC, recency DESC, paid_amount DESC)`. Each review surfaces:
- Star rating
- Free text (if provided)
- Verified buyer badge
- Amount paid
- "Used the agent again N times" counter (cross-references same buyer's `paid_calls`)

### 4.3 Dispute flow

If `manifest.pricing.refund_policy = reviewer_appeal` and a buyer marks `output_quality_signal = 'wrong'` within 24h:

```
[1] Buyer files dispute via /buyer/dashboard/disputes/new
   ↓
[2] OpenX freezes the splits payout for that paid_call (delays Friday payout 7 days)
   ↓
[3] Seller has 7 days to rebut
   ↓
[4] If unresolved, OpenX dispute panel reviews:
   - 3 raters (OpenX team + 2 community reputation-staked reviewers)
   - Each rater scores who's right (buyer / seller / split)
   - Majority decision drives outcome
   ↓
[5] Outcome:
   - Buyer wins → full refund + 0.1 reputation_score deduction for seller
   - Seller wins → no refund + 0.05 reputation deduction for buyer (anti-griefing)
   - Split → 50% refund + reputation neutral
```

For `refund_policy = outcome_attested`, eval-harness-failed executions automatically refund without dispute. For `refund_policy = never`, no recourse — concierge surfaces this to buyer with warning.

### 4.4 Reputation-staked community reviewers (Day 90+ stretch)

Build trust mechanism: community reviewers stake $50 USDC to qualify; correct rulings earn $5; incorrect rulings forfeit stake. Decentralized dispute layer. Stretch — Day 120+.

## 5. Files to create / modify

### 5.1 New files

| File | Purpose |
|---|---|
| `packages/api/src/services/evalHarness.ts` | Eval test runner + judge invocation |
| `packages/api/src/services/reputationCalculator.ts` | Live reputation_score from 4 components |
| `packages/api/src/services/disputeResolver.ts` | Dispute flow |
| `packages/api/src/routes/v3-marketplace/reviews.ts` | Reviews CRUD |
| `packages/api/src/routes/v3-marketplace/eval.ts` | Submit-for-eval + view-results |
| `packages/api/src/routes/v3-marketplace/disputes.ts` | Dispute CRUD |
| `packages/api/src/services/judges/bedrockClaudeJudge.ts` | Bedrock judge invocation |
| `packages/api/src/services/evalTestSets/marketing-v1.ts` | 30-case test set |
| `packages/api/src/services/evalTestSets/finance-v1.ts` | 30-case test set |
| `packages/api/src/services/evalTestSets/research-v1.ts` | 30-case test set |
| `packages/shared/migrations/029_marketplace_reviews.sql` | Reviews table |
| `packages/shared/migrations/030_marketplace_eval_runs.sql` | Eval results history |
| `packages/shared/migrations/031_marketplace_disputes.sql` | Disputes |
| `packages/frontend/src/app/marketplace/components/ReviewsList.tsx` | Reviews UI |
| `packages/frontend/src/app/marketplace/components/EvalBadge.tsx` | Eval-passed badge |
| `packages/frontend/src/app/marketplace/components/ReputationBreakdown.tsx` | 4-component pie chart |
| `packages/frontend/src/app/buyer/dashboard/disputes/page.tsx` | Buyer dispute filing |
| `scripts/smoke-marketplace-eval-harness.ts` | Eval smoke |
| `scripts/smoke-marketplace-reviews-disputes.ts` | Reviews + disputes smoke |

### 5.2 Modified files

| File | Change |
|---|---|
| `packages/api/src/services/conciergeRanker.ts` (PRD-08) | Pull `reputation_score` from PRD-12 calculator |
| `packages/api/src/services/payoutScheduler.ts` (PRD-10) | Skip splits when dispute is open |
| `packages/api/src/services/marketplaceRegistry.ts` (PRD-09) | Update listing.reputation_score nightly |

## 6. KPIs

| KR | Day 30 | Day 60 | Day 90 |
|---|---|---|---|
| Reviews submitted (cumulative) | 30 | 200 | 700 |
| Average rating across catalog | (n/a) | 4.2 | 4.5 |
| Eval-passed listings | 0 | 25 | 60 |
| Listings with reviewer-appeal refund policy | 0 | 5 | 15 |
| Disputes filed / week | 0 | 1 | 3 |
| Dispute resolution SLA (7 days) | n/a | 100% | 100% |
| Reputation score median (top quartile) | n/a | 0.6 | 0.7 |

## 7. Assumptions

1. **Bedrock Claude as judge model is stable + cheap.** ~$0.001 per judge call. 30 cases × 100 listings × nightly = $90/mo. Acceptable.
2. **Verified-buyer-only reviews avoid spam.** True if `paid_call_id` is enforced.
3. **Reviewers don't gripe-rate.** Anti-griefing reputation deduction (0.05) on overturned disputes deters. v1.1 may add review-quality scoring.
4. **Eval test sets are sufficient at 30 cases / domain.** Best practice from comparable AI eval frameworks (HELM, MMLU subsets). Tunable.

## 8. Open questions

- Do we let sellers respond publicly to bad reviews? Decision: **yes** — one seller response per review, threaded.
- Do we age out reviews (older than 90 days have less weight)? Decision: **yes** — `recency_score` already in §2 model with exp decay.
- Eval results: visible per-test-case to buyer or only aggregated? Decision: **aggregated to public; per-case to seller and OpenX team only** (avoids gaming).

## 9. Tasks pointer

See `14-implementation-tasks.md` Section 12 for the bite-sized engineering breakdown of this PRD (~26 tasks, ~5 days).
