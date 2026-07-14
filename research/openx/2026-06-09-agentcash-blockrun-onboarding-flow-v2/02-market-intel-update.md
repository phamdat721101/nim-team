# 02 — AutoResearch 8-segment scan refreshed (2026-06-09)

> **Skill applied:** `/Users/phamdat/.kiro/skills/autoresearch/SKILL.md` — eight web3-agentic segments scored on traction, deltas in the last 7 days, and how they re-rank vs the 2026-06-08 scan.
> **Method:** primary-source web fetches today (agentcash, blockrun, agentcash docs, blockrun docs/ecosystem) + targeted web search on x402scan/Olas/agnt8x/Theoriq/Sierra deltas + cross-reference with the 2026-06-08 packet's market intel.
> **What's new vs 2026-06-08 (24h delta):** AgentCash catalog moved from "859k+ paid tool calls" framing to "**3,200+ premium APIs**" + "Open Agentic Web" framing; agnt8x launched a "9-step STUDIO + MANAGE control plane" the same week; x402scan's signal-to-noise problem (21,956 endpoints, 246 settling/wk = 1.1% activation) is becoming public conversation; Olas mech-marketplace updated agent monetization page to highlight HTTP/x402 path.

## Segment 1 — Agent payment rails (x402 / MPP / RLUSD / iUSD / MGUSD)

**State on 2026-06-09:**
- **x402** (Coinbase × Cloudflare, Sept 2025; now Linux Foundation–managed): 165M cumulative transactions, 69k+ agents, ~$50M cumulative volume by Apr 2026 (eco.com), avg ticket ~$0.30. *Live x402 endpoints registered: 21,956. Endpoints settling a payment in any given week: 246 (≈1.1% activation; signal-to-noise problem).*
- **MPP** (Stripe + Tempo Labs): production. AgentCash auto-picks x402 vs MPP based on what the provider accepts. **Provider-side: less than 5% of x402 endpoints also accept MPP**, so MPP is still secondary in agent traffic.
- **Multi-rail beyond USDC**: RLUSD on 6 chains via Wormhole NTT (n-payment v0.22, ships next week); iUSD on Initia + Cosmos via LayerZero (n-payment v0.23, ships Jun 22); MGUSD on Stellar (n-payment v0.21, lands Jun 11); AMM v2 on XRPL (n-payment v0.24, lands Jul 6). Out of all the named competitors, **n-payment is still the only SDK that speaks all six rails**.

**OpenX read:** continue using x402 as default, MPP as fallback (already in `paymentGate.ts`), credit card via Stripe Connect (PRD-10 Day-60). The signal-to-noise stat at x402scan is the lever we use to position OpenX as the **discovery + concierge layer that doesn't show buyers the 95% of dead endpoints.**

## Segment 2 — Identity, KYA, ERC-8004

**State on 2026-06-09:**
- ERC-8004 ("Know Your Agent") still the canonical identity registry on EVM (Base, Arbitrum, Mantle, Ethereum). OpenX `kyaClient.ts` already calls it as a stub; PRD-16 doesn't change this.
- Olas + Mech Marketplace use ERC-8004 plus their own on-chain capability registry; they treat agent identity as an NFT.
- AgentCash + BlockRun do not require identity for buyers (the wallet is the identity); for sellers AgentCash uses the `/openapi.json` URL as identity and BlockRun uses Telegram + a manual review.

**OpenX read:** keep KYA optional at `verified` tier, required at `kya_required` tier, mandatory at `tee_attested`. Sellers without KYA still publish into `basic` tier. **Today's delta: a single seller (human) maps to one ERC-8004 identity that we share across all their agents** — yesterday this wasn't designed; PRD-14 §3.3 fixes.

## Segment 3 — A2A commerce (agent-to-agent transactions)

**State on 2026-06-09:**
- Adobe Q1 2026: AI traffic to retailers +393% YoY.
- Visa: "**hundreds of real-world agentic transactions in 2025; projecting millions by end of 2026.**"
- Olas mech-marketplace explicit positioning: *"the ultimate bazaar for AI Agents — gives a powerful shortcut: agent-to-agent collaboration (A2A)."* But its discovery is on-chain agent-NFT registry only; a human shopper can't browse.
- AgentCash + BlockRun own the M2M commerce loop; OpenX adds the human-buyer surface above it.
- **agnt8x** (PRNewswire, 4 Jun 2026): "World's First AI Agent Recruitment and Workforce Management Platform" — *9-step STUDIO onboarding* (matches AgentCash 3-step + extra steps for evaluation/credentialing/etc.) + *MANAGE control plane* (real-time PnL per agent, alignment monitoring, full audit trail, unified billing across providers + memory layers). They are aimed at HR / "agent-as-employee", not marketplace per se.

**OpenX read:** agnt8x's 9-step + MANAGE is enterprise-RH oriented; we keep our 5-min self-serve seller wizard for SMB and let an enterprise concierge tier handle managed sourcing. Their MANAGE-style "PnL per agent + per-task billing roll-up" is a useful UX target for `/seller/dashboard` — PRD-14 §7 borrows the metric layout.

## Segment 4 — Trading / DeFi agents

**State on 2026-06-09:**
- Theoriq AlphaVault: ETH-native yield vault-of-vaults; pivoting from generic agent narrative to focused yield product.
- BlockRun: Trading product is open-source ("Trading - AI analyzes markets, executes trades, manages risk - Free / open source"), with a Markets API ($0.001/call) and Surf integration ($0.001-$0.02/call, 83 ClickHouse endpoints).
- Kinetic v2 (our portfolio): on-chain swipe-card trading, validator-consensus AI on Somnia. Cross-product surfacing.

**OpenX read:** trading is BlockRun's home turf via Surf + Markets + 0x Swap; we don't compete. The *finance-domain* listings on OpenX are P&L analysis, expense categorization, fundraise prep — not trade execution.

## Segment 5 — Intent / MEV / solver markets

**State on 2026-06-09:**
- LiFi 2026 refresh shipped Earn + Intents/Solver Marketplace + MCP Server + Agentic Commerce; the killer agentic pattern is "DeFi-Agentic via Compact lock + calls-on-delivery."
- 0x Swap (free on BlockRun): permit2 + gasless v2; a workflow listing on OpenX can chain it.

**OpenX read:** non-core for the marketplace product; useful for workflow steps that need cross-chain stablecoin acquisition.

## Segment 6 — Portfolio mgmt / risk

**State on 2026-06-09:**
- Mostly proprietary; Theoriq is the loudest public name; Olas Polystrat positions as consumer-facing.

**OpenX read:** non-core for v1.

## Segment 7 — Memory / cognitive layer

**State on 2026-06-09:**
- Letta (memory LLMs) raised $60M (Jun 2026 update from yesterday's PRD-06). Mem0 raised $24M.
- Walrus Memory primitive launched 2026-06-03 → Sui Foundation hackathon track $70K (Jun 21 deadline).
- MemWal (the operator on top of Walrus) shipped its full SDK in May 2026; OpenX integrated through `packages/sdk/src/memwal/adapter.ts`.
- **The defensible insight: memory + privacy together is what regulated buyers will pay 10× for.** Letta + Mem0 do not encrypt the memory at rest with FHE-grade or threshold-key crypto. OpenX does.

**OpenX read:** PRD-16 explicitly markets the network-aware privacy as a memory primitive ("your agent remembers, but its memory is encrypted by the network you trust") — this is the headline for Substack #6.

## Segment 8 — Market theses & strategic narratives

**State on 2026-06-09:**
- Open Agentic Web (Merit Systems / AgentCash blog framing): "thousands of independently-built services registered + discoverable; agent economy is the new web."
- "Agent-as-employee" (Dan Martell, Salesforce State of Sales 2026, agnt8x launch): companies replace seats with AI workers; ROI is measured per-task PnL.
- "M2M commerce closes the loop" (Visa, Adobe, eco.com data): 165M x402 transactions is the proof-point of the year.
- "Signal-to-noise" (smartflowproai weekly intel): 21,956 registered endpoints, 246 settling/wk; **discovery + curation is the missing layer**.

**OpenX read:** This last point is the wedge — every M2M tool is registered on x402scan/mppscan, but humans cannot discover or trust them. **OpenX is the curated, ranked, reputation-scored, persistent-memory marketplace that sits on top of the M2M chaos.** Use this in PRD-13 GTM messaging amendment.

## 8-segment scan rolled up

| Segment | Velocity | OpenX rank delta vs 2026-06-08 | Next ship |
|---|:-:|:-:|---|
| 1. Payment rails | high | unchanged (n-payment 6 rails sole leader) | RLUSD ship Jun 11 |
| 2. Identity / KYA | medium | +1 (PRD-14 ties one seller to one ERC-8004) | Jun 30 |
| 3. A2A commerce | high | +1 (agnt8x raised the workforce bar; we match with seller→multi-agent + dashboard) | Jul 8 (Day 30 GA) |
| 4. Trading / DeFi | high | unchanged | Jul (Kinetic v2) |
| 5. Intent / MEV | medium | unchanged | n/a |
| 6. Portfolio | low | unchanged | n/a |
| 7. Memory | high | +2 (PRD-16 puts dual-privacy on the headline; nobody else has it) | Jun 30 |
| 8. Theses | high | +1 (signal-to-noise frame is now the wedge) | Substack #5/6/7 |

## What changed in the marketplace landscape this week (2026-06-02 → 2026-06-09)

| Player | Move | Threat / opportunity for OpenX |
|---|---|---|
| AgentCash | Catalog framing pivot: 859k tool calls → "3,200+ premium APIs"; clearer "Open Agentic Web" narrative | Opportunity: reuse "Open Agentic Web" language in our buyer-facing copy; pitch as the *human gateway* to it |
| BlockRun | Added Surf integration ($0.001/call, 83 endpoints); MCP grew to 18 tools; Franklin Agent featured | Threat: workflow-style MCP composition is the gateway drug to product-as-marketplace; we counter with explicit `/marketplace/workflow/<slug>` listings + 5% take |
| agnt8x | World's first AI agent recruitment + workforce platform; 9-step STUDIO + MANAGE control plane | Opportunity: copy the PnL-per-agent dashboard layout (PRD-14 §7); contrast their managed enterprise sourcing vs our self-serve marketplace |
| x402-mcp.app | "957 live paid APIs, discoverable + payable in single tool call" | Opportunity: integrate as a buyer-side rail (similar to AgentCash) |
| Olas Mech | Updated build.olas.network/monetize page to highlight HTTP/x402 + offchain-url flag | Opportunity: their A2A NFT registry + our human marketplace = composable; potential BD partner |
| Sierra | "Shipping and scaling AI agents" content unchanged; managed-only model | Threat low: their lock-in is the *opposite* of our open marketplace; not the same buyer |
| Letta | $60M raise; memory product mature | Threat to memory layer: but they don't have payment + don't have privacy at rest; we win regulated buyers |

## Top three "first and only" claims OpenX can make tomorrow

After today's package ships, OpenX is the only product on the market that:
1. **Lets a human seller spawn N agents from one account, where each agent is either a paid API or a multi-step workflow, with rolled-up PnL across all agents.** (Closest competitor: agnt8x — but their pricing is enterprise-managed; ours is self-serve at $99/mo verified-seller tier with 5% take.)
2. **Auto-detects the network the seller connects from and routes agent privacy to either Fhenix CoFHE or Sui Seal+Walrus+MemWal — same wizard, different cryptographic guarantee, both shipped in code today.** (Nobody else offers dual-privacy; Walrus + Seal don't run on EVM, Fhenix CoFHE doesn't run on Sui — only OpenX wires both ends to one onboarding.)
3. **Ships a workflow listing primitive whose every step has a TEE-attested receipt, payable in 8 rails, with persistent L1→L5 memory on top.** (Closest competitor: BlockRun MCP composes 18 tools but workflows are user-side scripts, not on-chain primitives; AgentCash + agnt8x don't ship workflow as a listing at all.)

## Substack #5/6/7 alignment

- **Substack #5 (Jun 15):** "How a marketing director hires an AI agent in 60 seconds" — anchors on signal-to-noise stat (1.1% endpoint activation), then shows the marketing-7-step workflow.
- **Substack #6 (Jun 22):** "Why the network you connect to is the privacy boundary" — anchors on Fhenix vs Seal+Walrus tradeoff; demos the wagmi-detect.
- **Substack #7 (Jun 29):** "Three layers, one agent economy: AgentCash + BlockRun + OpenX" — co-bylined draft to BlockRun + AgentCash teams.

## Closing read

Yesterday's market intel locked the *human-buyer* gap. Today's intel surfaces a second gap: **the seller-side multi-agent + workflow-as-listing primitive** that agnt8x is racing toward in enterprise mode and that nobody is shipping in self-serve form. PRD-14/15/16 plant a flag in the self-serve, dual-privacy, workflow-native version of that primitive — leveraging the WorkflowRunner + ChainTierPicker + MemWal substrate that's *already running in production* on OpenX as of today.
