# 01 · OpenX source-code context (Jul 3 grep-verified)

## Repository state

**Path**: `/Users/phamdat/openx/fhe-ai-context/` (moved from `/Users/phamdat/privacy/fhe-ai-context/` per Jun 10-14 relaunch)
**Latest commit**: Jul 1 (`docs/PROJECT_CONTEXT.md` refreshed)
**Live API**: `https://13-229-63-192.sslip.io`
**Contracts (Arbitrum Sepolia)**:
- BrainKeyVaultV2: `0x9a6BcBea6De59FE19d7d1648EFb3F1Ee36331156`
- KnowledgeBaseRegistryV2: `0x97878Cb32C6c8A56e0604218C41C683a94CD075e`
- AgentRegistry: in v2 deploy bundle
- WrappedStablecoin + AgentBilling + SettlementLedger: compiled + never deployed (v4 stub)

## 11-package monorepo layout

| Package | Purpose | LOC estimate | Key files |
|---|---|---|---|
| `api` | Express @ :3001, 4 route namespaces (`/api/v1/*` public paywall, `/v2/*` opaque brain, `/v3/*` marketplace, `/v4/*` freemium) | ~20 000 | `server.ts` + 24 services + 17 route files + 5 middleware |
| `frontend` | Next.js 14 App Router; Privy embedded wallet + MetaMask + wagmi | ~15 000 | 12 routes + `PublishWizard.tsx` + 10+ hooks |
| `openx-mcp` | stdio bin wrapping `OpenXMcpServer` from `@fhe-ai-context/sdk` for Claude Desktop / Cursor / Bedrock AgentCore | ~100 | `bin.ts` (single file, 74 lines) — **canonical MCP surface** |
| `sdk` | Public TS SDK: cofheClient + payment + brain + skill + bundle + memory + privacy | ~8 000 | `packages/sdk/src/{client,payment,brain,skill,bundle,memory,privacy,billing}/*` |
| `agent` | Off-chain agent runtime; skill executor; LLM client | ~2 500 | `skills/skillDefinitions.ts` (54 lines, **3 hardcoded skills**) + `skills/skillExecutor.ts` (14 lines) + `llm/{bedrock,openai,llmClient}.ts` |
| `worker` | Async job runner for `chain-ops-queue` | ~1 500 | `chain-relayer.ts` etc. |
| `contracts` | Hardhat Solidity contracts (FHE + non-FHE) | ~3 000 | 12 contracts |
| `zama-contracts` | Legacy Zama FHE contracts | ~2 000 | separate hardhat project |
| `shared` | Postgres migrations + shared types | ~500 + 38 migrations | `migrations/001_init.sql` → `038_linked_wallets.sql` |
| `ui` | Shared UI components | ~1 500 | `packages/ui/src/*` |
| `runtime-utils` | `resilientCall` + observability helpers | ~500 | `packages/runtime-utils/src/*` |

**Total repo**: ~55 000 LOC production TypeScript + ~3 000 LOC Solidity + 38 SQL migrations

## The 24 API services (Jul 3 state)

Located at `packages/api/src/services/`:

| Service | Purpose | Lines | Relevance to Agent Training Pipeline |
|---|---|---|---|
| `sellerPublishService.ts` | Atomic 5-step seller onboard | 711 | ✅ Existing onboard flow — Stage 1 of pipeline |
| `conciergeOnboardService.ts` | NL prompt → agent manifest → publish | 422 | ✅ PRD-G-FAST shipped Jun 26; Stage 1 of pipeline |
| `asyncTaskService.ts` | Async job orchestration + webhook | 398 | ✅ Substrate for training loop async runs |
| `threadService.ts` | Buyer-agent thread coordination | 395 | ✅ Substrate for training-run seller messaging |
| `workflowRunner.ts` | PRD-15 workflow DAG executor | 400+ | ✅ Substrate for eval harness task execution |
| `cognitiveMemoryService.ts` | L1-L3 memory consolidator | 700+ | ✅ Agent introspection queries L3 persona memory |
| `discoveryService.ts` | LLM-ranked concierge for buyer discovery | 400+ | ✅ Uses acquired skill inventory for ranking |
| `paidCallLedger.ts` | Idempotent `paid_calls` insert | 130 | ✅ Feedback source for training loop |
| `chat.ts` | Phala TEE primary + Bedrock fallback LLM gateway | 250 | ✅ Skill executor uses this LLM path |
| `creditService.ts` | PRD-K K1 buyer credit pool | 587 | ✅ Buyers pay for skill-driven work via credits |
| `notifyService.ts` | Email/Zalo/push delivery | 85 | ✅ Notifies seller when training run completes |
| `bundleService.ts` | Multi-skill agent bundles | 118 | ✅ Substrate for skill+kit binding |
| `hostedRunner.ts` | Server-side bundle execution | 130 | ✅ Runs eval harness tasks |
| `agentLinkOracle.ts` | EVM↔Sui canonical agent identity | 100+ | (legacy; Sui-side removed post Jun 10-14 relaunch) |
| `demo-agent.ts` | First-earning seed | 200+ | (bootstrap only) |
| `bundleService.ts` | BundlePrompt manifests | 118 | ✅ Multi-skill bundles primitive |
| `knowledge-ingest.ts` | Encrypted chunk ingest | 200+ | (brain-side; not training pipeline) |
| `fherc20Verifier.ts` | On-chain event verification | 108 | (payment; not training) |
| `xamanClient.ts` | XRPL/Xaman auth | 150 | ✅ Chain-agnostic onboard token (PRD-H shipped Jul 1) |
| `onboardTokenService.ts` | SIWE + XRPL + Xaman token minter | 310 | ✅ Chain-agnostic session auth |
| `supabaseStorage.ts` | Supabase file storage | 350 | ✅ SKILL.md file upload |
| `chainOpsQueue.ts` | Async chain-op relayer | 200 | (payment; not training) |
| `rag.ts` | Retrieval-augmented generation stub | 35 | (unused) |
| `subscription.ts` | Legacy | 40 | (parked) |

**Coverage**: OpenX ships all the substrate to build the Agent Training Pipeline **without any new service categories** — every service needed already exists in a similar form.

## The MCP surface (`packages/openx-mcp`)

**Sole file**: `packages/openx-mcp/src/bin.ts` (74 lines) — spawns JSON-RPC 2.0 stdio reader/writer, dispatches to `OpenXMcpServer` from `@fhe-ai-context/sdk`.

Configured via env:
- `OPENX_API_URL` — Express API base
- `OPENX_API_KEY` — buyer identity
- `OPENX_BRAIN_ID` — default brain
- `OPENX_PRICE_PER_QUERY` — USDC per call (default $0.01)
- `OPENX_PLATFORM_PAYTO` — payout wallet
- `OPENX_MCP_PUBLIC_URL` — HTTP fallback

**Current MCP tools** (in `@fhe-ai-context/sdk` `OpenXMcpServer`):
- `openx.query` — paid buyer query
- `openx.list_brains` — public brain catalog
- (a few more)

**MISSING for Agent Training Pipeline**:
- ❌ `openx_agent_introspect` — agent reads own profile + acquired skills
- ❌ `openx_list_kits` — enumerate 7 web3 agent-kits
- ❌ `openx_get_kit_details` — fetch SKILL.md-quality kit metadata
- ❌ `openx_list_my_skills` — agent reads own acquired skill inventory
- ❌ `openx_list_my_kits` — agent reads own accessible kits

PRD-T3 adds these 5 tools.

## The 3 hardcoded agent-skills (the gap this PRD closes)

**File**: `packages/agent/src/skills/skillDefinitions.ts` (54 lines total)

```typescript
export const SKILL_DEFINITIONS: SkillDefinition[] = [
  {
    publicSkillIndex: 1,
    name: 'DeFi Strategy Analyzer',
    description: 'Advanced DeFi yield farming and risk analysis',
    systemPrompt: `You are an expert DeFi strategist. Analyze yield opportunities...`,
    triggerKeywords: ['defi', 'yield', 'farming', 'liquidity', 'apy', 'impermanent loss', 'strategy'],
  },
  {
    publicSkillIndex: 2,
    name: 'Smart Contract Auditor',
    description: 'Security analysis and vulnerability detection for smart contracts',
    systemPrompt: `You are a senior smart contract security auditor...`,
    triggerKeywords: ['audit', 'vulnerability', 'security', 'reentrancy', 'exploit', 'contract audit', 'solidity bug'],
  },
  {
    publicSkillIndex: 3,
    name: 'Portfolio Optimizer',
    description: 'Encrypted portfolio allocation and rebalancing recommendations',
    systemPrompt: `You are a crypto portfolio optimization expert...`,
    triggerKeywords: ['portfolio', 'allocation', 'rebalance', 'diversify', 'risk-adjusted', 'sharpe'],
  },
];

export function detectSkill(message: string): SkillDefinition | null {
  // Simple trigger keyword match
}
```

**Skill Executor** (`packages/agent/src/skills/skillExecutor.ts`, 14 lines):

```typescript
export async function executeSkill(
  skill: SkillDefinition,
  userMessage: string,
  ctx: DecryptedContext,
  memory?: DecryptedMemory | null,
): Promise<string> {
  const basePrompt = buildSystemPrompt(ctx, memory, skill.systemPrompt);
  return chatCompletion(basePrompt, userMessage);
}
```

**Assessment vs Matt Pocock 4-pillar rubric**:
- ❌ **Trigger**: Simple substring keyword match; NOT SKILL.md format; NOT semantic; NOT user-invoked (auto-detected)
- ❌ **Structure**: 1 monolithic file with all 3 skills bundled; NO reference material; NO context pointers
- ❌ **Steering**: No leading words; no semantic phrases; system prompts are generic
- ❌ **Pruning**: Hardcoded at compile time; sellers can't edit; every seller's agent has same 3 skills

**Coverage**: 3 hardcoded skills × 100% of sellers = **agent-skill personalization impossible today**. The Agent Training Pipeline replaces this with a dynamic per-agent skill inventory.

## The 38 migrations (path to migration 042)

Latest is `038_linked_wallets.sql` (Jul 1). The Agent Training Pipeline requires 4 new migrations:

| # | Migration | Purpose | Rough LOC |
|---|---|---|---|
| 039 | `039_agent_kit_registry.sql` | `agent_kits` + `agent_kit_versions` + `agent_kit_capabilities` | ~80 |
| 040 | `040_agent_skills.sql` | `agent_skills` + `agent_kit_mappings` + skill quality audit fields | ~90 |
| 041 | `041_agent_training_runs.sql` | `agent_training_runs` + `agent_training_deltas` | ~70 |
| 042 | `042_agent_evals.sql` | `agent_evals` + `agent_eval_runs` + 6 canonical task definitions | ~85 |

**Total new SQL**: ~325 lines across 4 migrations.

## Existing PRDs shipped and their integration points

Documents in `docs/prd/`:
- `PRD-A-contracts.md` — WrappedStablecoin + AgentBilling + SettlementLedger (Jun 1)
- `PRD-B-pay-stack.md` — n-payment private-adapter + /v4 routes (Jun 1)
- `PRD-C-one-tap-ui.md` — useEncryptedBalance hook + 3-state badge (Jun 1)
- `PRD-D-wireup-kpi-rollout.md` — 14 KPIs + /v4/admin/stats (Jun 1)
- `PRD-E-agent-workspace.md` — Bento agent detail + `/run` + `/integrate` (Jun 15)
- `PRD-F-homepage-simplification.md` — homepage refresh (Jun 23)
- `PRD-G-credit-system.md` — PRD-K K1-K4 credit pool (Jun 29)
- `PRD-H-onboard-multichain.md` — chain-agnostic `x-openx-token` (Jul 1)

**Not in `docs/prd/` but shipped elsewhere** (from bd-team workspace research sessions):
- `PRD-K` buyer-side concierge (Jun 29 shipped as migration 037 credit system)
- `PRD-G-FAST` public-agent NL-onboard (Jun 26 shipped as migration 033 + services/conciergeOnboardService.ts)
- `PRD-H v2` buyer-agent communication (Jun 26 shipped as migrations 034 + 035 + services/threadService.ts + asyncTaskService.ts)
- `PRD-S1-S4` Sakana integration (Jul 2 designed; ships Jul 7-Aug 1 W1-W4 = migrations 037-040 — **note migration number collision requires re-numbering to 043-046 or Sakana lands 037-040 renumbered**)

**IMPORTANT resolving migration numbers**: PRD-S1-S4 from Sakana Jul 2 session was numbered 037-040 in the design. Post-Jun 29 credit-system landed 037, and Jul 1 linked-wallets landed 038, so Sakana must renumber to **041-044**. Then Agent Training Pipeline lands **045-048** (or 041-044 if Sakana renumbers up).

For clarity in this PRD package we use **placeholder migration numbers 039-042** and resolve the exact numbers at Sakana W1 (Jul 7-13) ship-gate when Sakana team confirms their final numbers.

## Gap summary (what this PRD closes)

| Gap | Existing state | Post-Training-Pipeline state |
|---|---|---|
| **Agent-kit ingest** | None | 7 kits registered Day-1 (n-payment + payment-skill + agent-payment + brain-skill + openx-builder-skill + xrpl-builder + OWS); external contributions Day-30+ |
| **Agent-skill acquisition** | 3 hardcoded skills shipped identically to all sellers | Dynamic per-agent skill inventory via SKILL.md upload OR LLM auto-generation with Matt Pocock 4-pillar quality gate |
| **Training loop** | None | DGM-inspired reflexive loop (reuses Sakana PRD-S2 `agentImprovementService.ts`) pulling last N paid_calls as validation set; seller-approve-before-publish |
| **Web3-task eval harness** | None | 6 canonical tests: pay-via-x402 + mint-MPT + transfer-USDC + query-XRPL + fetch-RLUSD-balance + call-paid-MCP; auto-runs weekly; badge on marketplace |
| **Agent introspection API** | None | 5 new MCP tools (openx_agent_introspect + openx_list_kits + openx_get_kit_details + openx_list_my_skills + openx_list_my_kits) |
| **Seller training UI** | None | `/agent/[id]/train` frontend page with skill inventory + kit access + eval score + training run history + delta preview |

## What we do NOT change

The Agent Training Pipeline is **strictly additive**. We do NOT touch:
- Existing `sellerPublishService.ts` atomic 5-step publish (Stage 1 unchanged)
- Existing `paidCallLedger.ts` idempotent insert (feedback source unchanged)
- Existing `chat.ts` Phala TEE + Bedrock fallback (LLM path unchanged)
- Existing 3 hardcoded skills in `packages/agent/src/skills/skillDefinitions.ts` (kept as fallback + backward compatibility)
- Existing MCP surface `packages/openx-mcp/src/bin.ts` config env vars (5 new tools added; env vars unchanged)
- Existing PRD-K K1-K4 credit system (buyer-side pays for skill-driven work via credits)
- Existing PRD-G-FAST concierge (Stage 1 onboard unchanged)
- Existing PRD-H chain-agnostic auth (Stage 2 wire-up uses existing `x-openx-token`)

**Zero breaking changes**. Behind master flag `FEATURE_AGENT_TRAINING_PIPELINE=false` + 6 cascading sub-flags for byte-identical per-PRD rollback.
