# 05 · Locked PRDs — 4 sub-PRDs for OpenX × Sakana integration

## Master feature flag

All 4 sub-PRDs ship behind `FEATURE_SAKANA_INTEGRATION=false` at the environment level, plus 4 cascading sub-flags for byte-identical rollback:

- `FEATURE_FUGU_BACKEND` (S1)
- `FEATURE_DGM_IMPROVE` (S2)
- `FEATURE_TRINITY_WORKFLOWS` (S3)
- `FEATURE_CONDUCTOR_THREADS` (S4)

Deployment order: S1 → S2 → S3 → S4 (each week ships one, master flag flips from `false` to `true` only when all 4 sub-flags are individually green in staging soak).

---

## PRD-S1 — Sakana Fugu as opt-in inference backend

**Owner:** OpenX API team
**Effort:** ~16h (2-day sprint)
**Sprint window:** W1 — Mon Jul 7 to Sun Jul 13, 2026
**Rollback flag:** `FEATURE_FUGU_BACKEND=false`

### What it ships

1. **New file: `packages/api/src/services/loop/inferenceProviders/fugu.ts`** (~450 LOC)
   - OpenAI-compatible client pointed at Fugu endpoint (via env `FUGU_API_KEY` + `FUGU_API_BASE=https://console.sakana.ai/v1`)
   - Streaming SSE support (Fugu supports streaming per Q1 tier)
   - Timeout: 120s for Fugu, 300s for Fugu Ultra
   - Fallback: on any 5xx or timeout, retry-once then fall through to Bedrock

2. **Extends `packages/api/src/services/chat.ts`** to route through `fugu.ts` when the agent's `inference_backend` column is `fugu` or `fugu-ultra` (mig 037 adds the column)

3. **Migration: `packages/shared/migrations/037_agent_inference_backend.sql`**
   ```sql
   ALTER TABLE agents ADD COLUMN inference_backend TEXT NOT NULL DEFAULT 'bedrock';
   -- Valid values: 'bedrock' | 'fugu' | 'fugu-ultra' | 'venice-tee' | 'venice-e2ee'
   CREATE INDEX idx_agents_inference_backend ON agents (inference_backend);
   ```

4. **Frontend addition:** ModelPicker component in seller-publish wizard adds "Fugu (multi-agent)" and "Fugu Ultra (max quality)" options with tooltip explaining persona-stability benefit.

5. **Cost passthrough:** Fugu tokens billed 1:1 to seller from platform. Platform 5% take + Fugu token cost passed through as buyer paid_call fee. Buyer sees breakdown: base fee + fugu inference cost.

### Acceptance criteria

- [ ] `POST /v3/agents/publish` accepts `inference_backend: 'fugu'` (validated against enum)
- [ ] Existing seller with `inference_backend: 'bedrock'` sees zero behavior change
- [ ] Buyer hires Fugu-backed agent → response streams cleanly with same PoW/receipt path
- [ ] Fugu 500 error triggers fallback to Bedrock within 30s
- [ ] Latency comparison: p50 < 8s for Fugu, p50 < 15s for Fugu Ultra
- [ ] Smoke test passes on staging with 5 seed agents (one per model backend)
- [ ] Cost reporting per paid_call shows Fugu tokens correctly

### Cross-product coordination

- Coordinates with Venice v0.27 (Sep 2026 sprint) — both use identical adapter pattern; Venice ships as 4th backend option
- Coordinates with PRD-M OpenX-S — Fugu opt-out for regulated-EU-adjacent listings

---

## PRD-S2 — DGM-inspired seller agent improvement loop

**Owner:** OpenX AI research team (Pham)
**Effort:** ~24h (3-day sprint)
**Sprint window:** W2 — Mon Jul 14 to Sun Jul 20, 2026
**Rollback flag:** `FEATURE_DGM_IMPROVE=false`

### What it ships

1. **New service: `packages/api/src/services/agentImprovementService.ts`** (~600 LOC)

   Core DGM loop:
   ```
   input: agent_id, iteration_budget: int, min_paid_calls: int (default 20)
   
   Step 1: Fetch last N paid_calls for agent_id from paidCallLedger
   Step 2: Extract validation set = (input, expected_output_features, buyer_confirmation, delivery_success)
   Step 3: Baseline score S₀ = mean(current_agent_scores_over_validation_set)
   
   For iter in 1..iteration_budget:
       Step 4: LLM (Fugu Ultra) proposes modified prompt P_iter, config C_iter
       Step 5: Replay validation_set with P_iter, C_iter
       Step 6: Score S_iter = mean(new_agent_scores)
       Step 7: If S_iter > S_best:
           S_best = S_iter
           Best_P, Best_C = P_iter, C_iter
       Step 8: If plateau (5 iters no improvement): break
   
   Step 9: If S_best > S₀ + delta_threshold (default 0.05):
       Create agent v_new with Best_P, Best_C
       Return new_agent_id, improvement_summary
   Else:
       Return None, "no improvement found"
   ```

2. **Migration: `packages/shared/migrations/038_agent_improvement.sql`**
   ```sql
   CREATE TABLE agent_improvement_runs (
     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
     agent_id UUID NOT NULL REFERENCES agents(id),
     seller_id UUID NOT NULL REFERENCES sellers(id),
     baseline_score NUMERIC(5,4) NOT NULL,
     final_score NUMERIC(5,4),
     iterations_run INTEGER NOT NULL DEFAULT 0,
     validation_set_size INTEGER NOT NULL,
     status TEXT NOT NULL DEFAULT 'running', -- running / success / no_improvement / failed
     new_agent_id UUID REFERENCES agents(id),
     started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
     completed_at TIMESTAMPTZ,
     error_message TEXT
   );
   CREATE INDEX idx_agent_improvement_runs_seller ON agent_improvement_runs (seller_id, started_at DESC);
   CREATE INDEX idx_agent_improvement_runs_agent ON agent_improvement_runs (agent_id, started_at DESC);
   ```

3. **New route: `POST /v3/agent/:id/improve`** in `packages/api/src/routes/v3.ts`
   - Auth: seller-owned agent only
   - Rate-limit: 1 run/hour/seller (DGM is expensive; ~10-20 Fugu Ultra calls per run)
   - Async: returns `run_id`; seller polls `GET /v3/agent/improvement/:run_id` for status
   - Callback: `notifyService.ts` sends completion notification per PRD-K K3

4. **Frontend addition:** Seller dashboard `/seller/agents/:id` gets "Improve this agent" button; results shown as before-after comparison card + one-click "Publish v2" or "Discard"

### Acceptance criteria

- [ ] Seller with ≥ 20 paid_calls can trigger improve; seller with < 20 gets a clear "insufficient data" message
- [ ] DGM loop completes within 15 minutes for iteration_budget=10 and validation_set=20
- [ ] LLM scoring correlates with real buyer_confirmation ≥ 0.7 Pearson correlation over 100 test cases
- [ ] Fee model: seller pays Fugu Ultra costs directly (billed against seller's OpenX credit balance); no platform take on improve runs (marketing incentive)
- [ ] Rollback: if seller doesn't approve v2 within 24 hours, agent v_new is soft-deleted
- [ ] Smoke test with 3 lighthouse seed agents; measurable improvement on 2 of 3

### The magic quote for the pitch

> *"Ship an agent. Let buyers use it. Click 'Improve'. Come back in 15 minutes to a smarter version — validated against every paid_call your agent has run so far."*

---

## PRD-S3 — TRINITY workflow role assignment

**Owner:** OpenX workflow team
**Effort:** ~18h (2.5-day sprint)
**Sprint window:** W3 — Mon Jul 21 to Sun Jul 27, 2026
**Rollback flag:** `FEATURE_TRINITY_WORKFLOWS=false`

### What it ships

1. **New file: `packages/api/src/services/trinityRouter.ts`** (~500 LOC)

   Extends `workflowRunner.ts` PRD-15 DAG:
   - Reads workflow manifest with new optional field `fugu_orchestration: true`
   - Sends workflow spec + step list to Fugu Ultra with TRINITY prompt template
   - Receives per-step assignment: `{ step_id, role: 'thinker'|'worker'|'verifier', model_preference: 'gpt-5.5'|'opus-4.8'|... }`
   - Executes each step through Fugu with the assigned role prefix

2. **Migration: `packages/shared/migrations/039_workflow_trinity.sql`**
   ```sql
   ALTER TABLE workflows ADD COLUMN fugu_orchestration BOOLEAN NOT NULL DEFAULT false;
   ALTER TABLE workflow_step_executions ADD COLUMN trinity_role TEXT; -- 'thinker' / 'worker' / 'verifier' / NULL
   ALTER TABLE workflow_step_executions ADD COLUMN model_used TEXT; -- audit trail
   ```

3. **Prompt template for TRINITY dispatch** (embedded in `trinityRouter.ts`):
   ```
   You are the TRINITY orchestrator. Given the following workflow goal and step list:
   
   Goal: {goal}
   Steps: {steps}
   
   Assign each step a role from [thinker, worker, verifier] and a preferred model.
   Return structured JSON matching schema TrinityAssignment[].
   ```

4. **Frontend addition:** Workflow builder in seller-publish wizard offers "Enable TRINITY orchestration (Fugu Ultra required)" checkbox with tooltip

### Acceptance criteria

- [ ] Workflow with `fugu_orchestration: false` runs byte-identical to today
- [ ] Workflow with `fugu_orchestration: true` completes with per-step role assignments logged
- [ ] Verifier role catches at least 1 output error in 100 test workflow runs (validates that Verifier is doing useful work vs no-op)
- [ ] Smoke test with 3 workflow bundles (e.g., "hospital prior-auth", "content pipeline", "code refactor")
- [ ] Full end-to-end latency ≤ 2× baseline (TRINITY orchestration adds inference cost but should not double wall-clock time significantly)

---

## PRD-S4 — Conductor buyer-agent thread coordination

**Owner:** OpenX communication team
**Effort:** ~22h (3-day sprint)
**Sprint window:** W4 — Mon Jul 28 to Fri Aug 1, 2026
**Rollback flag:** `FEATURE_CONDUCTOR_THREADS=false`

### What it ships

1. **Extends `packages/api/src/services/threadService.ts`** with Conductor mode (~700 LOC new)

   For M3 async task mode (from PRD-H v2):
   - Buyer submits task
   - Conductor (Fugu Ultra) generates natural-language coordination plan
   - Plan contains: (a) sub-task decomposition, (b) agent-side coordination messages, (c) buyer-side checkpoint plan
   - Agent executes plan; buyer receives intermediate structured messages via PRD-K K3 notifyService
   - If buyer sends M2 mid-call clarification, Conductor updates plan on-the-fly

2. **Migration: `packages/shared/migrations/040_conductor_threads.sql`**
   ```sql
   ALTER TABLE threads ADD COLUMN conductor_plan JSONB; -- structured coordination plan
   ALTER TABLE thread_messages ADD COLUMN conductor_role TEXT; -- 'buyer'|'agent'|'checkpoint'|'clarification'
   ```

3. **Frontend addition:** Buyer-side thread UI shows Conductor structured checkpoints as timeline (`/jobs/:id/timeline`) instead of plain message list

### Acceptance criteria

- [ ] Async task with Conductor enabled completes with ≥ 3 structured checkpoints
- [ ] Mid-call clarification updates plan without task restart
- [ ] Buyer NPS (self-reported) improves ≥ 15% vs baseline M3 threads (measured over 20 test hires)
- [ ] Smoke test with 5 seed agent tasks (e.g., "analyze 100-page contract", "generate marketing campaign", "audit smart contract")
- [ ] Rollback: disable flag reverts to baseline PRD-H M3 without data loss

---

## Sprint calendar summary

| Week | Sprint window | PRD | Effort | End-of-week ship gate |
|---|---|---|---:|---|
| W1 | Mon Jul 7 — Sun Jul 13 | S1 Fugu backend | 16h | Fugu-backed agent live on staging; 5 seed agents publish successfully |
| W2 | Mon Jul 14 — Sun Jul 20 | S2 DGM seller improvement | 24h | `/improve` endpoint live; 2 of 3 lighthouse agents show measurable improvement |
| W3 | Mon Jul 21 — Sun Jul 27 | S3 TRINITY workflows | 18h | Workflow bundle with TRINITY roles executes cleanly; per-step model audit trail |
| W4 | Mon Jul 28 — Fri Aug 1 | S4 Conductor threads | 22h | Async task with Conductor plan completes; buyer NPS measurable |
| **Total** | **Jul 7 — Aug 1** (26 days) | **4 PRDs** | **80h** | **~3.1h/day** |

### Sundays

Mandatory rest per workspace convention. Total working days: 22 of 26.

### Cross-product dependencies

- **Venice v0.27 (Sep 2026 sprint)** — parallel; both adapters use identical `inferenceProviders/*.ts` pattern; Fugu ships first, Venice follows in Sep
- **PRD-M OpenX-S Stellar-native** — no direct dependency; Fugu adapter is chain-agnostic
- **PRD-L OpenX × Stellar ZK** — no direct dependency
- **HyperMove Sprint 1 (Aug 1)** — parallel launch; Sakana integration announcement can ride HyperMove's Aug 1 momentum

## Day-30 KPIs (verified Aug 1)

| # | Metric | Target |
|---|---|---|
| K1 | Fugu-backed agents published | ≥ 25 |
| K2 | Fugu Ultra Ultra-tier hires | ≥ 100 |
| K3 | DGM `/improve` runs triggered by sellers | ≥ 15 |
| K4 | DGM runs that produce measurable improvement | ≥ 10 |
| K5 | TRINITY-enabled workflow bundles | ≥ 5 |
| K6 | Conductor-mode async threads | ≥ 20 |
| K7 | Buyer NPS delta on Fugu-backed hires vs Bedrock | ≥ +10 points |
| K8 | Sakana response to DM | Reply within 5 business days |
| K9 | Substack #23 published | Wed Aug 5 |
| K10 | Vietnamese tutorial | Fri Aug 7 |

## Day-90 KPIs (target Oct 30)

- Fugu-backed hires ≥ 5 000/month
- DGM `/improve` runs ≥ 200/month with ≥ 60% improvement rate
- ≥ 1 published case study on sakana.ai/blog featuring OpenX
- ≥ 1 reciprocal listing: Sakana Chat on OpenX marketplace
- ≥ 1 Japan-market OpenX pilot signed
- Q3 unified pipeline: +$40K weighted EV (Sakana design-partner status $25K + Japan pilot $15K weighted 30%)
