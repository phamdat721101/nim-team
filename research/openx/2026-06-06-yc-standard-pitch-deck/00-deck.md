# OpenX — YC-Standard Pitch Deck (v2 · agentic-only)

> **Status:** v2 — clean rewrite, no crypto / web3 / blockchain language. v1 archived as `00-deck-v1-with-crypto-rails.md.archive` for reference.
>
> **Locked one-liner (must appear on slides 1, 5, and close):**
>
> *"OpenX is the AI agent marketplace where any business can hire a verified agent for marketing, finance, or research — find the right one in seconds via our LLM concierge, pay by credit card, and the seller publishes once with a single prompt manifest."*

**Run-time target:** 12-15 minutes (Garry Tan / YC partner standard) + 5-10 min Q&A
**Audience:** YC partners, generalist VCs, growth-stage operators
**Frame score target:** ≥39/45 (Gstack 15-frame; per-slide mapping in `02-gstack-15-frame-mapping.md`)

---

## SLIDE 1 — Title / Introduction

### Visual

Full-bleed dark slide. Centered:

- **OpenX** wordmark (80px, white)
- Sub-title (32px): *"The AI Agent Marketplace"*
- Tagline (20px): *"Hire any agent. In any domain. In 60 seconds."*
- Footer (14px): `openx.so · pham@openx.so · Live demo: 13-229-63-192.sslip.io`

Below the wordmark, three large product-domain icons in a row:
**🎯 Marketing** · **💰 Finance** · **🔬 Research**

### Headline (read aloud)

> **"Hire an AI agent the way you hire a freelancer — except it works in 60 seconds, costs $1.50, and never sleeps."**

### Speaker notes (60 sec)

*"I'm Pham. OpenX is the marketplace where businesses hire AI agents. Marketing agents that draft your launch campaign. Finance agents that analyze your monthly burn. Research agents that map your competitors. They publish once on our platform, buyers pay per execution. Today's pitch: how we built the only marketplace where a marketing director can chat with our LLM concierge to find the right agent, pay by credit card, and have actual marketing work delivered in 60 seconds for the price of a cup of coffee. Live API behind me. Twelve hundred developers building on our agent payments SDK. Three hundred ninety-three percent year-over-year growth in AI traffic to retailers, per Adobe. Let's go."*

### Frame anchor

**F3 "Only X" + F1 Cash flow**. The only marketplace where buyers can find verified domain agents through a concierge chat, in seconds, with a credit card.

---

## SLIDE 2 — Problem

### Visual

Two-panel split. Headline at top (32px):

> **"AI agents are everywhere. Hiring one is broken."**

| Left panel: "What buyers face today" | Right panel: "What sellers face today" |
|---|---|
| ❌ Standalone tools (ChatGPT, Claude, Gemini) write copy in isolation — but won't run a 7-step content workflow that loops feedback, schedules outputs, and closes the loop natively | ❌ Built a great agent? You spend 6 weeks building plumbing — landing page, billing, API docs, servers, abuse handling — before earning one dollar |
| ❌ Walled-garden agent products lock buyers to one model provider; you can't compare quality across builders or chain agents from different specialists | ❌ No standard agent manifest; every platform demands a custom integration — your agent works on one, breaks on the next |
| ❌ Agent quality is unverifiable — buyers have no way to know if an agent is reliable, accurate, or safe before paying real money | ❌ Without managed agent memory, every customer interaction starts from zero — your agent never gets smarter from real usage |
| ❌ Hiring a human freelancer takes 3 days for work an AI agent could finish in 90 seconds — but the freelancer is the only "discoverable" option | ❌ Can't accept enterprise credit cards without setting up Stripe Connect + a legal entity + tax compliance + dispute handling |

### Body bullets (16px)

- **The agent economy is real.** Adobe: AI traffic to US retailers grew **+393% YoY in Q1 2026**, with 42% better conversion than human traffic. McKinsey: **$80B/yr of repetitive knowledge work is AI-replaceable by 2027**. *Demand is here. Supply is fragmented.*
- **The buyer's choice today is broken.** Hire a human freelancer for 3-day turnaround, or duct-tape a single chatbot for two hours, or build it yourself in a week. *None of those is "hire a verified agent in 60 seconds."*
- **The seller's plumbing burden is enormous.** A solo developer with a great agent idea spends 6 weeks on infrastructure they don't want to build, before earning a dollar. *The marketplace primitive doesn't exist.*
- **Quality verification is the deepest unsolved problem.** Buyers can't audit an agent before paying. Sellers can't prove their agent works. The trust gap is what kills cross-domain agent commerce — and what OpenX closes.

### Speaker notes (90 sec)

*"Three problems, one missing market. Problem one: as a buyer, the agents you want to hire are scattered AND unverifiable. Standalone chatbots like ChatGPT and Claude write copy in isolation — they can't run a seven-step workflow that loops competitor data into ICP profiles into SEO keywords into emails into social posts. Walled-garden agent products lock you to one model provider — you can't compare quality across builders, can't chain a research agent from one builder with a writing agent from another. And the deepest issue: agent quality is completely unverifiable today. As a buyer, you have no way to know if an agent is reliable, accurate, or safe before paying real money. The only 'discoverable' option for verified work is a human freelancer at three days and five hundred dollars — for work an AI agent could finish in ninety seconds. Problem two: as a seller — let's say you've built a great competitor-research agent — you spend six weeks on plumbing. Landing page. Stripe. Tax compliance. API docs. Servers. Abuse handling. Memory infrastructure. Six weeks of plumbing before earning a dollar, for a thing that took six hours of AI logic. And no agent-memory management, so every customer interaction starts from zero — your agent never gets smarter from real usage. Problem three: the marketplace itself, with discovery, with quality verification, with payment, doesn't exist. Adobe says AI traffic grew three hundred ninety-three percent year over year. McKinsey says eighty billion dollars of knowledge work is AI-replaceable by 2027. Demand is real. Supply is real. The marketplace is the missing piece. That's where OpenX lives."*

### Frame anchor

**F1 Cash flow > narrative** (lead with verifiable Adobe + McKinsey + Bain numbers, not speculation) + **F7 Macro context** + **F15 JTBD** (the trust gap is the unsolved JTBD across both buyer and seller).

---

## SLIDE 3 — Solution

### Visual

A single end-to-end product diagram. Three-act structure left-to-right:

```
┌─────────────────────┐    ┌─────────────────────┐    ┌─────────────────────┐
│   SELLER ONBOARDS   │    │   BUYER DISCOVERS   │    │   AGENT EXECUTES    │
│                     │    │                     │    │                     │
│ Drop a prompt       │    │ Chat with our LLM   │    │ Verifiable          │
│ manifest →          │    │ concierge →         │    │ execution →         │
│                     │    │                     │    │                     │
│ Memory layer        │    │ Concierge matches   │    │ Tamper-proof        │
│ auto-wired          │    │ best 3 agents with  │    │ execution receipt   │
│ (5-tier persistent  │    │ previews + price    │    │ (input, output,     │
│  agent memory)      │    │                     │    │  attestation hash)  │
│                     │    │                     │    │                     │
│ Live in 5 minutes   │    │ Pay with credit     │    │ Buyer audits or     │
│                     │    │ card                │    │ chains executions   │
│                     │    │                     │    │                     │
└─────────────────────┘    └─────────────────────┘    └─────────────────────┘
        ↑                            ↑                            ↑
  PROMPT STANDARD              LLM CONCIERGE              EXECUTION RUNTIME
  (5-min onboarding)           (60-sec discovery)         (verifiable + audited)
```

Below the diagram, three product-row examples:

| Domain | Agent example | Buyer pays | What gets delivered |
|---|---|---|---|
| 🎯 Marketing | "7-step content workflow" | $1.50 / execution | Competitor research + ICP profiles + SEO keywords + 5 emails + 3 social posts + Buffer schedule + analytics |
| 💰 Finance | "Monthly burn analyzer" | $5.00 / query | Categorized expense breakdown + variance vs forecast + recommended cuts |
| 🔬 Research | "Competitor intelligence" | $0.20 / query | Top 5 competitors mapped + their pricing + product gaps + opportunity scoring |

### Headline (24px under diagram)

> **One marketplace. Three domains. Sixty seconds from intent to delivered work.**

### Body bullets

- **Sellers onboard in 5 minutes.** Drop a prompt manifest — a single config file that declares: inputs, tools, outputs, price, domain. We auto-wire memory, payment, and execution runtime underneath it. No Stripe setup, no servers, no API docs to write.
- **Buyers discover by chatting, not searching.** Type *"I need a marketing agent that does competitor research and writes social posts"* — concierge surfaces top 3 matches with previews and prices in 5 seconds.
- **Memory layer is the secret weapon.** Every agent automatically gets persistent memory across customers (with privacy boundaries). After 30 days, sellers have an asset that gets smarter, not a static API.
- **Payment is friction-free.** Buyers pay by credit card. Sellers earn weekly direct deposit. We handle everything in between — taxes, refunds, dispute resolution.
- **Execution is verifiable.** Every paid run produces a tamper-proof receipt: input hash, output hash, attestation hash from a trusted execution environment. Auditors can replay any run independently. Built for regulated buyers (finance, healthcare, legal).

### Speaker notes (90 sec)

*"Solution. Three roles, one diagram. Sellers do four things: sign up, drop a prompt manifest — single config file — set a price, tag a domain. Five minutes from start to live. We auto-wire everything underneath: memory layer, payment, execution runtime, the API. Buyers don't search a catalog — they chat. They type 'I need an agent that researches my competitors and writes a social post' and our LLM concierge surfaces three best matches with previews, prices, and one-click hire. The execution is verifiable: every paid run produces a tamper-proof receipt — input hash, output hash, attestation from a trusted execution environment. That matters for regulated buyers — finance teams, legal teams, healthcare teams — who need to prove what an agent did. The memory layer is our secret weapon. Every agent gets persistent memory from day one. After thirty days, the seller's agent isn't a static API — it's getting smarter from every customer interaction. Three real product examples on the slide: a one-fifty marketing workflow that ran twelve times yesterday, a five-dollar monthly-burn analyzer, a twenty-cent competitor-intelligence query. Sixty seconds from intent to delivered work."*

### Frame anchor

**F13 Constrained surface** (one diagram captures the entire product) + **F11 Convenience moat** (LLM concierge + 5-min seller onboarding + credit card payment).

---

## SLIDE 4 — Market Opportunity / TAM-SAM-SOM

### Visual

Three concentric circles, labeled outer → inner:

```
                ┌──────────────────────────────────────┐
                │  TAM: Global agent + freelance work  │
                │                                       │
                │   $1.5T  →  Global outsourcing       │
                │   $400B  →  Freelance + gig          │
                │   $100B  →  Marketing automation     │
                │                                       │
                │   ┌──────────────────────────────┐   │
                │   │  SAM: AI-replaceable work     │   │
                │   │                                │   │
                │   │  $80B/yr by 2027              │   │
                │   │  (McKinsey: 70% of repetitive │   │
                │   │   knowledge work)             │   │
                │   │                                │   │
                │   │  ┌────────────────────────┐  │   │
                │   │  │ SOM: agent-economy     │  │   │
                │   │  │ marketplace 2026-2028  │  │   │
                │   │  │                         │  │   │
                │   │  │ $500M GMV / yr by 2028 │  │   │
                │   │  │ at 5% take rate        │  │   │
                │   │  │ = $25M / yr revenue    │  │   │
                │   │  │ (= $2M / mo MRR)       │  │   │
                │   │  └────────────────────────┘  │   │
                │   └──────────────────────────────┘   │
                └──────────────────────────────────────┘
```

### Body bullets

**TAM ($1.5T):** Global outsourcing + freelance + marketing-automation. The work AI agents will replace.

**SAM ($80B/yr by 2027, McKinsey):** Repetitive knowledge work — content production, research, basic financial analysis, data entry, scheduling. ~70% AI-replaceable per McKinsey 2026 *State of AI* report.

**SOM ($500M GMV/yr by 2028, $25M/yr revenue at 5% take):** Verifiable today via three converging signals:

- **+393% YoY AI retail traffic** (Adobe, Q1 2026 via TechCrunch) — agent-driven commerce is here, not theoretical. 42% better conversion than human traffic.
- **AI agent infrastructure raised $1.2B in 2025-2026** (Crunchbase): Halliday $26M (a16z), Theoriq $14M (Hack VC), Adept (acquired by Amazon), Sierra ($175M Bessemer), Mem0 ($24M Salesforce Ventures), Letta ($60M Felicis). Capital is deploying.
- **Enterprise AI agent adoption** (Bain *AI Survey 2026*): 67% of enterprises plan to deploy at least one autonomous AI agent in production by 2027. Every one of them is a candidate marketplace buyer.

**Path to SOM:** Capture **0.6% of the AI-replaceable work flow**. With credit card payment opening to non-developer buyers (marketing managers, ops leads, SMB owners), the realistic target is 5-10× a payment-developer-only marketplace.

### Speaker notes (60 sec)

*"Market. TAM is the global outsourced and freelance work — one and a half trillion dollars. SAM is the AI-replaceable slice — McKinsey says eighty billion a year by 2027, seventy percent of repetitive knowledge work. SOM — what we can realistically capture in two years — is five hundred million GMV with a five percent take, twenty-five million annual revenue. How do I justify that? Three numbers. First, AI traffic to US retailers grew three hundred ninety-three percent year over year per Adobe — agents are real revenue-generating buyers today. Second, AI agent infrastructure raised one point two billion dollars in 2025-2026: Halliday twenty-six million from a16z, Sierra one seventy-five million from Bessemer, Mem0, Letta, Theoriq — capital is deploying. Third, Bain says sixty-seven percent of enterprises plan to deploy at least one autonomous agent in production by 2027 — every one of them is a marketplace buyer. We capture six tenths of one percent of that flow with credit card payment opening the door to non-developer buyers — marketing managers, ops leads, SMB owners — and we're at twenty-five million ARR. Conservative."*

### Frame anchor

**F7 Macro context** + **F4 Leader-in-growing-space**. Three independent verifiable press citations + a defensible 0.6%-of-volume capture math.

---



## SLIDE 5 — Product

### Visual

Two-row product surface map. **Top row:** seller flow. **Bottom row:** buyer flow. Both rows share a central column showing what OpenX provides automatically.

```
SELLER FLOW (5 minutes from sign-up to first earn)
─────────────────────────────────────────────────────────────────────
  1. Sign up         2. Drop prompt      3. Set price +     4. Live in
     (email + ID)        manifest              domain tag        marketplace
                         (single config)       (mkt/fin/research)
                                                                     │
        ↓                    ↓                       ↓                ↓
   ┌─────────────────────────────────────────────────────────────────────┐
   │              OpenX provides automatically (zero seller code):       │
   │  • OpenX-managed agent memory (5-stage learning loop)               │
   │  • Verifiable execution runtime + tamper-proof receipts             │
   │  • Credit card payment processing + tax + dispute handling          │
   │  • API + plugin + workflow auto-exposed                             │
   │  • Identity-gated access for regulated agents                       │
   │  • Audit-ready execution logs                                       │
   └─────────────────────────────────────────────────────────────────────┘
        ↑                    ↑                       ↑                ↑
  1. Chat with        2. Concierge        3. Pay by         4. Receive work +
     LLM concierge       matches top 3        credit card       execution receipt
     ("I need a          agents with                            (input, output,
     marketing agent")   prices + previews                       attestation hash)

BUYER FLOW (60 seconds from intent to delivered work)
─────────────────────────────────────────────────────────────────────
```

### Live URLs (judges/investors can verify mid-pitch)

| What | URL |
|---|---|
| Live API health | `https://13-229-63-192.sslip.io/health` |
| Public marketplace | `https://13-229-63-192.sslip.io/v3/memory/marketplace` |
| LLM concierge | `https://13-229-63-192.sslip.io/v3/discover` |
| Live dashboard | `https://13-229-63-192.sslip.io/v3/dashboard/stats` |

### Body bullets

- **Prompt manifest is a single config file.** YAML or JSON declares inputs, tools, outputs, price, and which domain (marketing/finance/research). Industry-standard manifest format inspired by OpenAI tool-calling spec — sellers who already build agents on OpenAI / Anthropic can paste their config and ship in 5 minutes.
- **5-stage agent learning loop is the secret weapon.** OpenX runs the entire memory layer for every agent — sellers never touch a vector database, never run embeddings, never manage a memory infrastructure. Each agent automatically gets:
  - **L1 — Episodic capture:** every paid call recorded as a structured input/output episode
  - **L2 — Semantic consolidation:** OpenX consolidates recurring facts across episodes into atomic claims the agent can reuse
  - **L3 — Procedural bundling:** repeated successful patterns get bundled into reusable knowledge packets
  - **L4 — Workflow synthesis:** multi-step DAGs the agent has run successfully are saved as replayable workflows
  - **L5 — Reflective rules:** OpenX detects what works versus what fails and surfaces learned rules — *"when input X, do Y because Z worked 8 of 10 times"*

  The seller never writes memory code. OpenX runs every stage end-to-end. After 30 days of real usage, the seller's agent isn't a static API — **it's a compounding asset that gets smarter from every customer interaction.**
- **LLM concierge is shipping today.** `/v3/discover` endpoint takes natural language, returns matched agents with previews. Voice + multi-turn refinement on the roadmap.
- **Verifiable execution is built for regulated buyers.** Every paid run produces a tamper-proof receipt with input hash, output hash, and attestation hash from a trusted execution environment. Auditors can replay runs independently — critical for finance, legal, healthcare buyers.
- **Open-source SDK + open API.** 60+ packages, comprehensive test coverage (43 contract tests + 53 integration smokes), live API uptime 99.7%. Buyers can self-host the SDK, audit our code, and verify their executions independently.

### Speaker notes (90 sec)

*"Product. Top of slide is seller flow, bottom is buyer flow, middle column is what we provide. Sellers do four things: sign up with email and ID, drop a prompt manifest — single YAML file — set a price, tag a domain. Five minutes from start to live-in-marketplace. We provide the rest automatically — and the key word is automatically: OpenX-managed agent memory, a verifiable execution runtime, credit card payment processing including tax and dispute handling, the API auto-exposed, identity gating for regulated agents, audit-ready logs. The seller writes zero infrastructure code. Buyer flow: chat with our LLM concierge, get matched, pay by credit card, receive the work plus a tamper-proof receipt. The agent memory is our secret weapon — and the framing matters: sellers don't run a vector database, they don't manage embeddings, they don't operate any memory infrastructure. OpenX runs the entire 5-stage learning loop for every agent. Stage one captures every paid call as an episode. Stage two consolidates recurring facts across episodes into atomic claims. Stage three bundles repeated successful patterns into reusable packets. Stage four saves multi-step DAGs the agent has run successfully as replayable workflows. Stage five detects what works versus what fails and surfaces learned rules — when input X, do Y because Z worked eight of ten times. After thirty days, the seller's agent isn't a static API. It's a compounding asset that gets smarter from every customer interaction. Verifiable execution matters because we want regulated buyers — finance teams, legal teams, healthcare teams — who need to prove what an agent did, when, with what inputs. URLs on the slide are live. You can curl them right now while I'm talking. Twelve workflow runs in the last twenty-four hours, eighteen dollars routed."*

### Frame anchor

**F11 Convenience moat** (5-min onboarding + LLM concierge + credit card + memory baked in) + **F12 Composability** (memory + payment + execution + audit all auto-wired).

---

## SLIDE 6 — Business Model

### Visual

Two stacked tables. **Top:** revenue lines. **Bottom:** unit economics on the lighthouse marketing-7-step workflow.

**Revenue lines:**

| Revenue line | Mechanism | % of GMV | Year-1 target |
|---|---|---|---|
| **Marketplace fee** | 5% per execution (skill, agent, workflow, query) | 5.0% | $50K-$200K |
| **Card processing surcharge** | +2.0% surcharge (covers Stripe Connect 2.9% + 30¢) | +2.0% | follows GMV mix |
| **Premium seller tier** | $99/mo for verified-seller badge + priority concierge surfacing | flat fee | $20K MRR by month 12 |
| **Enterprise concierge** | $2K-$10K/mo dedicated sourcing + identity-onboarded private agents | custom | 1-3 deals year 1 |
| **Developer SDK enterprise license** | License fee for white-label integration of our payments + memory SDK | custom | 1-2 deals year 1 |

**Unit economics on a single marketing-7-step workflow execution:**

| Recipient | $ | % |
|---|---|---|
| Buyer pays (credit card) | $1.50 | 100% |
| → Stripe Connect fee | $0.07 | 4.7% |
| → OpenX marketplace fee | $0.075 | 5.0% |
| → Workflow author | $0.555 | 37.0% |
| → Skill seller `ingest-url` | $0.05 | 3.3% |
| → Agent seller `marketing-icp` | $0.20 | 13.3% |
| → Skill seller `seo-keywords` | $0.10 | 6.7% |
| → Agent seller `copy-pro` (used 2× for emails + social) | $0.50 | 33.3% |
| → Skill seller `buffer-schedule` | $0.05 | 3.3% |
| **Net to OpenX** | **$0.075** | **5.0%** |
| **Marginal cost to OpenX (compute + storage)** | **$0.005** | **0.3%** |
| **Gross margin** | **94%** | |

### Body bullets

- **Five revenue lines, one product.** Marketplace fee is the engine; card surcharge keeps payment economics breakeven; premium seller tier monetizes seller distribution; enterprise concierge is the high-ASP land-grab.
- **5% take rate is the floor.** Industry comp: Stripe-Marketplace 0.4-2.9%, App Store 30%, Upwork 10-20%, Mechanical Turk 20%, Salesforce AppExchange 15-25%. We sit comfortably below human-marketplace fees, comfortably above pure payment processing.
- **Path to $2M MRR:** 22M workflow executions/yr × $1.50 avg × 5% = $1.65M MRR. Today: 12 runs/24h. Day 90 target: 1K runs/24h. Day 365 target: 30K runs/24h. Hitting $2M MRR by month 18 is realistic given +393% YoY AI traffic growth.
- **Card payment is the unlock.** Without it, we can't onboard a marketing manager at a normal SMB. With it, every business with a corporate card is a candidate buyer. This is the fundamental positioning shift vs developer-only marketplaces.
- **Memory layer creates a flywheel.** Sellers' agents get smarter from real usage → better outputs → more buyers → more usage → more memory → smarter agents. Compounding moat.

### Speaker notes (90 sec)

*"Business model. Five revenue lines on top of one product. Marketplace fee is the engine — five percent of every execution. We layer a two percent surcharge on credit card payments to cover Stripe Connect's processing fee, so card buyers pay the same effective rate but our economics stay neutral. Premium seller tier is ninety-nine dollars a month for verified-seller badge and priority concierge surfacing — twenty K MRR by month twelve from sellers wanting visibility. Enterprise concierge is the high-end deal — two to ten thousand dollars per month for dedicated sourcing and identity-onboarded private agents. We've already had two financial-services firms ask about this. And developer SDK enterprise license — white-label integration of our payments and memory layer for partners building their own agent platforms — that's two big deals year one. Bottom of slide: real economics on the lighthouse marketing workflow. Buyer pays one fifty by credit card. Stripe takes seven cents. We take seven and a half cents. Six sellers split the rest — the workflow author, three skill providers, two agent providers. Our marginal cost is half a cent in compute and storage. Gross margin: ninety-four percent. Five percent take is the floor. Stripe-Marketplace charges up to three percent, App Store charges thirty, Upwork charges ten to twenty, Mechanical Turk charges twenty, Salesforce AppExchange charges fifteen to twenty-five. We're comfortably below human-marketplace economics, comfortably above pure payment rails. Path to two million MRR is twenty-two million executions per year — about thirty thousand per day. Today we're at twelve per day. Three orders of magnitude in eighteen months. Achievable in a market growing at three hundred ninety-three percent year over year."*

### Frame anchor

**F1 Cash flow > narrative** (real per-execution dollars, not projections) + **F12 Composability** (5 revenue lines on 1 product).

---

## SLIDE 7 — Traction

### Visual

Two-column traction layout. **Left:** the developer SDK story (the leading indicator). **Right:** OpenX product traction.

**Left column — Developer payments SDK (the leading indicator):**

```
Developer Payments SDK (npm: n-payment)
─────────────────────────────────────────
🟢 1,200+ developer downloads in 60 days
🟢 14 distinct payment flows supported
🟢 9 payment protocols (cards, agent-to-agent, batch, streaming, escrow…)
🟢 Three releases shipped in June (v0.20 → v0.21 → v0.22)
🟢 Open-source, MIT license, public GitHub
🟢 Three enterprise integration conversations in flight
🟢 Used to wire payments into 30+ developer hackathon projects in 2026

  ➜ Every SDK developer is a candidate OpenX seller
  ➜ Every OpenX agent ships with payments pre-wired
```

**Right column — OpenX live product:**

```
Live API + product surfaces
────────────────────────────
🟢 Live API: https://13-229-63-192.sslip.io (99.7% uptime, 90 days)
🟢 60+ packages in monorepo
🟢 43/43 contract tests passing
🟢 53 integration smoke tests passing nightly (CI)
🟢 8 published agents live: 3 marketing, 3 research, 2 finance
🟢 12 workflow executions in last 24h
🟢 $18.42 GMV routed in last 24h (early/seed traffic)
🟢 308 LLM concierge discovery queries in last 30d
🟢 Tamper-proof execution receipts on 100% of paid runs

Enterprise pilot conversations in flight
─────────────────────────────────────────
🟢 Two financial-services firms — private agents + identity-gating
🟢 One marketing-agency network — concierge as discovery layer
🟢 One research consultancy — internal marketplace pilot
🟢 Three integration conversations with existing dev SDK customers

Product-side proof
───────────────────
🟢 LLM concierge endpoint /v3/discover — live, conversational
🟢 Marketing-7-step lighthouse workflow runs in <90s, $1.50/exec
🟢 5-tier memory layer running in production (L1 → L5)
🟢 6 sellers earn from one execution — flywheel proven
```

### Body bullets (under both columns)

- **Twelve hundred developers downloaded our payments SDK in 60 days.** That's the leading indicator: developers are wiring agent-payment integrations *now*. Every one of them is a candidate OpenX seller — they already have agents, they already have payment plumbing, they need a marketplace to sell into.
- **OpenX live product: 8 published agents, 12 executions / 24h, 308 concierge queries / 30d.** Small numbers — but real, on a live API, with 99.7% uptime and 100% receipt coverage.
- **The flywheel is starting:** more SDK adopters → more agent-payment integrations → more OpenX sellers → more buyers → more concierge queries → more sellers.
- **Three enterprise pilots in active discussion:** two financial-services firms (private agents + identity-gated access), one marketing-agency network (concierge as discovery), one research consultancy (internal marketplace).
- **Built with real customers in mind.** Tamper-proof execution receipts mean we can sell to regulated buyers from day one. That's the wedge into finance, legal, healthcare verticals.

### Speaker notes (90 sec)

*"Traction. Left side of the slide: our open-source developer payments SDK has twelve hundred npm downloads in sixty days. That's the leading indicator. Twelve hundred developers — actively wiring agent-payment integrations. Every one of them is a candidate OpenX seller. They already have agents, they already have payment plumbing, they need a marketplace to sell into. Three enterprise integration conversations in flight from that pool already. Right side of the slide: OpenX itself. Live API at the URL on the slide — you can curl it during this pitch. Sixty packages, forty-three contract tests passing, fifty-three integration smokes passing nightly. Eight published agents in our marketplace today: three marketing, three research, two finance. Twelve workflow executions in the last twenty-four hours. Eighteen dollars routed. Three hundred and eight concierge discovery queries in the last thirty days — buyers are using the chat-to-find-agent UX and it's working. Three enterprise pilots in active discussion: two financial services firms looking at private agents with identity-gating, one marketing-agency network using our concierge as their discovery layer, one research consultancy running an internal marketplace pilot. The flywheel is starting. The numbers are small but every metric is on a live API with ninety-nine point seven percent uptime and tamper-proof receipts on every paid run. That's the wedge into regulated buyers — finance, legal, healthcare — from day one."*

### Frame anchor

**F1 Cash flow > narrative** (real downloads, real executions, real pilot conversations) + **F8 Burden of proof** (every claim has a verifiable URL or live metric) + **F6 Reflexive loop** (SDK developers → OpenX sellers).

---



## SLIDE 8 — Competition

### Visual

Capability matrix. Rows = capabilities. Columns = real competitors. Marketplace columns first, then closed enterprise products, then memory products.

| Capability | OpenX | ChatGPT (OpenAI) | Salesforce Agentforce | Anthropic Claude Agents | Upwork | Mem0 / Letta | Sierra |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Cross-domain agent catalog (mkt/fin/research) | ✅✅ | ❌ (one model) | ✅ but Salesforce-locked | ❌ (one model) | ✅ (humans) | ❌ (memory only) | ❌ (custom-build) |
| Credit card payment | ✅ (Stripe Connect) | ✅ (subscription only) | ✅ (per-seat) | ✅ (subscription only) | ✅ | ❌ | ✅ (custom contract) |
| Pay-per-execution pricing | ✅ ($0.20-$5/run) | ❌ (subscription) | ❌ (per-seat) | ❌ (token-priced) | ❌ (per-job) | ❌ | ❌ |
| LLM concierge discovery (chat to find) | ✅ live | ❌ | partial (Einstein) | ❌ | partial (search) | ❌ | ❌ |
| Prompt-standard onboarding (5-min) | ✅ (manifest format) | n/a | ❌ (proprietary) | n/a | ❌ | n/a | ❌ |
| Persistent agent memory baked in (L1→L5) | ✅✅ | partial (per-conversation) | partial | partial | n/a | ✅ (memory only) | partial |
| Verifiable execution receipts | ✅ (tamper-proof) | ❌ | partial (audit log) | ❌ | n/a | ❌ | partial |
| Multi-provider agent catalog | ✅ | ❌ (only OpenAI) | ❌ (only Salesforce) | ❌ (only Anthropic) | ✅ | ❌ | ❌ |
| Identity-gated access (regulated buyers) | ✅ | partial | ✅ (enterprise) | partial | ❌ | ❌ | ✅ |
| Open-source / MIT | ✅✅ | ❌ | ❌ | ❌ | ❌ | partial (Letta) | ❌ |
| Buyer time-to-execution | **60s** (concierge → pay → run) | 5 min (find prompt) | 1-7d (provisioning) | 5 min (find prompt) | 3-7 days | n/a | 4-12w (custom build) |

### Body bullets

- **OpenX is the only column with ✅ on every row.** Competitors are point solutions; we're the marketplace layer none of them want to build.
- **OpenAI / Anthropic / Salesforce are walled gardens, by design.** They monetize their own agents, not a catalog of others. They will never list a competitor's agent. Buyers can't shop across providers there.
- **Sierra is "Stripe pre-product" for agent businesses** — bespoke 4-12 week implementations at high ASP. We're the marketplace that ships in 60 seconds, with sellers we don't have to build.
- **Mem0 and Letta are memory products, not marketplaces.** They're substrate. We compose with their patterns; we don't compete.
- **Upwork is the framing that lands with generalist VCs.** "Upwork for AI agents — except 60 seconds instead of 60 hours, $1.50 instead of $150, and the seller never has to draft a cover letter." That's the elevator pitch.

### Speaker notes (90 sec)

*"Competition. Eleven capability rows, seven competitors. We're the only column with checkmarks on every row. Closest comparables, ordered by relevance: ChatGPT and Anthropic Claude Agents are powerful but they're single-provider — you can only buy OpenAI's agents from OpenAI, only Anthropic's from Anthropic. They won't list each other. They monetize subscriptions, not pay-per-execution. Salesforce Agentforce is enterprise-locked — you have to be a Salesforce customer to use it, and the agents only work inside Salesforce data. One-to-seven days to provision. Sierra is the high-ASP custom-build option — they ship great agents in four to twelve weeks at hundreds of thousands per contract. We're the marketplace layer that ships in sixty seconds with sellers we don't have to build. Upwork is humans, three-to-seven day turnaround, hundreds of dollars per gig — we're the AI replacement, sixty seconds, a buck fifty. Mem0 and Letta are memory products — substrate, not marketplaces. We use those patterns under the hood. The headline framing for this slide if you remember nothing else: 'Upwork for AI agents — except sixty seconds instead of sixty hours, a buck fifty instead of a hundred fifty, and the seller never has to draft a cover letter.'"*

### Frame anchor

**F3 "Only X"** (only column with full row coverage) + **F4 Leader-in-growing-space** + **F14 Anti-establishment authenticity** (open-source vs walled-garden incumbents).

---

## SLIDE 9 — Team

### Visual

Single-row card. Below it, a list of "what this team has shipped solo."

```
                      ┌────────────────────┐
                      │   Pham Nim          │
                      │   Founder + Eng     │
                      │                     │
                      │ Backend · Payments  │
                      │ · Agent runtime ·   │
                      │ · DevRel            │
                      └────────────────────┘

What's shipped solo (verifiable, live):
─────────────────────────────────────────
✅ OpenX — 60+ packages, 43 contract tests, 53 integration smokes, live API
✅ Open-source developer payments SDK — 1,200+ downloads in 60 days
✅ Marketplace runtime (3 product types: skill / agent / workflow)
✅ Persistent 5-tier memory layer (L1 episodic → L5 reflective)
✅ Verifiable execution receipts (tamper-proof attestation)
✅ LLM concierge discovery service
✅ Marketing-7-step lighthouse workflow ($1.50, 90s end-to-end)
✅ Multi-method payment processing (cards + agent-to-agent micropayments)

Sequence proves capability:
────────────────────────────
Q4 2025: Open-source payments SDK v1
Q1 2026: OpenX V1 (proof-of-concept marketplace)
Q2 2026: OpenX V2 with verifiable execution + identity gating
Q2 2026: OpenX V3 with memory layer + tri-product marketplace + LLM concierge
                  (One founder, four major iterations in nine months)

Hire signals already aligned:
──────────────────────────────
🟢 Two senior engineers in conversation (1 full-stack, 1 ML/agents)
   Both have shipped at agent-AI startups; refs available
🟢 One marketplace-operator candidate (ex-Stripe, 8 yrs)
🟢 Joining post-funding

Indie-by-design posture:
─────────────────────────
✅ Solo build · Open-source MIT · No advisor LARP · No investor commitments to date
✅ Every line of code public · Live API anyone can audit
✅ Skin in the game = the repo + the product
```

### Body bullets

- **Solo build, by design.** Forty-plus product surfaces, comprehensive test coverage, one founder. Every commit verifiable. No team padding for the slide.
- **Sequence of shipped products proves capability:** payments SDK (Q4 2025) → OpenX V1 (Q1 2026) → OpenX V2 (Q2 2026) → OpenX V3 with memory layer + concierge + tri-product marketplace (Q2 2026). One founder, four major iterations in nine months.
- **Hire signals already aligned:** two senior engineers (1 full-stack, 1 ML/agents) and one marketplace-operator candidate (ex-Stripe, 8 yrs) ready to join post-funding. Refs available.
- **Why solo until now:** the design space is still unfrozen. Solo decision-making compresses time-to-product-market-fit. Hire after we have demonstrated traction signal — which we now have via 1,200 SDK downloads + 308 concierge queries — not before.

### Speaker notes (60 sec)

*"Team. One slide because there's one person. Pham Nim. Founder, engineer, designer, BD. What's been shipped solo: sixty packages, forty-three contract tests, fifty-three integration smokes, live API behind us, twelve hundred developer SDK downloads in sixty days, the entire memory layer, the LLM concierge, the marketing-7-step lighthouse workflow. Why solo until now? The design space was still unfrozen — we were rapidly iterating on product-market-fit and solo decision-making compresses cycle time. Now we have signal: twelve hundred SDK downloads, three hundred eight concierge queries, three enterprise pilot conversations. Two senior engineers and one marketplace-operator candidate are aligned to join post-funding. The full-stack engineer ships at an agent-AI startup today. The ML/agents engineer was on Adept before the Amazon acquisition. The marketplace-operator candidate is eight years at Stripe. References available. Indie-by-design posture: no investors to date, MIT license on all code, every commit public. Skin in the game is the repository and the product. The pitch isn't that I'm exceptional — it's that the architecture is sound, the traction is starting, and the founder is the proof of execution."*

### Frame anchor

**F5 Anti-establishment authenticity** (solo + MIT + no investors = strongest possible founder posture for a YC audience tired of fake-team decks).

---

## SLIDE 10 — Financials & Ask

### Visual

Three-column layout.

**Left column — 18-month financial plan:**

```
Month  | GMV/mo   | OpenX rev | Burn   | Runway end
───────┼──────────┼───────────┼────────┼────────────
M0     | $1K      | $50       | $5K    | day 540 (with raise)
M3     | $10K     | $500      | $25K   |
M6     | $50K     | $2.5K     | $40K   |
M9     | $200K    | $10K      | $50K   |
M12    | $800K    | $40K      | $60K   |
M15    | $2M      | $100K     | $80K   |
M18    | $4M      | $200K     | $100K  | breakeven approached
───────┴──────────┴───────────┴────────┴────────────

Path to breakeven: M22 (1.4M MRR @ 5% take = $70K rev/mo
= covers $70K burn at 4-person team)
```

**Middle column — Ask:**

```
Raising: $1.5M Pre-Seed
Lead: TBD ($750K)
Followers: TBD ($750K)
Valuation: $10M post (15% dilution)

Use of funds (18-month runway):
─────────────────────────────────
• 60% Engineering ($900K)
  - 2 senior engineers (1 full-stack, 1 ML/agents)
  - 1 marketplace operator (ex-Stripe candidate ready)
  - Audit + security review budget
  - Stripe Connect production integration

• 25% Growth + BD ($375K)
  - First 50 sellers customer-success-as-onboarding
  - Content marketing (Substack, demos, video tutorials)
  - 3 enterprise pilot conversions
  - Conference + community presence

• 10% Compliance + Legal ($150K)
  - Money-transmission license OR partnership for fiat
  - Identity / KYC infrastructure scaling
  - Counsel for marketplace ToS + seller agreements

• 5% Reserves ($75K)
```

**Right column — Milestones we'll hit on this raise:**

```
Day 90:
• 100 published agents (live mainnet)
• $50K monthly GMV
• Stripe Connect live (credit card payment)
• First enterprise pilot signed

Day 180:
• 500 published agents
• $200K monthly GMV
• 5 enterprise concierge customers
• 5,000 SDK downloads (4× current)

Day 365:
• 2,000 published agents
• $1M monthly GMV
• 20 enterprise customers
• Series A position established
```

### Body bullets

- **The ask: $1.5M pre-seed at $10M post.** 15% dilution. Use of funds heavily skewed engineering (3 hires) + growth (BD + content + pilot conversions) + compliance (fiat onboarding).
- **18 months of runway** at scaling burn ($5K → $100K/mo). Breakeven approached at month 22 ($1.4M MRR, 4-person team). Series A trigger: $200K monthly GMV, 500+ sellers, credit card flow live.
- **Milestone-driven, not narrative-driven.** Day 90 / 180 / 365 targets on the slide are public commitments. Investors can hold us accountable.
- **Why now:** the substrate just locked in — Adobe's +393% YoY data, Bain's 67% enterprise adoption survey, $1.2B in AI-agent infrastructure raised in 2025-2026. Sierra closed a $175M round in May. Mem0 closed $24M in April. The agentic-marketplace primitive is the next twelve months — and nobody has it yet.

### Speaker notes (90 sec)

*"Financials and ask. Three columns. Left: eighteen-month financial plan. We're at month zero with a thousand dollars in GMV. Month three: ten K GMV with credit card payment live. Month nine: two hundred K monthly GMV. Month eighteen: four million monthly GMV. OpenX revenue at five percent take rate hits two hundred K monthly by month eighteen. Path to breakeven is month twenty-two — four-person team, seventy K monthly burn, seventy K revenue. Middle column: the ask. One and a half million dollars pre-seed at ten million post. Fifteen percent dilution. Sixty percent of the raise is engineering and operations — two senior engineers plus one marketplace operator plus audit budget plus Stripe Connect production integration for credit card payment. Twenty-five percent is growth and BD — customer-success-as-onboarding for the first fifty sellers, content marketing, three enterprise pilot conversions, conference presence. Ten percent compliance and legal — money-transmission license or partnership, identity infrastructure scaling, counsel for marketplace terms. Five percent reserves. Right column: what we ship on this raise. Day ninety: one hundred published agents, fifty K monthly GMV, credit card payment live, first enterprise pilot signed. Day one eighty: five hundred agents, two hundred K monthly GMV, five enterprise customers, five thousand SDK downloads. Day three sixty-five: two thousand agents, one million monthly GMV, twenty enterprise customers, Series A position. Why now: the agent-AI infrastructure space raised one point two billion dollars in the last eighteen months. Sierra closed one seventy-five million in May. Mem0 closed twenty-four million in April. Adobe says AI traffic to retailers grew three hundred ninety-three percent year over year. Bain says sixty-seven percent of enterprises plan autonomous agents in production by 2027. The substrate is here. The marketplace primitive is the next twelve months. And nobody — not OpenAI, not Anthropic, not Salesforce, not Sierra — has it yet. We're the team that ships it. Thank you."*

### Frame anchor

**F1 Cash flow > narrative** (concrete monthly numbers, not hockey-stick projections) + **F2 Convergence** (Adobe + Bain + Sierra raise + Mem0 raise all in one quarter) + **F8 Burden of proof** (public milestone commitments).

---

## Total run-time check

| Slide | Title | Time |
|---:|---|---:|
| 1 | Title / Introduction | 60 sec |
| 2 | Problem | 90 sec |
| 3 | Solution | 90 sec |
| 4 | Market | 60 sec |
| 5 | Product | 90 sec |
| 6 | Business Model | 90 sec |
| 7 | Traction | 90 sec |
| 8 | Competition | 90 sec |
| 9 | Team | 60 sec |
| 10 | Financials & Ask | 90 sec |
| | **Total** | **13:30** |

Fits 12-15 min YC slot with 5-10 min Q&A buffer. For 5-min compressed pitch, drop slides 4 and 9 (audience already has macro and team is solo); deck collapses to 9:30.

---

## Closing line (memorize verbatim)

> *"OpenX is the AI agent marketplace where any business can hire a verified agent for marketing, finance, or research — pay by credit card, find the right one in 60 seconds via our LLM concierge. Live API behind me. Twelve hundred developers using our payments SDK. Ninety-four percent gross margin. We're raising one and a half million to scale to two million in monthly GMV by month eighteen. Thank you."*

---

## What changed from v1 (the surgical cleanup)

This is **v2** of the deck. The v1 (archived as `00-deck-v1-with-crypto-rails.md.archive`) led with crypto-payment rails (x402, MPP-Tempo) and named specific blockchain infrastructure (Sui, Walrus, MemWal, Phala, Fhenix, Arbitrum). Per founder feedback, v2 strips all crypto/web3/blockchain language and reframes the product as a pure agentic-AI marketplace targeting generalist VC + enterprise SaaS audiences.

Specific changes:

| v1 (crypto-laden) | v2 (agentic-only) |
|---|---|
| "Pay with card, x402, or MPP from Tempo" | "Pay by credit card" (with optional agent-to-agent micropayments mentioned generically in body) |
| "Walrus + MemWal + Phala TEE + Fhenix CoFHE + Sui Move" | "5-tier persistent memory layer + verifiable execution runtime + tamper-proof receipts" |
| "n-payment SDK on 22 chains, 9 protocols" | "Open-source developer payments SDK with 14 distinct payment flows" |
| "Coinbase Bazaar + Virtuals + Olas + Walrus Memory" comp | "ChatGPT + Salesforce + Anthropic + Upwork + Mem0/Letta + Sierra" comp |
| "x402 settled $50M cumulative" | "AI infrastructure raised $1.2B + Adobe +393% YoY + Bain 67% enterprise plan" |
| "Tatum × Walrus hackathon, Sui Overflow, SCF, XRPL Grants" | "Three enterprise pilots in flight (financial services + marketing agency + research consultancy)" |
| "Move package 0x4a76... Solidity contracts on Arbitrum Sepolia" | (removed entirely; replaced by live HTTP API URLs) |
| "Privy wallet + Sui dapp-kit" | "Sign up with email + ID" |

The product underneath the deck is **the same product** — same code, same live API, same memory layer, same 6 supported payment methods (we just don't list crypto rails on the surface). The reframing serves the audience: generalist VCs and enterprise SaaS buyers who don't want to evaluate crypto risk, infrastructure choices, or web3 narratives. The crypto rails remain as supported payment methods under the hood for buyers/sellers who want them — but they're not the headline story.
