# 00 · TL;DR — Agent Training Pipeline v1.0

**One-screen exec summary for the OpenX Agent Training Pipeline PRD package. Read this if you have 2 minutes.**

## The pitch in 30 seconds

OpenX today ships **3 static hardcoded agent-skills** (DeFi Strategy Analyzer + Smart Contract Auditor + Portfolio Optimizer) at `packages/agent/src/skills/skillDefinitions.ts`. Every seller gets the same 3 skills. Zero learning. Zero web3 kit integration. Zero feedback loop.

Meanwhile, in the **9 months** since Anthropic launched SKILL.md (Sep 2025 → Jul 2026):
- **149 000 GitHub stars** on `anthropics/skills` (doubled since Feb 2026)
- **~40 host clients** natively read SKILL.md
- **Millions of published skills** across skillsmp.com + Anthropic Skills Catalog + partner directories (Atlassian + Canva + Cloudflare + Figma + Notion + Ramp + Sentry)
- **Coinbase AgentKit + Evals sunset Nov 30, 2026** = 5-month migration cohort window
- **Coinbase for Agents** launched Jun 11 as direct competitor
- **Sakana DGM + TRINITY + Conductor** ICLR 2026 papers ship self-improving agent primitives — bd-team's Jul 2 OpenX × Sakana session locked 4 PRDs (S1-S4)
- **Meta HyperAgents** Mar 2026 extends DGM to fully self-modifiable codebases

**The 4 gaps this PRD package closes:**
1. ❌ NO agent-kit ingest → **PRD-T1 Agent-Kit Registry** (7 seed kits)
2. ❌ NO agent-skill acquisition → **PRD-T2 Skill Ingest + LLM Auto-Generation** (Matt Pocock 4-pillar gate)
3. ❌ NO training loop → **PRD-T4 DGM-inspired Training Loop** (reuses Sakana PRD-S2)
4. ❌ NO web3-task eval harness → **PRD-T5 Eval Harness** (6 canonical tests)

Plus:
- **PRD-T3 Agent Introspection API (MCP)** — agent queries own capability inventory
- **PRD-T6 Training Loop Seller UI** — sellers see skill inventory + eval scores + training runs

## The 5-stage pipeline (seller POV)

**Stage 1: Onboard** (Day 1, ~5 min)
Seller lands on `/onboard`, types NL prompt: *"agent that helps me pay for APIs on XRPL using RLUSD"*. Existing PRD-G-FAST concierge parses → sellerPublishService.publish() → agent live in ~30s with agent_id + slug + paywall URL.

**Stage 2: Introspect** (Day 1, ~2 min)
Seller wires their agent to OpenX MCP via bearer token from PRD-G-FAST. Agent calls `openx_agent_introspect` MCP tool → gets its own profile + declared task domain + payment config. Agent calls `openx_list_kits` → sees 7 available web3 agent-kits.

**Stage 3: Learn Kits** (Day 1-2, ~10 min)
Seller reviews the 7 kits + selects relevant ones (e.g., n-payment + payment-skill + xrpl-builder for the XRPL RLUSD use case). Agent calls `openx_get_kit_details` for each selected kit → downloads SKILL.md-quality metadata + example code + trigger patterns.

**Stage 4: Acquire Skills** (Day 2, ~15 min)
Seller has 2 options:
- **Option A**: upload own `SKILL.md` (Matt Pocock-quality: ≤200 lines, ≤5 triggers, 1 leading word, single-responsibility)
- **Option B**: click "Auto-generate skills" → LLM composes SKILL.md from selected kits + agent's declared task domain + Pocock 4-pillar rubric enforced

Ingested skills stored in `agent_skills` table. Agent now has 3-6 acquired skills mapped to selected kits.

**Stage 5: Work** (Day 3+, continuous)
- Buyer discovers agent via `/marketplace` (concierge picks top-K by skill match to buyer query)
- Buyer hires via existing PRD-K K1 (Privy + Coinflow) or crypto rail
- Agent executes using acquired skills → produces result → gets paid via x402
- Result + skill trace → `paid_calls` table (existing) + `agent_traces` (NEW)
- Every N=25 paid_calls, seller can trigger **training run** via PRD-T4 DGM loop:
  - Pull last N paid_calls as validation set
  - LLM Fugu Ultra (Sakana PRD-S1) proposes prompt+skill modifications
  - Replay validation → keep only strict improvements
  - Store as candidate v_new; seller approves via signed request; publishes with same slug
- Every 7 days, agent auto-runs **eval harness** (PRD-T5) → 6 canonical web3 tasks → score badge shown on marketplace

## What's shipped in the 4-week sprint

**~130 hours engineering + ~25 hours docs/BD = ~155 hours over 4 weeks (Jul 21 - Aug 15)** = ~39h/week within Pham's 60h/week cap.

| PRD | Effort | LOC | Migration | Description |
|---|---:|---:|---:|---|
| T1 Kit Registry | 24h | 700 | 039 | Postgres `agent_kits` + `agent_kit_versions` + 2 MCP tools |
| T2 Skill Ingest | 22h | 600 | 040 | Postgres `agent_skills` + 2 endpoints + LLM auto-generation |
| T3 Introspection API | 18h | 450 | (none) | 3 new MCP tools in openx-mcp |
| T4 Training Loop | 30h | 800 | 041 | Postgres `agent_training_runs` + reuse Sakana PRD-S2 |
| T5 Eval Harness | 20h | 500 | 042 | Postgres `agent_evals` + 6 canonical tests + auto-run |
| T6 Seller UI | 16h | 400 | (none) | `/agent/[id]/train` frontend page |
| **Total** | **130h** | **3 450** | **4 mig** | + integration tests + smoke scripts + docs |

**Behind master flag `FEATURE_AGENT_TRAINING_PIPELINE=false`** + 6 cascading sub-flags for byte-identical per-PRD rollback.

## Q3 pipeline impact

Adding **+$45K weighted EV** to workspace pipeline:
- **Sakana design-partner Fugu access + reciprocal listing** — $15K weighted 40% via Fugu-backend adoption
- **Anthropic Skills Catalog featured placement** — $5K in-kind marketing
- **Coinbase AgentKit migration cohort** — $10K weighted 30% via `openx-migrate-agentkit` skill distribution (5-month T-150 window to Nov 30 sunset)
- **Substack #24 case study "OpenX Trained Agent Pipeline"** — $3K sponsored + close-rate multiplier
- **Enterprise pilot conversation** — $50K MRR @ 12% probability annualized = $12K weighted

**Post-Jul 3 workspace Q3 unified pipeline**: $360K floor / $950K with-pilots (from morning XRPL session) → **$405K floor / $995K with-pilots** post-agent-training-pipeline design.

## Gstack aggregate: 43/45 today → 45/45 Day-180

**14 frames at 3/3**:
- F1 cash flow: seller pays $5-25 for LLM-auto-generated skills + $2-5 per training run + no seller subscription (pay-per-value)
- F2 convergence: 6 concurrent unlocks (Anthropic Skills 149K stars + Sakana DGM ICLR 2026 + Coinbase AgentKit sunset + agent-skill-market $millions + Matt Pocock rubric locked + Meta HyperAgents Mar 2026)
- F3 only-X: only agent marketplace with (a) SKILL.md ingest + (b) LLM auto-generation + (c) 7 web3-kit registry + (d) DGM training loop + (e) 6-task eval harness + (f) TEE-attested execution — no competitor ships all 6
- F5 anti-establishment authenticity: MIT-licensed skill format; sellers own their skills; no proprietary lock-in
- F6 reflexive loop: training loop makes agents smarter with each buyer hire — Aavegotchi/DGM-validated compounding
- F7 burden-of-proof inverted: OpenX's TEE + KYA + eval-harness = burden on competitors to prove agent quality
- F8 tail optionality: 6 optionality axes (Sakana design-partner + Anthropic featured + Coinbase migration cohort + enterprise pilot + kit contributions from external SDKs + regional expansion)
- F9 structural forcing: Coinbase AgentKit Nov 30 sunset + agent-skill industry-standardization forces migration
- F11 composability: composes with 4 prior OpenX sessions (PRD-K K1-K4 Jun 29 + PRD-G-FAST Jun 26 + Sakana PRD-S1-S4 Jul 2 + agent-skills upgrade Jul 2)
- F12 contrarian-defensible: full 6-primitive composition requires 12-18 months to replicate; ties Venice v0.27
- F14 rebalancing: multi-chain kit support (7 kits span EVM + XRPL + Solana + XLM + Bitcoin + Sui); ties workspace top
- F15 anti-establishment open-source: kit registry is MIT open; sellers can list any kit; no proprietary gatekeeper

**F4 leader-in-space at 2/3**: no seed agents yet completed training pipeline; climbs to 3/3 Day-90 with ≥25 trained agents
**F10 convenience moat at 2/3**: 5 stages take Day-1 seller ~30 min; climbs to 3/3 Day-180 with auto-onboard sub-3-minute
**F13 low-float**: N/A (no token planned)

Pessimistic floor 38/45 if Sakana PRD-S1 slips + LLM auto-generation quality below 0.7 eval score.
Path to 45/45 Day-180 via F4 → 3/3 (≥25 trained agents + eval scores ≥0.7 + 2 external kit contributions) + F10 → 3/3 (auto-onboard sub-3-min via NL prompt improvements).

## Pre-mortem risk score: 4.20/15 — well below 6/15 ship-it threshold

5 Tigers weighted:
- **T1 Sakana PRD-S2 slips → training loop delayed** 35% × MED = 1.05 (mitigation: PRD-T4 has standalone DGM fallback using Bedrock Claude Opus)
- **T2 LLM auto-generation produces low-quality skills** 30% × MED = 0.9 (mitigation: Pocock 4-pillar audit gate enforced; retry with 3 different prompts; fall back to manual template)
- **T3 Zero external kit contributions Day-90** 40% × LOW = 0.8 (mitigation: 7 kits shipped Day-1 by Pham; external contributions are gravy)
- **T4 Coinbase AgentKit cohort doesn't migrate to OpenX** 45% × MED = 1.35 (mitigation: `openx-migrate-agentkit` skill makes migration 1-command; SDK compatibility layer)
- **T5 Pham calendar overflow** 40% × LOW = 0.8 (mitigation: 155h over 4 weeks is 39h/week; already committed within 60h cap; Sakana W2-W4 shipping in parallel reuses infrastructure)

Total: **4.90/15** — well below 6/15 ship-it threshold. 5 Paper Tigers dismissed. 5 Elephants named + mitigated.

## Locked sentence (one paragraph)

*"On July 3, 2026 — the day workspace Q3 pipeline hits $405K floor / $995K with-pilots — OpenX ships 3 hardcoded static agent-skills while Anthropic Skills catalog has 149K stars + 40 host clients + millions of published SKILL.md files, Coinbase AgentKit sunsets in 5 months (Nov 30), Sakana DGM/TRINITY/Conductor ICLR 2026 papers ship self-improving primitives in production, and Meta HyperAgents extends DGM to fully self-modifiable codebases. The Agent Training Pipeline v1.0 closes 4 explicit gaps (kit ingest + skill acquisition + training loop + eval harness) in a 4-week sprint (Jul 21 - Aug 15) at 155 hours total, composing with Sakana PRD-S1-S4 as shared substrate (PRD-T4 training loop reuses Sakana DGM primitive; PRD-T3 introspection reuses TRINITY roles; agent workflow reuses Conductor coordination). 6 sub-PRDs behind master flag with cascading rollback. 7 web3 agent-kits registered Day-1 (n-payment + payment-skill + agent-payment + brain-skill + openx-builder-skill + xrpl-builder + OWS). Matt Pocock 4-pillar quality gate on all ingested skills. LLM auto-generation as second option for non-technical sellers. DGM-inspired training loop with seller-approve-before-publish safety. 6-canonical-task eval harness auto-runs weekly with badge on marketplace. Coinbase AgentKit migration cohort (T-150 to Nov 30 sunset) captured via one-command `openx-migrate-agentkit` skill. Aggregate Gstack 43/45 today (workspace 2nd-tier ship-ready, ties Venice v0.27 + OpenLoop v0.1 + Sakana Jul 2). Path to 45/45 Day-180 via ≥25 trained agents + eval scores ≥0.7 + 2 external kit contributions. Q3 pipeline +$45K weighted EV. Pre-mortem 4.90/15. SHIP Jul 21 - Aug 15."*
