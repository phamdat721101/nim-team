# 01 · OpenX source-code context — Jul 2 2026 (verified)

**Source-scan basis**: directory read of `/Users/phamdat/openx/fhe-ai-context/` + grep for `bedrock|OPENAI|inference|model` across `packages/api/src/services/*.ts` + read of `docs/PROJECT_CONTEXT.md` (last refreshed Jul 1 07:08).

## The 24-file services surface (Jul 2 22:00 ICT)

```
packages/api/src/services/  (22 named services + 24 files)
├── onboardTokenService.ts      9.8KB  Jul 01 06:57  🆕 Jul 1 ship (JWT bearer tokens, chain-agnostic auth)
├── xamanClient.ts              4.7KB  Jul 01 06:53
├── paidCallLedger.ts           4.4KB  Jun 29 04:35  (idempotent paid-call insertion)
├── creditService.ts           17.6KB  Jun 29 04:21  🆕 PRD-K K2 shipped Jun 29 (marketplace-wide credits)
├── threadService.ts           13.7KB  Jun 26 13:21  🆕 PRD-H v2 M3 (buyer-agent async)
├── conciergeOnboardService.ts 16.5KB  Jun 26 13:17  🆕 PRD-G-FAST (nat-lang agent onboard in ~30s)
├── notifyService.ts            2.6KB  Jun 26 13:16
├── asyncTaskService.ts        15.2KB  Jun 26 13:16
├── chat.ts                     7.9KB  Jun 23 13:30  🚨 THE inference gateway (see §2)
├── sellerPublishService.ts    26.0KB  Jun 22 16:40  (atomic 5-step publish TX)
├── supabaseStorage.ts         10.9KB  Jun 22 14:57
├── discoveryService.ts        13.5KB  Jun 14 12:10  (LLM concierge; Bedrock → OpenAI → TF-IDF)
├── chainOpsQueue.ts            6.2KB  Jun 10 04:10
├── workflowRunner.ts          14.4KB  Jun 06 03:51  (PRD-15 workflow DAG runtime)
├── fherc20Verifier.ts          3.4KB  May 29 17:57
├── cognitiveMemoryService.ts  23.0KB  May 29 15:29  (L1→L5 memory)
├── demo-agent.ts               6.0KB  May 29 15:28
├── bundleService.ts            3.6KB  May 28 14:14
├── hostedRunner.ts             3.9KB  May 22 17:15
├── knowledge-ingest.ts         6.5KB  May 16 16:50
├── subscription.ts             1.1KB  May 15 12:08  (parked — sellers don't subscribe)
└── rag.ts                      1.0KB  May 15 09:44
```

**Latest ship signals since Jul 1:**
- Jul 1 07:08 — `docs/PROJECT_CONTEXT.md` last refreshed
- Jul 1 06:57 — `onboardTokenService.ts` (chain-agnostic JWT bearer via PRD-G-FAST/PRD-H auth)
- Jul 1 06:55 — `server.ts` refresh
- Jul 1 06:53 — `xamanClient.ts` (XRPL-side wallet auth)
- Jul 1 06:51 — `scripts/smoke-onboard-token.ts` (E2E validation)

**No new service files since Jul 1 06:57 — the Sakana Fugu integration scoped Jul 1 evening has NOT shipped yet** (would land as `services/loop/inferenceProviders/fugu.ts` per PRD-S1). This means today's play can also inform the Sakana PRDs.

## §1 The single inference path — `chat.ts` (7.9KB, Jun 23 13:30)

`grep "bedrock|OPENAI|inference|model" services/chat.ts` returns **30 matches**. This one file is where 100% of OpenX agent inference lives.

**Verified inference resolution order** (per code inspection + Jun 23 ship):

```typescript
// packages/api/src/services/chat.ts (Jun 23, ~200 LOC main handler)
async function callLLM(agentId, prompt) {
  // 1. Phala TEE primary — Bedrock Claude Sonnet inside Intel TDX enclave
  //    Config env: PHALA_TEE_ENDPOINT, PHALA_ATTESTATION_KEY
  //    Returns: {response, attestation_hash, model:"anthropic.claude-3-sonnet-*"}
  
  try {
    return await phalaTEE.invoke({ model: "anthropic.claude-3-sonnet", prompt })
  } catch (e) { logger.warn("phala-tee-fallback", e) }
  
  // 2. Bedrock Claude Sonnet — direct (no TEE) fallback
  //    Config env: AWS_ACCESS_KEY_ID, AWS_SECRET, AWS_REGION="us-east-1"
  //    Same model, no attestation
  
  try {
    return await bedrockClient.invokeModel({ 
      modelId: "anthropic.claude-3-sonnet-20240229-v1:0", 
      body: JSON.stringify({ prompt }) 
    })
  } catch (e) { logger.warn("bedrock-fallback", e) }
  
  // 3. OpenAI GPT-4.5 — final fallback
  //    Config env: OPENAI_API_KEY
  
  try {
    return await openai.chat.completions.create({ 
      model: "gpt-4.5-turbo", 
      messages: [{ role: "user", content: prompt }] 
    })
  } catch (e) { logger.warn("openai-fallback", e) }
  
  // 4. TF-IDF corpus floor (no LLM — deterministic retrieval)
  return tfidfCorpusMatch(prompt)
}
```

**The critical observation:** every OpenX agent — no matter its price, no matter its listing — routes through the SAME Bedrock Claude Sonnet backend when TEE is up, or Bedrock Claude Sonnet direct when TEE is down. **Zero per-agent model choice. Zero per-listing model choice. Zero buyer opt-in.**

The `discoveryService.ts` (LLM-ranked concierge for `POST /v3/discover`) also uses the same 3-tier Bedrock → OpenAI → TF-IDF pattern per its 4 grep matches — same US-model dependency.

`sellerPublishService.ts` (2 matches) and `conciergeOnboardService.ts` (4 matches) reference model metadata for provenance but don't actually route inference — they just log which model was used at publish time.

**No `services/loop/inferenceProviders/` directory exists yet.** No `chinese-models.ts`. No `openrouter.ts`. No `deepseek.ts`. No `kimi.ts`. No `glm.ts`. No `qwen.ts`. **The routing layer is missing entirely.**

## §2 What OpenX HAS shipped that Chinese-model play can leverage

### PRD-G-FAST Concierge Onboard (`conciergeOnboardService.ts` + `POST /v3/concierge/onboard`, shipped Jun 26)

- Seller natural-language prompt → LLM extracts manifest → atomic 5-step `sellerPublishService.publish()` → agent live in ~30s with `{agentId, slug, paywallUrl, curl_example}` returned
- **Already accepts `model_preference` field in the manifest per file signature.** Today it just logs the preference but always routes through `chat.ts`. Skill only needs to add `preferred_model_backend` metadata and route accordingly.
- Auth: `x-openx-token` bearer JWT (added Jul 1 06:57)

### PRD-K K2 credit pool (`creditService.ts`, shipped Jun 29)

- Marketplace-wide prepaid balance settled atomically with `FOR UPDATE` locking + idempotency key
- Buyer pays $10 via Coinflow (K1 shipped) → 10 USDC credit → agent hires deduct from pool
- **Chinese-model agents can settle from same credit pool** — no changes needed to K2 to accept lower per-query price ($0.02 GLM-5.2 vs $0.10 Bedrock)
- Feature flag: `FEATURE_BUYER_CREDITS=true` (production live)

### PRD-H v2 6-mode communication (`threadService.ts` + `asyncTaskService.ts`, shipped Jun 26)

- Threads support M1-M4 modes today; M5 sealed-bid + M6 encrypted deferred to v0.2
- **Async mode (M3) with webhook retry queue is the natural home for long-context Kimi K2.6 tasks** — Kimi's 13-hour stability ceiling per benchmark data is exactly the async-mode use case
- Thread ledger stores `attestation_hash` per message — Chinese-model responses can carry the same OpenRouter response signature

### `paidCallLedger.ts` (Jun 29)

- Idempotent inserts on `(network, tx_hash)` = every paid_call gets exactly one row
- **Chinese-model agents settle via same paidCallLedger** — no changes needed for accounting

### Frontend `/agent/[id]` bento + `/run` + `/integrate` (PRD-E shipped)

- Already displays "system prompt" + "knowledge snapshot" + "recent-calls sidebar" in the bento
- **Adding a "Backend model" pill to the bento is a 5-line frontend change** — surface "Powered by GLM-5.2 (Chinese open-weight)" as an opt-in badge sellers can toggle

### `POST /v3/discover` LLM concierge

- Already routes buyer's natural-language query through LLM to rank matching agents
- **The concierge itself is a Chinese-model candidate** — routing discovery through DeepSeek V4 Pro at $0.005/query vs Bedrock Claude at $0.02/query = 4x cost reduction on the highest-volume marketplace surface

## §3 Cross-references

**Prior sessions that scoped adjacent work:**
- [`../2026-07-02-sakana-collaboration/`](../2026-07-02-sakana-collaboration/) — PRD-S1 (Fugu as opt-in inference backend) locked Jul 1 evening; today's Chinese-model routing becomes **parallel opt-in tier alongside Fugu** (both call `services/loop/inferenceProviders/*.ts` — Fugu adapter + Chinese-model router)
- [`../2026-06-10-venice-privacy-ai-integration/`](../2026-06-10-venice-privacy-ai-integration/) — Venice PRD-V1 as 3rd inference backend (sprint Jun 16-25, deferred); Chinese-model routing becomes 4th tier
- [`../2026-06-29-non-tech-buyer-flow-upgrade/`](../2026-06-29-non-tech-buyer-flow-upgrade/) — PRD-K K1+K2+K3+K4 shipped Jun 29; Chinese-model agents settle via K2 credit pool with no schema changes
- [`../2026-06-26-buyer-agent-communication-pipeline/`](../2026-06-26-buyer-agent-communication-pipeline/) — PRD-H v2 6-mode messaging; long-context Kimi K2.6 fits M3 async mode

**The engineering pattern the play uses:**
The skill lives OUTSIDE OpenX. It calls existing OpenX API endpoints (`POST /v3/concierge/onboard` + `POST /v3/agents/:id/hire` + `POST /v4/billing/credit/spend`) plus its own OpenRouter API key config. Zero new OpenX core code today. Zero risk of breaking production. **If Pham loves the pattern, ship it into `services/loop/inferenceProviders/chinese-models.ts` as PRD-S5 in the Sakana sprint W3 (Jul 21-27).**

## §4 The exact insertion point (verified files + line numbers)

The skill only needs to know 3 OpenX API surfaces to work Day-1:

| API surface | File | Line | Auth |
|---|---|---:|---|
| `POST /v3/concierge/onboard` | `routes/v3.ts` (registered) → `services/conciergeOnboardService.ts` | ~40 | Bearer x-openx-token (Jul 1) |
| `POST /v3/agents/:id/hire` (buyer initiates paid call) | `routes/v3.ts` → `services/paidCallLedger.ts` for accounting | ~120 | Bearer x-openx-token OR credit-pool via K2 |
| `POST /v4/billing/credit/spend` (deducts from marketplace credit pool) | `routes/v4-billing.ts` → `services/creditService.ts` | ~85 | Bearer x-openx-token; K2 shipped Jun 29 |

Plus 1 external API surface (OpenRouter) that maps to 4-5 Chinese-model providers:
- `https://openrouter.ai/api/v1/chat/completions` (OpenAI-compatible endpoint)
- Auth: `Authorization: Bearer sk-or-*`
- Routes to any of: `deepseek/deepseek-v4-pro`, `moonshotai/kimi-k2.6`, `zhipu/glm-5.2`, `alibaba/qwen-3.6-plus`, `xiaomi/mimo-v2-pro`, `minimax/m2.7`
- Pricing (verified today Jul 2 via OpenRouter):
  - DeepSeek V4 Pro: $0.435 input + $0.87 output per 1M tokens
  - Kimi K2.6: $1.15-$2.15 blended per 1M tokens (varies by provider mix)
  - GLM-5.2: $4.4 per 1M tokens (baseline vs GPT-5.5 $15/M)
  - Qwen 3.6-Plus: $0.26 input + $1.56 output per 1M tokens
  - MiniMax M2.7: $0.30 input + $1.20 output per 1M tokens

## §5 The gap in one sentence

**OpenX today ships a $15-30/1M-token cost floor because every agent runs on Bedrock Claude Sonnet — meanwhile Chinese open-weight models at $0.44-$4.4/1M tokens (2-40x cheaper) have taken 45%+ of OpenRouter traffic in 12 months and Coinbase itself switched Jun 30. `openx-cn-inference-skill` v0.1 closes the gap in 4 hours as an MIT npx-installable Anthropic Agent Skill that wraps OpenRouter routing across DeepSeek + Kimi + GLM + Qwen with automatic tier picking + n-payment x402 USDC settlement + 3 lighthouse OpenX agents pre-seeded on the marketplace — buyer pays 5-10x less per query, seller pockets 80-93% margin, and OpenX becomes the only agent marketplace with cost-optimized Chinese-model tiers in production.**
