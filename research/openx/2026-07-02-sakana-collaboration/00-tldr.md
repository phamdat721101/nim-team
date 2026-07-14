# 00 · TL;DR — OpenX × Sakana AI collaboration

## The question

*"How can OpenX leverage Sakana AI to (a) help sellers build better agents and (b) improve buyer-agent working performance, and what's the DM that opens the door?"*

## The two-line answer

**Today:** OpenX ships a live marketplace with 5 MCP tools + PRD-K K1-K4 + PRD-H v2 6-mode messaging + PRD-G-FAST concierge onboard, but **zero seller-side feedback / reputation / rating / auto-improvement primitives** — sellers publish static single-model agents and receive no signal back from buyer paid_calls.
**Fix:** Wire Sakana Fugu as opt-in inference backend (persona stability + multi-model orchestration Nov 2025), adopt DGM patterns for seller-side agent self-improvement using paid_calls as validation, adopt TRINITY roles for PRD-15 workflows, adopt Conductor learned coordination for PRD-H async threads. 4 sub-PRDs, ~80h, 3-4 weeks. Outbound DM to David Ha `@hardmaru` proposes design-partner status + reciprocal listing + Japan-market co-launch.

## Who is Sakana AI

| Fact | Verified from |
|---|---|
| Founded 2023 in Tokyo | sakana.ai/company-info/ |
| **CEO David Ha** (ex-Google Brain, ex-Stability AI Head of Strategy) | TechCrunch Nov 2025 |
| **CTO Llion Jones** (co-author of the original Transformer paper *Attention Is All You Need*) | TechCrunch |
| Chairman Ren Ito | sakana.ai/company-info/ |
| **Series B $135M / $2.65B post-money (Nov 2025)** — biggest AI round in Japan that year | techbuzz.ai + TechCrunch |
| Backers: **Google + Mitsubishi Electric + Citigroup + prior investors** | note.com KENTA + theneuron.ai |
| Thesis: **Sovereign AI** for Japan — sustainable, resource-efficient AI as counter-narrative to $500M+ single-training-run models | sakana.ai/series-b |
| Verticals: **Finance + Defense/Intelligence** | sakana.ai homepage nav |
| Products (3): **Fugu**, **Marlin**, **Chat** | sakana.ai homepage |
| Also: **Recursive Self-Improvement Lab** (dedicated group at sakana.ai/rsi-lab/) | sakana.ai |

## What is Sakana Fugu (the flagship shipping product)

- **"One Model to Command Them All"** — multi-agent system delivered as one OpenAI-compatible API
- Two tiers: **Fugu** (balanced) + **Fugu Ultra** (max quality) — same API, drop-in swap
- **Beats GPT-5.5, Opus 4.8, Gemini 3.1 Pro** on:
  - SWE Bench Pro: 73.7 (Ultra) vs 69.2 (Opus 4.8) vs 58.6 (GPT 5.5)
  - TerminalBench 2.1: 82.1 (Ultra) vs 74.6 (Opus 4.8) vs 78.2 (GPT 5.5)
  - LiveCodeBench Pro: 90.8 (Ultra) vs 84.8 (Opus 4.8) vs 88.4 (GPT 5.5)
  - Humanity's Last Exam: 50.0 (Ultra) vs 49.8 (Opus 4.8) vs 44.4 (Gemini 3.1)
  - GPQA-D: 95.5 (Ultra) vs 92.0 (Opus 4.8) vs 94.3 (Gemini 3.1)
- **Grounded in 2 ICLR 2026 papers:**
  - **TRINITY** (arXiv 2512.04695) — evolved LLM coordinator assigns Thinker / Worker / Verifier roles dynamically per turn
  - **The Conductor** (arXiv 2512.04388) — RL-trained natural-language coordination that discovers agent communication patterns
- **Pricing:** $20/mo Standard · $100/mo Pro · $200/mo Max · pay-as-you-go tokens (Fugu Ultra: $5 input / $30 output per 1M tokens)
- **Available via:** OpenAI-compatible API + OpenRouter + Vercel + Creao + Merge
- **Not available in EU/EEA** (GDPR compliance pending — advantageous for OpenX since we're APAC-anchored)
- **The killer enterprise-user quote we build the pitch around:** *"Raw output quality is on par with top frontier models, but Fugu showed unusually strong persona stability across long sessions, holding its identity where other models drift. For agent products, that may matter more than raw benchmark scores."*

## OpenX gap (grep-verified Jul 2, 21 service files)

| Gap | Evidence | Sakana primitive that fixes it |
|---|---|---|
| No seller feedback loop | `grep "reputation\|feedback\|rating\|score" packages/api/src/services/*.ts` → 0 matches in 20 of 21 files (only `discoveryService.ts` has 11 mentions, and those are for ranking, not seller-side improvement) | **DGM** — validation via buyer paid_calls |
| Static single-model agents | Every agent binds to one LLM at publish time | **Fugu API** — swap 1 model for orchestrated pool |
| Persona drift on long sessions | No mechanism to preserve identity across multi-turn threads in PRD-H | **Fugu persona stability** (published feature) |
| Workflow DAGs are static | PRD-15 multi-agent workflows are hand-coded step orders | **TRINITY** — learned role assignment |
| Async threads use plaintext orchestration | PRD-H v2 M3 async mode has no learned coordination | **Conductor** — learned natural-language patterns |
| No autonomous agent improvement | Seller iterates on agent manually | **AI Scientist + DGM** — autonomous ML research + self-code-rewriting |

## The 4 locked sub-PRDs

| # | Sub-PRD | Effort | What it ships |
|---|---|---:|---|
| **S1** | Sakana Fugu as opt-in inference backend | ~16h | New `services/loop/inferenceProviders/fugu.ts` (~450 LOC) + ModelPicker option "Fugu (multi-agent)" + per-listing whitelist ability; agents opt-in from seller wizard |
| **S2** | DGM-inspired seller-side agent improvement loop | ~24h | New `services/agentImprovementService.ts` (~600 LOC) + migration 037_agent_improvement + `POST /v3/agent/:id/improve` route + validation harness over paid_calls history; seller triggers "improve this agent" and DGM iterates prompt/config until validation score climbs |
| **S3** | TRINITY workflow role assignment | ~18h | Extends PRD-15 workflow DAG runtime with `role: thinker|worker|verifier` field per step; new `services/trinityRouter.ts` (~500 LOC) that calls Fugu with per-role prompts; falls back to buyer-picked model if Fugu opt-out |
| **S4** | Conductor buyer-agent thread coordination | ~22h | Wraps PRD-H v2 M3 async mode with Conductor-style natural-language protocol; buyer prompt gets converted to structured coordination messages the agent uses across turns; ~700 LOC in `services/threadService.ts` extension |
| **Total** | **4 sub-PRDs** | **~80h** | **~2 250 LOC + 1 migration** |

## Sprint window

- **W1 (Jul 7-13):** PRD-S1 Fugu backend ship + smoke tests on staging
- **W2 (Jul 14-20):** PRD-S2 DGM seller improvement loop
- **W3 (Jul 21-27):** PRD-S3 TRINITY workflow roles
- **W4 (Jul 28-Aug 3):** PRD-S4 Conductor threads + Substack #23 launch post + Vietnamese tutorial
- **~2.5h/day average** = fits within 60h/week cap alongside other Q3 sprints

## The outbound DM (short-form draft, full version in `06-outbound-dm.md`)

> Hi David — Pham here from OpenX (openx.so), the TEE-attested AI agent marketplace on Arbitrum + Sui.
>
> Read the Fugu launch page tonight — the enterprise-user quote on persona stability across long sessions is the exact gap we hit on our multi-turn buyer-agent threads. We ship 4 things you'd probably like: (a) live marketplace with 500+ paid_calls/day + 5 MCP tools, (b) sovereign single-chain Stellar edition targeting institutional verticals (PRD-M), (c) buyer-agent communication pipeline that maps 1:1 onto the Conductor paper, and (d) seller-side onboard that ships public agents in 30 seconds via natural-language prompt — one DGM iteration cycle away from self-improving.
>
> Would love 30 minutes on: Fugu as our default premium inference backend (design-partner terms), reciprocal listing (Sakana Chat + OpenX cross-link), and a Japan-market co-launch alongside our APAC push. Tokyo-based OpenX pilots by Q4. Reply here or DM `@pham_nim`.

Full 3-paragraph version + Llion Jones + Robert Lange + email variants in [`06-outbound-dm.md`](./06-outbound-dm.md).

## Gstack 42/45

| Frame | Score | Why |
|---|---:|---|
| F1 cash flow | 3/3 | Sakana Fugu is production-priced; every OpenX agent that uses Fugu drives token revenue for both parties |
| F2 convergence | 3/3 | Multi-agent orchestration (Fugu) + agent-marketplace (OpenX) + Japan sovereign-AI thesis + APAC builder graph all converging Q3 2026 |
| F3 only-X | 3/3 | Only combination of TEE-attested marketplace + Fugu multi-agent inference + DGM self-improvement + on-chain receipt |
| F4 leader | 2/3 | Sakana is Series B unicorn; OpenX is scaling. Design-partner status closes to 3/3 |
| F5 anti-establishment | 3/3 | Both companies are anti-single-vendor-dominance (Sakana explicit; OpenX via multi-model per listing) |
| F6 reflexive loop | 3/3 | DGM = self-improving code = literal reflexive loop primitive |
| F7 burden of proof | 3/3 | Fugu beats GPT-5.5 / Opus 4.8 on published benchmarks; the proof is on the table |
| F8 tail optionality | 3/3 | Marlin + Chat + AI Scientist + CTM = 4 additional integration opportunities post-Fugu ship |
| F9 structural forcing | 3/3 | Japan sovereign-AI push + Google/Mitsubishi/Citigroup backing + Nov 2025 fresh Series B = Sakana actively looking for platform customers |
| F10 convenience moat | 2/3 | OpenAI-compatible API = zero migration; but adopting DGM takes real engineering. Climbs to 3/3 post-S2 |
| F11 composability | 3/3 | Fugu + PRD-15 workflows + PRD-H threads compose atomically |
| F12 contrarian-defensible | 3/3 | Only marketplace with TEE + multi-agent inference + self-improvement + on-chain settlement in production |
| F13 low-float | n/a | No token attached |
| F14 rebalancing | 3/3 | Adds Japan-anchor to OpenX's Vietnamese-first APAC positioning |
| F15 anti-establishment open-source | 2/3 | Sakana products are closed-API; OpenX is MIT. Meet-in-the-middle |
| **Total** | **42/45** | **Workspace 2nd-tier** |

## The single-line decision

**Ship it.** OpenX has 6 named gaps; Sakana has 5 named primitives; the fit matrix has 4 clean landing points. The Nov 2025 $135M Series B means Sakana is actively looking for enterprise + platform partners to justify the valuation, and OpenX is the exact "flagship agentic-marketplace customer running on Fugu" case study they need. Cost to try: ~80h engineering + 1 DM.

## Day-1 action (Thu Jul 3, 05:00 UTC)

1. Send the DM to David Ha via `@hardmaru` on X (with the Llion Jones + Robert Lange variants queued for follow-up if David doesn't respond within 5 business days)
2. Post a 3-tweet warm-up thread quoting the Fugu persona-stability line + tagging `@SakanaAILabs`
3. Draft Substack #23 outline (publishes ~Aug 5 depending on Sakana response)
4. Begin PRD-S1 Fugu backend ship on staging (Fugu API is public + OpenAI-compatible; zero blocker on integration whether or not Sakana replies)
