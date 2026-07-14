# 04 — BlockRun teardown

> **Source URLs ingested 2026-06-08:** blockrun.ai (home), blockrun.ai/docs, x402scan.com/server/cbe8caef-6324-4bd1-aee7-63d09fb4d1b9 (their x402 listing — "BlockRun — YOPO: You Only Pay for the Outcome")
> **Operator:** BlockRun Labs, Inc.
> **Status as of teardown date:** **Live, production scale.** 4.5M+ monthly calls. 50+ countries. 60+ models. 8 paid services + 2 free. Tagline: *"Agents transact. Autonomously."*

## 1. What is BlockRun, in one paragraph

BlockRun is **the seller-side AI gateway for the agent era**. One endpoint covers 60+ LLMs (chat + image + video + music + voice), 8 paid agent services (Modal Sandbox, Exa, Predexon prediction markets, ElevenLabs, Twilio voice, Surf crypto data, Multi-chain RPC), plus 2 free services (0x Swap, DexScreener). Every call settles in **USDC on Base or Solana via x402** — provider cost + 5% margin, no subscriptions, no API keys. They wrap the gateway with three more product surfaces: **ClawRouter** (open-source MIT LLM cost-optimizing router, 78% cost reduction), **Franklin Agent** (self-funding agent at franklin.run that holds USDC and spends it on AI it needs), and a **Claude Code MCP plugin** that exposes 18 agent tools. Built on x402, settled in USDC, running on Base & Solana.

## 2. Their x402scan listing — "YOPO" (You Only Pay for the Outcome)

The x402scan URL the user shared is BlockRun's own listing. The page title — **"BlockRun — YOPO: You Only Pay for the Outcome"** — is their hero positioning. The acronym matters: it reframes pay-per-call from a *cost* model to an *outcome guarantee* model. *"You don't pay for retries, you don't pay for failed calls, you don't pay for warm-up. You only pay for the outcome."*

This is a sophisticated positioning move. Other "pay-per-call" pitches (Stripe-style) focus on the *unit economics*; YOPO focuses on *quality/SLA*. **OpenX should adopt a similar outcome-frame** — `04-blockrun-teardown.md` recommends in §11 below.

## 3. Product surfaces

### 3.1 The four products

| Product | What it does | Pricing |
|---|---|---|
| **AI Model Gateway** | One OpenAI-compatible endpoint covering 60+ LLMs + image/video/music/voice | Provider cost + 5% margin |
| **Service Marketplace** | 8 paid services (data, runtime, voice) + 2 free | Per-call USDC, varies |
| **ClawRouter** | Smart router for LLM calls, picks cheapest capable model + compresses prompts + caches responses | **Free, MIT licensed** |
| **Franklin Agent** | Pre-built agent that pays for its own AI; holds USDC + sets a budget + executes | Open source, paid via x402 underneath |

Plus the integration surfaces:

| Surface | What it does |
|---|---|
| **MCP Server** (`@blockrun/mcp`) | One install gives Claude Code, Cursor, etc. 18 BlockRun-paid tools |
| **TypeScript / Python / Go / XRPL SDKs** | Direct API integration for developers |
| **Framework integrations** | ElizaOS plugin, AgentKit integration, GOAT SDK, LangChain provider |

### 3.2 The 8 paid services (with prices)

| Service | What | Price |
|---|---|---|
| **Multi-chain RPC** | JSON-RPC across 40+ chains (Eth, Base, Solana, Polygon...) | $0.002 / call |
| **Exa** | Neural search, find similar pages, extract content, grounded answers | $0.01 / search |
| **Predexon** | Polymarket, Kalshi, dFlow, Binance Futures data | from $0.001 / call |
| **Modal Sandbox** | Isolated code runtime — sandbox sessions, execute, inspect | $0.01 create + $0.001 / op |
| **Twilio + Bland** | US/CA dedicated numbers + outbound AI voice calls | $0.54 / call + $5 / number |
| **Surf** | AI-curated crypto intelligence + chat with grounded citations | from $0.001 / call |
| **ElevenLabs** | Ultra-realistic TTS + sound effects | from $0.05 / 1k chars |
| **0x Swap** | DEX aggregation across 100+ venues, Permit2 + Gasless V2 | **Free** for callers |

Plus media generation through the model gateway:

| Type | Examples | Price |
|---|---|---|
| Image | ChatGPT Images 2.0, Nano Banana Pro | $0.06–$0.10 / image |
| Edit | img2img | from $0.05 / edit |
| Video | Sora 2, Seedance 2.0 | $0.42–$1.18 per 4-5s clip |
| Music | MiniMax Music 2.5+ | $0.15 / track |
| Voice | ElevenLabs Flash v2.5 | $0.05 / 1k chars |

### 3.3 The 18 MCP tools (one install)

`blockrun_chat`, `blockrun_image`, `blockrun_video`, `blockrun_realface`, `blockrun_music`, `blockrun_speech`, `blockrun_search`, `blockrun_exa`, `blockrun_markets` (Polymarket/Kalshi/sports), `blockrun_surf`, `blockrun_price` (Pyth quotes), `blockrun_dex` (DexScreener — free), `blockrun_rpc`, `blockrun_defi` (DefiLlama), `blockrun_modal`, `blockrun_phone`, `blockrun_models`, `blockrun_wallet`.

Install: `claude mcp add blockrun -s user -- npx -y @blockrun/mcp@latest`. Setup: `> blockrun setup`. Fund: $5 USDC on Base. Then start using.

## 4. Technical solution

### 4.1 The same x402 + OpenAPI substrate as AgentCash

```
Agent → Request service → Receive 402 + price → Sign payment → Get response
```

Same flow as AgentCash. The difference is **direction**: AgentCash is the wallet, BlockRun is the catalog/seller. They're complementary, not competing.

BlockRun also publishes OpenAPI (their `/docs/api-reference/*` pages document every endpoint). Their `x-payment-info` is implicit in their `from $X / call` pricing display. Their *own* x402 listing on x402scan proves they comply with the cross-discoverable spec.

### 4.2 ClawRouter (the open-source moat)

```typescript
// clawrouter.config.ts (canonical example from their site)
export default defineRouter({
  fallback: "deepseek-v4-flash",
  rules: [
    { task: "code",      model: "claude-sonnet-4.6",  max: 0.02 },
    { task: "reasoning", model: "gpt-5.4",            max: 0.03 },
    { task: "summarize", model: "gemini-2.5-flash",   max: 0.005 },
  ],
  compress: true, cache: true,
});
```

Three tricks: **smart routing** (cheapest capable model per task), **7-layer prompt compression** (15-40% token reduction), **response caching** (~200ms latency savings). Drop-in OpenAI-compatible. Native OpenClaw integration. **Claim: 78% cost cut.**

Open-source MIT, on npm as `@blockrun/clawrouter`. This is a category-defining piece of infrastructure they gave away — the play is *catalog distribution* (their gateway is the easiest place to point ClawRouter at) and *thought leadership* (they wrote the standard for LLM cost optimization).

### 4.3 Franklin Agent (the self-funding agent)

A pre-built agent that:
- Holds USDC in a local wallet
- Spends it on AI it needs (best model per task, trading data, images, web)
- User sets the budget, agent executes
- Wallet only pays for inference, not real-world purchases

`curl -fsSL https://franklin.run/install | sh` — Node 20+, macOS / Linux / WSL. Open source on `github.com/BlockRunAI/Franklin`.

This is the same pattern as the OpenX `memwalOperator` delegate-pool concept (PRD-11 from MemWal session) but agent-side instead of operator-side. Both prove buyers want **agents that pay themselves.**

### 4.4 Trust + privacy default

Their explicit policy: *"Your prompt goes to the AI provider you picked. Nothing else, nowhere else. No training, no retention beyond the request, no profile linking."* 

This is a strong default (and a clean differentiator vs OpenAI/Anthropic direct APIs which retain by default). OpenX should adopt the same default in PRD-11 (MCP gateway runtime).

## 5. Business model

### 5.1 Take rate: 5% margin on inference

The headline: **"Provider cost + 5% margin at settlement."** No subscription, no minimum spend, no vendor lock-in. Settles in USDC every call.

For example: GPT-5.5 at $5 / 1M input, $30 / 1M output → BlockRun lists at $5.25 / $31.50. The 5% margin compounds across 4.5M+ monthly calls — back-of-envelope, if average call is $0.005, that's $22.5K monthly gross, $270K annual. If average is $0.05 (which the image/video tier suggests), $225K monthly, $2.7M annual. Their volume is consistent with a $1M-$5M revenue run-rate.

### 5.2 Service marketplace (different model per service)

Some services price-pass-through with margin (Exa $0.01, Modal $0.01, ElevenLabs $0.05/1k); others are flat ($0.54/call for Twilio); 0x Swap is free as a loss-leader (drives DEX volume which earns elsewhere). The marketplace is heterogeneous — not all 5%-margin.

### 5.3 ClawRouter as growth engine

Free MIT-licensed. Drives gateway distribution. Strategic: by giving away the cost-optimization layer, they ensure every new agent project that touches LLM economics points its router at BlockRun's gateway (because that's the easiest place ClawRouter is pre-configured to hit).

### 5.4 Enterprise tier

"AI infrastructure for teams. Budget controls, usage analytics, team management, dedicated support." Contact sales. Likely $1K-$10K/mo SaaS-like contracts on top of per-call billing.

## 6. GTM strategy

### 6.1 Three audience tracks (explicit on their site)

```
[ AI agents · OpenClaw → ClawRouter ]
[ Claude Code → MCP Server ]
[ Want our agent → Franklin Agent ]
```

Each track has its own onboarding URL: `/clawrouter`, `/claude-code-plugin`, `https://franklin.run`. Sharp segmentation.

### 6.2 Distribution channels

1. **Claude Code / Cursor MCP** (`@blockrun/mcp`) — 60-second install. Same multiplier AgentCash uses.
2. **Open-source GitHub** — ClawRouter + Franklin both on github.com/BlockRunAI. Developer mindshare.
3. **x402scan listing** — they're on the registry; agents using AgentCash discover them.
4. **Direct enterprise sales** — `/enterprise` + `/partners` pages.
5. **Signal newsletter** at `/signal` — content marketing.
6. **Network effects** — every model on their gateway is a reason to keep using their gateway.

### 6.3 Positioning quotes (verbatim)

- "Pay-per-call AI gateway."
- "Models, data, runtime — one endpoint, no API keys, settled in USDC on Base & Solana."
- "60+ models. One endpoint."
- "Cut AI costs by up to 78%."
- "The AI agent that pays for its own AI."
- "AI buys data & runtime."
- "Agents transact. Autonomously."
- "We don't share your data."
- "No keys. No subscriptions. Just pay-per-call."
- (x402scan listing) **"BlockRun — YOPO: You Only Pay for the Outcome."**

### 6.4 Branding

Logo: stylized circular "Run" wave. Tagline: "Agents transact. Autonomously." Voice: technical, confident, agent-first. Colors: dark / neon. Modern crypto-AI hybrid.

## 7. Infrastructure for agents

| Capability | How they support agents |
|---|---|
| Wallet | Stored locally; user funds with $5 USDC on Base, then `BLOCKRUN_WALLET_KEY` env var picks it up |
| One endpoint | All 60+ models behind one OpenAI-compatible URL |
| Discovery | Their docs + `/marketplace` UI |
| Pricing | Live `/pricing` page with per-call rates per model |
| Failure semantics | YOPO — only pay on outcome (implies refunds-on-failure or pre-validation) |
| Sessions | OpenAI-compatible `/v1/chat/completions` etc. |
| Audit | x402 settlement on-chain, viewable on Base / Solana explorer |
| Observatory | `/observatory` page — public live dashboard of network activity |
| Wallet usage | `/wallet` page tracks spend |
| Changelog | `/docs/resources/changelog` |
| Signal newsletter | `/signal` |

## 8. How they operate the product

### 8.1 Live observability

`/observatory` is a public dashboard of live network activity. Trust signal — anyone can watch the gateway's pulse. Compare to AgentCash's `/discovery` and OpenX's `/v3/dashboard/stats`.

### 8.2 Multi-region serving

50+ countries. Implies CDN + multi-region inference. Probably built on Base + Solana for settlement, with provider gateways (OpenAI, Anthropic, Google, etc.) called from regional points-of-presence.

### 8.3 Provider relationships

They list 19+ network/model partners on their home: Circle (USDC), Coinbase, Base, Solana, OpenAI, Anthropic, Google, xAI, ElevenLabs, DeepSeek, Mistral, Meta, NVIDIA, Cohere, Perplexity, Tatum, Exa, Predexon, Modal, 0x, Surf. **This is enterprise BD work** — they had to negotiate API resale with each. *That's the moat OpenX doesn't replicate.*

### 8.4 Trust posture

"No data sharing" default. "No training, no retention beyond the request, no profile linking." Visibly published trust policy.

## 9. Packaging and product delivery

### 9.1 Package distribution

| Package | Format | Where |
|---|---|---|
| `agentcash` (the AgentCash equivalent) | npm CLI / MCP server | npmjs |
| `@blockrun/mcp` | npm MCP server | npmjs (`npx -y @blockrun/mcp@latest`) |
| `@blockrun/clawrouter` | npm SDK | npmjs |
| Franklin Agent | shell installer | franklin.run + GitHub |
| Python / TypeScript / Go / XRPL SDKs | language-specific | docs cite each |

### 9.2 Docs

Built on a custom-styled Next.js app at `/docs`. Sections: Introduction, Getting Started (Claude Code / Agent Developers / SDK Developers / Wallet Setup), Routing (ClawRouter), Trading, Creation, Intelligence, MCP & Skills, Frameworks (ElizaOS / AgentKit / GOAT / LangChain), SDKs, API Reference, x402 Protocol, Resources. ~30 doc pages. Comprehensive.

### 9.3 Versioning

`v1.0` declared at top of docs. Mature versioning conventions.

## 10. Lighthouse-seller case study — *what they sell, how they price*

Frame BlockRun as a **lighthouse seller** for the OpenX marketplace v1. Their product fits cleanly on our shelf:

| BlockRun product | OpenX listing form | Domain tag | Price |
|---|---|---|---|
| `blockrun_chat` (GPT-5.5) | Skill: `gpt5-via-blockrun` | research / generalist | $0.005 / call (provider + 5% + OpenX 5%) |
| `blockrun_image` (Nano Banana Pro) | Skill: `image-generate` | marketing | $0.10 / image (× 5%) |
| `blockrun_search` (Exa) | Skill: `web-search-pro` | research | $0.01 / search (× 5%) |
| `blockrun_modal` | Skill: `code-runtime-sandbox` | research / data | $0.01 create + $0.001 / op |
| `blockrun_phone` (Twilio + Bland) | Agent: `outbound-voice-caller` | marketing / sales | $0.54 / call + $5 / number |
| `blockrun_markets` (Polymarket etc.) | Skill: `prediction-market-data` | finance | from $0.001 / call |
| `blockrun_dex` (DexScreener) | Skill: `live-dex-prices` | finance | free (loss-leader) |
| `blockrun_surf` | Skill: `crypto-intelligence` | finance | from $0.001 / call |
| Franklin Agent | Workflow: `franklin-self-funding-research-agent` | research | $5.00 / execution (composes 5+ skills) |

**What this proves:** OpenX can populate **at minimum 9 high-quality marketplace listings on Day 1** by mirroring BlockRun's catalog with our own seller-onboarding flow (PRD-07) and listing them with our own concierge-discoverable metadata (PRD-08). We pay BlockRun via x402 (their existing rail) under the hood.

**Why this isn't predatory:** BlockRun gets net-new revenue because OpenX's buyers (humans paying credit card) are buyers BlockRun cannot reach today. We share the customer; we don't take it. PRD-13 (GTM) makes this explicit in our launch pitch to BlockRun Labs.

## 11. What OpenX learns from BlockRun

| Lesson | Apply in OpenX |
|---|---|
| **YOPO outcome framing.** "You only pay for the outcome" reframes per-call pricing from cost to quality. | PRD-12 ships eval harness + outcome-attestation. Our marketing carries: "OpenX agents only charge when they deliver." |
| **Three sharp audience tracks.** AI agents → ClawRouter, Claude Code → MCP, Want our agent → Franklin. | PRD-13 GTM frames OpenX's three tracks: human business buyer → `/marketplace`, agent buyer → `/mcp`, seller → `/seller/onboard`. |
| **Open-source loss leader.** ClawRouter MIT drives gateway distribution. | OpenX considers: open-source the prompt-manifest spec under MIT (PRD-09), the eval harness (PRD-12), and the discovery service (PRD-08). Fast-track to "the standard." |
| **One MCP install, many tools.** 18 BlockRun tools. | PRD-11 ships `@openx/mcp` with `openx_marketplace_search`, `openx_agent_invoke`, `openx_workflow_run`, `openx_concierge_match`, `openx_receipt_get` — five tools that compose all 100+ marketplace listings. |
| **Live observability.** `/observatory` builds trust by showing live activity. | OpenX `/marketplace/dashboard` ships in PRD-08 — public counter of active executions, current GMV, agent count. |
| **Strict trust policy.** "No data sharing" default. | OpenX adopts: PRD-11 surfaces a default `data_sharing: false` per agent listing; sellers opt in if they want analytics. |
| **Provider mosaic on home.** Circle / Coinbase / Base / Solana / OpenAI / Anthropic / Google as logos. | PRD-08 — OpenX `/marketplace` adds a similar mosaic with our integrations: AgentCash, BlockRun, Stripe, Walrus, Sui, MemWal, Tatum, Privy, Phala. |

## 12. BlockRun's strategic blindspots (where OpenX wins)

| Blindspot | Why it matters | OpenX advantage |
|---|---|---|
| **No human-buyer UI.** Same as AgentCash — every flow assumes USDC-funded wallet. | Locks SMB / enterprise non-developer buyer market. | PRD-08 ships consumer-grade UI; PRD-10 ships credit card. |
| **No domain-specialized agent listings.** They sell raw tools (chat, image, voice, search). Buyers must compose the agent themselves. | Buyer JTBD is "hire a marketing agent", not "buy chat + image + search and stitch them." | PRD-09 ships agent + workflow listings — pre-composed, named, domain-tagged. |
| **No persistent memory.** Each call stateless. ClawRouter caches *responses*, not *context*. | Buyers can't compose long-running sequences. | PRD-11 plumbs L1→L5 memory. |
| **No verifiable execution receipt.** Settlement on-chain proves payment, not computation. | Regulated buyers can't audit *what* was computed. | OpenX TEE attestation hash + input/output hash on every receipt. |
| **No multi-rail beyond Base + Solana.** RLUSD, MGUSD, iUSD, XRPL locked out. | Big stablecoin universe excluded. | n-payment v0.21 / v0.22 / v0.23 covers it; PRD-10 wires it in. |
| **No reputation system.** No ratings, no reviews, no eval harness. | Buyers can't tell which agent works for their job. | PRD-12 ships ratings + automated eval. |
| **No "hire" UX, only "call" UX.** Agents are tools, not employees. | Misses Dan Martell *"AI to real work"* narrative (carried forward from 2026-06-07 ai-as-employee research). | OpenX framing: "Hire AI agents the way you hire freelancers." |

## 13. What OpenX does not compete with BlockRun on

- **We don't ship our own LLM gateway.** We resell theirs (and AgentCash's stable* origins).
- **We don't ship our own LLM cost-router.** ClawRouter is MIT — we recommend it for sellers and integrate it as an optional layer in PRD-11.
- **We don't index 60+ raw models.** We list a curated selection inside agent definitions (e.g., `competitor-research` agent uses GPT-5.5 → buyer doesn't know or care).
- **We don't compete on enterprise direct sales of inference.** That's BlockRun's lane; ours is the marketplace fee + concierge tier.

## 14. Cooperation potential (BD outreach)

The integration thesis: **BlockRun is the lighthouse seller on OpenX. The 18 MCP tools become 18+ named agents on our shelf.**

Concrete BD asks (PRD-13 GTM):

1. **List BlockRun's 18 tools as 18 OpenX agent listings on Day 1.** We use their existing `/openapi.json` + `x-payment-info` to auto-import. Verified-seller badge to BlockRun.
2. **Co-launch press.** "OpenX × BlockRun: Buy AI tools as named agents, in any domain, with a credit card." Signal newsletter feature on launch day.
3. **Reverse-funnel.** OpenX users who want raw model access get a deep link to BlockRun's MCP install.
4. **Joint Substack post.** "From Agents Transact (BlockRun) to Humans Hire (OpenX) — same x402 rails, two markets."
5. **Exhibit Franklin Agent on OpenX.** Franklin becomes a workflow listing — `franklin-self-funding-research-agent`, $5 / execution. Composes 5+ BlockRun skills under the hood.

## 15. Open questions to resolve

| Question | Where to ask |
|---|---|
| Does BlockRun have a stake in CLI / Stripe Connect? | Their `/about` page or DM @bc1max on Telegram |
| Is ClawRouter's compression compatible with our prompt-manifest format? | Their docs + benchmark |
| What's their next product after the gateway? Marketplace ascend? Agent chassis? | Their `/signal` newsletter |
| Will they support Stellar / RLUSD / iUSD? | Direct DM |

## 16. Single-line summary

> **BlockRun is a beautifully-engineered, production-scale seller-side AI gateway. Like AgentCash, it is the *enabling substrate* for OpenX, not the competitor. We layer marketplace product, named-agent discovery, concierge UX, credit card payment, persistent memory, eval-harness reputation, and outcome-attested receipts on top.**
