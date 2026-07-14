# 01 — Jake Brookman / CoinFund decentralized-AI thesis deep-dive

> Synthesis of AI Supercycle ep 37 transcript (brain-skill ingest at [`_ingest/2026-06-11-www-youtube-com-watch/`](../../../_ingest/2026-06-11-www-youtube-com-watch/), 1 chunk, 39 798 chars). Extracts the thesis, the named primitives, the named companies, the TAM, and the load-bearing concepts that re-organize our 6-product portfolio in v0.2.

## Speaker

| Field | Value |
|---|---|
| Name | Jake Brookman |
| Role | Founder + CEO of CoinFund |
| Background | Computer scientist; grew up in St. Petersburg, Russia |
| Firm | CoinFund — 11-year-old crypto VC, now actively investing at intersection of AI × decentralization |
| First AI investment | WorldCoin (Sam Altman's project; deal closed January 2021) |
| First decentralized-training investment | Jensen AI (March 2022) |
| Decentralized-AI thesis published | September 2022 — **before ChatGPT** |
| Key quote | *"It is the same today that it was in September of 2022"* |

## Show

| Field | Value |
|---|---|
| Title | AI Supercycle, episode 37 |
| Sponsor | Near (near.ai) |
| Sponsor framing | "Visit their near.ai products. Learn more about private inference and more." |
| Host signals | Tower setting, focus on decentralized-AI investment thesis at the intersection of crypto |

## The CoinFund decentralized-AI thesis (verbatim core)

> *"We think that decentralized networks can start to disrupt the supply chain of how AI products are made and the core problem of being able to do that is to train AI models in a decentralized network."*

The thesis bets that **what looks impossible** (training frontier-grade models on commodity consumer hardware via swarms) **becomes possible**, because the bottleneck isn't fundamental physics — it's algorithm research nobody in San Francisco was doing.

Jake's own quote on the trajectory:

> *"Four years ago, that is exactly what the AI experts in San Francisco and all my AI friends from Google told me as I was making these investments. However, four years on, not only did we show that this is possible, we have a number of companies that are now essentially in a race where they're creating bigger and bigger size models in this way."*

**Latest milestone cited (Q2 2026):** Macrocosmos / Bittensor — 100 billion parameters trained in a decentralized network on commodity hardware.

## The 4-stage objection arc (the playbook for any decentralization thesis)

Jake walks through the stages every decentralization-of-X thesis runs through. **This applies directly to our own products.**

| Stage | Objection | Decentralized-training reality |
|---|---|---|
| 1 | "It's impossible" | Beat by Jensen AI / Plurales / Macrocosmos demos 2022-2025 |
| 2 | "OK it's possible but too expensive" | Beat: swarm training is now CHEAPER than data centers because half the data center cost is facilities + cooling, which the swarm doesn't have |
| 3 | "OK it's cheaper but it'll never scale" | Currently being beat: 100B params live, 250B+ in flight |
| 4 | "OK it scales but it's too slow" | Active research; Gradient Network's RL paper claims 13x speedup + 10x cost reduction in decentralized RL specifically |

Same arc applies to our harnesses. We're at Stage 1-2 today; v0.2 should aim Stage 2→3.

## Named primitives (in transcript order)

### 1. Decentralized training

What it is: train large models across consumer-grade GPUs (gaming devices, MacBooks) over regular 80 Mb/s consumer internet, using algorithmic innovations that make data-center-grade techniques unnecessary.

Why it works: facilities + cooling is ~50% of data center cost — swarms don't have it.

Maturity: 100B params (Macrocosmos / Bittensor) achieved Q2 2026.

### 2. Decentralized inference

What it is: inference run on decentralized network of GPU providers.

Historical objection: more expensive than centralized.

**The breakthrough — merge mining for AI:** *"the same matrix multiplications that are happening to get that output are being used to mine cryptocurrency. And this is a concept known as merge mining historically crypto. And so there's some view that, hey, if this cryptocurrency can subsidize the inference, we actually can make the inference cheaper."*

Result: decentralized inference can be cheaper than centralized when subsidized by cryptocurrency mining rewards. **Pearl** is the named example.

### 3. Open-weight vs closed-weight monetization problem

The classic dilemma:
- **Open weight** (Meta / Chinese labs): hard to monetize — anyone downloads + runs locally for free
- **Closed weight** (OpenAI / Anthropic): monetizable but centralized

Even Meta + Chinese labs are increasingly closing-source training setups + best models because monetization fails.

**The breakthrough — model-parallel training (Plurales):**

> *"in their algorithm what happens is the model gets broken up among different GPU providers in the network and so there's no individual or company or government — sound familiar? — that owns the entire weight set of the model and so the model ends up living kind of in the network. The network — like if you want to use it, you have to pay the network to do an inference."*

Result: a model with **closed weights but no central owner**. Publicly-owned via tokens. Inference revenue flows to all token holders.

> *"There's only one company in the world today that has enough technology uh to to implement a model like I just said."*

That company is **Plurales** (per Jake's portfolio).

### 4. Agentic swarms

What they are: groups of AI agents working together to solve problems.

Killer demo cited: a swarm of agents replicated Google's quantum-circuit ECDSA-breaking optimization in 1 week, then went 40% beyond Google's published result the following week — and made it open source.

Why this requires Web3:
- Shared context + shared memory across agents
- Decentralized rails for payments / settlement / authorization / compliance
- Coordination layer where no single party owns the swarm

### 5. Personal sovereign agents

The trend: people running agents on their own hardware (Apple M5, prosumer GPUs).

> *"a proumer can put you know essentially like a you know data center grade GPU on their desk and among proumers and among enthusiasts we're seeing that people want to inference locally they want local type privacy to their data and also they want to run agents that are that are kind of sovereign to them and go around making them money."*

Personal agent counts: ~20M today globally; 100%+ CAGR over 5 years per Jake's estimate.

### 6. Harness — **the central new concept**

Jake distinguishes two layers:

| Layer | Role | Examples |
|---|---|---|
| Foundation model | The underlying weights | Claude, GPT, Hermes-base, Qwen |
| **Harness** | The interface above the foundation model that puts it into a problem set | Claude Code (coding harness), OpenClaude (general assistant), Hermes (general assistant) |

**The structural function of a harness:**

> *"why harnesses are important is because they collect user data. One of the most important types of user data in agentic AI, right, is how your agent traverses the world and the mistakes that it makes and the things that it does to correct its mistakes."*

This is **trace data**.

> *"This is data that you cannot buy. This is data that you can only generate and it is data that is like nearly infinite because, you know, agents can traverse the world in all these different ways."*

Anthropic gets all the trace data when you use an agent on top of the Anthropic API. Once they have a big bank of trace data → reinforcement learning on the model → better agents → competitive moat.

**The asymmetric problem:**

> *"in today's world, the open harnesses like Hermes, they create a very segmented market that is not coordinating on collecting everybody's traces and competing with Anthropic. But anthropic is just running away with it."*

### 7. Co-owned harness model — the synthesis primitive

Jake's proposed answer to the asymmetry:

> *"if you can now create a system where like let's say you're running a personal agent like Hermes agent or OpenClaud, you can point it to a special model that you co-own, that you own the tokens of, that you own the inference revenue of, and then you feel really good about donating your traces to that model because you're benefiting yourself and not some corporation."*

Result: a **publicly-owned harness model** trained on aggregated traces, where:
- Token holders earn inference revenue
- Trace donors are also token holders
- Reinforcement learning makes the model smarter than any single closed harness

This is the v0.2 architectural axis we're adopting.

## Named companies (with role + relevance)

| Company | What they do | CoinFund relationship | Relevance to us |
|---|---|---|---|
| **Plurales** (pluralis.ai) | Model-parallel decentralized training (8B run live; ramping toward 250B+) | Portfolio company | Routable RL backend for our 4 harnesses' co-owned models |
| **Macrocosmos** | Bittensor subnet leader; 100B param trained Q2 2026 | Cited as headline number | Alt RL backend; Bittensor pull-through |
| **Bittensor** | Subnet ecosystem (Templar 72B param several months ago) | Indirectly via Macrocosmos | Inference + RL backend |
| **Templar** | Bittensor subnet that hit 72B param recently | Cited | Alt backend |
| **Jensen AI** | First CoinFund decentralized-training investment (March 2022); reinforcement-learning focused | Portfolio | RL backend candidate |
| **Gradient Network** | Reinforcement-learning post-training research; 10x cost / 13x speed in decentralized RL | Mentioned positively | Alt RL backend; trace-aggregation partner |
| **Nous Research** | Some pre-training; Hermes harness | Indirectly | Hermes is a harness we should integrate as buyer-side agent |
| **Pearl** | Merge-mining cryptocurrency on AI computations — proof-of-useful-work | Mentioned (Jake says portfolio buzz / illiquid OTC) | v0.3 cost-reduction strategy |
| **Akash** | Existing decentralized GPU compute network | Cited as historical context | Alt compute backend |
| **Render** | Existing decentralized GPU compute network | Cited as historical context | Alt compute backend |
| **WorldCoin / World** | First CoinFund AI investment (2020) | Portfolio | Identity primitive (logged for v0.3) |
| **Near** | Sponsor of the podcast; userowned-AI thesis | Implied alignment | Cross-product partnership target (private inference, IronClaw runtime, Sovereign DAT — already in our research/near/ topic) |
| **Venice** | Private uncensorable ChatGPT | Cited positively | Already integrated v0.27 |
| **Ant Seed** | Inference-token company | Cited | Possible cross-listing |
| **Hermes** | Agent harness on Bittensor (Nous Research) | Praised | Buyer-side agent integration target |
| **OpenClaude** | General-assistant harness | Cited; Jake says "less clean than Hermes" | Buyer-side agent integration target |
| **Claude Code** | Coding harness (Anthropic) | Cited as "harness aimed at coding" | Competitor we don't fight directly |
| **Anthropic** | Closed harness owner; collects traces; runs away with trace data | The villain of the story | Trace-asymmetry adversary |
| **Kirkland & Ellis** | Big law firm spending $500M to train proprietary model | Cited | Customer-validation signal for decentralized training |

## TAM (the numbers Jake commits to on-record)

| Market | Today (2026) | 5-year (2031) |
|---|---|---|
| AI inference revenue (closed providers) | $60-65B ARR (~$30B Anthropic, ~$25-30B OpenAI, long tail) | $500B-$1T |
| Total AI infrastructure invested | $600B (cumulative) | – |
| AI assistants MAU | 2.4B | 4.8B (~2x) |
| Personal-agent MAU | 20M | 60M+ (100%+ CAGR) |
| Decentralized-training market cap (Jake's bet at 1% capture) | – | $5B-$10B |

**Jake's specific bet:**

> *"if we can win like 10% of training, we also win the inference associated with that training and that looks to be something like a 50 to $100 billion market over 5 years."*

## The 7-segment market read (Jake's verbatim framing)

| Era | Characteristic | Status |
|---|---|---|
| 1 — Akash era | Decentralized inference + decentralized training as raw compute markets | Past |
| 2 — Solana memecoin attached to Twitter agent | AI-tokens speculation | Past |
| 3 — Agent era | First-gen agents | Recent past |
| 4 — Venice / private uncensorable ChatGPT era | Privacy-aware inference | Current |
| 5 — Inference-based token production (Ant Seed et al.) | Tokenize inference flow | Current |
| 6 — Agents using blockchain era | Native agentic crypto | **Now** |
| 7 — Decentralized harnesses + co-owned models | Trace-data → RL via publicly-owned models | **Next 12-18 months** |

We are positioned at the boundary of era 6→7. v0.2 takes us into era 7.

## The 5 high-leverage takeaways for our portfolio

| # | Takeaway | Source quote (paraphrased) | Maps to product upgrade |
|---|---|---|---|
| 1 | Trace data is the most valuable agentic data and it's near-infinite | "data you cannot buy, only generate" | New L6 trace-aggregation namespace across all 4 harnesses |
| 2 | Anthropic owns trace data via closed harness; open harnesses don't coordinate | "Anthropic is just running away with it" | Cross-harness trace coordination (the federation insight for bd-team) |
| 3 | Plurales solves the open-weight monetization problem via model-parallel training | "no individual owns the entire weight set... pay the network to inference" | Add Plurales as routable RL backend for sellers' Agent personas |
| 4 | Local LLM + sovereign agent is now hardware-supported (Apple M5) | "people want to inference locally... agents sovereign to them" | Local-mode buyer agent UX for OpenLoop / arb-loop / OpenX |
| 5 | Decentralized inference can be cheaper than centralized via merge mining (Pearl) | "cryptocurrency subsidizes inference... actually cheaper" | v0.3 logged: route Phala compute through Pearl-style merge-mine |

## What Jake doesn't address (gaps we fill)

| Gap | What we fill |
|---|---|
| Where does the trace data live structurally? | Our L1-L5 stratified memory → add L6 trace-aggregation namespace |
| Who runs the harness UI? | Our 4 harness products (OpenX queries / OpenLoop loops on Sui / arb-loop loops on EVM / Kinetic prediction-cards) |
| How do co-owned models settle revenue? | Via n-payment SDK (multichain agentic-payment substrate) |
| How does cross-harness trace federation work? | bd-team's brain-skill + skill-chain pattern federates across 4 harnesses |
| How do you onboard non-crypto buyers to local-agent + co-owned model? | Privy email-and-pay onboarding (PRD-19 from OpenX) extends to local-agent mode |

This is the complete spec for v0.2.

## What we agree with vs disagree with vs orthogonal-to Jake's thesis

| Position | Our take |
|---|---|
| Decentralized training is now commercially viable | **Agree.** Macrocosmos 100B param confirms. We integrate as backend. |
| Trace data → co-owned model is the missing primitive | **Agree.** Adopt as v0.2 architectural axis. |
| Plurales has the only model-parallel training tech | **Agree, with caveat.** Add Plurales but maintain vendor neutrality (also Macrocosmos, Bittensor, Gradient Network). |
| Inference will be 90% open-model in commercial apps | **Agree.** Already our default in OpenX/OpenLoop/arb-loop (Qwen, Phala-attested). |
| Pearl-style merge mining is the inference-cost solution | **Cautious agree.** v0.3 logged; not v0.2 critical path because Pearl is illiquid OTC + uncertain economics. |
| Personal agents will explode 20M → 60M+ in 5 years | **Agree.** Local-mode UX is v0.2 priority. |
| Token-based co-ownership of harness models is necessary | **Orthogonal.** We can implement co-owned models without launching our own token (token-owned by Plurales / Bittensor subnets). Avoids regulatory complexity. |
| Web3 needs to win 10% of training | **Orthogonal.** Our value proposition is the *harness* layer above inference, not training market share. We pull through training revenue indirectly. |
| TAM is $500B-$1T in 5 years | **Agree.** Re-pitch all 6 products against this frame. |

## Critical insight (the single sentence)

> *Jake Brookman's thesis names the harness as the load-bearing primitive of the next 12-18 months — the layer above foundation models that collects trace data and owns the user relationship — and the Plurales-style co-owned trace-data → RL model as the structural answer to the "open weights = unmonetizable" dilemma; our 6-product portfolio (4 nascent harnesses + n-payment SDK + bd-team internal pattern) maps exactly onto this thesis with one cross-cutting v0.2 upgrade adding the L6 trace-aggregation namespace, Plurales/Macrocosmos/Bittensor as routable RL backends, and Apple-M5-class local-mode buyer agent UX — turning our portfolio from "marketplaces" into "the only place where the trace data accumulates into a publicly-owned model that pays its users."*
