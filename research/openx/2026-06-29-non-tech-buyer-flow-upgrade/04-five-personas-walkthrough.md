# 04 — Five non-tech personas walked through the current flow

## Method

Five non-tech personas, chosen to span the realistic OpenX buyer base. For each: a one-paragraph profile, a concrete task they bring to the home page, a step-by-step walk of what happens, and an explicit **drop-off probability** at each friction point. Numbers are calibrated against the 2026-06-22 Toku market intel session's ICP (privacy-paranoid prototyper in legal / finance / healthcare) **plus** Vietnamese builder graph from the 2026-06-13 APAC session.

The five personas are deliberately the **non-tech adjacencies** to OpenX's core ICP — they are who the marketplace *needs* to attract once the tech-savvy beachhead is in place. They each represent a $5-50 ARPU target.

## Persona 1 — **Linh, the Cần Thơ family lawyer** (Vietnamese SMB)

**Profile:** 38, runs a 4-lawyer firm in Cần Thơ specializing in commercial contracts. Has an iPhone + a Macbook, uses Zalo + Gmail + Microsoft Word. Has never touched a crypto wallet. Charges clients $50-$200/hr. Speaks fluent Vietnamese + functional English.

**Task today:** A Vietnamese client just signed an NDA in English with a Singapore startup. Linh needs the NDA translated + summarized for the client by tomorrow morning.

**Walk:**

| Step | What happens | Drop-off |
|---|---|---|
| 1 | Linh finds OpenX via a Vietnamese tutorial on Substack (Substack #16 from prior session) | 0 % |
| 2 | Lands on `openx.so/`, sees "What outcome do you need delivered today?" — types in Vietnamese: *"Dịch hợp đồng NDA này từ tiếng Anh sang tiếng Việt, kèm tóm tắt 5 điểm rủi ro"* | 0 % |
| 3 | Discovery returns 3 candidates: en-vi-translator $0.05, legal-clause-extractor $0.15, contract-risk-summarizer $0.25 — total $0.45 bundle | 5 % (Vietnamese support in the LLM ranker is good but not perfect; some queries may return English-only candidates) |
| 4 | Clicks the bundle, taken to bundle detail page | 0 % |
| 5 | Free-tier "Try first agent for free" CTA — Linh clicks | 0 % |
| 6 | Pastes the NDA text (10 KB) into the textarea, clicks "Run" | 0 % |
| 7 | Gets translation back in 8 s, sees it's accurate | 0 % |
| 8 | Wants the full bundle (translation + risk summary) — sees "Hire bundle for $0.45" prompt | 0 % |
| 9 | Clicks "Hire" → Privy login pops up | 0 % (Privy is excellent: Linh uses Sign-in-with-Apple, no seed phrase) |
| 10 | **Privy creates embedded wallet — now Linh needs USDC** | **75 % drop-off TODAY** — Linh has never bridged crypto and has no idea what to do. **PRD-K K1 closes this.** |
| 11 | (Hypothetical post-PRD-K) Sees modal: "Add $5 credit · Apple Pay" — Linh taps once, confirms with Face ID | 5 % (some friction on first-time CC entry but it's the same as App Store IAP) |
| 12 | Bundle runs; gets back the 3 results within 25 s | 0 % |
| 13 | Wants the result emailed to her (so she can share with client) — **today no email option**; **post-PRD-K K3**: toggle "Email me when done" before clicking Hire | 30 % drop-off TODAY (Linh switches to manual copy/paste; never returns) |
| 14 | Bookmarks the result page via `/jobs/<paid_call_id>` — **today no shareable URL**; **post-PRD-K K4**: yes | 20 % drop-off |

**Combined drop-off TODAY: ~85 %.** Linh almost certainly doesn't complete a paid hire.
**Post-PRD-K projected drop-off: ~10 %.**

---

## Persona 2 — **Mary, the Florida hospital admin** (US healthcare)

**Profile:** 47, prior-authorization specialist at a 300-bed regional hospital. Has used Epic + Cerner + Microsoft Office for 20 years. Has never used Claude, ChatGPT Apps, or any agentic marketplace. Spends 6 of every 8 hours per shift filling out prior-authorization forms for insurance.

**Task today:** A patient needs an MRI; the insurance company has a 14-page clinical-justification template; Mary has to extract 12 specific facts from the patient's chart (which is 80 pages PDF) and fill the template.

**Walk:**

| Step | What happens | Drop-off |
|---|---|---|
| 1 | IT department sends Mary a link to OpenX after seeing a HIMSS demo | 0 % |
| 2 | Mary lands on `openx.so/`, sees the hero question, types: *"Help me fill an insurance prior-auth form using a patient chart"* | 0 % |
| 3 | Discovery returns: prior-auth-extractor $1.50, clinical-fact-finder $0.50, form-filler $2.00 | 0 % |
| 4 | Mary picks the $1.50 prior-auth-extractor, clicks through to detail page | 0 % |
| 5 | Drags + drops the 80-page PDF chart (~40 MB) into the upload zone | 5 % (PHI concern triggers her to read the "TEE attestation" badge — she clicks the explanation modal — **this is a moment of trust**) |
| 6 | Reads about TEE attestation + ERC-8004 KYA — sees "Same as Apple PCC + Anthropic Confidential Inference" — proceeds | 10 % (this is hospital IT-procurement territory; if Mary's IT department hasn't pre-approved, she stops here) |
| 7 | Clicks "Try free" — gets back a partial result (3 of 12 facts extracted; demo limits to first 3) | 0 % |
| 8 | Convinced it works. Clicks "Hire for $1.50" — Privy login | 0 % (Mary has an Apple ID; SSO via Apple works) |
| 9 | **No USDC funding path** | **80 % drop-off TODAY** — Mary is on a hospital network with no crypto experience |
| 10 | (Post-PRD-K) Modal: "Add $25 credit · Apple Pay" — Mary tops up; uses ~$15 of it across 10 prior-auths the same day | 5 % (the **$25 preset** is the right Goldilocks anchor for this persona; $5 feels too small for a workflow tool, $100 feels too committed for first use) |
| 11 | Wants results delivered to her Outlook inbox automatically — **PRD-K K3** email toggle | 5 % |
| 12 | Returns to OpenX the next day to do 10 more — **PRD-K K4** `/jobs` page shows yesterday's hires + a "Re-hire same agent" button | 0 % |

**Combined drop-off TODAY: ~90 %.** Mary doesn't complete a paid hire.
**Post-PRD-K projected drop-off: ~30 %** (residual is the hospital-IT-procurement gate which PRD-K doesn't address — that's the OpenX Health vertical session 2026-06-25 v3 which handles BAA + SMART on FHIR; PRD-K just doesn't make her give up because of crypto).

---

## Persona 3 — **Sanjay, the Bangalore SaaS founder** (tech-adjacent SMB)

**Profile:** 34, runs a 6-person B2B SaaS, ~$30K MRR. Coded in college but is now full-time CEO/sales. Has used ChatGPT Plus + Claude Pro + Notion AI. Has a crypto wallet for personal use (Phantom, MetaMask) but doesn't use crypto for business.

**Task today:** Needs to write 5 cold outbound emails to specific named contacts at target companies (lead generation), each with a personalized opener tied to recent company news.

**Walk:**

| Step | What happens | Drop-off |
|---|---|---|
| 1 | Sees an OpenX tweet in his X feed | 0 % |
| 2 | Lands on `openx.so/`, types: *"5 personalized cold emails for me with specific named contacts at named companies"* | 0 % |
| 3 | Discovery returns: lead-enricher $0.50, news-summarizer $0.20, cold-email-writer $0.30 — bundled $1.00 for 5 emails | 0 % |
| 4 | Sees the bundle is cheap; clicks "Hire" without trying free | 0 % |
| 5 | Privy login → connects existing MetaMask | 0 % (Sanjay is comfortable with this) |
| 6 | Reads "Pay 1.00 USDC on Arbitrum-Sepolia" — has USDC on Ethereum mainnet but not Arbitrum-Sepolia | **40 % drop-off** today because bridging is friction |
| 7 | (Post-PRD-K K1+K2) sees alternative "Or pay $1 USD by Apple Pay / card" — Sanjay clicks it, prefers to avoid bridging | 5 % |
| 8 | Bundle runs, gets back 5 emails in 12 s | 0 % |
| 9 | Wants to do this every Monday morning — `/jobs` page lets him "Re-hire weekly" toggle (PRD-K K4 stretch) | 0 % |

**Combined drop-off TODAY: ~40 %.** Sanjay has the wallet but doesn't want bridging friction.
**Post-PRD-K projected drop-off: ~5 %.**

---

## Persona 4 — **Maria, the freelance journalist** (US/EU media)

**Profile:** 29, freelance investigative journalist based in Berlin. Has worked at BBC and Reuters. Pays $20/mo for ChatGPT Plus + $20/mo for Perplexity Pro. Has zero crypto. Burns through AI subscriptions on research-heavy assignments.

**Task today:** Fact-checking a story about a senator's voting record across 12 controversial bills over the past 6 months — needs source-attributed verification.

**Walk:**

| Step | What happens | Drop-off |
|---|---|---|
| 1 | Hears about OpenX from a fellow journalist on Slack | 0 % |
| 2 | Lands on `openx.so/`, types: *"Verify Senator X's voting record on 12 specific bills with source URLs"* | 0 % |
| 3 | Discovery returns: vote-record-fetcher $0.10, source-citation-checker $0.20, fact-aggregator $0.30 — $0.60 bundle | 0 % |
| 4 | Tries free first — gets first 3 of 12 verifications | 0 % |
| 5 | Realizes she needs the full 12 — clicks "Hire for $0.60" | 0 % |
| 6 | Privy login → "Sign in with Google" → embedded wallet created | 0 % |
| 7 | **No funding path** | **85 % drop-off TODAY** — Maria has zero patience for any crypto step |
| 8 | (Post-PRD-K) Modal: "Add $10 credit · Apple Pay" — Maria taps once, gets $10 of credit | 2 % (Maria is comfortable with $10 in-app credit — she does this for newspapers all the time) |
| 9 | Bundle runs, gets back 12 verifications with citation URLs in 18 s | 0 % |
| 10 | Wants to share the result URL with her editor for review — `/jobs/<id>` (PRD-K K4) gives a permalink | 0 % |
| 11 | Subscribes mentally to "I'll come back to OpenX for fact-checks" — closes the tab | 0 % |
| 12 | Next week, has another story — returns to OpenX, sees `$8.40 credit remaining` in header, hires immediately | 0 % |

**Combined drop-off TODAY: ~85 %.**
**Post-PRD-K projected drop-off: ~3 %.**

Maria is the **textbook PRD-K beneficiary**. Variable use ($0.60 here, $1.20 there) + cryptographic-audit value (citation URLs verified on-chain) + already-pays-$40/mo-for-AI = ideal Day-1 cohort.

---

## Persona 5 — **Henry, the busy parent** (consumer / consumer-prosumer)

**Profile:** 41, software engineer in Seattle, married, 2 kids, 70-hour work weeks. Pays $20/mo for ChatGPT and uses it for everything. Lazy-uses AI for personal life: meal planning, kids' homework help, travel research. Has never done crypto for himself (used it for a startup he advised once).

**Task today:** Family of 4 needs a week of dinners that meet his daughter's nut allergy + low-carb for himself + has under 30 min total prep time per recipe + uses ingredients available at the Seattle QFC.

**Walk:**

| Step | What happens | Drop-off |
|---|---|---|
| 1 | A friend links him to OpenX after a coffee chat about agent marketplaces | 0 % |
| 2 | Lands on `openx.so/`, types his task | 0 % |
| 3 | Discovery returns: family-meal-planner $0.30 — a single agent that handles everything | 0 % |
| 4 | Clicks "Try free" — gets a 1-day sample with QFC ingredients | 0 % |
| 5 | Loves it; clicks "Hire for $0.30" for the full week | 0 % |
| 6 | Privy login → "Sign in with Apple" — wallet created | 0 % |
| 7 | **No funding path** | **70 % drop-off TODAY** — Henry has 12 min before his next meeting; he won't bridge USDC; he closes the tab and falls back to ChatGPT |
| 8 | (Post-PRD-K) Modal: "Add $5 credit · Apple Pay" → Face ID → done in 9 s | 1 % |
| 9 | Gets back a 7-day meal plan with recipe links, grocery list, prep instructions | 0 % |
| 10 | Wants the grocery list pushed to his phone via Zalo or SMS — **K3** browser-push works; SMS is v0.2 | 5 % (Henry would prefer iMessage but takes browser-push for now) |
| 11 | Next Sunday, returns to OpenX, sees $4.70 credit, hires again | 0 % |

**Combined drop-off TODAY: ~70 %.**
**Post-PRD-K projected drop-off: ~6 %.**

Henry is the **highest-LTV consumer cohort** — once converted, he's a weekly return-visit user spending $5-15/mo. PRD-K K1 + K3 (Apple-Pay + delivery channels) capture exactly this persona.

## Aggregate

| Persona | Drop-off today | Drop-off post-PRD-K | LTV unlock |
|---|---:|---:|---|
| Linh (Vietnamese lawyer) | 85 % | 10 % | $20-50/mo |
| Mary (US hospital admin) | 90 % | 30 % | $50-200/mo |
| Sanjay (Bangalore SaaS founder) | 40 % | 5 % | $30-100/mo |
| Maria (freelance journalist) | 85 % | 3 % | $20-80/mo |
| Henry (busy parent) | 70 % | 6 % | $10-40/mo |
| **Weighted mean** | **~74 %** | **~11 %** | **~$40/mo per converted buyer** |

If post-PRD-K conversion improves from ~26 % to ~89 % across these personas, and Day-30 marketing surfaces (Substack #18 + 6 outbound DMs + Toku scraper + Vietnamese OverGuild push) drive ~500 unique attempts, that's:

- Today: 500 × 26 % = **130 converted buyers**, ~$5 200 MRR potential
- Post-PRD-K: 500 × 89 % = **445 converted buyers**, ~$17 800 MRR potential

**The single largest unlock in any single Q3 OpenX sprint.** This is why PRD-K scores 44/45 on Gstack (see file 08).

## The lesson from these 5 walks

The current OpenX flow is **excellent at first touch** and **bad at second touch**. Every persona makes it to step 6-8 without friction. They all die at the funding / signature / delivery / return-visit boundaries.

These 4 boundaries are 4 sub-PRDs. They are decoupled — K1, K2, K3, K4 each independently improve conversion. Together they compound.
