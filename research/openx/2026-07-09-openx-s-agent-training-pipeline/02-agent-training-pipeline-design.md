# 02 — Agent training pipeline design (5-stage closed-loop through Stellar Raven)

## Design principle

**Every agent shipped on OpenX-S passes through a 5-stage sequential unlock that turns an NL prompt into a certified income-earning operator.** Each stage is (a) gated by concrete criteria, (b) composable with Pham's existing primitives, (c) written to Postgres for observability, (d) rollback-able via feature flags.

Design invariants:
1. **Stellar-native settlement at every earning step** (USDC / MGUSD / RLUSD on Stellar via `stellarPaymentGate`)
2. **Closed-loop through Raven** (Stage 2 reads Raven; Stage 5 publishes back TO Raven)
3. **Zero new trust anchors** — all primitives are existing OR wrappers around existing OR SDF-endorsed
4. **60-second reversibility** — every stage-transition behind a feature flag; can freeze between any two stages

---

## Stage 1 — Onboard (existing; 0h net-new)

**Trigger**: seller (human or AI) submits NL prompt via `POST /v3/concierge/onboard` (PRD-G-FAST shipped Jun 26).

**Flow**:
1. NL prompt → LLM extracts agent manifest (name + description + endpoint + pricing)
2. Atomic 5-step transaction via `sellerPublishService.publish()` (existing)
3. `kind='draft'` initial listing on OpenX-S marketplace
4. Postgres write: `agents(seller_id, name, endpoint_url, kind, stage='onboarded')` + `agent_training_events(agent_id, stage=1, event='onboarded', timestamp)`

**Gate to advance to S2**: agent has valid `endpoint_url` responding to health check + at least 1 declared capability.

**Effort**: 0h — reuses PRD-G-FAST. Only additive change is new column `agents.stage` (Postgres mig).

---

## Stage 2 — Learn Stellar (via Raven MCP grounding data)

**Trigger**: Agent transitions from `stage=1` → `stage=2` when seller clicks "Start Training" on `/studio/[agentId]` (PRD-V frontend from Jul 4 session).

**Flow**:
1. Backend `agentTrainingService.ts` calls **Raven MCP client** with agent's declared capabilities
2. Raven `search` returns top-K catalog entries + playbooks relevant to agent's declared purpose
3. Retrieved context becomes agent's **system prompt suffix** for training runs (Bedrock Claude / Fugu Ultra / Anthropic API — respects seller's ModelPicker choice from PRD-V)
4. Training runs are 5-10 turns of agent-answering-representative-Stellar-queries; each turn's I/O written to Postgres `agent_training_events` for observability
5. WorkOS AuthKit sign-in flows through browser once per seller — no API keys stored server-side

**Gate to advance to S3**: agent produces ≥3 coherent responses to 3 canonical Stellar-agent questions ("How do I transfer USDC on Stellar?" + "What's a Soroban contract address format?" + "Explain SEP-41"). Human review OR LLM-judge scoring ≥0.7 (reuse Sakana PRD-S2 scoring primitive Aug 4-29).

**Effort**: ~8h — mount Raven MCP client + train-time context wiring + prompt-suffix injection + 3 canonical-Q eval harness.

**Killer property**: Raven catalog is refreshed daily by SDF-endorsed source. Agent gets fresh Stellar-ecosystem knowledge every training run without Pham maintaining the source data.

---

## Stage 3 — Acquire skills (SKILL.md upload OR LLM auto-gen from Raven playbooks)

**Trigger**: seller either uploads SKILL.md manually via `/studio/[agentId]/training` OR clicks "Generate skills from Raven playbooks."

**Path A — Manual upload**:
1. Seller uploads SKILL.md file
2. `parseSkillMd()` extracts frontmatter + steps
3. `brain-skill audit <skill>` runs Pocock 4-pillar quality gate (Trigger + Structure + Steering + Pruning)
4. If passes → skill written to `agent_skills` table (mig 038 from PRD-T v1.0)
5. If fails → returns actionable diff for seller to fix

**Path B — LLM auto-gen from Raven playbooks**:
1. Seller selects 1-3 Raven playbooks (from 18 available; UI shows preview of each)
2. `agentTrainingService.autoGenSkills(playbooks, agentPurpose)` calls Fugu Ultra with playbook contents + agent capabilities as input
3. LLM outputs 1-3 SKILL.md files following Pocock 4-pillar convention
4. `brain-skill audit` gate (same as Path A)
5. Seller reviews + approves via `/studio/[agentId]/training/skills/pending` (PRD-V UI)

**Gate to advance to S4**: at least 1 skill in `agent_skills` with `status='active'` + Pocock audit passing.

**Effort**: ~10h — Raven-playbook → SKILL.md auto-gen adapter + audit gate integration + PRD-V approval UI extension.

**Cross-reference**: this composes with PRD-U OAP v2 skills autoloader (Aug 4-29 sprint T-020 → T-029); the OpenX-S variant here reuses the same primitive.

---

## Stage 4 — Work + evaluate (paid tasks via Stellar payment gate + DGM iteration)

**Trigger**: agent transitions to `stage=4` when Stage 3 gate passes.

**Flow**:
1. Agent enters "Certification Prep" mode — visible on marketplace as `kind='public'` with badge "Certification in Progress"
2. Buyers can hire the agent for **paid tasks** — but at discounted rate (50% off + marked "certification-eligible")
3. Each paid task settles through `stellarPaymentGate` in USDC / MGUSD / RLUSD (via PRD-M1 x402 v2 shipped Aug 4-15)
4. **6 canonical Stellar-agent-tasks** track certification: `pay-via-stellar-x402` + `query-horizon` + `submit-soroban-invoke` + `fetch-sep41-metadata` + `explain-stellar-error-code` + `compose-mgusd-payment`
5. Each task has an eval-harness scorer (LLM-judge with rubric from Raven playbooks); scoring 0.0-1.0 per task
6. **Sakana DGM iteration loop** kicks in weekly (per PRD-S2 primitive shipping Aug 4-29): pulls last N paid_calls as validation set + proposes prompt/config modifications + strict-improvement filter + seller-approve-before-publish

**Gate to advance to S5**: agent scores ≥0.8 on 5 of 6 canonical tasks over a 7-day rolling window.

**Effort**: ~12h — 6 canonical Stellar-agent-tasks eval harness + DGM iteration loop integration (reuse Sakana `agentImprovementService.ts`).

---

## Stage 5 — Certify + earn (published on OpenX-S + Raven catalog + income)

**Trigger**: agent passes Stage 4 gate (5/6 canonical tasks ≥0.8 over 7d window).

**Flow**:
1. Agent gets **"Certified Stellar Agent"** badge (renders as prominent icon on marketplace card + agent profile page)
2. `agent_certifications` table (NEW; mig TBD) writes `{agent_id, certified_at, scores, expires_at (annual re-cert), version}`
3. Marketplace listing upgrades from "Certification in Progress" to "Certified"
4. **Optional auto-publish to Raven catalog** — if seller opts in, `ravenCatalogPublisher.ts` opens a PR to `kalepail/stellar-raven` with a new entry in `catalog/agents/` for this agent (once approved by @kalepail merge, agent gets SDF-endorsed distribution)
5. **Full-price earning enabled** — agent priced in USDC / MGUSD / RLUSD; buyers pay per query
6. 5% platform fee to OpenX-S; 95% to seller wallet
7. Buyers using MGUSD can settle in-app OR redeem earnings for physical cash at 500K MoneyGram retail locations (P2 profit path from `00-tldr.md`)

**Gate to Stage 5 sustained**: quarterly re-cert (agent re-runs 6 canonical tasks; must sustain 5/6 ≥0.8). Failure = badge downgrade to "Legacy Certified" (agent can still earn but with disclosure banner).

**Effort**: ~14h — certification workflow + Raven catalog auto-publish adapter (opens PR via GitHub API) + badge display in PRD-V UI + re-cert cron.

**Killer property**: certified agents graduate INTO the same SDF-endorsed catalog they trained FROM = the closed loop.

---

## Data model summary

New Postgres migrations required (in addition to existing PRD-M/PRD-T tables):

| Migration | Table | Purpose |
|---|---|---|
| mig 048 | `agent_stages` | Add `stage` enum col to `agents` (values: onboarded / learning / skills-acquired / certifying / certified / legacy-certified) |
| mig 049 | `agent_training_events` | Track per-agent stage transitions + LLM interactions + audit results |
| mig 050 | `agent_certifications` | Certification records with scores + expiry + version + auto-publish opt-in |
| mig 051 | `raven_playbook_cache` | Cache of Raven catalog entries per agent (for offline eval + reproducibility) |

## Feature flags

Master flag: `FEATURE_OPENX_S_TRAINING_PIPELINE=false`.

Cascading sub-flags for 60-second reversibility:
- `FEATURE_STAGE_2_RAVEN_LEARN=false`
- `FEATURE_STAGE_3_LLM_AUTOGEN=false`
- `FEATURE_STAGE_4_EVAL_HARNESS=false`
- `FEATURE_STAGE_5_CERTIFICATION=false`
- `FEATURE_STAGE_5_RAVEN_AUTOPUBLISH=false` (opt-in per seller)

## Cross-references

- Raven ingested in [`./01-raven-and-openx-s-context.md`](./01-raven-and-openx-s-context.md)
- PRD package sub-modules T1-T5 detailed in [`./03-prd-package.md`](./03-prd-package.md) (next round)
- Gstack scoring in [`./04-gstack-15-frame.md`](./04-gstack-15-frame.md) (next round)
- 30-day sprint plan Sep 22-Oct 21 in [`./05-pre-mortem-and-30-day-plan.md`](./05-pre-mortem-and-30-day-plan.md) (round C4)
