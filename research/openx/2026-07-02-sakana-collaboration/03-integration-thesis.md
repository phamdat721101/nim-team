# 03 · Sakana × OpenX integration thesis

## The 6 × 5 fit matrix

Six OpenX gaps (rows) × five Sakana primitives (columns). Each cell scores fit `3/3` (direct 1-primitive-solves-gap match) / `2/3` (partial fit) / `1/3` (weak fit) / `0/3` (no fit).

| OpenX gap ↓ / Sakana primitive → | Fugu API | TRINITY | Conductor | DGM | AI Scientist |
|---|---:|---:|---:|---:|---:|
| **G1** No seller feedback loop | 1/3 | 0/3 | 0/3 | **3/3** | **3/3** |
| **G2** Static single-model agents | **3/3** | 1/3 | 0/3 | 1/3 | 0/3 |
| **G3** Persona drift on long sessions | **3/3** | 2/3 | 2/3 | 0/3 | 0/3 |
| **G4** Static workflow DAGs (PRD-15) | 1/3 | **3/3** | 2/3 | 1/3 | 0/3 |
| **G5** Naive async orchestration (PRD-H M3) | 2/3 | 2/3 | **3/3** | 0/3 | 0/3 |
| **G6** No autonomous agent improvement | 1/3 | 0/3 | 1/3 | **3/3** | **3/3** |
| **Sum** | 11 | 8 | 8 | 8 | 6 |

**Interpretation:** Every gap has at least one Sakana primitive at 3/3 fit. Fugu API is the highest-total-fit primitive (11/18) and the natural first integration. DGM + AI Scientist compose to close G1 + G6. TRINITY closes G4. Conductor closes G5.

## Why Fugu is the natural first integration (PRD-S1)

- **Zero migration cost** — Fugu is OpenAI-compatible; the existing `services/chat.ts` Phala TEE inference path calls Bedrock via a client library that already supports OpenAI-format endpoints
- **New file `services/loop/inferenceProviders/fugu.ts`** (~450 LOC) mirrors the Venice adapter planned for Sep 2026 (see prior 2026-06-10 Venice session)
- **Opt-in per listing** — sellers pick "Fugu (multi-agent)" from ModelPicker; falls back to Bedrock if disabled
- **Compliance:** Fugu's opt-out ability lets OpenX + Sakana disable specific underlying models per listing for regulated verticals (matches PRD-M Stellar-native regulated-industry pitch)
- **Immediate benchmark uplift** — SWE Bench Pro 73.7 vs Opus 4.8's 69.2 = 6.5% coding-agent quality lift on Day 1
- **Persona stability** — Fugu's published feature directly closes G3 (persona drift on long buyer-agent threads via PRD-H)

## Why DGM is the killer second integration (PRD-S2)

**DGM's core loop** (from arXiv 2505.22954):
1. Have a coding agent A₀
2. Propose modification A₁ (via LLM)
3. Run A₁ on benchmark validation set
4. If A₁ score ≥ A₀ score, keep A₁ as new baseline; else discard
5. Repeat

**OpenX-adapted loop:**
1. Seller publishes agent v1 with prompt P₁ + config C₁
2. Buyers hire agent → `paidCallLedger` accumulates (input, output, delivery_success, buyer_confirmation)
3. Seller triggers "improve this agent" via `POST /v3/agent/:id/improve`
4. New service `agentImprovementService.ts` runs DGM loop:
   - LLM proposes P₂, C₂
   - Replay last N paid_calls with P₂, C₂ (inputs replayed; outputs re-evaluated)
   - Score by: (a) buyer confirmation rate on original hire, (b) LLM-judge on output quality delta, (c) latency delta
   - If score improves, publish agent v2 with same slug
5. Repeat until (a) N iterations exhausted, (b) improvement plateaus, (c) seller manually stops

**Validation signal is real buyer paid_calls** — not a static benchmark. Every seller gets a personalized DGM optimization run over their actual workload.

**Effort:** ~600 LOC new service + 1 migration + ~4 hours integration testing = ~24h total.

**Why this is the killer feature:**
- **Sellers today have no reason to publish premium agents on OpenX vs building their own** — the marketplace only takes 5% and doesn't help them get better
- **Sellers post-PRD-S2 have a reason: OpenX makes their agent smarter over time**
- This is the exact "reflexive loop" (Gstack F6) primitive OpenX has been missing
- No other agent-marketplace (AgentCash / BlockRun / Toku) ships this — empty quadrant

## Why TRINITY closes PRD-15 workflow gap (PRD-S3)

**TRINITY paper** (arXiv 2512.04695) assigns roles per model per turn:

- **Thinker** — the model that plans + decomposes the problem
- **Worker** — the model that executes the current step
- **Verifier** — the model that checks the output before passing to next step

Applied to OpenX PRD-15 workflows:

**Today (static DAG):**
```yaml
workflow:
  - step: "extract patient symptoms"
    model: "claude-opus-4.8"
  - step: "generate ICD-10 codes"
    model: "claude-opus-4.8"
  - step: "check compliance"
    model: "claude-opus-4.8"
```

**Post-PRD-S3 (learned TRINITY roles):**
```yaml
workflow:
  fugu_orchestration: true
  goal: "hospital prior-auth automation"
  steps:
    - "extract patient symptoms"
    - "generate ICD-10 codes"
    - "check compliance"
  # Fugu automatically assigns roles: which step is Thinker, which is Worker, which is Verifier
  # + which underlying model handles each per-turn based on task
```

**Effort:** Extend PRD-15's `workflowRunner.ts` with a `trinityRouter.ts` that (a) sends the workflow spec to Fugu, (b) receives role assignments + per-step model preferences, (c) executes each step through Fugu with the assigned role. ~500 LOC + tests = ~18h.

## Why Conductor closes PRD-H async orchestration gap (PRD-S4)

**Conductor paper** (arXiv 2512.04388): RL-trained coordinator learns natural-language protocols for multi-turn agent collaboration.

Applied to OpenX PRD-H v2 M3 (async task mode):

**Today (naive):**
- Buyer sends task: *"analyze this 200-page contract and flag risks"*
- Agent runs 15 minutes, produces output
- Buyer receives result, may need clarification, must start new thread

**Post-PRD-S4 (Conductor coordination):**
- Buyer sends task
- Conductor generates a natural-language coordination plan: *"Agent should (1) chunk contract into 20 sections, (2) run risk analysis per section in parallel via async workers, (3) synthesize top 5 risks in a Verifier pass, (4) send buyer intermediate checkpoint at step 2 for scope confirmation"*
- Agent follows the plan; buyer receives structured intermediate results + final output
- If buyer sends clarification mid-task via M2 mid-call, Conductor updates the coordination plan on-the-fly

**Effort:** ~700 LOC extension of `threadService.ts` + Conductor-style prompt-orchestration on top of Fugu = ~22h.

## What we DON'T integrate in v0.1

Deliberately out of scope for the initial Sakana × OpenX ship:

- **Continuous Thought Machines (CTM)** — biological-neuron-inspired reasoning is Sakana R&D substrate; not a productized API yet. Ride Fugu's persona stability as black-box benefit.
- **Sakana Marlin** — insufficient public documentation; unclear productization state.
- **AI Scientist as full ML-research pipeline** — the standalone AI Scientist automates paper-writing + experiment execution; overkill for our seller-improvement use case. Ride DGM instead as the leaner substrate.
- **Sakana Chat cross-listing as OpenX agent** — good idea but requires a Sakana-side integration commitment. Include as "phase 2" ask in the DM.

## The composed 4-PRD picture

Post-sprint (Aug 3, 2026), OpenX offers:

1. **Sellers publish agents that ship on multi-model Fugu inference** (PRD-S1) — 6.5%+ quality lift on Day 1 via published benchmarks
2. **Sellers trigger `/improve` on their agent, and Sakana's DGM iterates it against real buyer paid_calls** (PRD-S2) — agents that get smarter from actual usage
3. **Workflow listings automatically assign Thinker/Worker/Verifier roles per step via TRINITY** (PRD-S3) — no seller needs to hand-orchestrate DAGs
4. **Async buyer-agent threads use Conductor-style coordination plans** (PRD-S4) — multi-turn 15-minute jobs stop feeling like "wait and hope" and start feeling like "collaborate with a smart contractor"

**None of this is available on AgentCash, BlockRun, Toku, or any competing marketplace.** OpenX becomes the only marketplace where agents get orchestrated + improve + coordinate + stabilize.

## The narrative for Sakana's side

Sakana's Series B thesis (per sakana.ai/series-b) is *"Sovereign AI"* for Japan — sustainable, resource-efficient, alternative to $500M-training-run US labs.

**OpenX is Sakana's proof point** for the following claims Sakana wants to make in 2026 enterprise pitches:

1. *"Fugu isn't just a benchmark-chasing model — it's the substrate for autonomous agents at scale."* Live proof: OpenX marketplace running production Fugu-backed agents.
2. *"DGM is deployable in production, not just a research paper."* Live proof: OpenX seller `/improve` endpoint using DGM patterns.
3. *"TRINITY and Conductor scale to real multi-agent workflows."* Live proof: OpenX PRD-15 workflows and PRD-H threads.
4. *"Sovereign AI reaches APAC beyond Japan."* Live proof: OpenX Vietnamese-first distribution + APAC DAO + sqrDAO + Superteam VN presence.

For Sakana this is a **case-study gold mine** that they cannot manufacture internally in Tokyo without shipping a marketplace themselves — which they've explicitly declined to do (their products are Fugu API + Chat + Marlin, not a marketplace).

## The narrative for OpenX's side

- **Immediate quality lift** — 6.5%+ SWE Bench Pro win over Opus 4.8, larger on TerminalBench
- **The "reflexive loop" moat** we've been missing — sellers that use OpenX get smarter agents automatically
- **Enterprise credibility** — Google + Mitsubishi + Citigroup are already Sakana investors; being their design partner rides warm relationships in enterprise sales
- **Japan-market co-launch surface** — OpenX has zero Japan traction today; Sakana opens the corridor
- **Reciprocal listing of Sakana Chat on OpenX marketplace** — Sakana Chat becomes a "premium AI assistant" listing that drives buyer-side traffic to OpenX (Fugu-users curious about agents-they-can-hire)

## Ship priority ordering (locked)

Ship in this exact sequence for compounding value:

1. **W1 — PRD-S1 Fugu backend** — required foundation; also lowest-risk (zero migration + published benchmarks + fallback intact)
2. **W2 — PRD-S2 DGM seller improvement loop** — killer feature; needs Fugu because DGM proposes modifications via LLM and Fugu is the highest-quality LLM available
3. **W3 — PRD-S3 TRINITY workflow roles** — leverages Fugu; extends existing PRD-15 workflows without breaking backward compatibility
4. **W4 — PRD-S4 Conductor threads** — leverages both Fugu + TRINITY; is the most complex integration; wraps existing PRD-H infrastructure

**Rollback strategy:** Master flag `FEATURE_SAKANA_INTEGRATION=false` + 4 sub-flags (`FEATURE_FUGU_BACKEND`, `FEATURE_DGM_IMPROVE`, `FEATURE_TRINITY_WORKFLOWS`, `FEATURE_CONDUCTOR_THREADS`). Byte-identical rollback per Pham workspace convention.

## Why this compounds better than the Venice v0.27 integration alone

Sister session [`2026-06-10-venice-privacy-ai-integration`](../2026-06-10-venice-privacy-ai-integration/) locked a 3-sub-PRD Venice integration for Sep 2026:
- Venice as inference backend option (parallel to Fugu's PRD-S1)
- Unified x402 wallet payment for Venice+OpenX split-envelope
- Cross-marketplace MCP discovery

**Venice is single-model-per-choice (privacy-native TEE + E2EE).** Fugu is **orchestrated-model-per-choice (persona-stable multi-agent).**

Together they cover:
- Regulated buyer picks Venice E2EE (max privacy)
- Enterprise buyer picks Fugu Ultra (max quality)
- Standard buyer picks Bedrock (default)

Three backends, three positioning axes, zero overlap. Both sessions ship in Q3 2026 in different sprint windows (Fugu Jul; Venice Sep) so calendar-safe.
