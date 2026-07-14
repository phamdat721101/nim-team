# 00 · Sakana AI daily report — Thu Jul 2 2026 (first daily briefing)

**Sakana AI is a Tokyo-based frontier AI R&D company** — Series B $135M at $2.65B post-money Nov 2025 (largest Japanese AI round of the year). Founders: David Ha (CEO, ex-Google Brain + ex-Stability AI), Llion Jones (CTO, co-author of *Attention Is All You Need*), Ren Ito (Chairman). Backers: Google + Mitsubishi Electric + Citigroup + a16z + Khosla + Lux Capital + NEA + Nvidia. Thesis: **Sovereign AI** for Japan — sustainable, resource-efficient AI as counter to $500M-per-training-run US labs. Not available in EU/EEA (GDPR compliance pending).

Today is the **first Sakana AI dedicated daily briefing** in the workspace. Yesterday's OpenX × Sakana session (`../../openx/2026-07-02-sakana-collaboration/`) is the sister integration proposal but had 3 critical baseline errors this session corrects (see `02-baseline-corrections-vs-jul-1-openx-session.md`).

## Signal ranking

### 🔴 Critical (5 signals)

**C1 — Anthropic Claude Fable 5 + Mythos 5 export-ban LIFTED Jun 30 2026** (T-2 days today). Trump administration Commerce Department withdrew the June 12 export controls. Anthropic restoring access to Fable 5 starting Wed Jul 1. Ban lasted 18 days (Jun 12 → Jun 30) and was the geopolitical trigger for Sakana's back-to-back Marlin (Jun 15) + Fugu (Jun 22) launches. Sources: Wired + TechCrunch + CNBC + Fox Business + Guardian + NDTV + implicator.ai. **Implication:** Sakana sits in a narrow 2-week window where they must convert 18-day momentum into sticky adoption. **OpenX × Sakana design-partner ask becomes MORE valuable post-lift, not less**, because Sakana now needs a flagship marketplace running Fugu at production scale to justify Fugu-vs-Fable when both are available. Timing is a partnership accelerator, not a headwind.

**C2 — Sakana Marlin was the FIRST commercial product, launched Jun 15 2026** — 3 days into the Anthropic export ban. Marlin = *"Virtual CSO"* autonomous business research agent, **8-hour continuous reasoning**, **100-page strategy reports**, B2B-only pricing. Target verticals explicitly stated: finance + consulting + think tanks. Sources: mpost.io + alphasignal.ai + cryptobriefing + startuphub.ai + winsomemarketing + kucoin. **Implication:** Yesterday's OpenX session said *"do not raise Marlin in the DM"* — this is now wrong. Marlin should be elevated as the **second integration lever after Fugu**. sui-memory becomes the natural sovereign-memory destination for Marlin's 100-page research outputs (buyer owns the report as L4/L5 MemWal namespace + reciprocal MCP listing so Marlin can Recall from any previous OpenX / sui-memory / OpenLoop buyer namespace).

**C3 — Sakana Fugu launched Jun 22 2026 with 93.2 LiveCodeBench score verified** — 10 days into the Anthropic export ban. Wraps multiple specialist AI agents behind one OpenAI-compatible API. Fugu (fast/low-latency) + Fugu Ultra (max quality). Grounded in 2 ICLR 2026 papers: TRINITY (arXiv 2512.04695, evolved LLM coordinator) + Conductor (arXiv 2512.04388, RL-trained natural-language orchestration). Fugu Ultra 93.2 LiveCodeBench + 73.7 SWE Bench Pro + 82.1 TerminalBench 2.1 + 90.8 LiveCodeBench Pro + 50.0 Humanity's Last Exam + 95.5 GPQA-D (tie) + 93.6 MRCRv2 = **8 of 11 published benchmarks beat GPT-5.5 / Opus 4.8 / Gemini 3.1 Pro**. Sources: sakana.ai/fugu-release + implicator.ai + labellerr + rohitai + msn + startupfortune + Indian Express + The Next Web. **Implication:** Baseline correction — yesterday's session said "Fugu launched Nov 2025" (that was Series B). Fugu is ~10 days old. Everything is much fresher than the OpenX session implied.

**C4 — Mitsubishi Electric officially invested in Sakana AI Mar 25 2026** (partnership formalized). Business Wire + Mitsubishi Electric global press release + CDO Magazine + Morningstar. Announcement: *"Mitsubishi Electric Corporation (TOKYO: 6503) announced today that it has invested in Sakana AI Inc."* Focus: industrial AI + next-generation AI-foundation models. Ties to Mitsubishi Heavy Industries' Japan MoD hypersonic missile / PAC-3 MSE work at $275M Jun 2026 = adjacent defense-critical infrastructure narrative. **Implication:** Sakana partnership pipeline is industrially-anchored, not just VC-backed. Mitsubishi's OpenX-adjacent industrial-automation footprint is a Q4 lead source.

**C5 — Sakana AI holds a Japan Ministry of Defense ATLA multi-year defense research contract**. Source: startuphub.ai — *"Sakana AI has secured a multi-year research contract with Japan's Atla (Agency for Defense Innovation, Science and Technology) to accelerate defense capabilities. The firm will focus on developing foundational technologies for integrating and rapidly analyzing data from all domains – land, sea, and air – including drone inputs."* Sakana published a dedicated defense-work policy at sakana.ai/company-info/defense-policy.html. **Implication:** Sakana is a dual-use AI player — commercial Marlin + Fugu + Chat on one side, defense-research contract on the other. This is a **regulated-critical-infrastructure credibility unlock** for OpenX PRD-M (Stellar-native institutional edition, targeting hospital + legal + finance) and for the Japan-government-pilot conversation in the Sakana DM.

### 🟡 High (3 signals)

**H1 — Ethan Mollick published critical review of Fugu Ultra Jun 25 2026**. The-decoder.com: *"AI researcher Ethan Mollick writes on X that Fugu Ultra is 'incredibly slow.' His usual coding tests took 30 minutes. Results were 'fine' but fell short of Fable in practice."* Ethan Mollick (Wharton professor, `@emollick` on X, one of the most-followed AI voices among enterprise executives, ~500K followers) is a high-signal critic. **Implication:** Latency is Fugu's real weakness. Must be added to OpenX PRD-S1 (Fugu-as-inference-backend) pre-mortem as **T6: Fugu Ultra latency 30x slower than Bedrock**. Mitigation: use Fugu Ultra as OPT-IN premium tier only, not default; ensure fallback to Bedrock on timeout > 60s.

**H2 — Sakana catalog is bigger than the 3 flagship products** — comprehensive third-party review at aiwiki.ai/wiki/sakana_ai catalogues **6 additional research pillars/products** yesterday's OpenX session missed: (1) **Namazu LLMs** (Japanese-language models); (2) **AB-MCTS** (adaptive branching Monte Carlo tree search); (3) **TAID + TinySwallow** (small-model distillation); (4) **KAME + TwELL** (2026 releases, purpose TBD but flagged); (5) **Transformer-squared** (novel architecture); (6) **Neural Attention Memory Models**; (7) **Evolutionary Model Merge** (well-documented Sakana original research). **Implication:** Sakana ships MUCH more research than the 5 pillars yesterday's session identified. TAID + TinySwallow specifically maps to bd-team + Kinetic (small-model-native use cases). AB-MCTS maps to OpenX PRD-15 workflow DAG runtime.

**H3 — Community reproductions emerging + sakanafugu.com dedicated commercial domain**. note.com/zephel01 published *"The story of how I built local-fugu, a local LLM-only reproduction of Sakana Fugu"* — implies open-source pressure emerging within 10 days of Fugu launch. sakanafugu.com is a dedicated commercial subdomain (distinct from sakana.ai/fugu/), suggesting Fugu is becoming its own product brand with room for enterprise self-service. TechCrunch Jun 27 confirmed a **cohort of Asian AI startups** launching Mythos-like models alongside Sakana. **Implication:** Sakana's first-mover positioning within the Asian AI cohort is real but narrowing; empty-quadrant window closing.

### 🟢 Sustained (3 signals from yesterday's baseline)

**S1** — Series B $135M at $2.65B post-money Nov 2025 sustained; funding runway ~24-36 months at Sakana's stated resource-efficient burn rate.

**S2** — Fugu OpenAI-compatible API + OpenRouter + Vercel + Creao + Merge distribution channels sustained. Zero-migration path for any OpenAI-API customer including OpenX PRD-S1.

**S3** — Killer enterprise quote *"Fugu showed unusually strong persona stability across long sessions, holding its identity where other models drift. For agent products, that may matter more than raw benchmark scores"* sustained on sakana.ai/fugu — the load-bearing hook for the David Ha DM.

## F2 Gstack score today

**F2 = 5/5 with 12 active unlocks:**

1. Anthropic Fable 5 export ban lifted Jun 30 (fresh; 2 days)
2. Sakana Marlin Jun 15 launch (fresh; 17 days)
3. Sakana Fugu Jun 22 launch (fresh; 10 days)
4. Fugu Ultra beats frontier on 8/11 published benchmarks (fresh; 10 days)
5. Mitsubishi Electric investment Mar 25 (fresh; ~99 days, formal industrial partnership)
6. Japan MoD ATLA defense research contract (multi-year, active)
7. Ethan Mollick critical review Jun 25 (fresh; 7 days, latency risk marker)
8. Community reproductions (local-fugu) emerging (fresh; ~7 days)
9. Asian AI startup cohort forming (TechCrunch Jun 27; 5 days)
10. Google partnership Q1 2026 sustained (Gemini + Gemma + finance/government)
11. TRINITY + Conductor ICLR 2026 papers (Dec 2025; academic credibility active)
12. AI Scientist Nature Nov 2025 (peer-reviewed publication credential)

This is workspace-high F2 alongside XRPL v3.9 + Flare v3.6 same-week peaks.

## Top action today (~2h)

1. **Ship the v1 daily prompt** at `PROMPT-v1-2026-07-02.md` (~40 min). Establishes the ongoing Mon-Wed-Fri Sakana research cadence. See file for canonical surfaces, mandatory queries, calibration rules.
2. **Cross-product build matrix locked** at `01-build-with-all-products.md` (~40 min). Maps Sakana primitives × all 8 workspace products with hours/priority/Q3 window.
3. **Update OpenX × Sakana DM draft** with 3 baseline corrections (Fugu Jun 22 not Nov 2025 · Marlin as first commercial product not "do not raise" · Anthropic ban geopolitical hook) at `../../openx/2026-07-02-sakana-collaboration/06-outbound-dm.md`. **DO NOT SEND until Fri Jul 3 morning UTC** so we're outside the Jun 30 ban-lift news cycle. (~20 min)
4. **Draft 3-tweet warm-up thread** quoting the sakana.ai/fugu persona-stability line + tagging `@SakanaAILabs` for Sat Jul 4 posting. (~20 min)

## Cadence

**Mon-Wed-Fri primary + weekly Sunday catch-up.** Today = Thu ad-hoc trigger (first daily briefing, user invocation). Next in-cadence = **Fri Jul 3 (first v1 prompt Day-1 test)**. **Sat Jul 4** = warm-up thread post to X. **Sun Jul 5** = first weekly Sunday sweep (Asian AI cohort + Japan sovereign-AI industry-week + benchmark leaderboard).

## Q3 pipeline impact +$45K weighted EV

| Pillar | Play | Weight | EV |
|---|---|---|---|
| OpenX × Sakana | Design-partner status + PRDs S1-S4 ship + Sakana blog case study + reciprocal Sakana Chat listing on OpenX | 40% | $20K |
| sui-memory × Marlin | Reciprocal MCP listing (Marlin outputs stored as sovereign L4/L5 MemWal + Recall from OpenX/OpenLoop namespaces) | 30% | $10K |
| bd-team × DGM | Lead-DM-replier agent self-improves against 30-day BD reply pattern; Substack #24 case study | 50% | $5K |
| Substack #23 | Sakana integration post ad-sponsored | 50% | $5K |
| Japan Q4 pilot | Marlin cross-listing → 1 Japanese SMB pilot conversation Q4 | 25% | $5K |
| **Total** | | | **$45K** |
