# 01-source-code-context.md — Jul 4 source-grounded re-scan

## Delta since Jul 3 morning ship

The Jul 3 morning session shipped **PRD-T v1.0 Agent Training Pipeline lean MVP** (`docs/prd/PRD-T-agent-training-pipeline.md`). Concrete state verified today (Sat Jul 4, 2026 10:03 VN):

### Migrations (packages/shared/migrations/)

Latest: **`039_agent_kits_and_skills.sql`** (Jul 3 08:39) — 5 idempotent tables:

| Table | Purpose |
|---|---|
| `agent_kits` | Kit registry with Pocock 4-pillar audit score + metadata |
| `agent_kit_versions` | Version history per kit, `is_latest` unique partial index |
| `agent_kit_capabilities` | Structured capabilities (chains + stablecoins + eval task ids) |
| `agent_skills` | Per-agent SKILL.md inventory (Matt Pocock-audited) |
| `agent_kit_mappings` | Skill → kit(s) dependency edges with capability id list |

Rollback: `039_down.sql` drops in reverse-FK order.

**39 migrations total** (up from 38 on Jul 1 with `038_linked_wallets.sql`).

### Services (packages/api/src/services/)

25 services; new since Jul 1:

- **`agentTrainingService.ts`** (Jul 3, 18.3KB) — 6-method class implementing PRD-T:
  - `listKits()` → `AgentKit[]`
  - `getKitBySlug(slug)` → `AgentKitDetail`
  - `listAgentSkills(agentId)` → `AgentSkill[]`
  - `uploadAgentSkill(agentId, ownerAddress, payload)` → parses YAML frontmatter with `js-yaml`, runs 4-pillar audit, upserts inside a transaction
  - `archiveAgentSkill(agentId, ownerAddress, slug)` → soft-delete, owner-only
  - `introspectAgent(agentId)` → bundled agent + kits + skills view

### Routes (packages/api/src/routes/)

**6 new REST endpoints added to `v3.ts`** (gated by `FEATURE_AGENT_TRAINING_PIPELINE=true`):

| Method | Path | Auth |
|---|---|---|
| GET | `/v3/kits` | public |
| GET | `/v3/kits/:slug` | public |
| GET | `/v3/agents/:id/skills` | public |
| POST | `/v3/agents/:id/skills` | `x-wallet-address` owner |
| DELETE | `/v3/agents/:id/skills/:slug` | `x-wallet-address` owner |
| GET | `/v3/agents/:id/introspect` | public |

### MCP tools (packages/openx-mcp + packages/sdk)

**11 total** (6 existing + 5 new from PRD-T):
- Existing: `openx_search_agents` · `openx_call_agent` · `openx_get_agent_details` · `openx_message_agent` · `openx_ingest_skill_md` · `openx_publish_agent`
- New (Jul 3): `openx_list_kits` · `openx_get_kit_details` · `openx_agent_introspect` · `openx_list_my_skills` · `openx_list_my_kits`

### Seed kits (scripts/kits/*.yaml)

**7 Pham-owned kits** seeded Jul 3, ready to register Day-1:
1. `n-payment` (5 capabilities, audit 0.94)
2. `payment-skill` (3 capabilities, audit 0.88)
3. `agent-payment` — ClawUp (3 capabilities, audit 0.92)
4. `brain-skill` (3 capabilities, audit 0.90)
5. `openx-builder-skill` (3 capabilities, audit 0.91)
6. `xrpl-builder` (5 capabilities, audit 0.89)
7. `ows` — Open Wallet Standard (3 capabilities, audit 0.86)

### Frontend (packages/frontend/src/app/)

- `/studio?tab=onboard` — third tab added to studio page
- `/onboard` — 8-line `redirect('/studio?tab=onboard')` server component
- 4 new components under `packages/frontend/src/components/studio/`:
  - `OnboardPanel.tsx` — concierge NL onboard form (from PRD-G-FAST)
  - `KitBrowser.tsx` — slide-in drawer for 7 kits
  - `SkillsPanel.tsx` — per-agent skill inventory
  - `SkillUploadModal.tsx` — paste-or-file SKILL.md upload

### Dynamic skill hook

- `packages/api/src/routes/v1Public.ts` gained `pickDynamicSkillPrompt(agentId, message)` helper. Called inside `runInference()` before `buildSystemPrompt` — if agent has active `agent_skills` row whose `trigger_patterns` match message (case-insensitive substring), skill's `system_prompt` is prepended to `persona.system_prompt`. **Zero-op when `FEATURE_AGENT_TRAINING_PIPELINE=false` OR agent has no active skills.**
- `packages/agent/src/skills/skillDefinitions.ts` — legacy Fhenix runtime; got dependency-injection `setDynamicSkillProvider(fn)` module-level setter + async `detectSkill(message, agentId?)`.

## What's shipped + working today (Jul 4)

- ✅ PRD-G-FAST public agent NL onboarding (`POST /v3/concierge/onboard`) — Jun 26 shipped
- ✅ PRD-H v2 buyer-agent communication pipeline (M1-M6) — Jul 1 shipped
- ✅ PRD-K K1+K2+K3+K4 credit-pool buyer flow — Jun 29 shipped
- ✅ PRD-T v1.0 Agent Training Pipeline (T1 kits + T2 SKILL.md upload + T3 5 MCP tools) — Jul 3 shipped
- ✅ 11 packages · 39 migrations · 25 API services · 11 MCP tools · 6 route files · 7 seed kits · 4 new studio components · dynamic-skill hookup in v1Public + agent legacy

## What's still deferred (Day-30 backlog from Jul 3 morning PRD-T)

- ❌ **LLM auto-generation of skills** (Fugu Ultra + Bedrock fallback, $2 cost cap) — deferred to Day-30
- ❌ **DGM training loop** (reuses Sakana PRD-S2 primitive shipping W2 Jul 14-20) — deferred to Day-30
- ❌ **6-canonical-task eval harness** with weekly cron badge — deferred to Day-30
- ❌ **Dedicated `/agent/[id]/train` route** — deferred; using `/studio?tab=onboard` for now
- ❌ **External kit contributions** (thirdweb Nebula, MoonPay, LangChain crypto) — deferred to Day-90

## What's completely missing (identified today Jul 4)

The Jul 3 morning ship closed 3 of 4 gaps I identified that day. **Jul 4 identifies 7 NEW gaps beyond PRD-T's scope:**

1. **No universal-machine-registration** — external agent providers can't onboard from a URL
2. **No typed context envelope** on OpenX↔agent wire protocol — everything is unstructured strings
3. **Skills trigger via substring match** — not the Superpowers-style deterministic automatic activation
4. **No sub-agent hierarchy** — 1:1 buyer-agent hire only, no multi-agent workflow decomposition
5. **No auto-dream memory consolidation** — traces accumulate as noise between hires
6. **Single-token payment** — buyer must have USDC on Arbitrum-Sepolia (mitigated but not solved by PRD-K K1 Coinflow adapter)
7. **Zero cross-marketplace federation** — OpenX exists in isolation; buyers on x402scan / mppscan / agentcash / agent-tools / satring / signal402 / 402radar can't find OpenX agents without direct URL

**PRD-U closes all 7 gaps in 4 weeks.**

## Codebase-shape summary

```
/Users/phamdat/openx/fhe-ai-context/
├── packages/
│   ├── api/          # Express + Fastify hybrid; 6 route files; 25 services
│   ├── frontend/     # Next.js 14 App Router; /studio /agent /jobs /inbox /onboard
│   ├── agent/        # Legacy Fhenix runtime; skillDefinitions dynamic provider hook (Jul 3)
│   ├── sdk/          # TS SDK; MCP tool defs; wire types
│   ├── openx-mcp/    # stdio MCP server; 11 tools total post PRD-T
│   ├── shared/
│   │   └── migrations/  # 39 SQL migrations, latest 039 Jul 3
│   ├── ui/           # shadcn-based component library
│   ├── worker/       # Async task worker; chain-ops queue
│   ├── runtime-utils/# Bedrock client + skill matcher + budget clamp
│   ├── contracts/    # 19 Solidity contracts (Arbitrum-Sepolia)
│   └── zama-contracts/# 5 Fhenix CoFHE contracts
├── scripts/kits/     # 7 seed kit YAMLs
├── scripts/smoke-*.ts # 12 smoke tests including smoke-agent-training-pipeline
└── docs/prd/         # 10 PRDs: PRD-A through PRD-T (skips I, J because reserved)
```

## Deployment state

- Live API: `https://13-229-63-192.sslip.io/...`
- Contracts on Arbitrum-Sepolia: `BrainKeyVaultV2 0x9a6BcBea…` + `KnowledgeBaseRegistryV2 0x97878Cb3…`
- Feature flags active on production: `FEATURE_FHE_PAY=true` + `FEATURE_BUYER_CREDITS=true` + `FEATURE_BUYER_AGENT_COMM=true` + `FEATURE_PUBLIC_AGENT_ONBOARD=true`
- Feature flag ready but not flipped: `FEATURE_AGENT_TRAINING_PIPELINE=false` (Jul 3 shipped code but is flag-off pending Aug 20 production-flip per PRD-T Deployment step)
- Master flag to add: `FEATURE_OPENX_V2=false` (PRD-U) with 6 sub-flags cascading

## What this session DOES NOT change

- No new contract deployments (uses existing Arbitrum-Sepolia contracts)
- No changes to Fhenix CoFHE / Phala TEE / x402 USDC settlement (all 3 privacy stacks unchanged)
- No changes to Privy embedded wallet auth (PRD-19 remains the wallet primitive)
- No changes to `sellerPublishService.publish()` atomic 5-step TX (still the canonical publish path)
- No changes to `paidCallLedger` (still the canonical settlement log)
- Backward compatible — all v3 REST + MCP endpoints remain byte-identical for pre-v2 clients

The 6 sub-PRDs are purely additive on top of the shipped Jul 3 baseline.
