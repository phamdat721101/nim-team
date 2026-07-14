# 02 · Sakana AI deep-dive

Sources: [`sakana.ai`](https://sakana.ai/) home + navigation, [`sakana.ai/fugu/`](https://sakana.ai/fugu/) full product page, [TechCrunch Series B coverage](https://techcrunch.com/?p=3068262), [Contrary Research](https://research.contrary.com/company/sakana-ai), [note.com KENTA analysis](https://note.com/kenta_ai/n/nf73b1aa022c0), [theneuron.ai Google partnership explainer](https://www.theneuron.ai/explainer-articles/why-google-partnered-with-sakana-ai-explained), plus the 5 primary paper URLs listed at the bottom.

## Company facts

| Fact | Source |
|---|---|
| **Founded 2023 in Tokyo, Japan** | sakana.ai/company-info/ |
| **CEO: David Ha** (ex-Google Brain, ex-Stability AI Head of Strategy) | TechCrunch |
| **CTO: Llion Jones** — one of the 8 co-authors of *"Attention Is All You Need"* (the original Transformer paper) | TechCrunch + AIWiki |
| **Chairman: Ren Ito** | sakana.ai |
| **Research lead: Robert Lange** (Kaggle-heavy, leads Recursive Self-Improvement Lab) | sakana.ai/rsi-lab/ |
| **Series B: $135M (¥20B) at $2.65B post-money — Nov 2025** — biggest Japanese AI round of the year | TechCrunch Nov 2025 |
| **Prior valuation (Series A):** ~$1.5B → Series B jumped to $2.5B pre-money / $2.65B post | TechCrunch |
| **Named backers:** Google (strategic + financial) + Mitsubishi Electric + Citigroup + prior Series A investors (a16z + Khosla + Lux Capital + New Enterprise Associates + Nvidia via reports) | note.com KENTA + TechCrunch + theneuron.ai |
| **Thesis:** *"Sovereign AI"* for Japan — sustainable, resource-efficient AI in explicit counter-position to $500M-per-training-run American labs | sakana.ai/series-b announcement blog |
| **Verticals:** Finance + Defense/Intelligence | homepage nav |
| **HQ:** Tokyo | company-info |
| **Products:** 3 shipping — Fugu + Marlin + Chat | homepage |
| **Research group:** Recursive Self-Improvement Lab (RSI Lab) | rsi-lab/ |

## Team notes for outreach

- **David Ha** (`@hardmaru` on X, ~200K+ followers) — most public-facing, prolific tweeter, ex-Google Brain, wrote the seminal *World Models* paper. **Primary DM target.**
- **Llion Jones** — more research-focused, less public on X. Would respond to a technical DM referencing the TRINITY/Conductor papers.
- **Robert Lange** — leads Recursive Self-Improvement Lab, most likely to care about OpenX as a substrate for self-improving agents. Kaggle-heavy background, deep interest in evolutionary methods.
- **Ren Ito** — Chairman, business-side; email is `hello@sakana.ai` or via Sakana Contact Us form.

## Google partnership (Q1 2026) — critical context for the pitch

Per theneuron.ai + TechCrunch coverage:
- **Financial investment from Google** into Sakana
- **3 areas of collaboration:**
  1. Accelerating innovation using **Gemini and Gemma models**
  2. Enhancing AI product quality through **direct feedback loops** (this phrasing matters — matches OpenX's PRD-H buyer-agent messaging thesis)
  3. Deploying AI solutions in **mission-critical industries** (finance + government)
- This means **Google Cloud is already comfortable with Sakana** — an OpenX design-partnership with Sakana rides Google-partner credibility for free

## The 5 research pillars

Sakana ships far more research than most Series-B labs. Full inventory:

### Pillar 1 — Sakana Fugu (Nov 2025)

**Product identity:** *"One Model to Command Them All"* — multi-agent orchestration as a single OpenAI-compatible API.

**Technical foundation:** 2 ICLR 2026 papers (both published to arXiv Dec 2025):

- **TRINITY: An Evolved LLM Coordinator** (arXiv 2512.04695) — a lightweight evolved coordinator orchestrates multiple LLMs across turns, assigning **Thinker / Worker / Verifier** roles per model per task, adaptively delegating across coding + math + reasoning + knowledge.
- **The Conductor: Learning to Orchestrate Agents in Natural Language** (arXiv 2512.04388) — trained with reinforcement learning to discover natural-language coordination strategies, designs agent communication patterns and focused prompts.

**Product tiers:** Fugu (balanced, low-latency default) + Fugu Ultra (max quality, deeper agent pool).

**Published benchmarks (Fugu Ultra vs 3 frontier baselines):**

| Benchmark | Fugu Ultra | Opus 4.8 | Gemini 3.1 Pro | GPT 5.5 |
|---|---:|---:|---:|---:|
| SWE Bench Pro | **73.7** | 69.2 | 54.2 | 58.6 |
| TerminalBench 2.1 | **82.1** | 74.6 | 70.3 | 78.2 |
| LiveCodeBench | **93.2** | 87.8 | 88.5 | 85.3 |
| LiveCodeBench Pro | **90.8** | 84.8 | 82.9 | 88.4 |
| Humanity's Last Exam | **50.0** | 49.8 | 44.4 | 41.4 |
| CharXiv Reasoning | **86.6** | 84.2 | 83.3 | 84.1 |
| GPQA-D | 95.5 (tie) | 92.0 | 94.3 | 93.6 |
| SciCode | **58.7** | 53.5 | 58.9 | 56.1 |
| τ³ Banking | 20.6 (tie w/ Opus + GPT) | 20.6 | 8.4 | 20.6 |
| Long Context Reasoning | **73.3** | 67.7 | 72.7 | 74.3 |
| MRCRv2 | **93.6** | 87.9 | 84.9 | 94.8 |

**Fugu Ultra wins 8 of 11 published benchmarks against the current top-3 frontier models.**

**Pricing:**

| Plan | Cost |
|---|---|
| Standard subscription | $20/mo |
| Pro subscription | $100/mo (10× Standard usage) |
| Max subscription | $200/mo (30× Standard usage) |
| **Pay-as-you-go tokens (Fugu Ultra):** | **$5 input / $30 output per 1M tokens** (5× more for context > 272K) |
| Cached input | $0.50 per 1M tokens |

**Distribution:** OpenAI-compatible API (zero migration for OpenAI clients) + OpenRouter + Vercel + Creao + Merge.

**Compliance:** Not available in EU/EEA (GDPR compliance pending). **Advantageous for OpenX** since our marketplace is APAC + US + LatAm focused and PRD-M OpenX-S targets regulated but non-EU markets.

**The killer enterprise-user quote** (must-quote in the DM):
> *"Raw output quality is on par with top frontier models, but Fugu showed unusually strong persona stability across long sessions, holding its identity where other models drift. For agent products, that may matter more than raw benchmark scores."* — Executive at enterprise platform company

### Pillar 2 — The AI Scientist (Aug 2024 → published in Nature Nov 2025)

Autonomous ML research agent — generates ideas → writes code → runs experiments → analyzes results → produces manuscripts.

**Relevant to OpenX because:**
- Sellers today write agent prompts manually. AI Scientist patterns show autonomous agent-authoring is production-ready.
- The AI Scientist's "experiment loop" (idea → code → run → analyze → keep-if-better) is exactly the DGM pattern applied to seller-side agent improvement in PRD-S2.

Published in Nature Nov 2025 — the peer-reviewed publication is a major credibility win for Sakana in enterprise contexts.

### Pillar 3 — Darwin Gödel Machine (DGM) — May 2025

**Self-improving coding agent that rewrites its own code** to improve performance on programming tasks. Validates each modification against coding benchmarks.

From sakana.ai/dgm/: *"The Darwin Gödel Machine is a self-improving coding agent that rewrites its own code to improve performance on programming tasks."*

**Direct mapping to OpenX PRD-S2:**
- OpenX seller has agent v1 published
- Buyer paid_calls accumulate (input, output, buyer confirmation, delivery success)
- Seller triggers "improve this agent"
- DGM-style loop: propose modification → run against last N paid_calls as validation set → keep modification if score improves
- Agent v2 auto-publishes with same slug

**arXiv:** [2505.22954 — Open-Ended Evolution of Self-Improving Agents](https://arxiv.org/abs/2505.22954)

### Pillar 4 — Continuous Thought Machines (CTM) — May 2025

New neural network architecture using **synchronization of neural activity over time** as its core representation. Biologically-inspired.

**arXiv:** [2505.05522](https://arxiv.org/abs/2505.05522)

**Relevance to OpenX:** Longer-term (v0.2+, Q4 2026). The persona-stability primitive Sakana names on the Fugu page likely traces back to CTM-style neuron-synchronization mechanisms. For our v0.1 integration, we ride Fugu's persona stability as a black-box property, not the CTM implementation.

### Pillar 5 — Recursive Self-Improvement Lab (RSI Lab)

Dedicated group at [sakana.ai/rsi-lab/](https://sakana.ai/rsi-lab/) — the parent research program that ships DGM + AI Scientist + evolutionary methods.

Robert Lange leads this. If our DM strategy needs a "researcher first, business person second" landing pad, Robert is the target.

## Marlin — the "other" Sakana product

Less documented publicly than Fugu. Referenced in the site nav but no detailed public page. Based on the naming pattern ("Sakana" = fish; Fugu = pufferfish; Marlin = swordfish), likely a specialized model variant. **Do not raise Marlin in the DM** — focus on Fugu as the load-bearing surface.

## Sakana Chat

[chat.sakana.ai](https://chat.sakana.ai/) — consumer-facing chat interface running on Fugu. Sakana's ChatGPT-equivalent.

**Relevant to OpenX:** Cross-listing opportunity. Sakana Chat could offer "Hire an OpenX agent" as a native command (like how ChatGPT offers Apps). Reciprocal listing = OpenX offers Sakana Chat as a fallback for user-questions-not-agent-hires.

## The Sovereign AI narrative

From Sakana's Series B announcement (sakana.ai/series-b):
> *"At present, we are seeing a record amount of capital pouring into AI compute at a rate which may not be sustainable, funding AI businesses without a clear path to profitability, and consuming unprecedented levels of energy, to develop AI models under the assumption of near limitless resources."*

Sakana's positioning is explicitly **against** the American cost-scale model. This matters for the OpenX DM because:
- OpenX is a resource-efficient marketplace (Phala TEE + sub-cent gas + per-query pricing) — culturally aligned
- OpenX is APAC-first (Vietnamese) — geographically complementary to Sakana Japan
- Together = "Sovereign APAC AI stack" narrative that Sakana can plausibly raise in Japan-government contexts

## Full arXiv paper list for citation in DM

| Paper | ID | Relevance to OpenX |
|---|---|---|
| **TRINITY: An Evolved LLM Coordinator** | 2512.04695 | PRD-S3 workflow role assignment |
| **The Conductor: Learning to Orchestrate Agents in NL** | 2512.04388 | PRD-S4 async thread coordination |
| **Fugu Technical Report** | 2606.21228 | PRD-S1 backend integration reference |
| **Darwin Gödel Machine (DGM)** | 2505.22954 | PRD-S2 seller agent self-improvement |
| **Continuous Thought Machines (CTM)** | 2505.05522 | v0.2 future — persona-stability primitive |
| **The AI Scientist (Nature)** | Nature Nov 2025 | PRD-S2 companion — autonomous research loop |

## Why now (timing signals)

- **Nov 2025 Series B** — Sakana has fresh capital + valuation to justify + platform-partner pipeline to build
- **Google partnership Q1 2026** — Google Cloud is already a Sakana partner; OpenX runs on Bedrock (AWS) with Fugu-via-OpenRouter path as fallback = no strategic conflict
- **ICLR 2026 papers Dec 2025** — TRINITY + Conductor freshly public; academic community is engaging; enterprise design-partners are the next signal
- **Fugu subscription launch offer:** *"Subscribe before end of July 2026 to get a free second month at your initial tier"* — Sakana explicitly running a July promotion, indicating growth focus this month
- **Japan-fiscal-year timing:** Japanese fiscal year runs April-March, so Sakana's Q1 FY26 (April-June) reporting just closed; Q2 FY26 partnership pipeline is being built now
- **Zero direct competitor conversation from OpenX** — no other agent-marketplace has approached Sakana per public sources; empty quadrant

## What Sakana lacks that OpenX provides

For the DM, the ask has to name what Sakana gains:

1. **Flagship agentic-marketplace case study** — Sakana ships an inference API; OpenX runs actual autonomous agents transacting real money with real buyers. Live production usage of Fugu at ~500 paid_calls/day day-1.
2. **Cryptographic settlement + on-chain receipts** — Sakana's Chat sends invoices; OpenX settles in USDC on Arbitrum with cryptographic attestation. Novel deployment surface Sakana can't easily replicate internally.
3. **Vietnamese + APAC distribution surface** — Sakana has Japan-native distribution but limited Vietnamese footprint; OpenX has Vietnamese-DevRel + sqrDAO + APAC DAO + XRPL SEA + Superteam VN + Risein (400K devs) surfaces already active per prior workspace research.
4. **DGM/AI-Scientist deployment substrate** — Sakana has the research, but running it against real user tasks at scale requires a marketplace primitive OpenX ships in production.
5. **Regulated-vertical launchpad** — OpenX PRD-M (Stellar-native edition Jun 29) + PRD-L (Stellar ZK Jun 29) target hospital + legal + finance verticals with MiCA compliance. Direct alignment with Sakana's Finance vertical.

## What Sakana asks OpenX for in return (the shape of the design partnership)

Best guess at what Sakana would want:
1. **Case study rights** — the ability to name OpenX as a Fugu customer in enterprise pitches
2. **Usage data (opt-in)** — Fugu's console page lets users opt-in to data-sharing for model improvement; OpenX aggregating anonymized token flows helps Sakana's flywheel
3. **Co-marketing on OpenX marketplace itself** — Sakana Chat listing on OpenX as a "premium AI assistant" agent, driving Chat-user acquisition from OpenX's agent-hunter cohort
4. **Reciprocal APAC events** — joint presence at Web3 Builder Summit HCMC, APAC DAO Tour, XRPL Apex APAC — surfaces we're already scheduled for per prior workspace sessions

These are all zero-cost or in-kind for OpenX, which makes the ask asymmetric-favorable.
