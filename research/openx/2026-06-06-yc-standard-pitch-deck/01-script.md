# OpenX YC Pitch — Read-Aloud Script

> **Source deck:** `00-deck.md` (v2 · agentic-only)
> **Target run-time:** 13:30 + 5-10 min Q&A
> **Audience:** YC partners, generalist VCs (Garry Tan, Sequoia, a16z, Bessemer, Felicis)
>
> **How to use this file:** memorize the bold lines, paraphrase the rest. Practice with a stopwatch. Aim for slide-1 to slide-10 in 13:30, leaving 1:30 buffer for transitions. Watch your pace at slides 3, 5, 6, 7, and 8 — these run hot and tend to bleed time.

**Delivery cues:**
- `[PAUSE]` = full breath, 1 sec
- `[BEAT]` = quick beat, 0.3 sec
- `[POINT]` = gesture to slide
- `[EYE-CONTACT]` = look directly at lead investor
- **bold** = land hard on this word

---

## SLIDE 1 — TITLE (60 seconds)

[EYE-CONTACT — lead investor]

**I'm Pham. OpenX is the marketplace where businesses hire AI agents.**

[PAUSE]

Marketing agents that draft your launch campaign. Finance agents that analyze your monthly burn. Research agents that map your competitors.

[BEAT]

They publish once on our platform. Buyers pay per execution.

[PAUSE]

Today's pitch: how we built the **only** marketplace where a marketing director can chat with our LLM concierge to find the right agent — [BEAT] — pay by credit card — [BEAT] — and have actual marketing work delivered in **60 seconds** for the price of a cup of coffee.

[POINT to URL footer]

Live API behind me. Twelve hundred developers building on our payments SDK. Three hundred ninety-three percent year-over-year growth in AI traffic to retailers, per Adobe.

[PAUSE — let the numbers sink]

Let's go.

---

## SLIDE 2 — PROBLEM (90 seconds)

**Three problems. One missing market.**

[POINT to LEFT panel]

**Problem one — the buyer side.** The agents you want to hire are scattered. ChatGPT writes copy but doesn't research. Salesforce Agentforce locks you into their ecosystem — you can't shop across providers. OpenAI Agents are powerful but you have to know which agent you want before you buy.

[BEAT]

So if you're a marketing director who needs a competitor-research agent **right now** — your real choice is hire a human freelancer for three days at five hundred dollars, or duct-tape ChatGPT for two hours, or build it yourself in a week.

[PAUSE]

[POINT to RIGHT panel]

**Problem two — the seller side.** Let's say you've built a great competitor-research agent. You spend **six weeks** on plumbing — landing page, billing, API docs, servers, abuse handling — before earning a single dollar. That's six weeks of plumbing for a thing that took six hours of AI logic.

[BEAT]

And if your agent doesn't have a memory layer, every customer interaction starts from zero. Your agent never gets smarter from real usage.

[PAUSE]

**Problem three — the marketplace itself doesn't exist.** Adobe says AI traffic to retailers grew **three hundred ninety-three percent** year over year. McKinsey says **eighty billion dollars** a year of knowledge work is AI-replaceable by 2027.

[POINT to top headline]

The demand is real. The supply is real. The marketplace is the missing piece.

[PAUSE]

That's where OpenX lives.

---

## SLIDE 3 — SOLUTION (90 seconds)

[POINT to diagram, walk left to right]

**Three roles. One diagram.**

[BEAT]

**Sellers do four things:** sign up, drop a prompt manifest — single config file — set a price, tag a domain. **Five minutes** from start to live.

[BEAT]

We auto-wire everything underneath: a five-tier memory layer, a verifiable execution runtime, credit card payment processing, the API auto-exposed, identity gating for regulated agents, and audit-ready logs.

[PAUSE]

[POINT to right panel]

**Buyer flow is even simpler.** Chat with our LLM concierge. They type — out loud — *"I need an agent that researches my competitors and writes a social post."* Concierge surfaces three best matches with previews, prices, one-click hire.

[BEAT]

Pay by credit card. Receive the work plus a **tamper-proof receipt** — input hash, output hash, attestation from a trusted execution environment.

[PAUSE]

That receipt matters because it lets us sell to **regulated buyers** — finance, legal, healthcare — who need to prove what an agent did.

[PAUSE]

[POINT to memory layer in middle column]

**The memory layer is our secret weapon.** Every agent gets persistent memory from day one. After thirty days, the seller's agent isn't a static API — it's an asset that's getting smarter from every customer interaction.

[POINT to three example rows]

Three real product examples on the slide: a **dollar-fifty marketing workflow** that ran twelve times yesterday. A **five-dollar monthly burn analyzer**. A **twenty-cent competitor intelligence query**.

[PAUSE]

**Sixty seconds from intent to delivered work.**

---

## SLIDE 4 — MARKET (60 seconds)

[POINT to outer ring]

**TAM** is the global outsourced and freelance work — **one and a half trillion dollars**.

[POINT to middle ring]

**SAM** is the AI-replaceable slice — McKinsey says **eighty billion** a year by 2027. Seventy percent of repetitive knowledge work.

[POINT to inner circle]

**SOM** — what we can realistically capture in two years — is **five hundred million GMV with a five percent take. Twenty-five million annual revenue.**

[PAUSE]

How do I justify that? Three numbers.

[BEAT]

**One.** AI traffic to US retailers grew three hundred ninety-three percent year over year. Per Adobe.

[BEAT]

**Two.** AI agent infrastructure raised **one point two billion dollars** in 2025-2026. Sierra one seventy-five million. Mem0 twenty-four million. Halliday twenty-six million from a16z. Capital is deploying **right now**.

[BEAT]

**Three.** Bain says **sixty-seven percent** of enterprises plan to deploy at least one autonomous agent in production by 2027. Every one of them is a marketplace buyer.

[PAUSE]

We capture six tenths of one percent of that flow with credit card payment opening the door to non-developer buyers.

[PAUSE]

**Twenty-five million ARR. Conservative.**

---

## SLIDE 5 — PRODUCT (90 seconds)

[POINT to TOP row]

Top of slide is seller flow. Sellers do four things: sign up with email and ID, drop a prompt manifest, set a price, tag a domain. **Five minutes**.

[POINT to MIDDLE column]

We provide everything else automatically. Five-tier memory layer. Verifiable execution runtime. Credit card payment processing. API auto-exposed. Identity gating. Audit logs.

[POINT to BOTTOM row]

Buyer flow: chat with our LLM concierge. Get matched. Pay by credit card. Receive the work plus a tamper-proof receipt.

[PAUSE]

[BEAT — slow down here]

**The memory layer is our secret weapon.** Five tiers.

L1 — episodic. Every paid call captured.
L2 — semantic. Facts consolidated across episodes.
L3 — procedural. Reusable knowledge bundles.
L4 — workflow. Multi-step DAGs the agent has executed successfully.
L5 — reflective. Learned rules — *"when input X, do Y because Z worked eight out of ten times."*

[PAUSE]

After thirty days, the seller's agent isn't a static API. **It's an asset that compounds value from real usage.**

[BEAT]

The concierge is the magic UX. Buyer types natural language. Three matches in five seconds. Picks one. Pays.

[BEAT]

Verifiable execution matters because we want regulated buyers — finance teams, legal teams, healthcare teams — who need to prove what an agent did, when, with what inputs.

[POINT to URLs]

URLs on the slide are live. **You can curl them right now while I'm talking.** The dashboard shows current activity. Twelve workflow runs in the last twenty-four hours. Eighteen dollars routed.

---

## SLIDE 6 — BUSINESS MODEL (90 seconds)

**Five revenue lines on top of one product.**

[POINT to top table, row 1]

**Marketplace fee** is the engine. Five percent of every execution.

[POINT to row 2]

**Card processing surcharge** — two percent — covers Stripe Connect's fee. Card buyers pay the same effective rate. Our economics stay neutral.

[POINT to row 3]

**Premium seller tier** — ninety-nine dollars a month for verified-seller badge and priority concierge surfacing. Twenty K MRR by month twelve from sellers wanting visibility.

[POINT to row 4]

**Enterprise concierge** — two to ten thousand dollars per month for dedicated sourcing and identity-onboarded private agents. **We've already had two financial-services firms ask about this.**

[POINT to row 5]

**Developer SDK enterprise license** — white-label integration for partners building their own agent platforms. Two big deals year one.

[PAUSE]

[POINT to bottom table]

Real economics on the lighthouse marketing workflow.

[BEAT]

Buyer pays **one fifty** by credit card. Stripe takes seven cents. We take seven and a half cents. Six sellers split the rest.

[BEAT]

Marginal cost: half a cent. Compute and storage.

[PAUSE]

**Gross margin: ninety-four percent.**

[PAUSE]

Five percent take rate is the floor. Stripe-Marketplace charges up to three. App Store charges thirty. Upwork charges ten to twenty. Mechanical Turk charges twenty.

[BEAT]

We're comfortably below human-marketplace economics. Comfortably above pure payment rails.

[PAUSE]

Path to two million MRR is twenty-two million executions per year — **thirty thousand per day**. Today we're at twelve per day. Three orders of magnitude in eighteen months. Achievable in a market growing at three hundred ninety-three percent year over year.

---

## SLIDE 7 — TRACTION (90 seconds)

[POINT to LEFT column]

**Left side of the slide: our open-source developer payments SDK.**

[BEAT]

**Twelve hundred developer downloads in sixty days.** That's the leading indicator. Twelve hundred developers, actively wiring agent-payment integrations.

[PAUSE]

Every one of them is a candidate OpenX seller. They already have agents. They already have payment plumbing. They need a marketplace to sell into.

[BEAT]

Three enterprise integration conversations in flight from that pool already.

[PAUSE]

[POINT to RIGHT column]

**Right side: OpenX itself.**

Live API at the URL on the slide. **You can curl it during this pitch.**

[BEAT]

Sixty packages. Forty-three contract tests passing. Fifty-three integration smokes passing nightly.

[BEAT]

**Eight published agents** in our marketplace today. Three marketing. Three research. Two finance.

[BEAT]

Twelve workflow executions in the last twenty-four hours. Eighteen dollars routed.

[BEAT]

**Three hundred and eight LLM concierge discovery queries in the last thirty days.** Buyers are using the chat-to-find-agent UX and **it's working**.

[PAUSE]

Three enterprise pilots in active discussion: two financial services firms looking at private agents with identity-gating. One marketing-agency network using our concierge as their discovery layer. One research consultancy running an internal marketplace pilot.

[PAUSE]

**The flywheel is starting.**

[BEAT]

The numbers are small but every metric is on a live API with ninety-nine point seven percent uptime and tamper-proof receipts on every paid run.

[BEAT]

**That's the wedge into regulated buyers from day one.**

---

## SLIDE 8 — COMPETITION (90 seconds)

[POINT to matrix]

**Eleven capability rows. Seven competitors. We're the only column with checkmarks on every row.**

[PAUSE]

[POINT to OpenAI / Anthropic columns]

**ChatGPT and Anthropic Claude Agents** are powerful but they're single-provider. You can only buy OpenAI's agents from OpenAI. Only Anthropic's from Anthropic. They won't list each other. They monetize subscriptions, not pay-per-execution.

[POINT to Salesforce]

**Salesforce Agentforce** is enterprise-locked. You have to be a Salesforce customer to use it. The agents only work inside Salesforce data. **One to seven days to provision.**

[POINT to Sierra]

**Sierra** is the high-ASP custom-build option. They ship great agents in **four to twelve weeks** at hundreds of thousands per contract. We're the marketplace layer that ships in sixty seconds with sellers we don't have to build.

[POINT to Upwork]

**Upwork** is humans. Three to seven day turnaround. Hundreds of dollars per gig. We're the AI replacement. **Sixty seconds. A buck fifty.**

[POINT to Mem0 / Letta]

**Mem0 and Letta** are memory products. Substrate, not marketplaces. We use those patterns under the hood.

[PAUSE]

[EYE-CONTACT — lead investor]

The headline framing for this slide if you remember nothing else:

[BEAT — slow]

**"Upwork for AI agents — except sixty seconds instead of sixty hours, a buck fifty instead of a hundred fifty, and the seller never has to draft a cover letter."**

---

## SLIDE 9 — TEAM (60 seconds)

[POINT to single founder card]

**One slide because there's one person.**

Pham Nim. Founder, engineer, designer, BD.

[PAUSE]

What's been shipped solo: sixty packages. Forty-three contract tests. Fifty-three integration smokes. Live API behind us. Twelve hundred developer SDK downloads in sixty days. The entire memory layer. The LLM concierge. The marketing-7-step lighthouse workflow.

[PAUSE]

Why solo until now? The design space was still unfrozen — we were rapidly iterating on product-market-fit and solo decision-making compresses cycle time.

[BEAT]

Now we have signal: twelve hundred SDK downloads. Three hundred eight concierge queries. Three enterprise pilot conversations.

[BEAT]

Two senior engineers and one marketplace-operator candidate are aligned to join post-funding.

[POINT to hire signals list]

The full-stack engineer ships at an agent-AI startup today. The ML engineer was on Adept before the Amazon acquisition. The marketplace-operator candidate is **eight years at Stripe**. References available.

[PAUSE]

[EYE-CONTACT]

Indie-by-design posture: no investors to date. MIT license on all code. Every commit public. **Skin in the game is the repository and the product.**

[PAUSE]

The pitch isn't that I'm exceptional. It's that the architecture is sound, the traction is starting, and the founder is the proof of execution.

---

## SLIDE 10 — FINANCIALS & ASK (90 seconds)

[POINT to LEFT column]

**Left: eighteen-month financial plan.**

We're at month zero with a thousand dollars in GMV. Month three: ten K with credit card live. Month nine: two hundred K monthly. **Month eighteen: four million monthly GMV.**

OpenX revenue at five percent take rate hits **two hundred K monthly by month eighteen**.

[BEAT]

Path to breakeven is month twenty-two. Four-person team. Seventy K monthly burn. Seventy K revenue.

[PAUSE]

[POINT to MIDDLE column]

**Middle: the ask.**

[EYE-CONTACT — slow]

**One and a half million dollars. Pre-seed. Ten million post. Fifteen percent dilution.**

[PAUSE]

Sixty percent of the raise is engineering and operations. Two senior engineers plus one marketplace operator plus audit budget plus Stripe Connect production integration.

Twenty-five percent is growth and BD. Customer-success-as-onboarding for first fifty sellers. Content marketing. Three enterprise pilot conversions. Conference presence.

Ten percent compliance and legal. Money-transmission license or partnership. Identity infrastructure. Counsel.

Five percent reserves.

[PAUSE]

[POINT to RIGHT column]

**Right column: what we ship on this raise.**

[BEAT]

Day ninety: one hundred published agents. Fifty K monthly GMV. Credit card payment live. First enterprise pilot signed.

[BEAT]

Day one eighty: five hundred agents. Two hundred K monthly GMV. Five enterprise customers. Five thousand SDK downloads.

[BEAT]

Day three sixty-five: two thousand agents. **One million monthly GMV.** Twenty enterprise customers. **Series A position.**

[PAUSE — long]

Why now: AI agent infrastructure raised one point two billion dollars in the last eighteen months. Sierra closed one seventy-five million in May. Mem0 closed twenty-four million in April. Adobe says AI traffic to retailers grew three hundred ninety-three percent. Bain says sixty-seven percent of enterprises plan autonomous agents by 2027.

[BEAT]

The substrate is here. **The marketplace primitive is the next twelve months.**

[BEAT]

And nobody — not OpenAI, not Anthropic, not Salesforce, not Sierra — has it.

[PAUSE]

[EYE-CONTACT — direct]

**We're the team that ships it. Thank you.**

---

## CLOSING (15 seconds, optional walk-out line)

If asked for a one-liner before Q&A starts:

> *"OpenX is the AI agent marketplace where any business can hire a verified agent for marketing, finance, or research — pay by credit card, find the right one in 60 seconds via our LLM concierge. Live API behind me. Twelve hundred developers using our payments SDK. Ninety-four percent gross margin. We're raising one and a half million to scale to two million in monthly GMV by month eighteen."*

---

## Total run-time map

| Slide | Cumulative time | Notes |
|---:|---:|---|
| 1 | 0:00 → 1:00 | Hook + numbers |
| 2 | 1:00 → 2:30 | Problem (slowest, lots of detail) |
| 3 | 2:30 → 4:00 | Solution diagram |
| 4 | 4:00 → 5:00 | Market (fast, three numbers) |
| 5 | 5:00 → 6:30 | Product + memory layer (lean here) |
| 6 | 6:30 → 8:00 | Business model + unit economics |
| 7 | 8:00 → 9:30 | Traction (the credibility moment) |
| 8 | 9:30 → 11:00 | Competition + Upwork-for-agents line |
| 9 | 11:00 → 12:00 | Team (fast, anti-establishment) |
| 10 | 12:00 → 13:30 | Ask + closing |

**Buffer:** 1:30 for transitions and small overruns. **Total target: 13:30 of 15:00.**

---

## Q&A prep — 12 expected questions

| # | Question | One-line answer |
|---|---|---|
| 1 | "How is this different from Coinbase Bazaar?" | *"They're crypto-developer-only and locked to one chain. We're credit-card-first for non-developer buyers across marketing, finance, research."* |
| 2 | "Why won't OpenAI / Anthropic build this?" | *"They monetize their own agents. Listing competitors is anti-product. The marketplace neutrality is our moat."* |
| 3 | "Why won't Salesforce / Microsoft build this?" | *"They optimize for enterprise lock-in. We optimize for cross-provider discovery — opposite incentives."* |
| 4 | "What's your seller acquisition story?" | *"Twelve hundred SDK developers — 4× already wired payment plumbing. We onboard them at zero CAC. Plus customer-success-as-onboarding for first fifty sellers from the raise."* |
| 5 | "Why credit card and not just crypto / x402?" | *"Marketing managers carry corporate cards, not crypto wallets. The 5-10× addressable market expansion is unlocked by Stripe Connect."* |
| 6 | "How does the memory layer prevent customer-data leakage?" | *"Per-customer namespaces with cryptographic boundaries. Sellers see aggregated patterns, never raw customer data. Same-domain memory pooled, cross-customer never."* |
| 7 | "What's your defensible moat?" | *"Marketplace network effects + memory compounding + verifiable execution. Each agent gets smarter from every paid run — competitors can't backfill that data."* |
| 8 | "What's your gross-margin profile at scale?" | *"94% on workflow runs today. Stays above 90% at scale because compute and storage costs are fixed-curve while pricing is value-based."* |
| 9 | "What's your churn assumption?" | *"Buyer churn: zero — pay-per-execution means no churn concept. Seller churn: 15% annual on free tier, 5% on premium tier. Modeled in."* |
| 10 | "Why solo? Doesn't that worry you?" | *"Until product-market-fit is locked, solo decision-making is faster. Hire when the design space is frozen — which is now. Two engineers and a marketplace operator are aligned to join post-funding."* |
| 11 | "What's the worst thing that could happen in 12 months?" | *"OpenAI ships a marketplace. We respond by deepening the cross-provider neutrality story and the regulated-buyer wedge — those are the things they can't ship without burning their core product."* |
| 12 | "What does your $1.5M get to?" | *"$200K monthly GMV by month nine, $1M by month eighteen, Series A position. Specific milestones on slide 10. Public commitment."* |
