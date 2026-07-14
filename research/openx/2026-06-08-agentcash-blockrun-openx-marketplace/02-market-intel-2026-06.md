# 02 — Web3 Agentic Market Intelligence — June 2026

> **Methodology:** AutoResearch skill 8-segment scan + Gstack frame check. Per skill rules, only findings scoring ≥9/15 (recency × reliability × actionability) included.
> **Inputs ingested today (2026-06-08):** agentcash.dev (full llms-full.txt — 859k+ paid tool calls, 207 routes, 6 stable* origins), blockrun.ai + /docs (4.5M+ monthly calls, 60+ models, 8 paid services, ClawRouter MIT, Franklin self-funding agent), x402scan.com/server/cbe8caef-... (BlockRun's "YOPO: You Only Pay for the Outcome" listing).
> **Inputs carried forward (≤30 days old):** 2026-06-04 cognitive-memory-marketplace research, 2026-06-04 MemWal × OpenX deep integration, 2026-06-06 YC pitch deck v2, 2026-06-07 ai-as-employee + iUSD-initia sessions.

## Executive summary (5 bullets)

1. **The agent-to-agent commerce loop is now structurally complete.** AgentCash on the buyer side (859k+ paid tool calls + $25 onboarding bonus + all major MCP clients integrated) and BlockRun on the seller side (4.5M+ monthly calls + Franklin self-funding agent + ClawRouter MIT) close the wallet → discovery → call → settle round trip. Agents already pay, today, at production scale, while humans aren't watching.
2. **Two camps converged on the same protocol stack.** Both AgentCash and BlockRun lead with **x402** (Coinbase / Linux Foundation) on **Base** + **Solana** in **USDC**, with **MPP** (Stripe / Tempo Labs) as the off-chain co-equal rail. The standards war is over for agent-API payments; the remaining wars are *above* the rail (catalog, ratings, identity, memory) and *adjacent* to it (RLUSD, MGUSD, iUSD, Stellar Anchor — multichain stablecoin reach).
3. **The seller-side spec consolidated on OpenAPI + `x-payment-info`.** Both AgentCash discovery (`/openapi.json` with `x-payment-info` per operation) and BlockRun docs explicitly cite the IETF API payment spec super-set. This is where OpenX must comply by default — and where we differentiate by adding *prompt manifest* on top (a higher-level seller spec for non-API sellers like agents/workflows that can't be expressed as raw OpenAPI).
4. **The human-buyer wedge is wide open.** Both AgentCash and BlockRun explicitly target *agents* as customers ("AI tools like Claude, Cursor, and Codex can now buy data and services on your behalf"). The CLI / MCP UX is hostile to non-developers. Stripe Connect, credit cards, and concierge chat are not in either roadmap. **This is OpenX's market.**
5. **Funding is loaded toward agent infra at $1.2B in 12-18 months.** Sierra ($175M Bessemer May 2026), Mem0 ($24M Salesforce Ventures Apr 2026), Letta ($60M Felicis), Halliday ($26M a16z), Theoriq ($14M Hack VC), plus AgentCash backers (Merit Systems / Linux Foundation) and BlockRun Labs (closed seed). The substrate locks in 2026; the marketplace layer is the *next* chapter.

## Market metrics — June 2026 baseline

| Metric | Value | Source | Recency |
|---|---|---|---|
| AgentCash paid tool calls (cumulative) | 859k+ | agentcash.dev home | 2026-06-08 |
| AgentCash routes live (across 6 stable* origins) | 207 (30+28+45+24+10+70) | agentcash.dev catalog | 2026-06-08 |
| BlockRun monthly calls | 4.5M+ | blockrun.ai home | 2026-06-08 |
| BlockRun models on gateway | 63+ | blockrun.ai home | 2026-06-08 |
| BlockRun countries served | 50+ | blockrun.ai home | 2026-06-08 |
| BlockRun paid services in marketplace | 8 | blockrun.ai home | 2026-06-08 |
| x402 services live (cumulative) | 618+ | blockrun.ai/docs | 2026-06-08 |
| x402 transactions (30d) | 75.41M+ (carried forward) | x402.org via May AutoResearch | 2026-05-16 |
| x402 volume (30d) | $24M+ USDC (carried forward) | x402.org | 2026-05-16 |
| Cumulative agent-payment volume across rails | $60M+/30d (carried forward, includes x402+MPP+Stellar+XRPL+RLUSD) | aggregated from 2026-06-06 RLUSD research | 2026-06-06 |
| AI infra raised (Q4 2025-Q2 2026) | $1.2B+ | Crunchbase aggregation in YC deck v2 | 2026-06-06 |
| Adobe AI traffic to retailers (YoY) | +393% Q1 2026 | Adobe via TechCrunch | Q1 2026 |
| Bain enterprise AI agent plan-to-deploy by 2027 | 67% | Bain *AI Survey 2026* | 2026 |
| McKinsey AI-replaceable knowledge work by 2027 | $80B/yr | McKinsey *State of AI 2026* | 2026 |
| Non-human identity ratio vs employees | 96:1 | Sean Neville / a16z (carried) | 2025 |

## Standards-war scoreboard (June 2026)

| Standard | Status | Evidence |
|---|---|---|
| **x402** (Coinbase/Linux Foundation) | **Winning. De facto for agent micropayments.** | 618+ live services per BlockRun docs; AgentCash + BlockRun both default to x402; n-payment SDK ships it; OpenX uses it as default rail in `paymentGate.ts`. |
| **MPP** (Stripe/Tempo Labs) | **Winning. De facto for off-chain co-equal.** | Both AgentCash and BlockRun discover endpoints' `x-payment-info.protocols` array containing `x402` AND `mpp`. Equal-status. |
| **ERC-8004** (Trustless Agents) | **Stable. Becoming the identity backbone.** | OpenX `agent-kya.ts` middleware parses ERC-8004 KYA headers; n-payment SDK ships it; Coinbase Bazaar uses it. |
| **AP2** (Google/FIDO) | **Emerging. Authorization layer.** | Cited in n-payment SDK; not yet in AgentCash or BlockRun surface; OpenX `bundleService.ts` issues AP2-style signed manifests. |
| **SIWX** (sign-in with X) | **Stable.** | Default AgentCash auth path before payment; carried forward by all agent wallets. |
| **L402** (Lightning) | **Fading.** Not cited in 2026-06 sources. | Skip. |
| **Kite** (early-2025 effort) | **Fading.** Not cited in 2026-06 sources. | Skip. |
| **OpenAPI + `x-payment-info`** | **Winning. The seller-side discovery spec.** | Both AgentCash docs and BlockRun docs name this. OpenX `routes/openapi.ts` already declares `x-price-usdc`, `x-kya-required`, `x-attestation-providers` — needs upgrade to standard `x-payment-info`. |
| **Prompt-manifest** (agent/workflow level) | **Greenfield. OpenX-only opportunity.** | No competitor publishes a higher-level manifest for *agent* / *workflow* sellers; AgentCash is API-only, BlockRun is API-only. |

## Segment-by-segment scan

### Segment 1 — Agent payment rails (HIGHEST PRIORITY)

**x402 (Coinbase/Linux Foundation):** 618+ services live (BlockRun docs). 75M+ tx / month carried forward from May. Both AgentCash and BlockRun lead with it. **Signal:** bullish.

**Coinbase agentic.market:** Carried forward — 22 chains × 14 flows; Coinbase Bazaar is single-chain Base-only on launch. **Signal:** stable competitor, Base-locked. n-payment v0.22 expansion across 6 RLUSD chains is the answer.

**MPP (Stripe/Tempo Labs):** Co-equal with x402 in both AgentCash and BlockRun. Both declare `x-payment-info.protocols: [{x402: {}}, {mpp: {method, intent, currency}}]`. Open standard, off-chain signed intent. **Signal:** bullish.

**Stellar (MGUSD, SCF v7):** carried forward — n-payment v0.21 ships SEP-24 anchor + MGUSD asset registry + Stellar Session channels. SCF #44 application due June 14. **Signal:** stable, payment-infra advantage.

**SpaceRouter / SpaceCoin:** carried forward — proxy-on-the-edge gateway. Niche but composable. **Signal:** neutral.

**Circle Nanopayments (Gateway):** carried forward — gas-free production. Less narrative weight in June. **Signal:** stable.

**RLUSD × Wormhole NTT:** n-payment v0.22 across 6 chains (XRPL, Ethereum, Base, Optimism, Ink, Unichain). XRPL Grants Wave 8 due June 13. **Signal:** OpenX advantage — neither AgentCash nor BlockRun support RLUSD at all.

**iUSD × Initia × Cosmos × LayerZero OFT:** n-payment v0.23 ships June 22, locks self-funding agent loop (idle iUSD → Echelon yield → re-supply). **Signal:** OpenX moat — first agentic SDK on Cosmos.

### Segment 2 — Agent identity & reputation

**ERC-8004:** Carried forward as identity backbone. OpenX `agent-kya.ts` ships parser. **Signal:** stable.

**Skyfire KYA:** Carried forward — competing identity-gate product. **Signal:** stable.

**Crossmint Agent Wallets:** Carried forward — adjacent. **Signal:** stable.

**AgentCash SIWX:** New finding. AgentCash uses SIWX (Sign-In with X) for endpoints requiring identity-only (no payment). The `fetch` tool tries SIWX first, falls back to x402 payment if route still returns 402. **Signal:** OpenX should adopt the same dual-flow pattern in `paymentGate.ts` for premium-but-not-paid endpoints (e.g., enterprise concierge access, identity-attested agents).

### Segment 3 — A2A commerce & marketplaces

**AgentCash (NEW DEEP-DIVE):** see `03-agentcash-teardown.md`. Headline: 859k+ paid tool calls, 207 routes across 6 stable* origins, $25 onboarding bonus, $100K bonus pool. Targets *agents* as buyers. **Threat to OpenX: low to medium.** They own the *agent-side* wallet/discovery/CLI; we own the *human-side* marketplace/concierge/credit card.

**BlockRun (NEW DEEP-DIVE):** see `04-blockrun-teardown.md`. Headline: 4.5M+ monthly calls, 60+ LLMs, ClawRouter MIT (cuts AI cost up to 78%), Franklin Agent (self-funding agent at franklin.run), 18 MCP tools. Targets *developers* primarily, with consumer Claude Desktop install path. **Threat to OpenX: medium.** They could ascend to a marketplace if they layer concierge + Stripe Connect, but their identity is "AI gateway", not "agent marketplace". Our wedge stays.

**Coinbase Bazaar:** stable. AgentKit + Bazaar. Single-chain Base-only.

**Virtuals Protocol + ACP (ERC-8183):** stable. 5,000+ agents on Arbitrum.

**Olas mech.market:** stable. Niche task market.

**Theoriq, Halliday, Sierra:** carried forward — all on-thesis but not direct comp.

### Segment 4 — Trading agents & DeFAI

**Bittensor SN8 (Taoshi):** carried forward. Trading subnet.

**Almanak, Giza/ARMA, Brian:** carried forward. Adjacent.

**Franklin Agent (BlockRun):** NEW. Self-funding agent at franklin.run. Holds USDC, spends it on AI it needs (best model per task, trading data, images, web). User sets budget; agent executes. **Signal:** novel UX. OpenX's "buyer pays operator-delegated balance" pattern (PRD-11 from MemWal session) is structurally similar — Franklin proves the market wants agents that pay themselves.

### Segment 5 — DeFi agents

Carried forward (Mozaic, dHEDGE, Sommelier, Enzyme). No new June updates worth scoring.

### Segment 6 — Intent / MEV / solver agents

Carried forward (Anoma, CoW, UniswapX, Across). No new June updates.

### Segment 7 — Portfolio management agents

Carried forward (dHEDGE, Enzyme, Coinrule).

### Segment 8 — Market theses & VC activity (recent funding)

| Company | Round | Lead | Date | Relevance |
|---|---|---|---|---|
| Sierra | $175M Series B | Bessemer | May 2026 | High — defines high-ASP agent-as-a-service |
| Mem0 | $24M Series A | Salesforce Ventures | Apr 2026 | High — memory primitive for agents |
| Letta | $60M Series A | Felicis | 2026 | High — open-source agent memory |
| Halliday | $26M | a16z crypto | 2025-26 | High — agent-workflow protocols |
| Theoriq (ChainML) | $14M | Hack VC | 2025-26 | Medium — agent collective intelligence |
| Adept | acquired | Amazon | 2024 | Medium — talent went to Amazon agent infra |
| Manus | growing | self-funded | 2026 | High — productized agent stack (cited in 2026-06-07 ai-as-employee research) |

## Research questions answered

1. **Q: Total agent-payment transaction volume across all protocols?**
   A: ~$60M / 30d combined (x402 + MPP + Stellar + XRPL + RLUSD + Solana). x402 alone $24M; AgentCash 859k+ cumulative paid tool calls is a meaningful share.

2. **Q: Which standards are winning?**
   A: x402 + MPP for payments (co-equal), ERC-8004 for identity, OpenAPI + `x-payment-info` for discovery. AP2 emerging.

3. **Q: Is ERC-8004 + x402 emerging as dominant stack?**
   A: Yes for identity + payment, plus MPP as off-chain co-equal. Both AgentCash and BlockRun adopt this stack.

4. **Q: New bundle innovation on agentic.market?**
   A: Bundles still single-protocol Base-only. n-payment v0.22 + v0.23 expand to 6+ chains.

5. **Q: New banks/card networks entering?**
   A: Stripe Connect remains the human-side rail nobody in agentic markets has wired up. Visa/Mastercard Agent Pay carried forward. **Opportunity for OpenX.**

6. **Q: Asia angle?**
   A: BlockRun "50+ countries served" — global reach but not Asia-specific. OpenX, n-payment have Korea/Japan adjacent positioning.

7. **Q: Latest raises (last 30 days)?**
   A: BlockRun Labs closed seed (terms private); AgentCash announced $100K user-incentive pool ($25 per onboarding); Sierra closed $175M; Mem0 closed $24M.

8. **Q: Technical breakthroughs?**
   A: AgentCash dual-flow `fetch` (SIWX-first, then payment fallback) is novel. BlockRun ClawRouter (open-source MIT, 78% cost reduction routing) is genuinely new. Both ship Franklin-style self-funding agents.

9. **Q: Regulatory?**
   A: GENIUS Act US, MICA EU, Singapore/Korea agent-payment-friendly regimes carried forward. No June change.

10. **Q: Threats to OpenX?**
    A: Two specific:
    - AgentCash adds a human-buyer surface (low probability — their team is engineer-tooling oriented; their `$25 bonus` page is the closest signal and it's still developer-targeted).
    - BlockRun adds Stripe Connect and concierge UI (medium probability — they have catalog + scale; they don't have memory + identity-gating for regulated buyers; the moat is Stripe Connect onboarding cost + 6 weeks of UX work).
    - Defense: ship `/marketplace` v1 in 30 days, ship credit card payment in 60 days, lock in lighthouse seller (BlockRun itself!) and 100 agents by 90 days.

## Competitive landscape map (updated)

```
                        SELLER SIDE                                BUYER SIDE
                  (publish + earn USDC)                       (discover + pay)
   ─────────────────────────────────────────────────────────────────────────────
                   ┌──────────────────┐    ┌────────────────────────────────────┐
   Agent           │ BlockRun catalog │    │ AgentCash CLI/MCP — npx agentcash  │
   ─────  ◀── ▶── ─┤ 60+ models, 8    │ ─▶ │ — 859k+ paid calls, 207 routes,    │
                   │ services, x402   │    │ MCP integrations everywhere         │
                   └──────────────────┘    └────────────────────────────────────┘
                            ▲                                  ▲
                            │                                  │
                            │       BOTH USE x402 + MPP        │
                            │       (de facto agent rails)     │
                            │                                  │
   ───────  ◀── ▶── ────────│──────────────────────────────────│──────────────
                            │                                  │
                   ┌────────┴──────────────────────────────────┴────────────────┐
   Human           │                                                            │
   ─────────       │                  THE GAP                                   │
                   │                                                            │
                   │   Buyer: human business (mkt dir, ops lead, SMB owner)    │
                   │   UX: chat with concierge, pay credit card, get work      │
                   │                                                            │
                   │   ────────  THIS IS OPENX's WEDGE  ────────                │
                   │                                                            │
                   │   Same x402/MPP/RLUSD/iUSD/MGUSD stack underneath.         │
                   │   New product layer: domain-tagged named agents,          │
                   │   prompt-manifest seller spec, LLM concierge,              │
                   │   Stripe Connect credit card, verifiable receipts,        │
                   │   persistent L1→L5 memory.                                  │
                   │                                                            │
                   └───────────────────────────────────────────────────────────┘
```

## Recommendations

### Pitch deck

- Add the AgentCash + BlockRun three-layer diagram to Slide 8 ("Competition") — it makes "Only X" undeniable.
- Cite "859k+ paid tool calls done by agents on AgentCash" as agent-side traction — proves the market exists, not a stretch claim.
- Add "ClawRouter cuts AI costs up to 78%" as evidence that *seller-side cost optimization* is a real customer pain, which OpenX can absorb (we'd ship a similar router at the marketplace level — see PRD-11 stretch goal).

### Product roadmap

1. **PRD-07 seller onboarding:** must support OpenAPI + `x-payment-info` import (so any AgentCash-discoverable origin can be listed on OpenX with one import); also support prompt-manifest publish for non-API agents/workflows. Two paths, one registry.
2. **PRD-10 payment metering:** the multi-rail dispatcher in `paymentGate.ts` already handles x402/MPP/Stellar/sui_usdc; extend to add RLUSD (v0.22) + iUSD (v0.23). Stripe Connect is the new top-level rail for credit cards.
3. **PRD-11 MCP gateway:** layer above AgentCash's `fetch` tool. OpenX MCP exposes `openx_concierge_match`, `openx_agent_invoke`, `openx_workflow_run` — under the hood, those tools call AgentCash's `fetch` to pay any of the 207 routes from 6 stable* origins. *We become an aggregator above an aggregator.*
4. **PRD-13 GTM:** lighthouse seller is BlockRun + AgentCash *themselves*. List BlockRun's chat-completion endpoint as `gpt-5-via-blockrun` agent. List AgentCash's `stableenrich` people-enrichment as `lead-enrichment` agent. We resell their work as named, domain-tagged, human-buyable agents with credit card payment.

### Content marketing

- Substack #5 (week of 2026-06-15): *"AgentCash gave agents wallets. BlockRun gave them a catalog. Now humans need the marketplace."*
- Substack #6 (week of 2026-06-29): *"How OpenX resells BlockRun + AgentCash as named agents to non-developers."*
- Substack #7 (week of 2026-07-13): *"30-day teardown — what we shipped on the OpenX marketplace v1."*

### Partnerships

- BD outreach to Merit Systems (AgentCash) — partnership: "OpenX users get $25 AgentCash bonus when they sign up" reverse-funnel.
- BD outreach to BlockRun Labs — co-launch: "Every BlockRun service available as an OpenX agent in 24h."
- Continue with: Walrus / MemWal team (already in flight from MemWal session); Tatum (already in flight); Initia + LayerZero + Agora + Cabal (n-payment v0.23 day-of-launch grant submissions).

## 90-day predictions (from this session)

| Prediction | Confidence | Falsifiable when |
|---|---|---|
| AgentCash launches a "marketplace" view (browse mode for humans) by Sept 2026 | medium | their site adds a `/marketplace` route |
| BlockRun adds Stripe Connect or PayPal for buyers | medium | their `/get-started` shows a credit card option |
| At least one big VC writes "agent marketplace" thesis with OpenX, AgentCash, or BlockRun named | high | a16z / Bessemer / Sequoia post |
| OpenX hits 1K paid executions/week by Day 90 (2026-09-06) | high (founder-controlled) | KPI dashboard |
| OpenX signs first $2K-$10K/mo enterprise concierge by Day 90 | medium | first invoice |
| OpenX listed on x402scan with same-tier visibility as BlockRun by Day 60 | high | x402scan listing |
| Coinbase Bazaar adds prompt-manifest support (catches up to OpenX) by Q1 2027 | low | their docs |

## Sources

| URL | Accessed | Pull |
|---|---|---|
| https://agentcash.dev | 2026-06-08 | Home |
| https://agentcash.dev/docs/llms-full.txt | 2026-06-08 | Full docs (~80 pages markdown) |
| https://agentcash.dev/docs/sell-to-agents | 2026-06-08 | Seller flow |
| https://agentcash.dev/docs/how-it-works | 2026-06-08 | Architecture |
| https://blockrun.ai | 2026-06-08 | Home |
| https://blockrun.ai/docs | 2026-06-08 | Docs |
| https://www.x402scan.com/server/cbe8caef-6324-4bd1-aee7-63d09fb4d1b9 | 2026-06-08 | "BlockRun — YOPO: You Only Pay for the Outcome" listing |
| https://x402.org | carried 2026-05-16 | Aggregate metrics |
| https://franklin.run | linked-by-blockrun 2026-06-08 | Franklin Agent self-funding agent reference |
| https://x402scan.com (top of catalog) | 2026-06-08 | "See All →" link from AgentCash home |
| https://mppscan.com | linked 2026-06-08 | MPP discovery scan (counterpart to x402scan) |
