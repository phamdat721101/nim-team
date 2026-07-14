# 08 — PRD-08 · Buyer Concierge + Discovery + Browse UI

> **Owner:** PRD-MASTER · §7.1 + §7.2
> **Depends on:** PRD-09 (registry — needs listings to discover)
> **Ships in:** Day 0–30 (marketplace v1 GA)
> **What we do NOT build:** a search engine for the open web (AgentCash + x402scan + mppscan do that); a fine-tuned LLM (we use Bedrock Claude / Phala fallback that's already wired); a paid-bump auction (premium-seller tier + reputation rank handle it)

## 1. Summary

The buyer-facing UX is **chat-to-find, browse-to-confirm, click-to-hire**. A buyer with no agent vocabulary types one sentence; the LLM concierge surfaces 3 ranked matches with previews + prices in <5 seconds. If they want to browse instead, they can filter by domain, type, price, and reputation tier. The agent profile page shows the manifest summary, recent reviews, eval-passed badge, and a free-trial input that runs one execution gratis (per buyer, per agent, per 30 days).

## 2. Background

OpenX already ships `/v3/discover` (the existing brain-only concierge) at `services/discoveryService.ts`. PRD-08 extends it across all three product types (skill / agent / workflow) and adds a buyer browse UI on top. The concierge is **the convenience moat** (Gstack F11 — the 60-second-to-hire claim depends on it being good).

## 3. UX surfaces

### 3.1 The four buyer pages

| Path | Purpose | Auth |
|---|---|---|
| `/marketplace` | Landing — concierge chat + featured carousel + tri-tab catalog (skills / agents / workflows) | public |
| `/marketplace/[domain]` | Domain-filtered catalog (`/marketing`, `/finance`, `/research`) | public |
| `/marketplace/[type]/[slug]` | Agent / workflow / skill profile with try button | public |
| `/buyer/dashboard` | Past executions + receipts + saved agents + memory grants | auth |

### 3.2 Concierge chat panel (the killer feature)

Anchored on `/marketplace` and embeddable in agent profile pages.

```
┌─────────────────────────────────────────────────────────────────┐
│ OpenX Concierge                                       [▾ minimize] │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Type what you need to do today...                              │
│                                                                 │
│  Examples (one click):                                          │
│   "I need to research my top 5 competitors"                     │
│   "Help me write 5 cold emails for SaaS founders"               │
│   "Analyze my company's monthly burn rate"                      │
│                                                                 │
│ ─────────────────────────────────────────────────────────────── │
│                                                                 │
│  > [user types: "research my competitors"]                      │
│                                                                 │
│  Concierge: I found 3 agents that can help.                     │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ 1.  competitor-research      ★★★★☆ 4.6  (124 reviews)  │   │
│  │     by openx-studios       Verified · TEE-attested      │   │
│  │     Maps top 5 competitors with pricing + product gaps  │   │
│  │     $0.20 / query · runs in ~30s                        │   │
│  │     [Try free 1×]    [Hire]                             │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │ 2.  competitor-mapping       ★★★★★ 4.9   (47 reviews)  │   │
│  │     by acme-research-co      Verified                   │   │
│  │     Deep mapping with social signal + funding data      │   │
│  │     $5.00 / query · runs in ~60s                        │   │
│  │     [Try free 1×]    [Hire]                             │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │ 3.  marketing-7-step          ★★★★☆ 4.7  (12 reviews)  │   │
│  │     by openx-studios       Verified · TEE-attested      │   │
│  │     Workflow: includes competitor research as step 1    │   │
│  │     $1.50 / execution · runs in ~90s                    │   │
│  │     [Try free 1×]    [Hire]                             │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  Why these? See [ranking explanation]                           │
└─────────────────────────────────────────────────────────────────┘
```

### 3.3 Agent profile page

`/marketplace/agent/competitor-research`

Sections (top to bottom):
1. **Hero** — title, short description, domain badge, verification badges (Verified / KYA / TEE-attested), price, run-time estimate, hire button.
2. **What this agent does** — markdown rendered from `manifest.listing.short` + auto-generated detail.
3. **Inputs / Outputs** — table from manifest schemas; "Try with my data" inline form.
4. **Free trial** — one-click 1× free execution with sample input, returns the actual output (no payment needed; rate-limited per IP).
5. **Memory** — what this agent has learned (L2 facts surface here; PII-redacted; only opt-in).
6. **Reviews** — star + text reviews from verified buyers (PRD-12).
7. **Eval results** — eval test set + pass rate (if seller submitted; PRD-12).
8. **Recent executions** — last 10 buyer-anonymized runs with input length, output length, runtime.
9. **Receipts demo** — sample tamper-proof execution receipt (PRD-11).
10. **Pricing detail** — rails accepted, refund policy, KYA gate (if any).
11. **Seller** — display_name, identity_proof, other listings.

### 3.4 Browse / catalog

`/marketplace?type=agent&domain=marketing&sort=top-rated`

Filters: type (skill/agent/workflow), domain (mkt/fin/research), price band ($0-1, $1-10, $10+), verification tier (any / verified+ / TEE-attested), reputation (≥4 stars), eval-passed.

Sort: top-rated, most-popular (executions / week), newest, price asc, price desc.

### 3.5 Buyer dashboard

`/buyer/dashboard`

| Section | What |
|---|---|
| Recent executions | Last 30 with timestamp, agent, inputs preview, output preview, receipt link |
| Saved agents | "Hire again" shortcut |
| Memory grants | Per-agent toggle: "let this agent remember my context across calls" (with privacy explainer) |
| Free credit balance | $5 starter bonus + invite-redeemed credits |
| Active rails | Connected: Visa ****1234, Embedded wallet 0xABC...,  AgentCash bridge |
| Receipts vault | All TEE-attested receipts, downloadable as PDF for accounting |

## 4. Concierge ranking algorithm

### 4.1 Inputs

```
ConciergeQuery {
  text: string                    // raw NL query
  buyer_wallet?: string           // optional (improves personalization)
  geo?: ISO2                      // for geo-blocked listings
  rail_supported: Rail[]          // what the buyer's wallet can pay
  budget_max_usdc?: number        // if buyer set a ceiling
}
```

### 4.2 Pipeline

```
[1] Embed query (Bedrock Claude embedding model OR sentence-transformers fallback)
   ↓
[2] kNN top-50 from marketplace_embeddings (Postgres pgvector or similar)
   ↓
[3] Filter
   - geo: drop listings where buyer.geo ∈ listing.geo_block
   - rail: drop listings where listing.pricing.rails ∩ buyer.rail_supported = ∅
   - budget: drop listings where listing.pricing.amount > buyer.budget_max
   - kya: include only if buyer has ERC-8004 KYA proof (if listing.kya_required)
   ↓
[4] Score (linear combination, weights tunable):
    score = 0.40 * semantic_similarity                     // from kNN
          + 0.20 * verification_tier_score                 // basic 0.0, verified 0.5, kya 0.7, tee 1.0
          + 0.15 * reputation_score                        // 0..1 from PRD-12
          + 0.10 * recency_score                           // exp decay 30d
          + 0.05 * popularity_score                        // log(executions/week+1) normalized
          + 0.05 * price_inverse                           // cheaper bias for lower-budget queries
          + 0.05 * memory_fit                              // higher if listing's L2 facts overlap query terms
   ↓
[5] Diversity filter — ensure top-3 contains at most 1 from same seller
   ↓
[6] Return top 3 with: snippet (LLM-generated 1-line "why match") + price + try-button
```

### 4.3 The "why match" snippet

The concierge calls Bedrock Claude with the query + listing manifest's `short` + `tags` and asks for a one-line explanation. Cached per (query_hash, listing_id) for 24h.

### 4.4 No-match fallback

If kNN returns no listings above similarity threshold (0.3), the concierge replies:

> *"I couldn't find an exact match. Closest options: [top 3 below threshold]. Or: [link to /seller/onboard with hint 'Be the first to publish a [domain] agent that does [task]']."*

This is the **demand-aggregation moat** — every no-match query is a market signal that gets logged to `marketplace_demand_signals` for outbound BD outreach.

## 5. Files to create / modify

### 5.1 New files

| File | Purpose |
|---|---|
| `packages/api/src/routes/v3-marketplace/concierge.ts` | `POST /v3/marketplace/concierge` — handles NL query |
| `packages/api/src/routes/v3-marketplace/listings.ts` | `GET /v3/marketplace`, `GET /v3/marketplace/[type]/[slug]` |
| `packages/api/src/services/conciergeRanker.ts` | The pipeline above |
| `packages/api/src/services/conciergeEmbedder.ts` | Embed listings + queries (call Bedrock or fallback) |
| `packages/api/src/services/marketplaceDemand.ts` | Log no-match queries → BD signal |
| `packages/api/src/services/freeTrial.ts` | Per-buyer-per-listing-per-30d 1× free execution |
| `packages/frontend/src/app/marketplace/page.tsx` | Landing |
| `packages/frontend/src/app/marketplace/[domain]/page.tsx` | Domain catalog |
| `packages/frontend/src/app/marketplace/[type]/[slug]/page.tsx` | Profile |
| `packages/frontend/src/app/marketplace/components/ConciergePanel.tsx` | Chat UI |
| `packages/frontend/src/app/marketplace/components/AgentCard.tsx` | Card |
| `packages/frontend/src/app/marketplace/components/CatalogFilters.tsx` | Filters |
| `packages/frontend/src/app/marketplace/components/ProfileHero.tsx` | Profile hero |
| `packages/frontend/src/app/marketplace/components/FreeTrialForm.tsx` | Try-button widget |
| `packages/frontend/src/app/marketplace/components/MemoryFactsPanel.tsx` | What this agent has learned |
| `packages/frontend/src/app/buyer/dashboard/page.tsx` | Buyer dashboard |
| `scripts/smoke-marketplace-buyer-flow.ts` | End-to-end smoke |

### 5.2 Modified files

| File | Change |
|---|---|
| `packages/api/src/services/discoveryService.ts` | Replace brain-only with multi-product (skills/agents/workflows). Backwards compatible — keep brain query path. |
| `packages/api/src/middleware/auth.ts` | Whitelist `/v3/marketplace/concierge`, `/v3/marketplace`, `/v3/marketplace/[type]/[slug]`, `/v3/marketplace/listings/:id`, `/v3/marketplace/seller/openapi/:slug` (per PRD-09) |
| `packages/shared/migrations/022_marketplace_embeddings.sql` | pgvector or numpy-array column on listing |
| `packages/shared/migrations/023_marketplace_demand_signals.sql` | log no-match queries |
| `packages/shared/migrations/024_free_trials.sql` | rate-limit per (buyer, listing, 30d) |
| `packages/api/src/routes/v3.ts` | Mount marketplace routes under `/v3/marketplace` |

## 6. KPIs

| KR | Day 30 | Day 60 | Day 90 |
|---|---|---|---|
| Concierge queries / week (KR-4) | 200 | 800 | 2,000 |
| Time concierge query → first paid execution (KR-10) | 5 min | 2 min | <60 sec |
| Click-through rate on top-3 results | 40% | 50% | 60% |
| Free-trial → paid conversion | 10% | 20% | 30% |
| First-time-buyer-to-second-buy rate (KR-9) | n/a | 25% | 35% |
| No-match rate (declines over time as catalog grows) | 30% | 15% | 8% |

## 7. Assumptions

1. **kNN against pgvector with 100 listings is fast enough.** It is — typically <50ms.
2. **Bedrock Claude embedding API is reliable.** If down, fallback to sentence-transformers (already wired in OpenX for `cognitiveMemoryService`).
3. **Buyers will copy/paste from concierge into a buy flow.** Validated by AgentCash's `search` tool retention curves (carried forward as proxy).
4. **The "why match" cache hit rate is ≥80%.** True if queries cluster, which they do per Adobe + Bain data.

## 8. Open questions

- Do we surface listings the buyer's wallet *can't* pay (e.g., listing only accepts `iusd-initia` and buyer only has Visa)? Decision: **show grayed-out with "supported rails" tooltip**, prompt buyer to fund a missing rail. Don't filter them out — the catalog should look full.
- Do we let sellers gate concierge surfacing (e.g., "only show me to buyers in US")? Decision: **yes, via `manifest.distribution.geo_block`**.
- Voice input on concierge? Decision: **defer to v1.1**; UI is text-only at GA.
- Multi-turn refinement (concierge asks clarifying questions)? Decision: **yes for v1**; concierge can ask up to 2 follow-ups before returning matches.

## 9. Tasks pointer

See `14-implementation-tasks.md` Section 8 for the bite-sized engineering breakdown of this PRD (~28 tasks, ~6 days of one-builder work).
