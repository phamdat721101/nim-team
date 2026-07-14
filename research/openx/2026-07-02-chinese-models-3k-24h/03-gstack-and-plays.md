# 03 · Gstack 15-frame analysis + 5 candidate plays

## §1 Gstack 15-frame scoring on the Chinese-model × OpenX × 24h axis

Applying Garry Tan's 15-frame Gstack playbook (from the 2026-06-03 workspace analysis).

| # | Frame | Score | Rationale |
|---|---|---:|---|
| **F1** | Cash flow > narrative | **3/3** | 3 lighthouse agents priced $0.03-$0.04/query on Chinese models yield 80-93% margin. Substack #24 + 8 DMs + tip jar all convert directly to cash. EV math weighted $2,800. This is the highest-confidence F1 score of any recent play. |
| **F2** | Convergence — multiple signals in same window | **3/3** | 10 independent datapoints in 48 hours (Coinbase switch + Reuters + Forbes + Business Standard + TechRepublic + practitioner testimony + OpenRouter 45% share + 5 model benchmarks) all confirming Chinese-model dominance. Highest convergence density of any current workspace play. |
| **F3** | Asymmetric only-X | **3/3** | OpenX is the ONLY agent marketplace shipping TEE-attestation + x402 USDC + Chinese-model tier + n-payment SDK Vietnamese-first APAC distribution simultaneously. Toku, AgentCash, BlockRun, Anthropic Skills Catalog, Circle Marketplace, Coinbase App Store all ship 1 tier only. |
| **F4** | Leader in growing space | **2/3** | Pre-cohort — Pham is first-mover on Chinese-model routing for cryptographic-rail agent marketplace. Climbs to 3/3 by Day-30 if ≥5 sellers adopt the skill + at least 1 of the 3 lighthouse agents drives ≥20 paid buyers in 14d. |
| **F5** | Anti-establishment authenticity | **3/3** | The play is explicitly anti-Bedrock-Claude-monopoly + anti-vendor-lock-in + anti-US-export-restriction. YouTube author's framing (*"The government says I can't use this. Says who?"*) maps directly onto sovereign-AI + Vietnamese-DevRel-first positioning we already ship. |
| **F6** | Reflexive loop | **3/3** | Every Chinese-model routing call generates a data point back into cost-optimization telemetry. Sellers see their cost curve drop 5-40x → publish more agents at Chinese-model tier → buyers discover more affordable agents → paid_calls compound → more skills install `openx-cn-inference-skill` → Substack #24 SEO compounds. |
| **F7** | Burden-of-proof inverted | **3/3** | Coinbase-switched-Jun-30 is the burden-of-proof-inverting datapoint. Any enterprise buyer asking *"why Chinese models?"* now must answer *"why not, when Coinbase and Fortune 500 already did?"* This is the exact inversion Reuters + Business Standard Jul 1-2 both name. |
| **F8** | Tail optionality | **3/3** | Same MIT skill + same OpenRouter routing enables: (a) OpenX × Sakana Fugu Ultra as premium tier, (b) OpenX × Bedrock Claude as US-fallback tier, (c) OpenX × Chinese models as budget tier, (d) OpenX × on-prem hardware (video author's $24K hardware anecdote) as sovereign tier, (e) OpenX × Venice E2EE as privacy tier. 5 tail options unlocked by one 4-hour ship. |
| **F9** | Structural forcing function | **3/3** | (1) Coinbase Jun 30 switch + (2) Anthropic export-ban Jun 12 → Jun 30 lift + (3) OpenClaw Bootcamp Stage 1 LIVE Jun 29 (Metis co-org with GOAT Network) + (4) Sakana Fugu Jun 22 launch = 4 institutional forcing functions in 20 days pushing enterprise to task-tiered inference. |
| **F10** | Convenience moat | **3/3** | `npx github:phamdat721701/openx-cn-inference-skill setup` drops SKILL.md into 8 host agents in 60 seconds. `openx_cn_route()` MCP tool auto-picks the model — seller doesn't need to know DeepSeek vs Kimi vs GLM. `openx_cn_publish_agent()` calls existing OpenX endpoint in ~30s. Zero learning curve. |
| **F11** | Composability | **3/3** | Composes with (1) OpenX PRD-G-FAST concierge onboard (shipped Jun 26), (2) PRD-K K2 credit pool (Jun 29), (3) PRD-H v2 async threads (Jun 26), (4) Sakana PRD-S1 Fugu adapter (Jul 7-13 sprint), (5) HyperMove Sprint 2 Fugu demo (Jul 8-14), (6) n-payment v0.30 marketplace federator (Jul 1-Sep 21). |
| **F12** | Contrarian-defensible | **3/3** | Structural moat = TEE-attestation + x402 USDC + Chinese-model routing + n-payment SDK + Vietnamese-DevRel-first APAC. Any single component is forkable, but the full composition requires 3-6 months to replicate. Toku/AgentCash/BlockRun would need to add cryptographic rail; Anthropic Skills Catalog would need to add stablecoin settlement; Coinbase App Store would need to add TEE. |
| **F13** | Low-float | **n/a** | No token. Skip. |
| **F14** | Rebalancing | **3/3** | Adds APAC-cost-optimized tier to existing US-frontier (Bedrock Claude) + Japan-sovereign (Sakana Fugu) tiers. 3-tier portfolio balance vs current 1-tier-only. |
| **F15** | Anti-establishment open-source | **2/3** | MIT license + npx installer + 8-host distribution = strong OSS positioning. But competitors can fork the skill in ~7-14 days once we ship. Climbs to 3/3 if we establish canonical positioning via Substack #24 + retweets from Anthropic Skills + Cursor MCP + Kiro DevRel. |

## §2 Aggregate score

**12 frames at 3/3 · 2 frames at 2/3 · F13 n/a · Total = 41/45**

**Workspace ship-ready.** Ties with:
- 2026-06-27 second-brain → openx-memory-skill (41/45) — same 24h play pattern
- 2026-06-28 openx-builder-skill (41/45) — same 24h play pattern
- 2026-06-22 first-100-active-users (41/45)

Beats:
- 2026-06-24 Stabled Up #38 stablecoin play (44/45 — but on cross-product axis, not OpenX-specific)
- 2026-06-14 lighter-1000-usd-24h (~38/45)

**Pessimistic ceiling 37/45** if F4 misses (fewer than 5 sellers Day-30) AND F15 gets forked (competing skill emerges within 14 days). Even pessimistic case = workspace ship-ready.

**Optimistic ceiling 45/45 by Day-90** if F4 → 3/3 (≥25 sellers publish agents via skill) + F15 → 3/3 (canonical positioning via ≥3 external OSS retweets + Anthropic Skills Catalog feature).

## §3 5 candidate plays scored

Before locking, brainstormed 5 candidate plays and Gstack-scored each. Locked = highest F-score with lowest execution risk.

### Play A — `openx-cn-inference-skill` v0.1 (MIT Anthropic Agent Skill wrapping OpenRouter routing)

- **Description**: 8-host installable skill (Claude Code + Cursor + Codex + Kiro + Gemini + OpenCode + Hermes + Factory), 3 MCP tools (`openx_cn_route` + `openx_cn_cost_estimate` + `openx_cn_publish_agent`), auto-picks DeepSeek/Kimi/GLM/Qwen by task type, calls existing OpenX `POST /v3/concierge/onboard` for seller flow, n-payment x402 USDC for buyer payment.
- **Effort**: ~4h engineering + ~9h distribution = ~13h Pham time
- **Gstack**: **41/45 (LOCKED anchor A1)**
- **Cash lever**: 3 lighthouse agents seeded on live OpenX marketplace + Substack #24 + 8 DMs + tip jar
- **Risk**: Low — no OpenX core code changes, byte-identical rollback via skill uninstall

### Play B — Direct OpenX core PRD (add `services/loop/inferenceProviders/chinese-models.ts` to OpenX repo, integrated deployment)

- **Description**: Ship native Chinese-model provider inside OpenX core services directory. Add per-agent + per-listing `preferred_model_backend` metadata. Update `chat.ts` inference resolution to check Chinese-model preference before Bedrock fallback. Deploy to live OpenX API.
- **Effort**: ~20h engineering + Chinese-model API key setup + testing + Bedrock fallback integration + prod deploy
- **Gstack**: 37/45 (F1 3/3 · F10 2/3 more friction · F14 2/3 fewer tiers)
- **Cash lever**: Same as Play A but requires OpenX core change + longer ship window
- **Risk**: HIGH — requires OpenX core code change + prod deploy + potential regression on `chat.ts` used by 22 services
- **Verdict**: Reject for 24h play. Ships as PRD-S5 in Sakana W3 sprint (Jul 21-27) if Play A validates demand.

### Play C — Enterprise-only paid Chinese-model concierge (not a skill, direct consulting engagement)

- **Description**: Skip the skill; go directly to 2-3 Fortune 500 sales conversations pitching "Chinese-model migration audit for your agentic pipeline" as $10K-25K consulting engagement.
- **Effort**: ~30h sales pipeline + delivery
- **Gstack**: 32/45 (F1 3/3 short-term but F4 2/3 no cohort + F10 1/3 not convenient + F11 2/3 not composable + F15 1/3 not OSS)
- **Cash lever**: 1 enterprise close = $10-25K immediately
- **Risk**: HIGH — enterprise sales cycles are 30-90 days; unlikely to close within 24h; single point of failure
- **Verdict**: Reject for 24h. Ship as fast-follow B after Play A validates.

### Play D — Paid Anthropic Skills Catalog listing (`openx-cn-inference-skill Pro` at $9/mo)

- **Description**: Same skill as Play A but paid via Anthropic Skills Catalog subscription ($9/mo per user). Recurring revenue model.
- **Effort**: ~4h same as Play A + Anthropic Skills submission process ~8h
- **Gstack**: 34/45 (F1 3/3 recurring but F10 2/3 friction of paid + F15 1/3 not free OSS)
- **Cash lever**: 100 subscribers Day-30 × $9 = $900/mo — but 24h target requires immediate cash
- **Risk**: MED — Anthropic Skills approval + payment integration adds delay; no 24h cash upside
- **Verdict**: Reject for 24h. Consider as Day-30 monetization overlay on top of Play A.

### Play E — Direct Fortune 500 pitch deck + emailed cold outreach (not a skill, sales-only)

- **Description**: Draft a "Chinese-Model Migration Audit for Fortune 500" 10-slide deck + send 20 cold emails to CIOs/CTOs
- **Effort**: ~10h deck + ~8h outreach = ~18h Pham time
- **Gstack**: 28/45 (F1 3/3 potential + F10 1/3 zero convenience + F11 1/3 not composable + F15 1/3 not OSS + F4 1/3 not leader in space)
- **Cash lever**: Same as Play C
- **Risk**: HIGH — same as Play C plus no engineering asset to compound
- **Verdict**: Reject.

## §4 Locked stacked sequence

**Play A ships alone in 24h.** Plays B, C, D, E ship as follow-ons if Play A validates.

**No parallel execution attempted** — Pham time bandwidth is 13-14h effective in the 24h window (family + sleep constraints); Play A alone consumes that budget. Play B (~20h engineering) would require 2 more days minimum.

## §5 Success criteria mapping

**Must-ship gate at H+4:00** (5/5 criteria required to continue distribution phase):

1. Repo public at github.com/phamdat721701/openx-cn-inference-skill
2. `npx github:phamdat721701/openx-cn-inference-skill setup` installer works end-to-end on macOS + Ubuntu
3. Skill validates against 3 test cases (1 per lighthouse agent: en-vi-translator + code-refactor + long-context-analyst)
4. At least 1 successful OpenRouter API call to GLM-5.2 with observable cost logged
5. At least 1 Chinese-model lighthouse agent live on OpenX marketplace at `https://openx.so/agent/<slug>` with public `curl` example that returns 200 OK

If 5/5 → proceed with H+4 to H+13 distribution phase (Substack #24 + DMs + tip jar).
If 4/5 → publish Substack with WIP pin + defer 1 lighthouse agent to Day-2.
If 3/5 → alpha-release the skill + skip Substack + reschedule to Sat Jul 4.
If ≤2/5 → freeze the ship, write 1-page retro, redirect Pham time to prior Sakana + Stellar + GOAT dailies + Sunday Substack #17 refresh.

## §6 The single-line decision

**Ship Play A.** 41/45 Gstack, 4h engineering + 9h distribution = 13h total, 5-of-5 must-ship gate at H+4, weighted EV $2,800, 60-65% probability clearing $3K target. Even pessimistic case (37/45 + $500 floor cash) ships 7 durable assets (MIT skill compound Q3 installs + Substack #24 SEO surface + 3 lighthouse agents supply-seed + 8 DMs relationship seeds + tip jar Sprint 1 lighthouse for HyperMove + workspace playbook + bilingual Vietnamese-DevRel content).
