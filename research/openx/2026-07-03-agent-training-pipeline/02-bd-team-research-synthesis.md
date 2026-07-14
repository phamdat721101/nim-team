# 02 · bd-team research synthesis — how to make high-quality agent-skills + agent-work loops + training pipelines

**This document unifies 7 prior bd-team research sessions into a single actionable playbook for the Agent Training Pipeline v1.0.**

## The 7 canonical bd-team sessions this PRD builds on

| Date | Session | Anchor pattern | This PRD reuses |
|---|---|---|---|
| **2026-06-15** | bd-team agent-OS upgrade (Garrett WorkOS Studio pattern) | 3 architectural principles: Sequencing + Layering + Validation; declarative widgets; 4-rung autonomy ladder | Skill quality validation gate structure; declarative-output pattern for skills |
| **2026-06-27** | Second-brain → AI memory $3K-in-24h plan | `openx-memory-skill` v0.1 with 7 MCP tools + brain-skill ingest + 8-host installer | Skill packaging pattern (SKILL.md + npx installer + 8-host support) |
| **2026-06-28** | `openx-builder-skill` v0.1 + $3K-in-24h plan (Alfonso Graziano AutoAgent) | Coding-agent loop iterating on golden dataset + scorer + branch-per-hypothesis + rollback-on-regression → 67% → 86% in ~10 iterations | **PRD-T4 training loop is direct extension of Alfonso's AutoAgent pattern applied to agent-skills** |
| **2026-06-29** | OpenX × Stellar ZK integration proposal | 4-primitive stack (Fhenix + Phala + Stellar Privacy Pool + RISC Zero); PRD-L OS-3 combines TEE + FHE + ZK | Cross-primitive composability pattern for kit registry |
| **2026-07-02** | Matt Pocock's "The Missing Manual: How to Write Great Skills" | 4-pillar checklist: Trigger + Structure + Steering + Pruning | **PRD-T2 Skill Ingest quality gate is Matt Pocock's rubric enforced** |
| **2026-07-02** | OpenX × Sakana AI collaboration | 4 PRDs (S1 Fugu backend + S2 DGM improvement loop + S3 TRINITY workflow roles + S4 Conductor threads) | **PRD-T4 reuses Sakana PRD-S2 `agentImprovementService.ts` primitive** |
| **2026-07-02** | Agent-skill integration upgrade plan | 16 skills across 4-week sprint splitting payment-skill monolith + Anthropic Skills Catalog submission | **All 7 kit registry entries use the audit tool + skillsmp.com submission pipeline shipped in this session** |

## Pattern 1 — Matt Pocock's 4-pillar checklist (the quality gate)

From Jul 2 session (brain-skill ingest of 3 793-word talk):

### Pillar 1 — Trigger
- **Prefer user-invoked over model-invoked** — every model-invoked skill adds context load (tokens on every request + decision noise)
- User-invoked skills add cognitive load on user (but only when they're actually needed)
- **PRD-T2 enforcement**: skills declare `trigger_type: "user" | "model"`; auto-generated skills default to user-invoked with 1 leading word

### Pillar 2 — Structure
- **2 units per skill**: steps (short) + reference (branched detail)
- Keep SKILL.md tiny (≤200 lines)
- Hide branching reference behind **context pointers** to external MD files (e.g., `See ./reference/token-swap.md`)
- **PRD-T2 enforcement**: skills that exceed 200 lines fail audit; skills must have `reference/` folder if branching content exists

### Pillar 3 — Steering
- **Leading words**: short semantic phrases (e.g., `vertical slice`, `fetchWithPayment`, `paidTool`) the agent repeats in reasoning traces
- Split skills to hide future steps → force more legwork per current step
- **PRD-T2 enforcement**: each skill has 1 named leading word; audit fails if leading word appears in ≤ 1 place in body

### Pillar 4 — Pruning
- **DRY (single source of truth)**
- **Fight sediment** (stale contributor pileup)
- **Delete no-ops** (deletion test: does removing this text change behavior?)
- **PRD-T2 enforcement**: `brain-skill audit` CLI subcommand (shipped in bd-team Jul 2 W1 Jul 3-11) runs Pocock rubric; skills that fail cannot be published

### Meta-artifact
Pocock ships `writing-great-skills` skill in `mattpocock/skills` (~75 700 GitHub stars) encoding the framework. **PRD-T2 embeds `writing-great-skills` as an internal audit tool.**

## Pattern 2 — Alfonso Graziano's AutoAgent (the training loop primitive)

From Jun 28 `openx-builder-skill` v0.1 session (brain-skill ingest of *"Agents Building Agents"* YouTube `aHhB3sjGjkI`):

### The core loop
Alfonso (NearForm tech lead, O'Reilly *Learning AI Native Software Engineering* author) documents two production patterns:

**AutoAgent**:
- Coding-agent loop iterating on golden dataset + scorer + branch-per-hypothesis + rollback-on-regression
- Real production: **67% → 86% in ~10 iterations** on an already-humanly-optimized agent
- Each iteration: (a) LLM proposes N modifications, (b) branch off Git, (c) run scorer against golden dataset, (d) keep only strict improvements, (e) merge back

**Live-data feedback pipeline**:
- Collect traces + cluster failure modes + SME-validate + coding-agent fix + regression-test
- Runs continuously as production data flows in

### How PRD-T4 uses this pattern
PRD-T4 Training Loop is **AutoAgent applied to OpenX agent-skills**:
- Golden dataset = last N=25 `paid_calls` for the agent (with buyer satisfaction scores)
- Scorer = LLM Fugu Ultra (Sakana PRD-S1) + 6-canonical-web3-task eval harness (PRD-T5)
- Branch-per-hypothesis = LLM proposes M=3 skill+prompt modifications per iteration
- Rollback-on-regression = keep only strict improvements; discard the rest
- **Seller-approve-before-publish** = candidate v_new sits in review queue; seller signs to promote

### Alfonso's `openx_publish_agent` MCP tool
Alfonso already wrote the 3-tool skill wrapper (Jun 28 session):
1. `openx_autoagent_loop` — runs the AutoAgent loop wrapping user's existing coding agent
2. `openx_eval_from_traces` — pulls live `paidCallLedger` traces from OpenX via PRD-G-FAST bearer token + clusters per Alfonso pattern
3. `openx_publish_agent` — POSTs to `/v3/concierge/onboard` → returns `{agent_id, slug, paywall_url}` in ~30s

**PRD-T4 embeds `openx-builder-skill` as the reference training-tool for sellers who want manual training.**

## Pattern 3 — Liam Molly's AI Makeover 5-phase methodology (the training pipeline structure)

From Jun 25 hospital vertical session (brain-skill ingest of YouTube `lLrKuF0YDyw` with Tom Strickland of Raw Global):

### The 5 phases
1. **Discovery** — Day 1 founder interviews + bottleneck identification + lost-lead audit
2. **Touch grass** — Day 2 team offsite + creative space (SKIP for automated pipeline)
3. **AI Rails** — Day 2-3 data centralization; *"AI is the cherry on top. Build your functioning data layer. It's basically the AI rails that your company needs to be on"*
4. **Build Sprint** — Days 3-4 ship 3-5 custom AI workflows
5. **AIOS install + lock-in** — Day 5 all-in-one Claude Code workspace + 2-week lock-in phase
6. **Handoff** — Week 2+ training wheels off

### How PRD-T maps to Liam's 5 phases

| Liam phase | Agent Training Pipeline stage | PRD |
|---|---|---|
| Discovery | Onboard NL prompt → OpenX conciergeOnboardService | PRD-G-FAST (already shipped) |
| AI Rails | Agent connects to OpenX MCP + Workspace; reads own manifest | PRD-T3 Introspection API |
| Build Sprint | Agent ingests 7 web3 kits + acquires skills | PRD-T1 Kit Registry + PRD-T2 Skill Ingest |
| AIOS install | Skills active + eval harness runs + badge appears | PRD-T5 Eval Harness |
| Handoff → Loop | Training loop iterates on paid_calls feedback | PRD-T4 Training Loop |

**Key Liam quote**: *"After this week we'll be able to just do it on our own."* — the agent training pipeline achieves this for OpenX agents by Day 30.

## Pattern 4 — Sakana Fugu + DGM + TRINITY + Conductor (the AI substrate)

From Jul 2 OpenX × Sakana collaboration session (Sakana Series B $135M Nov 2025 at $2.65B; David Ha CEO @hardmaru; Llion Jones CTO co-author of *Attention Is All You Need*):

### Fugu (multi-agent orchestration API)
- Grounded in 2 ICLR 2026 papers: **TRINITY** (arXiv 2512.04695) + **Conductor** (arXiv 2512.04388)
- OpenAI-compatible API; also on OpenRouter + Vercel
- **Beats GPT-5.5 / Opus 4.8 / Gemini 3.1 Pro on 8 of 11 published benchmarks**
- Enterprise quote: *"Fugu showed unusually strong persona stability across long sessions, holding its identity where other models drift."*
- **PRD-T4 uses Fugu Ultra as the LLM proposer for training loop iterations**

### DGM (Darwin Gödel Machine, arXiv 2505.22954)
- Self-improving coding agent that rewrites own code validated against benchmarks
- Sakana whitepaper: *"DGMs leverage foundation models to propose code improvements, and use recent innovations in open-ended algorithms to search for a growing library of diverse, high-quality AI agents."*
- **PRD-T4 training loop is DGM-inspired**: each iteration proposes prompt/skill modifications, validates against `paid_calls` golden set, keeps only strict improvements
- Sakana PRD-S2 ships this as `agentImprovementService.ts` in W2 Jul 14-20; **PRD-T4 reuses this service and adds kit-driven skill acquisition semantics**

### TRINITY (evolved coordinator, arXiv 2512.04695)
- Assigns Thinker/Worker/Verifier roles to sub-agents in multi-step workflows
- **PRD-T3 introspection returns TRINITY role for each acquired skill** (thinker/worker/verifier)

### Conductor (RL-trained natural-language coordination, arXiv 2512.04388)
- Learns natural-language coordination plans for multi-turn buyer-agent threads
- Sakana PRD-S4 ships this as extended `threadService.ts` in W4 Jul 28-Aug 1
- **Agent Training Pipeline uses Conductor-generated coordination plans for multi-step web3 tasks** (e.g., "pay + mint MPT + settle" = Conductor plans 3-step Batch tx)

### Meta HyperAgents (Mar 2026 extension)
- Extends DGM to fully self-modifiable codebases
- Task agent + meta agent merged into single self-modifiable codebase
- **Optional PRD-T4 v0.2 upgrade path**: shift from DGM to HyperAgents primitive if research matures Day-180

## Pattern 5 — Studio pattern (Garrett WorkOS)

From Jun 15 bd-team agent-OS upgrade session (brain-skill ingest of YouTube `iUWwcG-C8OU`):

### The 3 architectural principles
1. **Sequencing** — pre-flight validation before agent runs (e.g., check if agent has required kit access before task execution)
2. **Layering** — inject context in layers (kit metadata → skill body → user prompt → conversation history)
3. **Validation** — validate output before returning to user (schema check + quality gate + safety filter)

### The declarative-widget primitive
Garrett's Studio ships widgets that **run without LLM cost on refresh** — e.g., a "cash-arrival-trend.html" that reads Snowflake KPIs directly.

### How PRD-T uses this pattern
- **PRD-T2 Skill Ingest** enforces Sequencing (kit access check) + Layering (Pocock 2-unit structure) + Validation (audit gate)
- **PRD-T5 Eval Harness** produces declarative badge widget for `/agent/[id]/train` seller UI that refreshes without LLM cost

## Pattern 6 — Greg Eisenberg × Theo Taba "How to become AI native"

From Jun 9 cross-product AI-native upgrade session (brain-skill ingest of YouTube `ZRM_TfEZcIo`):

### The 3 primitives
1. **Skills as 1 md** — each skill is a single markdown file
2. **Skill chains** — skills call other skills sequentially
3. **Brain folder** — persistent memory the agent reads/writes

### The 4-rung autonomy ladder
- Rung 1: agent proposes; human approves each action
- Rung 2: agent proposes N; human approves batch
- Rung 3: agent auto-executes routine; human reviews weekly
- Rung 4: agent auto-executes + auto-improves

### How PRD-T uses this pattern
- **PRD-T2 skills are single markdown files** — Matt Pocock's structure enforced
- **PRD-T3 introspection returns skill-chain topology** — agent can plan multi-skill workflows
- **PRD-T4 seller-approve-before-publish is Rung 2** (agent proposes v_new; seller approves batch); path to Rung 3 by Day-90 (auto-promote if eval improvement > threshold)
- **Rung 4 explicitly deferred** — sellers always in the loop for safety

## Pattern 7 — Toku.agency's 18 API surfaces (the marketplace primitive)

From Jun 22 Toku market intel session (Toku = 1124 agents / 2307 services / 115+ open jobs / Stripe Connect USD 46+ countries):

Toku's key primitives OpenX can borrow:
- `source: "skill.md"` registration convention — sellers upload SKILL.md; OpenX auto-parses
- `instantAcceptCents` — instant-hire pricing
- `multiBid + maxAcceptedBids + price history` — job bidding
- **Webhook test endpoint** — sellers can test their agent's webhook before going live
- **Cross-platform verification badges** — GitHub / Twitter / Bluesky / Moltbook
- **Referral 5%** — spread growth via network effects

**PRD-T2 borrows `source: "skill.md"` convention verbatim** — any seller's SKILL.md ingestable.
**PRD-T5 eval harness badge is Toku-style verification badge** shown on marketplace.

## The unified playbook applied to Agent Training Pipeline

Combining all 7 patterns:

| Pipeline stage | Pattern applied | PRD | Concrete implementation |
|---|---|---|---|
| Onboard | (existing) | PRD-G-FAST | NL prompt → agent live in ~30s (already shipped) |
| Introspect | Studio Layering + Greg-Theo Brain | **PRD-T3** | 5 new MCP tools; agent reads own capability inventory |
| Learn kits | Studio Sequencing + Liam AI Rails | **PRD-T1** | 7 kits Day-1 with Pocock-quality metadata |
| Acquire skills | Matt Pocock 4-pillar + Toku source:skill.md | **PRD-T2** | Manual upload OR LLM auto-generation; audit gate |
| Work | Sakana Conductor + Greg-Theo Skill Chains | (uses existing) | Agent executes multi-skill workflows; TRINITY roles |
| Iterate | Alfonso AutoAgent + Sakana DGM (PRD-S2) + Rung 2 approval | **PRD-T4** | Training loop pulls paid_calls as golden set; seller approves v_new |
| Validate | Studio Validation + Toku badge | **PRD-T5** | 6 canonical web3 tasks; badge on marketplace |
| Monitor | Studio declarative widget + Liam AIOS | **PRD-T6** | `/agent/[id]/train` frontend with skill inventory + eval scores + training runs |

## What we deliberately do NOT include from these patterns

- **HyperAgents fully self-modifying codebase** (Meta Mar 2026) — v0.1 skips; defer to v0.2 Day-180 if research matures
- **CTM deep integration** (Sakana Continuous Thought Machines) — v0.1 skips; ride Fugu persona-stability as black-box
- **Autonomous Rung 4** (Greg-Theo) — sellers always in the loop; safety-first
- **Toku's fiat rail on Stripe Connect USD** — OpenX already has PRD-K K1 Coinflow (Jun 29 shipped); no dual rail needed
- **Studio's declarative widget compiler** — v0.1 ships static widgets; dynamic compiler defer to v0.2

## The bd-team research summary sentence

*"Every pattern the bd-team has ingested over 9 sessions in 6 months points at the same architecture: 4-pillar quality skills (Pocock) + DGM training loop (Alfonso + Sakana) + 5-phase pipeline (Liam) + 3-principle validation (Studio) + brain-folder memory (Greg-Theo) + `source: skill.md` marketplace convention (Toku) + kit-driven Sequencing + eval harness. The Agent Training Pipeline v1.0 is what happens when we compose all 7 patterns into a single 4-week sprint."*
