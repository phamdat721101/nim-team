# 04 — BlockRun onboarding deep-dive (2026-06-09 refresh)

> **Sources read today (verbatim):** [blockrun.ai/](https://blockrun.ai/) home + [/marketplace](https://blockrun.ai/marketplace) + [/docs](https://blockrun.ai/docs) + [/docs/resources/ecosystem](https://blockrun.ai/docs/resources/ecosystem).
> **Pre-read context:** the 2026-06-08 OpenX session's `04-blockrun-teardown.md` (verbatim baseline).

This file refreshes the BlockRun teardown to the live state on 2026-06-09 and extracts the **seller-onboarding pattern** OpenX deliberately moves past.

---

## 1. Headline numbers (24h delta)

| Metric | 2026-06-08 | 2026-06-09 | Source |
|---|---|---|---|
| Monthly calls | 4.5M+ | 4.5M+ | home (unchanged) |
| Countries | 50+ | 50+ | unchanged |
| Models | 62+ | 62+ | unchanged |
| Networks | Base, Solana | Base, Solana **+ Base Sepolia + Solana Devnet** | docs/ecosystem (testnets explicitly listed today) |
| Marketplace categories | 16 | 16 (1 "coming soon" — VC Data) | /marketplace |
| MCP tools | 18 | 18 | home (unchanged) |
| AI providers | 9 | **9** (OpenAI, Anthropic, Google, DeepSeek, xAI, Z.AI, Moonshot, MiniMax, NVIDIA) | docs/ecosystem (Z.AI + MiniMax newly featured) |

**Read:** BlockRun's traction is fully scaled; their delta this week is **provider breadth** (more LLM brands listed) and **testnet coverage**. No new onboarding mechanic.

## 2. The "List Your API Service" CTA (verbatim)

From /marketplace bottom:

> *"List your API service on BlockRun — Reach AI agents directly. We handle x402 payments, you handle the service. No integration fees — agents pay you at cost."*
>
> Button: **Become a Partner** → `https://t.me/bc1max`

That is the **entire** seller onboarding flow on BlockRun today. **Telegram message → manual review → manual integration.** No self-serve.

The /marketplace category list is gated behind that DM relationship — every listed service is **integrated by BlockRun engineers**, not by the partner.

### What this means for OpenX

The seller-onboard wizard at `/seller/onboard` (already shipped) is the structural difference. **OpenX onboards in 5 minutes self-serve; BlockRun onboards in days via Telegram + manual integration.**

A migration path also opens: any of BlockRun's 16 partners can mirror their listing on OpenX self-serve and capture credit-card buyers BlockRun can't reach. **PRD-13 §3 outreach list extends:** DM all 16 BlockRun partners directly with a "publish your listing on OpenX in 5 minutes, capture the credit-card buyer segment" pitch.

## 3. The 16 marketplace categories (verbatim)

| # | Category | Service | Pricing |
|---|---|---|---|
| 1 | Onchain Data & RPC | Multi-chain RPC (40+ chains via Tatum) | $0.002/call |
| 2 | Crypto Data & Chat | Surf (asksurf.ai, 83 endpoints + chat) | from $0.001/call |
| 3 | Phone & Voice | Bland.ai + Twilio | $0.54/call · $5/number/mo |
| 4 | AI Creation: Image | GPT Image, Nano Banana, Nano Banana Pro | $0.015–0.10/image |
| 5 | AI Creation: Edit | Image Editing img2img | from $0.05/edit |
| 6 | AI Creation: Music | MiniMax Music | $0.1575/track |
| 7 | Voice & Speech | ElevenLabs TTS + SFX | from $0.05/1k chars |
| 8 | Video Generation: Sora 2 | OpenAI Sora 2 via Azure AI Foundry | ~$0.42/4s clip |
| 9 | Video Generation: Seedance 2.0 | ByteDance Seedance | $0.46–1.49/5s clip |
| 10 | Video Generation: Virtual Portrait | character enrollment | $0.01 one-time |
| 11 | Video Generation: RealFace | real-person enrollment + liveness | $0.01 one-time |
| 12 | Web Search | Exa neural search | $0.01/call |
| 13 | DEX Trading | 0x Swap (Permit2 + Gasless V2) | Free for callers |
| 14 | Prediction Markets | Predexon (Polymarket, Kalshi, dFlow, Binance Futures) | from $0.001/call |
| 15 | Compute | Modal Sandbox | from $0.001/call |
| 16 | Top Market Prices | Trading Markets (1700+ equities, 500+ crypto, 30+ FX) | Free / $0.001/call |
| (coming soon) | Investor Data | VC & Funding Data | TBD |

Every line above is a candidate workflow step on OpenX. PRD-15 §5 explicitly catalogs which of these we wire first into the marketing-7-step lighthouse + 3 follow-on workflow lighthouses (finance, research, video-content-shop).

## 4. The 18 MCP tools (verbatim)

| Tool | What it does |
|---|---|
| blockrun_chat | 60+ LLMs (GPT-5.5, Claude, Gemini, Grok) |
| blockrun_image | gpt-image-2, Nano Banana Pro, Grok Imagine |
| blockrun_video | Sora 2, Seedance 2.0, Grok Imagine Video |
| blockrun_realface | Real-person video — liveness enrollment |
| blockrun_music | MiniMax music generation |
| blockrun_speech | ElevenLabs TTS + SFX |
| blockrun_search | Live web + news + X (Grok) |
| blockrun_exa | Neural search · answers · contents |
| blockrun_markets | Polymarket, Kalshi, sports odds |
| blockrun_surf | Crypto data — 80+ on-chain endpoints |
| blockrun_price | Pyth quotes — crypto, FX, stocks |
| blockrun_dex | Live DEX prices (DexScreener) — free |
| blockrun_rpc | Raw JSON-RPC — 40+ chains (Tatum) |
| blockrun_defi | DefiLlama — TVL, yields, token prices |
| blockrun_modal | Sandboxed code exec — optional GPU |
| blockrun_phone | AI voice calls + US/CA numbers |
| blockrun_models | List all models + live pricing |
| blockrun_wallet | USDC balance · agent budgets |

This is the **agent-side composition surface** — every Claude Code / Cursor user can call any of these from their MCP host.

### What this means for OpenX

The killer move: **OpenX MCP server adds `openx_workflow_run`** — one tool that the agent calls to execute a complete multi-step workflow with billing rolled up. Buyer-side experience:

```
> Use openx_workflow_run with slug="marketing-7-step" and url="https://my.company"
[60s later]
{
  "competitor_report": ...,
  "seo_keywords": ...,
  "email_drafts": [...],
  "social_posts": [...],
  "buffer_schedule_url": ...,
  "metrics_summary": "...",
  "receipt": {
    "executionId": "...",
    "totalCostUsdc": "1.50",
    "stepReceipts": [...7 with attestation hashes...]
  }
}
```

That's something **no BlockRun MCP tool can replicate** because BlockRun has no workflow primitive. From the agent host's perspective, calling 7 BlockRun tools sequentially with bookkeeping is 50 lines of code. Calling `openx_workflow_run` once is 1 line.

## 5. Networks + facilitators (verbatim)

| Network | Gateway | Status |
|---|---|---|
| Base | blockrun.ai | Live |
| Solana | sol.blockrun.ai | Live |
| Base Sepolia | testnet.blockrun.ai | Testnet |
| Solana Devnet | devnet-sol.blockrun.ai | Testnet |

Facilitators (x402 settlement infrastructure):
- Coinbase CDP (Base, Ethereum)
- PayAI (Base, Solana)
- QuestFlow (Base)
- AnySpend (Base)
- AurraCloud (Base)
- thirdweb (Base, Ethereum)

**Read:** Coinbase CDP is the canonical facilitator. **Sui is absent.** Fhenix is absent. This is the structural place we plant the OpenX flag — we settle on Sui via `paymentGate.ts` (already shipped) and on Fhenix via FHERC20 transfer (BrainKeyVaultV2 already shipped). **OpenX is the only marketplace whose receipts can be verified on Sui or Fhenix without a Coinbase CDP intermediary.**

## 6. The 6 community projects (verbatim)

| Project | Category | What |
|---|---|---|
| PredictOS | Prediction Markets | Multi-AI provider prediction-market analysis |
| Polymarket AI Agent | Prediction Markets | 3-model LLM consensus trading agent |
| LLM_trader | Trading Bot | Crypto trading + Visual Cortex chart analysis |
| Spraay | x402 Gateway | Multi-chain x402 + dual-provider AI inference |
| NoFx | Crypto Trading | Personal AI trading assistant |
| Voyage GEO | AI Analytics | Generative Engine Optimization (track AI brand mentions) |

These are open-source repos using BlockRun as a backend. **They are workflow patterns** — each project composes 3-7 BlockRun tools into a custom flow. **The fact that they all rebuilt their own composition layer proves the workflow primitive is the missing piece.**

### What this means for OpenX

PRD-13 §3 lighthouse-seller outreach extends to all 6 projects. Pitch: *"Stop maintaining your composition layer in your repo. Publish it as an OpenX workflow listing — we handle the runner, the receipts, the billing, the distribution, the persistent memory. You earn 95% of the GMV (5% take), every call settles automatically."*

## 7. The provider table (verbatim)

| Provider | Models | Per 1M tokens (in/out) |
|---|---|---|
| OpenAI | GPT-5.5, GPT-5.4, Pro, 5.3, 5.3 Codex, 5.2, Mini, Nano, o1, o3 | $0.05–30 / $0.40–180 |
| Anthropic | Claude Opus 4.6, Sonnet 4.6, Haiku 4.5 | $1.00–5 / $5–25 |
| Google | Gemini 3.1 Pro, 3 Pro, 3 Flash, 2.5 Pro, 2.5 Flash, 2.5 Flash Lite | $0.10–2 / $0.40–12 |
| DeepSeek | V3.2 Chat, Reasoner | $0.28 / $0.42 |
| xAI | Grok 4.1 Fast, Code Fast, Grok 4, 2 Vision | $0.20–3 / $0.50–15 |
| Z.AI | GLM-5, GLM-5 Turbo, GLM-5 Code | $1.00–1.20 / $3.20–5 |
| Moonshot | Kimi K2.5 (262K context, MoE) | $0.60 / $3.00 |
| MiniMax | MiniMax M2.7 (204K context, reasoning) | $0.30 / $1.20 |
| NVIDIA | GPT-OSS 120B, GPT-OSS 20B | **Free** |

ClawRouter (open-source MIT, **78% cost saving** routing layer) sits in front and picks the cheapest capable model. This is the **smart routing primitive** Franklin Agent uses to operate on a budget.

### What this means for OpenX

OpenX **does not run model inference** in the marketplace — we route to ClawRouter or directly to providers via the agent's chosen tools. The 78% saving accrues to the buyer, not OpenX. **What OpenX adds on top of BlockRun's intelligence:** the workflow composition + persistent memory + dual-privacy.

## 8. The Franklin Agent thesis (verbatim)

> *"The AI agent that pays for its own AI. Franklin Agent holds USDC and spends it on the AI it needs — picks the best model per task, buys trading data, generates images, searches the web. You set the budget. It runs it."*

Source: franklin.run.

This is the canonical "agent pays its own bills" pattern. n-payment v0.23 self-funding loop is the parallel construct on the n-payment side.

### What this means for OpenX

**OpenX hosts Franklin-style agents as workflow listings.** A seller can list a "monthly competitor research workflow" that the agent buys monthly via subscription-style x402 (TBD; not v1) or per-month-on-demand. Franklin Agent itself can call OpenX listings as its tools — composability is automatic via the MCP gateway.

## 9. Direct comparison table

| Dimension | BlockRun seller path | OpenX seller path (today + PRD-14/15) |
|---|---|---|
| Sign-up surface | Telegram DM → manual review | `/seller/onboard` 5-step wizard |
| Time to listing | Days–weeks (manual integration) | <5 min (self-serve) |
| Listing format | Curated catalog, partner-controlled | Self-serve, manifest-driven |
| Listing kinds | API endpoint only | API endpoint **+ workflow + skill** |
| Take rate | 5% margin (on settlement) | 5% (matched) |
| Provider distribution | BlockRun MCP + Claude Code path | OpenX MCP **+ AgentCash auto-discovery via OpenAPI** |
| Privacy at rest | none required | **auto-detected: Fhenix CoFHE or Seal+Walrus+MemWal** |
| Persistent memory | none | **L1→L5 cognitive memory baked in** |
| Reputation | none | 5-star + verified-buyer reviews + per-domain eval harness |
| Workflow composition | user-side scripts (community projects show this) | **first-class workflow listing primitive** |
| Settlement networks | Base, Solana | Base, Solana, **Sui, Arbitrum (Fhenix), Stellar, Initia, XRPL** |
| Fiat on-ramp | none (USDC only) | Stripe Connect (Day 60) |

## 10. What we copy outright from BlockRun

1. **5% margin floor** — same as ours; market-rate.
2. **Per-call USDC settlement** — already in `paymentGate.ts`.
3. **MCP server ergonomics** — `claude mcp add openx -s user -- npx -y @openx/mcp@latest` matches BlockRun's pattern.
4. **Free public passthrough for free tools** — same model for free-tier listings.
5. **Provider table with transparent pricing** — `/marketplace/observatory` (PRD-13 stretch) shows the same.
6. **Per-network gateway pattern** — `api.openx.so` (Fhenix), `sui.api.openx.so` (Sui Trustless tier), `stellar.api.openx.so` (PRD-10 multi-rail) — symmetric to `blockrun.ai` / `sol.blockrun.ai`.

## 11. What we improve over BlockRun

1. **Self-serve seller onboarding** — no Telegram, no manual review.
2. **Workflow as a listing primitive** — eliminates user-side composition burden.
3. **Cross-domain catalog** (marketing / finance / research) — BlockRun is models + data, no domain tagging for human buyers.
4. **Persistent memory** — agents get smarter; BlockRun is stateless per call.
5. **Network-aware privacy** — Fhenix CoFHE or Seal+Walrus+MemWal vs none.
6. **Multi-rail beyond USDC-Base/Solana** — RLUSD on 6 chains, iUSD on Cosmos, MGUSD on Stellar, FHERC20.
7. **Credit card payment** (Stripe Connect, Day 60) — non-crypto-native buyers.
8. **Reputation + reviews + eval harness** — BlockRun is curated by their team only.

## 12. BD asks to BlockRun this week

DM template (week of 2026-06-15) — Pham → @bc1max:

> *"Hi @bc1max — Pham at OpenX. Big fan of the marketplace + ClawRouter MIT. We just shipped a self-serve seller marketplace targeted at non-developer buyers (marketing/finance/research humans). Three asks: (a) is it OK if we Path-A import the 18 marketplace listings as `BlockRun Curated` listings on OpenX? Buyers pay you at the same per-call price; we add a 5% concierge margin only on top. (b) Substack #7 (Jun 29) is a co-bylined piece on the three layers — would love your team to co-author. (c) we ship the dual-privacy switch (Fhenix vs Seal+Walrus) Jun 30 — would love a 30-min review + ecosystem-listing exchange. Ping back: pham@openx.so / OpenX TG."*

## 13. Bottom line

BlockRun built the canonical seller-side gateway and proved the M2M model at 4.5M+ monthly calls. **Their structural ceiling is the Telegram-gated onboarding** — every new partner is hand-integrated. OpenX onboards self-serve at the same 5% take rate, adds workflow + memory + privacy + multi-rail on top, and treats BlockRun as one of its most important *integration partners and lighthouse sellers*. Both win.
