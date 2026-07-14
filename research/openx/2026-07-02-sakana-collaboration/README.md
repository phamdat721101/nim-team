# 2026-07-02 · OpenX × Sakana AI collaboration proposal

**Trigger:** User asked to (1) analyze all source code and update latest OpenX context, (2) deep-dive [sakana.ai](https://sakana.ai/) + [sakana.ai/fugu/](https://sakana.ai/fugu/) to find how OpenX can leverage Sakana to help sellers build better agents + improve buyer-agent working performance, (3) draft a short intro DM to Sakana's co-founders proposing collaboration.

**One-line summary:** Sakana AI just shipped **Fugu** (Nov 2025 Series B $135M at $2.65B post-money; Google + Mitsubishi + Citigroup backers) — a multi-agent orchestration API grounded in 2 ICLR 2026 papers (TRINITY + Conductor) that beats GPT-5.5 / Opus 4.8 / Gemini 3.1 Pro on SWE Bench Pro (73.7 vs 69.2) + TerminalBench (82.1 vs 78.2) + LiveCodeBench Pro (90.8 vs 88.4), with explicit enterprise-user quote *"unusually strong persona stability across long sessions, holding its identity where other models drift — for agent products, that may matter more than raw benchmark scores."* OpenX today ships **zero seller-side feedback/reputation/rating primitives** (grep-verified across all 21 service files), sellers publish static agents bound to a single model, and buyer sessions suffer the exact persona drift Fugu names as its killer feature. **4 locked integration PRDs** map Sakana's research directly onto OpenX's gap: **PRD-S1** Fugu as opt-in inference backend for OpenX agents (~16h) + **PRD-S2** DGM-inspired seller-side agent self-improvement loop using paid_calls history as validation signal (~24h) + **PRD-S3** TRINITY Thinker/Worker/Verifier role assignment for OpenX PRD-15 multi-agent workflows (~18h) + **PRD-S4** Conductor learned natural-language coordination for OpenX PRD-H buyer-agent messaging threads (~22h). Total ~80h Pham time over 3-4 weeks. Outbound DM to **David Ha (CEO)** on X `@hardmaru` with warm-CTA around 3 asks: (1) Fugu API design-partner access at platform pricing; (2) reciprocal listing / co-marketing (OpenX as Sakana's flagship agentic-marketplace customer, Sakana as OpenX's default premium inference backend); (3) Japanese-market co-launch alignment with OpenX APAC + Sakana Tokyo. **Gstack 42/45** on the OpenX × Sakana integration axis — workspace 2nd-tier ship-ready, ties Venice v0.27 + PRD-K + prior OpenX top proposals.

## Files (read in order)

| File | Content | Length |
|---|---|---|
| [`00-tldr.md`](./00-tldr.md) | Exec summary + decision framework | short |
| [`01-source-code-context.md`](./01-source-code-context.md) | OpenX seller-side + buyer-side flow verified state Jul 2 (21 services, 30+ migrations, gap analysis for feedback/reputation/agent-improvement) | medium |
| [`02-sakana-deep-dive.md`](./02-sakana-deep-dive.md) | Sakana team + funding + 5 research pillars (AI Scientist / DGM / CTM / TRINITY / Conductor) + Fugu product architecture + published benchmarks | long |
| [`03-integration-thesis.md`](./03-integration-thesis.md) | Sakana primitive × OpenX gap fit matrix (6 gaps × 5 primitives = 30-cell mapping) | medium |
| [`04-gstack-scoring.md`](./04-gstack-scoring.md) | 15-frame Gstack on the integration axis; total 42/45 | short |
| [`05-locked-prds.md`](./05-locked-prds.md) | 4 sub-PRDs (S1 Fugu backend / S2 DGM seller loop / S3 TRINITY workflows / S4 Conductor threads) with LOC + sprint calendar | long |
| [`06-outbound-dm.md`](./06-outbound-dm.md) | 3-paragraph DM to David Ha + variants for Llion Jones + Robert Lange + email backup + 3-tweet warm-up thread | medium |
| [`07-pre-mortem.md`](./07-pre-mortem.md) | 5 Tigers + 5 Paper Tigers + 5 Elephants, weighted risk 3.5/15 | short |

## Locked sentence

> *"On Nov 2025 Sakana AI closed a $135M Series B at $2.65B post-money with Google + Mitsubishi + Citigroup, and on Fugu's launch page one anonymous enterprise user says the quiet part out loud: 'For agent products, persona stability across long sessions may matter more than raw benchmark scores.' OpenX today ships zero seller-side feedback loops — sellers publish static single-model agents, buyers hire them, and there's no reputation signal, no auto-improvement, no learned coordination. Sakana's research pillars solve exactly this: Fugu makes any OpenX agent multi-model orchestrated with published persona stability, DGM lets sellers ship self-improving agents that rewrite themselves against buyer paid_calls as validation, TRINITY assigns Thinker/Worker/Verifier roles to workflow DAG steps, and Conductor learns natural-language coordination for multi-turn buyer-agent threads. Four sub-PRDs, 80 hours of engineering, and one 3-paragraph DM to David Ha closes the gap. If Sakana says yes to design-partner status, OpenX becomes the flagship agentic marketplace running on the world's only multi-agent orchestration API — and Sakana gets a live production case study for its Japan-sovereign-AI thesis without leaving Tokyo."*

## Trigger source

- User invocation (Thursday Jul 2 2026, 02:10 UTC+7)
- Same-session web fetches of sakana.ai + sakana.ai/fugu/ (verified copy)
- AutoResearch on Sakana team + funding + published papers (2 web sweeps + 1 selective fetch)
- Gstack 15-frame lens on the integration thesis
- OpenX source-code grep verified: sellerPublishService.ts (711 lines) + conciergeOnboardService.ts (422) + threadService.ts (395) + asyncTaskService.ts (398) + zero mentions of `reputation | feedback | rating | score` in 20 of 21 service files

## Cross-references

- **Sister sessions:**
  - [`2026-06-25-ai-agent-onboard-proposal`](../2026-06-25-ai-agent-onboard-proposal/) — PRD-G seller-side onboarding (already shipped Jun 26 as PRD-G-FAST; Sakana PRDs build on top)
  - [`2026-06-26-buyer-agent-communication-pipeline`](../2026-06-26-buyer-agent-communication-pipeline/) — PRD-H v2 6-mode buyer-agent messaging (already shipped Jun 29; Sakana PRD-S4 wraps this with Conductor learned coordination)
  - [`2026-06-10-venice-privacy-ai-integration`](../2026-06-10-venice-privacy-ai-integration/) — Venice inference backend Sep 2026 sprint (Fugu becomes third backend option after Bedrock + Venice)
  - [`2026-06-09-agentcash-blockrun-onboarding-flow-v2`](../2026-06-09-agentcash-blockrun-onboarding-flow-v2/) — competitive baseline for OpenX marketplace positioning
- **Fetched primary sources:**
  - [sakana.ai](https://sakana.ai/) home + navigation (Fugu / Marlin / Chat / Recursive Self-Improvement Lab)
  - [sakana.ai/fugu/](https://sakana.ai/fugu/) full product page + pricing + FAQ
  - TechCrunch Nov 2025 Series B coverage
  - Contrary Research + note.com Sakana business breakdowns
- **Referenced papers:**
  - TRINITY (arXiv `2512.04695`) — Evolved LLM Coordinator, ICLR 2026
  - Conductor (arXiv `2512.04388`) — RL-trained natural-language orchestration, ICLR 2026
  - Fugu Technical Report (arXiv `2606.21228`)
  - Darwin Gödel Machine (arXiv `2505.22954`) — self-improving coding agents
  - Continuous Thought Machines (arXiv `2505.05522`) — biological-neuron-inspired reasoning
  - AI Scientist (Nature Nov 2025)
