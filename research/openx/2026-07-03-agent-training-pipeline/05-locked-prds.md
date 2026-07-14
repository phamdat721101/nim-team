# 05 · Locked PRD package — Agent Training Pipeline v1.0

**Master PRD-T + 6 sub-PRDs (T1-T6). Ships Jul 21 - Aug 15 (4-week sprint).**

## Master PRD-T · Agent Training Pipeline v1.0

**Feature flag**: `FEATURE_AGENT_TRAINING_PIPELINE=false` (top-level; cascading rollback)
**Sprint window**: Jul 21 (Mon) → Aug 15 (Fri), 4 weeks
**Total effort**: ~130h engineering + ~25h docs/BD = **155h** (39h/week within Pham 60h/week cap)
**Total LOC**: ~3 450 net new production TypeScript + ~1 000 tests + 4 migrations (039-042 placeholder; resolves at Sakana W1 gate)

### Goal (from user)

*"Seller can onboard agent to OpenX, then agent can connect to integrate with OpenX MCP & Workspace to learn all things about all available web3 agent-kit then upgrade to have agent-skill to use with these agent-kit — so it can work like the training pipeline for agent to open agent to work in web3 tasks."*

### 5-stage pipeline

```
                   ┌────────────────────────────────────────────────────────────┐
                   │                    OpenX Agent Training Pipeline v1.0       │
                   └────────────────────────────────────────────────────────────┘
                                              │
   ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
   │ 1. Onboard   │→ │ 2. Introspect│→ │ 3. Learn kits│→ │ 4. Acquire   │→ │ 5. Work +    │
   │              │  │              │  │              │  │    skills    │  │    Iterate   │
   │ NL prompt →  │  │ Agent reads  │  │ Agent queries│  │ SKILL.md     │  │ Buyer hires  │
   │ conciergeOnb │  │ own profile  │  │ 7 web3 kits  │  │ upload OR    │  │ Feedback loop│
   │ (PRD-G-FAST) │  │ via MCP      │  │ via MCP      │  │ LLM auto-gen │  │ (DGM PRD-T4) │
   │ + credit K1  │  │ (PRD-T3)     │  │ (PRD-T1)     │  │ (PRD-T2)     │  │ + Eval PRD-T5│
   │              │  │              │  │              │  │              │  │ + UI PRD-T6  │
   └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘
        (shipped)         (NEW)              (NEW)              (NEW)              (NEW)
```

### Sub-PRDs

| PRD | Title | Effort | LOC | Flag | Migration |
|---|---|---:|---:|---|---|
| **T1** | Web3 Agent-Kit Registry | 24h | 700 | `FEATURE_AGENT_KIT_REGISTRY` | 039 |
| **T2** | Agent-Skill Ingest & LLM Auto-Generation | 22h | 600 | `FEATURE_AGENT_SKILL_INGEST` | 040 |
| **T3** | Agent Introspection API (MCP) | 18h | 450 | `FEATURE_AGENT_INTROSPECTION_MCP` | none |
| **T4** | Training Loop (DGM-inspired) | 30h | 800 | `FEATURE_AGENT_TRAINING_LOOP` | 041 |
| **T5** | Web3-Task Eval Harness | 20h | 500 | `FEATURE_AGENT_EVAL_HARNESS` | 042 |
| **T6** | Training Loop Seller UI | 16h | 400 | `FEATURE_AGENT_TRAINING_UI` | none |

**Cascading rollback**: any sub-flag flipped false → that PRD's routes return 501; other PRDs unaffected.

---

## PRD-T1 · Web3 Agent-Kit Registry

**Effort**: 24h · **LOC**: ~700 (~450 backend + ~150 tests + ~100 seed data)
**Migration**: 039_agent_kit_registry.sql
**Flag**: `FEATURE_AGENT_KIT_REGISTRY=false`

### Problem
No way for agents to enumerate available web3 kits. Sellers have no way to declare "my agent uses n-payment + xrpl-builder + payment-skill." Buyers have no way to filter agents by kit capability.

### Solution
Server-side catalog of web3 agent-kits with SKILL.md-quality metadata. Postgres-backed. MCP-queryable. 7 seed kits Day-1.

### Schema (`packages/shared/migrations/039_agent_kit_registry.sql`)

```sql
-- Agent-kit registry
CREATE TABLE agent_kits (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug               text NOT NULL UNIQUE,               -- "n-payment", "payment-skill"
  name               text NOT NULL,                       -- "n-payment SDK"
  description        text NOT NULL,
  homepage_url       text,
  license            text NOT NULL DEFAULT 'MIT',
  authors            jsonb NOT NULL DEFAULT '[]'::jsonb,  -- ["pham"]
  
  -- Matt Pocock 4-pillar metadata
  trigger_type       text NOT NULL DEFAULT 'user' CHECK (trigger_type IN ('user', 'model')),
  leading_word       text NOT NULL,                       -- "fetchWithPayment"
  audit_score        numeric(3, 2) DEFAULT 0.0,           -- 0.00 → 1.00
  audit_pillars_pass jsonb NOT NULL DEFAULT '{}'::jsonb,  -- { "trigger": true, "structure": true, ... }
  
  -- Distribution
  npm_package        text,                                -- "@n-payment/sdk"
  github_repo        text,                                -- "phamdat721701/n-payment"
  install_command    text,                                -- "npm install n-payment"
  cost_install       text DEFAULT 'free',                 -- "free" | "$X" | "variable"
  cost_per_use       text DEFAULT 'variable',
  
  -- Registry state
  status             text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'deprecated', 'sunset')),
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_agent_kits_slug ON agent_kits (slug);
CREATE INDEX idx_agent_kits_status ON agent_kits (status);

-- Kit versions
CREATE TABLE agent_kit_versions (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kit_id             uuid NOT NULL REFERENCES agent_kits(id) ON DELETE CASCADE,
  version            text NOT NULL,                       -- "0.29.1"
  release_date       timestamptz NOT NULL,
  skill_md_url       text NOT NULL,                       -- pointer to SKILL.md file (Supabase storage or GitHub raw URL)
  skill_md_lines     integer NOT NULL,                    -- Matt Pocock line count check
  reference_urls     jsonb NOT NULL DEFAULT '[]'::jsonb,  -- context pointers to ./reference/*.md
  changelog          text,
  is_latest          boolean NOT NULL DEFAULT false,
  created_at         timestamptz NOT NULL DEFAULT now(),
  UNIQUE(kit_id, version)
);

CREATE INDEX idx_agent_kit_versions_kit_id ON agent_kit_versions (kit_id);
CREATE INDEX idx_agent_kit_versions_is_latest ON agent_kit_versions (kit_id, is_latest) WHERE is_latest;

-- Kit capabilities (structured for MCP introspection)
CREATE TABLE agent_kit_capabilities (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kit_id             uuid NOT NULL REFERENCES agent_kits(id) ON DELETE CASCADE,
  capability_id      text NOT NULL,                       -- "x402-payment"
  name               text NOT NULL,                       -- "Pay via x402 protocol"
  description        text,
  chains             jsonb NOT NULL DEFAULT '[]'::jsonb,  -- ["base", "arbitrum-sepolia", "xrpl"]
  stablecoins        jsonb NOT NULL DEFAULT '[]'::jsonb,  -- ["USDC", "RLUSD"]
  eval_task_ids      jsonb NOT NULL DEFAULT '[]'::jsonb,  -- links to PRD-T5 eval tasks
  created_at         timestamptz NOT NULL DEFAULT now(),
  UNIQUE(kit_id, capability_id)
);

CREATE INDEX idx_agent_kit_capabilities_kit_id ON agent_kit_capabilities (kit_id);
```

### API surface

```
GET  /v3/kits                                # list all active kits
GET  /v3/kits/:slug                           # kit details + latest version metadata
GET  /v3/kits/:slug/versions                  # version history
GET  /v3/kits/:slug/capabilities              # structured capability list
POST /v3/kits                                 # (admin only) register new kit
PUT  /v3/kits/:slug                           # (admin only) update kit
```

### Seed script
`scripts/seed-agent-kits.ts` registers 7 kits Day-1 with full Pocock-quality metadata + latest version + capabilities.

### Acceptance criteria (PRD-T1)
- [ ] All 7 seed kits present in `agent_kits` table after migration + seed script
- [ ] `GET /v3/kits` returns 7 kits in <200ms P99
- [ ] `GET /v3/kits/n-payment` returns full metadata + 5+ capabilities
- [ ] Each kit's SKILL.md URL resolvable; content <200 lines (Pocock rubric)
- [ ] Audit score ≥ 0.85 for all 7 kits
- [ ] Migration rollback works cleanly (down script)
- [ ] Integration test: register + query + version-bump + capability-list — 5 test cases

---

## PRD-T2 · Agent-Skill Ingest & LLM Auto-Generation

**Effort**: 22h · **LOC**: ~600 (~400 backend + ~200 tests)
**Migration**: 040_agent_skills.sql
**Flag**: `FEATURE_AGENT_SKILL_INGEST=false`

### Problem
Sellers can't upload SKILL.md files. Sellers can't auto-generate skills from selected kits. Every agent gets the same 3 hardcoded skills.

### Solution
2 upload paths:
- **Path A (manual)**: seller uploads `SKILL.md` file → `brain-skill audit` gates → stored in `agent_skills`
- **Path B (LLM auto-generate)**: seller selects kits + declares task domain → LLM Fugu Ultra (with Bedrock Claude fallback) composes SKILL.md → audit gates → stored

Both paths enforce Matt Pocock 4-pillar quality rubric via `brain-skill audit` CLI (shipped in bd-team Jul 2 W1).

### Schema (`packages/shared/migrations/040_agent_skills.sql`)

```sql
-- Agent-skill inventory (per agent, dynamic)
CREATE TABLE agent_skills (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id              uuid NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  slug                  text NOT NULL,                                 -- "en-vi-translate"
  name                  text NOT NULL,
  description           text NOT NULL,
  
  -- SKILL.md content
  skill_md_content      text NOT NULL,                                 -- full SKILL.md text
  skill_md_lines        integer NOT NULL,
  reference_files       jsonb NOT NULL DEFAULT '[]'::jsonb,           -- [{ path, url, lines }]
  
  -- Matt Pocock 4-pillar audit
  audit_score           numeric(3, 2) NOT NULL DEFAULT 0.0,
  audit_trigger_pass    boolean NOT NULL DEFAULT false,
  audit_structure_pass  boolean NOT NULL DEFAULT false,
  audit_steering_pass   boolean NOT NULL DEFAULT false,
  audit_pruning_pass    boolean NOT NULL DEFAULT false,
  audit_last_run        timestamptz,
  
  -- Ingest source
  source_type           text NOT NULL CHECK (source_type IN ('manual', 'llm_auto', 'kit_derived')),
  llm_generation_cost   numeric(10, 4),                                -- $$ if auto-generated
  llm_model_used        text,                                          -- "fugu-ultra" | "claude-3-opus"
  
  -- Trigger config
  trigger_type          text NOT NULL DEFAULT 'user',
  leading_word          text NOT NULL,
  trigger_patterns      jsonb NOT NULL DEFAULT '[]'::jsonb,           -- semantic patterns for auto-detect
  
  -- Lifecycle
  status                text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'archived')),
  created_at            timestamptz NOT NULL DEFAULT now(),
  updated_at            timestamptz NOT NULL DEFAULT now(),
  UNIQUE(agent_id, slug)
);

CREATE INDEX idx_agent_skills_agent_id ON agent_skills (agent_id);
CREATE INDEX idx_agent_skills_status ON agent_skills (agent_id, status);

-- Mapping: which kits does each skill depend on?
CREATE TABLE agent_kit_mappings (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  skill_id           uuid NOT NULL REFERENCES agent_skills(id) ON DELETE CASCADE,
  kit_id             uuid NOT NULL REFERENCES agent_kits(id),
  capability_ids     jsonb NOT NULL DEFAULT '[]'::jsonb,               -- ["x402-payment", "rlusd-multichain"]
  created_at         timestamptz NOT NULL DEFAULT now(),
  UNIQUE(skill_id, kit_id)
);

CREATE INDEX idx_agent_kit_mappings_skill_id ON agent_kit_mappings (skill_id);
CREATE INDEX idx_agent_kit_mappings_kit_id ON agent_kit_mappings (kit_id);
```

### API surface

```
GET  /v3/agents/:id/skills                       # list acquired skills
POST /v3/agents/:id/skills/ingest                # upload SKILL.md (multipart/form-data)
POST /v3/agents/:id/skills/auto-generate         # LLM auto-gen from kit + task domain
GET  /v3/agents/:id/skills/:slug                 # skill details + audit
PUT  /v3/agents/:id/skills/:slug                 # update skill
POST /v3/agents/:id/skills/:slug/audit            # re-run Pocock audit
DELETE /v3/agents/:id/skills/:slug               # archive skill
```

### LLM auto-generation flow (`services/skillGenerationService.ts` ~200 LOC)

Input:
```json
{
  "kit_slugs": ["n-payment", "xrpl-builder"],
  "task_domain": "help me pay for XRPL RLUSD API calls",
  "target_leading_word": "fetchWithPayment"    // optional; LLM derives if not provided
}
```

Process:
1. Fetch full metadata for each selected kit (via PRD-T1)
2. Construct LLM prompt with Matt Pocock 4-pillar rubric + kit metadata + task domain
3. Call Fugu Ultra (Sakana PRD-S1 backend) → fallback Bedrock Claude
4. LLM emits `SKILL.md` following template
5. Run `brain-skill audit` in-process → verify Pocock 4/4 pass
6. If audit fails, retry up to 3 times with delta prompts
7. On success, store in `agent_skills` + create `agent_kit_mappings`
8. Return skill_id + audit_score

Cost: ~$0.30 per auto-generation (Fugu Ultra $5/M input + $30/M output). Seller pays $5-25 depending on complexity.

### Acceptance criteria (PRD-T2)
- [ ] Seller uploads SKILL.md → parsed + audited + stored in <5s
- [ ] LLM auto-generates skill from 2-3 kits in <30s (Fugu Ultra) or <60s (Bedrock fallback)
- [ ] Pocock 4-pillar audit gate blocks non-passing skills
- [ ] Retry logic tries 3 different prompts on audit failure
- [ ] `agent_kit_mappings` populated correctly with capability_ids
- [ ] Migration rollback preserves existing `agents` table
- [ ] Integration test: manual upload + auto-gen + audit-fail retry + kit-mapping — 6 test cases

---

## PRD-T3 · Agent Introspection API (MCP)

**Effort**: 18h · **LOC**: ~450 (~300 sdk + ~100 mcp bin + ~50 tests)
**Migration**: none
**Flag**: `FEATURE_AGENT_INTROSPECTION_MCP=false`

### Problem
Agent doesn't know what skills it has, what kits it can access, or what its own profile is. Without introspection, agent can't plan multi-step tasks or leverage acquired capabilities.

### Solution
5 new MCP tools in `@fhe-ai-context/sdk` `OpenXMcpServer`. Agents call these via stdio bin at `packages/openx-mcp/src/bin.ts` (existing) or HTTP at `api.openx.so/mcp`.

### New MCP tools

**Tool 1**: `openx_agent_introspect`
```
Input: { agent_id: string } (auto-derived from bearer token)
Output: {
  agent_id, slug, name, description,
  task_domain: string,                      // seller-declared
  price_per_query_usdc: string,
  trinity_role: "thinker" | "worker" | "verifier",  // from Sakana PRD-S3
  memory_snapshot: { l1, l2, l3 },          // cognitive memory access
  onboard_permit_status: "active" | "expired",
  created_at
}
```

**Tool 2**: `openx_list_kits`
```
Input: {} (public; no auth needed for read)
Output: {
  kits: [{ slug, name, description, audit_score, ...}]  // 7 kits Day-1
}
```

**Tool 3**: `openx_get_kit_details`
```
Input: { kit_slug: string }
Output: {
  kit: { slug, name, description, ... },
  latest_version: { version, skill_md_url, skill_md_content, ... },
  capabilities: [{ capability_id, chains, stablecoins, ... }]
}
```

**Tool 4**: `openx_list_my_skills`
```
Input: { agent_id } (auto)
Output: {
  skills: [{ slug, name, description, audit_score, source_type, mapped_kits }]
}
```

**Tool 5**: `openx_list_my_kits`
```
Input: { agent_id } (auto)
Output: {
  kits: [{ kit_slug, capability_ids, first_used_at }]   // derived from agent_kit_mappings JOIN
}
```

### Implementation
- Extend `@fhe-ai-context/sdk/src/mcp/OpenXMcpServer.ts` with 5 new tool handlers
- Update `packages/openx-mcp/src/bin.ts` documentation with 5 new tools listed
- HTTP variant available at `api.openx.so/mcp` (Express route `packages/api/src/routes/mcp.ts` — already exists, extend)

### Acceptance criteria (PRD-T3)
- [ ] All 5 MCP tools return correct data for a seed agent with 3 skills + 2 mapped kits
- [ ] `openx_agent_introspect` returns TRINITY role (from Sakana PRD-S3 when live, or defaults to "worker")
- [ ] Bearer token auth works for stdio bin + HTTP variant
- [ ] Tool discovery via `tools/list` MCP method returns 5 new tools + existing tools
- [ ] Integration test: Claude Desktop config points to `npx @openx/mcp` + agent successfully introspects — 5 test cases

---

## PRD-T4 · Training Loop (DGM-inspired)

**Effort**: 30h · **LOC**: ~800 (~500 backend + ~200 tests + ~100 seller UI backend hooks)
**Migration**: 041_agent_training_runs.sql
**Flag**: `FEATURE_AGENT_TRAINING_LOOP=false`

### Problem
Sellers publish agents once. Agents never improve. Buyer feedback (paid_calls satisfaction) is trapped in `paidCallLedger` — never fed back into agent quality.

### Solution
DGM-inspired reflexive loop. Reuses Sakana PRD-S2 `agentImprovementService.ts` primitive. Adds kit-driven skill acquisition semantics on top.

### Schema (`packages/shared/migrations/041_agent_training_runs.sql`)

```sql
-- Training run records
CREATE TABLE agent_training_runs (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id              uuid NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  seller_id             uuid NOT NULL,                                -- who triggered
  
  -- Golden set (validation dataset)
  golden_set_source     text NOT NULL DEFAULT 'paid_calls',
  golden_set_size       integer NOT NULL,                             -- default 25
  golden_set_start_ts   timestamptz NOT NULL,
  golden_set_end_ts     timestamptz NOT NULL,
  
  -- LLM proposer
  proposer_model        text NOT NULL,                                -- "fugu-ultra" | "claude-3-opus"
  proposer_variants     integer NOT NULL DEFAULT 3,                   -- M=3 per DGM spec
  
  -- Cost cap
  cost_cap_usd          numeric(10, 4) NOT NULL DEFAULT 2.0,          -- $2 per Sakana PRD-S2
  cost_actual_usd       numeric(10, 4),
  
  -- Run status
  status                text NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending', 'running', 'proposed', 'approved', 'rejected', 'applied', 'failed')
  ),
  candidate_version_id  uuid,                                         -- points to v_new draft in agents
  approval_signature    text,                                         -- seller EIP-712 signature
  
  -- Results
  eval_delta            jsonb NOT NULL DEFAULT '{}'::jsonb,           -- { "task1": +0.15, "task2": -0.02, ... }
  strict_improvement    boolean,                                       -- true if ALL metrics >= baseline
  
  created_at            timestamptz NOT NULL DEFAULT now(),
  approved_at           timestamptz,
  applied_at            timestamptz
);

CREATE INDEX idx_agent_training_runs_agent_id ON agent_training_runs (agent_id, created_at DESC);
CREATE INDEX idx_agent_training_runs_status ON agent_training_runs (status);

-- Per-skill deltas (what the LLM proposed to change)
CREATE TABLE agent_training_deltas (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  training_run_id       uuid NOT NULL REFERENCES agent_training_runs(id) ON DELETE CASCADE,
  skill_id              uuid NOT NULL REFERENCES agent_skills(id),
  delta_type            text NOT NULL CHECK (delta_type IN ('prompt_change', 'trigger_change', 'reference_add', 'skill_add', 'skill_remove')),
  delta_content_before  text,
  delta_content_after   text,
  eval_impact           numeric(4, 3),                                -- estimated impact score
  applied               boolean NOT NULL DEFAULT false,
  created_at            timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_agent_training_deltas_run_id ON agent_training_deltas (training_run_id);
```

### API surface

```
POST /v3/agents/:id/train                        # trigger training run (async job)
GET  /v3/agents/:id/train/:runId                 # get run status
GET  /v3/agents/:id/train                        # list past training runs
POST /v3/agents/:id/train/:runId/approve         # seller approves v_new (EIP-712 signed)
POST /v3/agents/:id/train/:runId/reject          # seller rejects; run archived
GET  /v3/agents/:id/train/:runId/deltas          # per-skill delta list
```

### DGM loop implementation (`services/agentTrainingService.ts` ~350 LOC)

1. **Pull golden set** — last N=25 `paid_calls` for agent_id + join `agents.chat_output` for reference outputs
2. **Baseline eval** — run PRD-T5 eval harness against agent's current skills → baseline scores
3. **Propose variants** — LLM Fugu Ultra proposes M=3 skill+prompt modifications per skill
4. **Branch-per-hypothesis** — for each variant, create temp copy of agent's skill inventory
5. **Validate each variant** — replay golden set queries against each variant → measure output similarity + eval scores
6. **Keep only strict improvements** — variant qualifies if ALL eval metrics ≥ baseline AND at least one > baseline + threshold (0.05)
7. **Seller approval queue** — candidate v_new + delta list stored; seller notified via `notifyService`
8. **Apply on approval** — on EIP-712 signature verify, promote v_new to active; archive old v as fallback

Reuses Sakana PRD-S2 `agentImprovementService.ts` for steps 3-6; wraps with kit-driven skill acquisition context (PRD-T2 skill inventory + PRD-T1 kit metadata inform the LLM proposer).

### Cost cap enforcement
- Fugu Ultra: ~$0.30 per proposer call × M=3 variants × N=25 golden set = ~$22.50 raw LLM cost
- **Cap $2 per training run** enforced via Bedrock retry-with-cheaper-model fallback if Fugu Ultra usage exceeds cap
- Seller sees cost estimate before triggering

### Acceptance criteria (PRD-T4)
- [ ] Training run pulls last 25 paid_calls as golden set
- [ ] LLM proposes 3 variants per skill in <90s
- [ ] Baseline eval runs against current skills; variants evaluated in parallel
- [ ] Strict-improvement filter keeps only candidates with all metrics ≥ baseline
- [ ] Seller-approval flow: signed request required; approval promotes v_new
- [ ] Cost cap enforced; run fails cleanly at $2 spend
- [ ] Fallback to Bedrock Claude Opus if Fugu Ultra unavailable
- [ ] Integration test: full DGM loop with mock paid_calls → seller approves → v_new active — 4 test cases

---

## PRD-T5 · Web3-Task Eval Harness

**Effort**: 20h · **LOC**: ~500 (~350 backend + ~150 tests)
**Migration**: 042_agent_evals.sql
**Flag**: `FEATURE_AGENT_EVAL_HARNESS=false`

### Problem
No way to test if an agent can actually perform web3 tasks. Sellers claim quality without proof. Buyers can't compare agents.

### Solution
6 canonical web3 task tests. Each task executes against a Devnet + Sepolia fixture set. Auto-runs weekly for every agent. Score persisted; badge shown on marketplace.

### Schema (`packages/shared/migrations/042_agent_evals.sql`)

```sql
-- Canonical eval task definitions (seeded once)
CREATE TABLE agent_eval_tasks (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug                  text NOT NULL UNIQUE,                         -- "pay-x402" | "mint-mpt" | ...
  name                  text NOT NULL,
  description           text NOT NULL,
  kits_required         jsonb NOT NULL DEFAULT '[]'::jsonb,           -- ["n-payment"]
  expected_duration_ms  integer NOT NULL,
  passing_criterion     text NOT NULL,                                -- description
  fixture_setup         jsonb NOT NULL,                               -- test env config
  status                text NOT NULL DEFAULT 'active',
  created_at            timestamptz NOT NULL DEFAULT now()
);

-- 6 seed tasks pre-populated via migration:
--  1. pay-x402
--  2. mint-mpt
--  3. transfer-usdc
--  4. query-xrpl
--  5. fetch-rlusd-balance
--  6. call-paidtool

-- Per-agent eval run
CREATE TABLE agent_eval_runs (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id              uuid NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  task_id               uuid NOT NULL REFERENCES agent_eval_tasks(id),
  
  -- Run details
  triggered_by          text NOT NULL CHECK (triggered_by IN ('auto', 'seller', 'training_loop')),
  status                text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'passed', 'failed', 'timeout')),
  score                 numeric(4, 3),                                -- 0.000-1.000
  duration_ms           integer,
  error_message         text,
  
  -- Trace
  input_prompt          text,
  agent_output          text,
  chain_tx_hash         text,                                         -- on-chain proof for tasks that produce tx
  
  ran_at                timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_agent_eval_runs_agent_id ON agent_eval_runs (agent_id, ran_at DESC);
CREATE INDEX idx_agent_eval_runs_task_id ON agent_eval_runs (task_id);

-- Aggregate score per agent (rolling 7-day + all-time)
CREATE TABLE agent_eval_scores (
  agent_id              uuid PRIMARY KEY REFERENCES agents(id) ON DELETE CASCADE,
  score_7d              numeric(4, 3) NOT NULL DEFAULT 0.0,           -- weighted avg last 7d
  score_all_time        numeric(4, 3) NOT NULL DEFAULT 0.0,
  tasks_passed          integer NOT NULL DEFAULT 0,
  tasks_failed          integer NOT NULL DEFAULT 0,
  last_run_at           timestamptz,
  badge_earned          boolean NOT NULL DEFAULT false,               -- 5/6 tasks pass in 7d window
  updated_at            timestamptz NOT NULL DEFAULT now()
);
```

### The 6 canonical tasks (seeded via migration)

| Task slug | Kit(s) required | Expected duration | Passing criterion |
|---|---|---:|---|
| `pay-x402` | n-payment | 2s | HTTP 200 + payment tx hash returned |
| `mint-mpt` | xrpl-builder + n-payment | 5s | MPTokenIssuanceID returned + on-chain confirmation |
| `transfer-usdc` | payment-skill + OWS | 3s | Transfer confirmed on Base or Arbitrum-Sepolia |
| `query-xrpl` | xrpl-builder | 1s | XRPL account_info returned |
| `fetch-rlusd-balance` | n-payment | 4s | 6-chain RLUSD balances returned |
| `call-paidtool` | agent-payment | 2s | Tool result returned + payment processed |

### Auto-run scheduler
- Every 7 days, cron job runs eval harness for every active agent
- Runs happen against Devnet/Sepolia (free fixtures) → no seller cost
- Scores rolled up into `agent_eval_scores`; badge earned if 5/6 pass

### API surface

```
GET  /v3/eval-tasks                              # list 6 canonical tasks
POST /v3/agents/:id/eval                         # trigger manual eval run
GET  /v3/agents/:id/eval/history                 # last N runs
GET  /v3/agents/:id/eval/score                   # current aggregate score + badge status
```

### Acceptance criteria (PRD-T5)
- [ ] All 6 eval tasks seeded on migration
- [ ] Manual trigger runs all 6 tasks in <30s wall-clock
- [ ] Each task returns pass/fail + score + chain_tx_hash (where applicable)
- [ ] Aggregate score computed correctly (weighted 7d avg)
- [ ] Badge earned at 5/6 pass in 7d window
- [ ] Auto-run cron works weekly
- [ ] Integration test: 6-task eval run against seed agent — 6 test cases (one per task)

---

## PRD-T6 · Training Loop Seller UI

**Effort**: 16h · **LOC**: ~400 (~300 tsx frontend + ~50 hooks + ~50 tests)
**Migration**: none
**Flag**: `FEATURE_AGENT_TRAINING_UI=false`

### Problem
Sellers can't see their agent's skill inventory + kit access + eval scores + training run history in one place. No approval UI for training deltas.

### Solution
New route `/agent/[id]/train` (extends existing `/agent/[id]/*` pattern from PRD-E).

### Frontend structure

```
packages/frontend/src/app/agent/[id]/train/
├── page.tsx                     # main train page (server component)
├── loading.tsx
├── error.tsx
└── _components/
    ├── SkillInventory.tsx       # list acquired skills + Pocock audit scores
    ├── KitAccess.tsx            # 7 kits with checkboxes for what agent uses
    ├── EvalHarness.tsx          # 6-task badge + 7d score + trigger button
    ├── TrainingHistory.tsx      # past 10 training runs + status pills
    ├── TrainingRunDetail.tsx    # single-run view: deltas + eval impact + approve/reject
    └── CostEstimator.tsx        # LLM auto-gen $$ + training run $$
```

### Layout (single-page tabs)

```
┌─────────────────────────────────────────────────────────────────────────┐
│  Agent Name — Train                                             [Publish]│
│                                                                          │
│  ⚡ Skill Inventory (3)     🧩 Kit Access (2/7)     ⭐ Eval Score 4.2/5 │
│  ─────────────────────     ─────────────────────    ────────────────── │
│  en-vi-translate          ✅ n-payment              Badge: ✅ 5/6 tasks│
│    Audit: 0.94             ✅ xrpl-builder            Last: 2h ago      │
│  xrpl-rlusd-balance                                                     │
│    Audit: 0.88             ⬜ payment-skill                             │
│  n-payment-sdk-helper      ⬜ agent-payment                             │
│    Audit: 0.92             ⬜ brain-skill                               │
│                            ⬜ openx-builder-skill                       │
│                            ⬜ OWS                                       │
│                                                                          │
│  [+ Add Skill]  [+ Enable Kit]     [🎓 Start Training Run]              │
│                                                                          │
│  📈 Training History (7 runs)                                            │
│  ─────────────────────────────                                          │
│  #7  ✅ Applied  +0.15 eval  · 2 days ago                              │
│  #6  ⏸  Rejected  -0.02 eval · 5 days ago                              │
│  ...                                                                     │
└─────────────────────────────────────────────────────────────────────────┘
```

### Training run detail modal (approve/reject flow)

```
┌─────────────────────────────────────────────────────────┐
│  Training Run #8 — Ready for review                     │
│  Cost: $1.85 (of $2.00 cap)                             │
│                                                          │
│  Eval Delta:                                             │
│  • pay-x402: 0.85 → 0.92 (+0.07) ✅                     │
│  • mint-mpt: 0.72 → 0.78 (+0.06) ✅                     │
│  • transfer-usdc: 0.90 → 0.90 (0.00)                    │
│  • query-xrpl: 0.95 → 0.95 (0.00)                       │
│  • fetch-rlusd: 0.68 → 0.75 (+0.07) ✅                  │
│  • call-paidtool: 0.88 → 0.88 (0.00)                    │
│                                                          │
│  Skill Deltas (2):                                       │
│  1. xrpl-rlusd-balance prompt refined                   │
│     [View diff]                                          │
│  2. n-payment-sdk-helper added Batch primitive          │
│     [View diff]                                          │
│                                                          │
│  [Reject]                              [Approve & Sign]  │
└─────────────────────────────────────────────────────────┘
```

### Acceptance criteria (PRD-T6)
- [ ] `/agent/[id]/train` page renders skill inventory + kit access + eval score
- [ ] "Start Training Run" button triggers PRD-T4 flow with cost estimate
- [ ] Training run detail modal shows delta diff + eval impact
- [ ] Approve button prompts EIP-712 signature → PRD-T4 apply
- [ ] Reject archives run + notifies seller
- [ ] Auto-refresh training history every 30s
- [ ] Integration test: full seller flow render + approve + reject — 3 test cases

---

## Master ship-gate criteria (Fri Aug 15)

5-of-7 must be green to flip production flag:
1. All 6 sub-PRDs deployed on staging + integration tests passing
2. ≥3 seed web3 kits (n-payment + payment-skill + agent-payment) registered
3. ≥1 seller successfully published agent with auto-generated skills
4. Eval harness runs 6 canonical tasks against seed agent + returns score
5. Training loop completes 1 full DGM iteration with measurable improvement (delta ≥0.1 on any eval metric)
6. Master flag flips cleanly; byte-identical rollback verified
7. Substack #24 draft ready for Aug 27 publish

**Decision rule**: 5-7 green → flip prod; 3-4 → fix critical + delay 1 week; 0-2 → freeze + retro.

## Post-ship (Aug 15 → Sep 15)

Week 5 (Aug 18-22): staging soak; monitor 3-5 seed agents through full pipeline
Week 6 (Aug 25-29): production flip Wed Aug 27; Substack #24 publish
Week 7 (Sep 1-5): 8 outbound DMs (Anthropic Skills team + Sakana David Ha + 6 Coinbase AgentKit migration cohort founders)
Week 8 (Sep 8-12): Day-30 KPI review; kit registry public beta

## Day-30 KPIs (Sun Sep 14)

- ≥ 5 seed agents completed full pipeline (Stage 1 → Stage 5)
- ≥ 20 auto-generated skills passing Pocock audit
- ≥ 10 training runs completed (5 approved + 5 rejected accepted)
- ≥ 3 external sellers publish skills
- Eval harness 5/6 pass rate on ≥ 3 seed agents
- Aggregate audit score ≥ 0.85 for all registered skills
- Substack #24 ≥ 1500 views

## Day-90 KPIs (Sun Nov 15)

- ≥ 25 trained agents on marketplace
- ≥ 3 external kit contributions (thirdweb Nebula OR MoonPay OR LangChain crypto)
- ≥ 1 Anthropic Skills Catalog acceptance (partner directory)
- ≥ 1 Coinbase AgentKit migration completed via `openx-migrate-agentkit`
- ≥ 100 auto-generated skills
- ≥ 50 training runs
- Aggregate eval score ≥ 0.70 for trained agents
- Q3 pipeline +$45K weighted EV realized
- 1 enterprise pilot conversation in discovery ($25-100K MRR range)
