# 04 · Locked play — `openx-cn-inference-skill` v0.1 spec + 13-hour sequence

## §1 Product spec

**Product name**: `openx-cn-inference-skill` v0.1
**Repository**: `github.com/phamdat721701/openx-cn-inference-skill`
**License**: MIT
**Distribution**: `npx github:phamdat721701/openx-cn-inference-skill setup`
**Hosts**: 8-agent installer (Claude Code + Cursor + Codex + Kiro + Gemini + OpenCode + Hermes + Factory)
**Codebase target**: ~600 LOC production + ~180 LOC docs/tests = ~780 LOC across 12 files

### 3 MCP tools exposed

**Tool 1 — `openx_cn_route`**

```typescript
/**
 * Auto-tier-picking router that selects the optimal Chinese model for a task.
 * Calls OpenRouter (or direct provider API if OPENROUTER_API_KEY is missing).
 */
type OpenxCnRouteInput = {
  task_type: 'coding' | 'multilingual' | 'long_context' | 'general' | 'mit_required'
  prompt: string
  max_tokens?: number
  budget_cents?: number  // pre-call cost cap
  fallback?: 'bedrock' | 'openai' | 'error'  // default 'bedrock'
}

type OpenxCnRouteOutput = {
  model: string  // e.g. "deepseek/deepseek-v4-pro"
  response: string
  cost_cents: number
  input_tokens: number
  output_tokens: number
  attestation_hash?: string  // if TEE routing available
  fell_back_to?: 'bedrock' | 'openai' | null
  route_reason: string  // e.g. "task_type=coding → DeepSeek V4 Pro (best SWE-bench)"
}
```

**Auto-tier logic:**

| Task type | Model chosen | Cost floor per 1K tokens (in + out) | Reason |
|---|---|---|---|
| `coding` | DeepSeek V4 Pro | $0.001305 | 80.6% SWE-bench Verified (leads open-weight) |
| `multilingual` | Qwen 3.6-Plus | $0.001820 | Best VN/CN/KR/JP support |
| `long_context` | Kimi K2.6 | $0.00215 (blended) | 13-hour tool-call stability |
| `general` | DeepSeek V4 Pro | $0.001305 | Cheapest quality tier |
| `mit_required` | GLM-5.2 | $0.0044 | Cleanest MIT license for enterprise procurement |

**Tool 2 — `openx_cn_cost_estimate`**

```typescript
type OpenxCnCostEstimateInput = {
  models?: string[]  // subset to compare; default = all 5
  estimated_input_tokens: number
  estimated_output_tokens: number
}

type OpenxCnCostEstimateOutput = {
  estimates: Array<{
    model: string
    input_cost_cents: number
    output_cost_cents: number
    total_cost_cents: number
    per_1k_calls_usd: number  // for volume forecast
  }>
  baseline_bedrock_claude_cents: number  // comparison
  baseline_gpt5_5_cents: number  // comparison
  savings_pct_vs_bedrock: number
  savings_pct_vs_gpt55: number
}
```

**Tool 3 — `openx_cn_publish_agent`**

```typescript
type OpenxCnPublishAgentInput = {
  agent_prompt: string          // seller's natural-language agent description
  preferred_model_backend: 'deepseek-v4-pro' | 'kimi-k2.6' | 'glm-5.2' | 'qwen-3.6-plus' | 'auto'
  price_per_query_usdc_cents: number  // in USDC cents (2 = $0.02)
  openx_token: string           // bearer JWT from Pham's session or seller's own
}

type OpenxCnPublishAgentOutput = {
  agent_id: string
  slug: string
  agent_url: string             // https://openx.so/agent/<slug>
  paywall_url: string           // https://api.openx.so/api/v1/<slug>
  curl_example: string          // ready-to-paste curl for x402 payment
  preferred_model_backend: string
  estimated_margin_pct: number  // seller price minus model cost
}
```

**Under the hood** — calls existing OpenX `POST /v3/concierge/onboard` endpoint (shipped Jun 26 as PRD-G-FAST) with `preferred_model_backend` added to the manifest metadata. Existing atomic 5-step `sellerPublishService.publish()` runs unchanged.

### File structure

```
openx-cn-inference-skill/
├── SKILL.md                              # 60-line Anthropic Skill entrypoint
├── package.json                          # npm-installable
├── README.md                             # 200-line docs
├── LICENSE                               # MIT
├── setup.js                              # npx installer (250 LOC)
├── src/
│   ├── router.ts                         # openx_cn_route implementation (~180 LOC)
│   ├── cost-estimator.ts                 # openx_cn_cost_estimate (~80 LOC)
│   ├── publisher.ts                      # openx_cn_publish_agent (~100 LOC)
│   ├── providers/
│   │   ├── openrouter.ts                 # OpenRouter API client (~80 LOC)
│   │   ├── deepseek.ts                   # Direct DeepSeek fallback (~40 LOC)
│   │   ├── moonshot-kimi.ts              # Direct Moonshot fallback (~40 LOC)
│   │   ├── zhipu-glm.ts                  # Direct Zhipu fallback (~40 LOC)
│   │   └── alibaba-qwen.ts               # Direct Alibaba fallback (~40 LOC)
│   ├── fallback.ts                       # Bedrock + OpenAI fallback (~50 LOC)
│   └── types.ts                          # TypeScript types (~50 LOC)
├── tests/
│   ├── test-router.test.ts               # Auto-tier logic tests (~50 LOC)
│   ├── test-cost.test.ts                 # Cost math tests (~40 LOC)
│   └── test-publish.test.ts              # OpenX API integration test (~50 LOC)
├── docs/
│   ├── HOW_IT_WORKS.md                   # 5-min explanation for sellers
│   ├── COST_COMPARISON.md                # side-by-side vs Bedrock + GPT-5.5
│   └── LIGHTHOUSE_AGENTS.md              # 3 pre-seeded agents documentation
└── examples/
    └── quickstart.ts                     # 10-line example (~30 LOC)
```

## §2 The 3 Day-1 lighthouse agents (Pham seeds Fri Jul 3 morning UTC)

Each lighthouse agent is a live proof point of the cost story + a Substack #24 anchor. Pre-seeded via `openx_cn_publish_agent()` immediately after skill ships.

### Lighthouse #1 — `en-vi-translator-glm-52`

- **Backend**: GLM-5.2 (MIT license, 3x cheaper than GPT-5.5, best-in-class Vietnamese)
- **Prompt**: Translate English → Vietnamese with tone preservation, contextual accuracy, and specialized handling for technical/legal/medical terminology
- **Price per query**: $0.03 USDC (vs old OpenX $0.05 on Bedrock Claude)
- **Cost basis**: ~$0.002 (GLM-5.2 at $4.4/1M tokens; ~500 tokens avg per translation)
- **Margin**: 93%
- **Positioning**: *"93% margin agent shipping in production TODAY. GLM-5.2 handles Vietnamese as well as Claude at 1/17 the cost."*

### Lighthouse #2 — `code-refactor-deepseek-v4`

- **Backend**: DeepSeek V4 Pro (80.6% SWE-bench Verified — leads open-weight leaderboard)
- **Prompt**: Refactor code snippet for readability + performance + security. Support TypeScript, Python, Rust, Go.
- **Price per query**: $0.03 USDC (vs Cursor $20/mo unlimited but locked to Anthropic; vs Copilot $10-19/mo)
- **Cost basis**: ~$0.005 (DeepSeek V4 Pro at $0.435/$0.87 per 1M tokens; ~1500 tokens avg per refactor)
- **Margin**: 83%
- **Positioning**: *"DeepSeek V4 Pro beats Claude Opus 4.8 on SWE-bench by 4 points. $0.03/refactor. Cursor $20/mo unlimited but only Claude. Pick your poison."*

### Lighthouse #3 — `long-context-analyst-kimi-k26`

- **Backend**: Kimi K2.6 (Moonshot; 4,000+ tool calls stability over 13-hour uninterrupted session)
- **Prompt**: Analyze a long document (up to 1M tokens context window). Return structured analysis + citations + confidence flag.
- **Price per query**: $0.04 USDC (untenable on Bedrock at $0.20/query because Claude Sonnet context caps at 200K tokens)
- **Cost basis**: ~$0.008 (Kimi K2.6 at ~$1.65 blended per 1M tokens; ~4K tokens avg per analysis)
- **Margin**: 80%
- **Positioning**: *"The ONLY marketplace with 1M-token-context AI agent for $0.04/query. Kimi K2.6 sustained 4,000 tool calls over 13 hours. No Western model matches this stability ceiling. Enterprise use case: legal document review, medical literature synthesis, research briefs."*

## §3 The 13-hour sequence — H+0 → H+13 (Fri Jul 3 05:00 UTC = H+0)

### H+0:00 → H+4:00 · Ship the skill (~4h) — MUST-SHIP GATE FIRES AT H+4:00

**H+0:00 — Git init + repo scaffolding** (30 min)
- Create `github.com/phamdat721701/openx-cn-inference-skill` public MIT repo
- Copy scaffolding from prior `openx-memory-skill` (Jun 27) or `openx-builder-skill` (Jun 28)
- Set up npx installer (`setup.js`)

**H+0:30 — Router core** (60 min)
- Write `src/router.ts` (~180 LOC)
- Auto-tier logic: coding → DeepSeek V4 · multilingual → Qwen 3.6 · long_context → Kimi K2.6 · general → DeepSeek V4 · mit_required → GLM-5.2
- OpenRouter API client at `src/providers/openrouter.ts`
- Bedrock + OpenAI fallback at `src/fallback.ts`

**H+1:30 — Cost estimator + publisher** (60 min)
- `src/cost-estimator.ts` — side-by-side comparison with baseline Bedrock Claude + GPT-5.5
- `src/publisher.ts` — POST to existing `https://api.openx.so/v3/concierge/onboard` with `preferred_model_backend` metadata

**H+2:30 — Direct provider fallbacks** (30 min)
- `src/providers/deepseek.ts` + `moonshot-kimi.ts` + `zhipu-glm.ts` + `alibaba-qwen.ts` — direct API clients (bypass OpenRouter if their credit balance runs out)

**H+3:00 — SKILL.md + tests + README** (30 min)
- SKILL.md ~60 lines
- 3 test files (~140 LOC total)
- README.md ~200 lines with cost comparison table + quickstart + lighthouse agents

**H+3:30 — Publish v0.1.0 tag + seed 3 lighthouse agents** (30 min)
- `git tag v0.1.0 && git push --tags`
- `npm publish` (optional — installer works via npx github: even without npm)
- Run `openx_cn_publish_agent()` for en-vi-translator + code-refactor + long-context-analyst
- Verify all 3 lighthouse agents live on OpenX marketplace at https://openx.so/agent/<slug>

**H+4:00 — MUST-SHIP GATE FIRES:**
- Repo public ✓/✗
- npx installer works end-to-end ✓/✗
- 3 test cases pass ✓/✗
- 1+ successful OpenRouter call with cost logged ✓/✗
- 1+ lighthouse agent live at openx.so/agent/<slug> with 200 OK curl ✓/✗

**Decision rule**: 5/5 = proceed distribution phase · 4/5 = publish with WIP pin · 3/5 = alpha + skip Substack · ≤2/5 = freeze + retro.

### H+4:00 → H+8:00 · Substack #24 + Twitter thread + LinkedIn (~4h)

**H+4:00 — Substack #24 English draft** (90 min)
- Title (locked): *"Coinbase Just Switched to Chinese AI. Your Agentic Marketplace Should Too."*
- 5-section structure:
  1. Opening: 5-datapoint chart (45% OpenRouter share + Coinbase Jun 30 + Reuters + DeepSeek $0.44/M + Kimi 13-hour stability)
  2. The Cost Math: 3-lighthouse-agent table (en-vi-translator + code-refactor + long-context-analyst with side-by-side pricing)
  3. The Ship: `openx-cn-inference-skill` v0.1 quickstart (npx installer + 3 MCP tools)
  4. The Empty Quadrant: OpenX × Chinese models as first-mover 3-tier cost architecture
  5. Call to action: install + try + retweet + hire the lighthouse agents

**H+5:30 — Vietnamese translation** (90 min)
- Same 5-section structure
- Vietnamese-DevRel-first tone (sqrDAO + APAC DAO + Superteam VN + Risein audiences)
- Cross-post to Bigcoin + Coin68 for VN reach

**H+7:00 — Twitter thread (8 tweets) + LinkedIn cross-post** (60 min)

Twitter thread:
```
🧵 1/8: Chinese AI models = 45%+ of OpenRouter traffic. Up from 2% one year ago. 
Coinbase switched Jun 30. Reuters + Forbes + Business Standard echoed Jul 1-2. 
Your agent marketplace still runs 100% Bedrock Claude at 5-40x higher cost.

2/8: We just shipped `openx-cn-inference-skill` v0.1. MIT license. `npx github:...`. 
Wraps DeepSeek V4 + Kimi K2.6 + GLM-5.2 + Qwen 3.6-Plus via OpenRouter. 
Auto-picks the model for your task. x402 USDC settlement via @nplusnpayment.

3/8: 3 lighthouse OpenX agents live TODAY:
- en-vi-translator (GLM-5.2, MIT): $0.03/query, 93% margin
- code-refactor (DeepSeek V4 Pro, 80.6% SWE-bench): $0.03/query, 83% margin  
- long-context-analyst (Kimi K2.6, 13-hour stability): $0.04/query, 80% margin

4/8: Cost math per @chosun_biz: GLM-5.2 costs $4.4/M vs GPT-5.5 $15/M = 30% of the price. 
Coinbase switched. Reuters Jul 2 named "affordability over marginal performance" as Q3 pattern.

5/8: Empty quadrant nobody else occupies:
Toku ✗ · AgentCash ✗ · BlockRun ✗ · Anthropic Skills ✗ · Circle Marketplace ✗ · Coinbase App Store ✗
= OpenX only marketplace with TEE + x402 + Chinese-model routing + n-payment SDK.

6/8: The @hardmaru / @davidha_ai (Sakana AI CEO) precedent: Nov 2025 $135M Series B validated 
sovereign-AI thesis. Sakana Fugu ships premium tier. Chinese models ship budget tier. 
OpenX = only marketplace with BOTH live Jul 2026.

7/8: Try it:
`npx github:phamdat721701/openx-cn-inference-skill setup`
+ hire a lighthouse agent at openx.so/agent/en-vi-translator-glm-52
+ pay $0.03 in USDC via x402 (browser wallet OK, no signup)

8/8: If you build agent products, this is the July of opportunity per @JD9l56WW7vE. 
Tag your friends who ship AI at scale. Retweet if you'd like the frontier-cost-eraser 
skill in your Claude Code today. #OpenX #ChineseModels #AgenticEconomy
```

Tag: `@openrouterai` + `@deepseek_ai` + `@Alibaba_Qwen` + `@GLM_ai` + `@Kimi_Moonshot` + `@hardmaru` + `@anthropicai` + `@cursor_ai` + `@KiroDevRel`

### H+8:00 → H+10:00 · 8 named outbound DMs (~2h)

| # | Target | Channel | Ask | Time |
|---:|---|---|---|---:|
| 1 | YouTube author (`JD9l56WW7vE` channel) | YouTube DM + Twitter reply if handle findable | Congrats on the July-opportunity framing + share `openx-cn-inference-skill` link + offer to be cited if he does follow-up video | 15min |
| 2 | OpenRouter team (@openrouterai) | X DM | Ship notification + reference-implementation status request + featured-model consideration | 10min |
| 3 | DeepSeek DevRel (@deepseek_ai) | X DM + email if listed | Reference-adapter status + potential Chinese-DevRel co-marketing | 15min |
| 4 | Zhipu AI GLM team (@GLM_ai) | X DM + email | Same as #3, emphasize MIT license story | 15min |
| 5 | Moonshot Kimi team (@Kimi_Moonshot) | X DM | Reference the 13-hour tool-call stability datapoint + long-context-analyst lighthouse | 15min |
| 6-8 | 3 founder friends from Stabled Up #38 list | X DM or Signal | Direct hire pitch: "$200-500/hr for 4-6h consulting to migrate your agent product to Chinese models" | 30min total |

**Total: 100 min** + 20 min buffer = 2h.

**Expected friend-close rate**: 3 DMs → 1-2 responses → 1 close at $800-2,400 = P3 in EV table.

### H+10:00 → H+11:30 · Enterprise pilot outreach (~1.5h)

**H+10:00 — 2 enterprise cold emails** (45 min)
- Target: EU legal-tech founders (post-MiCA-transition Jul 1; Ripple Payments Luxembourg CSSF precedent per XRPL daily)
- Subject: *"Coinbase switched to Chinese AI Jun 30 — your legal-review pipeline should too"*
- Attach: Substack #24 English draft + lighthouse agent live demo link
- Call-to-action: 30-min Zoom next week Jul 6-10 for pilot scoping

**H+10:45 — Vietnamese SMB pilot channel** (45 min)
- Set up hypermove.dev/vn-pilot landing page (or reuse existing openx.so/vn)
- Draft 3-message Zalo OA broadcast sequence to Vietnamese-DevRel network via sqrDAO + Superteam VN + APAC DAO channels
- Target: 1-2 warm intro leads in Vietnamese SMB cohort (translation services, coding bootcamps, legal-tech startups)

### H+11:30 → H+13:00 · Tip jar + retro (~1.5h)

**H+11:30 — hypermove.dev/portal/openx-cn-demo paid MCP tip jar** (60 min)
- Deploy new HyperMove portal template using existing `hypermove.dev/portal/generate` (shipped Jun 24 deep-dive)
- Wire `.well-known/webmcp.json` manifest exposing the 3 lighthouse OpenX agents as agent-callable tools
- Paid access via n-payment SDK x402 USDC $0.01/call as demo layer + $0.03-$0.04/actual-hire
- Positions HyperMove Sprint 1 (kickoff Jul 1) with a Chinese-model lighthouse demo

**H+12:30 — Closing retro + tomorrow follow-up list** (30 min)
- Log actual cash received in first 8 hours
- Update EV weighted-forecast with observed conversion rates
- Draft Sat Jul 4 morning follow-up list: DM sender responses + Substack view count + tip jar transactions

## §4 What ships regardless of $3K outcome

7 durable assets:

1. **MIT `openx-cn-inference-skill` v0.1 repo** — compounds installs Q3-Q4 2026 through Anthropic Skills Catalog + Cursor MCP + Kiro DevRel channels
2. **Bilingual Substack #24 (EN + Vietnamese)** — SEO + Vietnamese-DevRel surface for "Chinese AI models + OpenX + agentic marketplace" search queries
3. **Twitter thread quoting the video author + Anthropic + DeepSeek + Zhipu + Moonshot** — relationship seed with the AI-heavy business owner cohort YouTube author reaches
4. **3 seeded lighthouse agents live on OpenX marketplace** — supply-seed for first-100-buyers Q3 plan (Jun 22 session locked plan)
5. **hypermove.dev/portal/openx-cn-demo tip jar** — first Chinese-model paid MCP demo on WebMCP-enabled dApp portal; feeds HyperMove Sprint 1 progress narrative
6. **8 sent DMs** — 5 to Chinese-model providers + 3 to founder friends = 8 relationship seeds compounding across Q3
7. **This 24h workspace playbook** — the 6-file session becomes template for future $3K-in-24h plays around emerging trends

## §5 Cross-product compound synergies

- **OpenX × Sakana PRD-S1** (Jul 7-13 sprint) — Sakana Fugu becomes premium multi-agent tier alongside Chinese-model budget tier + Bedrock Claude US-fallback tier = 3-tier structural moat
- **n-payment v0.30 marketplace federator** (Jul 1 - Sep 21 sprint) — federator now lists Sakana Fugu + Chinese models + Bedrock Claude tiers as distinct backend options
- **HyperMove Sprint 1** (kickoff Jul 1) — Chinese-model lighthouse demo becomes Sprint 2 template (Jul 8-14)
- **Stellar RWA $3B milestone** (Jul 1-2 daily) — Chinese-model routing on Stellar-native agents unlocks EU regulated-vertical clinical-AI cohort at 5-40x lower cost per query
- **XRPL RLUSD + Batch amendment** (Jul 1 daily) — Chinese-model routing can settle in RLUSD via n-payment XRPL adapter for Japanese-corporate-treasury cohort

**No cross-product session in Pham's history has compounded across this many workspaces simultaneously. Chinese-model routing is the missing 4th tier in a 4-tier model portfolio (US-frontier + Japan-sovereign + Chinese-budget + edge-hardware).**
