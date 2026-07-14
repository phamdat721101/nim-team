# 04 — Competitive Battlecard: n-payment Paid MCP vs Coinbase MCP Triad

**Generated:** 2026-06-02
**Methodology:** `/competitive-battlecard` (Gstack)
**Audience:** BD outreach, sales conversations, foundation pitches, hackathon submissions, pitch deck appendix

---

## TL;DR — The one-sentence positioning

> **n-payment is the chain-agnostic, multi-protocol seller-side paid-MCP gateway that Coinbase explicitly does not ship.** Coinbase's MCP stack is buyer-side (wallet + discovery proxy); n-payment is the runtime sellers actually need to publish, monetize, and operate paid tools across 22 chains and 13 payment flows.

---

## A. Feature matrix — head-to-head

Six contenders, sixteen capabilities. **n-payment is the only stack that supports the full row across all sixteen.**

| # | Capability | n-payment v0.19 | base-mcp (deprecated) | Bazaar MCP Server | Agentic Wallet MCP | Generic x402+MCP example | Plain `@x402/express` |
|---:|---|:-:|:-:|:-:|:-:|:-:|:-:|
| 1 | Seller-side paid-MCP runtime | ✅ `createPaidMcpServer` | ❌ | ❌ (proxy only) | ❌ | ⚠️ DIY example | ⚠️ HTTP only, not MCP |
| 2 | MCP spec `2025-11-25` compliance | ✅ | ❌ archived | ✅ (buyer-side) | ✅ (buyer-side) | ✅ (single-tool) | ❌ |
| 3 | Custom JSON-RPC `-32402` payment-required code | ✅ | n/a | ✅ via `@x402/mcp` | ✅ via `@x402/mcp` | ❌ (uses HTTP 402 only) | n/a |
| 4 | Multi-runtime: Workers / Bun / Deno / Express / Node | ✅ all five | ❌ | ❌ (hosted only) | ❌ (CLI only) | ❌ stdio only | ⚠️ Express only |
| 5 | EVM x402 settlement | ✅ | ✅ | ✅ via CDP | ✅ Base/Polygon | ✅ | ✅ |
| 6 | Solana x402 (SVM) | ✅ | ❌ Base only | ✅ via CDP | ✅ | ✅ | ❌ |
| 7 | Stellar x402 + MPP Charge + MPP Session channels | ✅ all three | ❌ | ❌ (buyer-side) | ❌ | ❌ | ❌ |
| 8 | XRPL RLUSD with auto AMM swap | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| 9 | GOAT x402 with PegBTC + USDC Acquisition Router (3 rails) | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| 10 | Morph Hoodi sponsored x402 (zero-ETH buyer) | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| 11 | Flare x402 + gasless FXRP forwarder | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| 12 | Total chains supported | **22** | 1 (Base) | All x402 networks (via index) | 3 (Base, Polygon, Solana) | EVM + Solana | EVM only |
| 13 | Total distinct payment flows | **13** | n/a (DeFi tools, not flow) | 1 (x402 only) | 1 (x402 only) | 1 (x402 only) | 1 (x402 only) |
| 14 | Pricing engine (Demand / Reputation / Outcome strategies) | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| 15 | Session manager (batch + threshold settle) | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| 16 | ERC-8004 identity + reputation | ✅ (GOAT registries wired) | ❌ | ❌ | ❌ | ❌ | ❌ |
| 17 | ERC-8183 escrow (job lifecycle) | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| 18 | AP2 mandates (Google/FIDO Verifiable Intent) | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| 19 | Aave treasury auto-yield 2-6.5% APY | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| 20 | Multi-agent delegation + budget hops | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| 21 | Reputation router (cheapest / fastest / highest-rep) | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| 22 | Bazaar listing inheritance (auto-index via CDP settlement) | ✅ (planned) | n/a | ✅ (the index itself) | ✅ (consumer of) | ⚠️ (manual) | ⚠️ (manual) |
| 23 | AWS Bedrock AgentCore Gateway distribution | ✅ via Bazaar | n/a | ✅ (the target) | n/a (buyer-only) | ⚠️ (manual) | ⚠️ (manual) |
| 24 | Self-hostable, MIT-licensed | ✅ | ✅ (archived) | ❌ (closed Coinbase) | ❌ (closed Coinbase) | ✅ (example) | ✅ |
| 25 | Hosted managed gateway (planned) | ⏳ Sept 2026 (`mcp.n-payment.dev`) | ❌ | ✅ (Coinbase-owned) | ✅ (Coinbase-owned) | ❌ | ❌ |

Score: **n-payment is unique on rows 1, 7-11, 14-21.** Coinbase products are unique on row 25 (live hosted) — and Coinbase's product is a *buyer-side* hosted runtime, which doesn't compete with n-payment's *seller-side* hosted runtime.

---

## B. Why n-payment-built MCP services beat "Base MCP" — the six wedges

Each wedge maps to one or more matrix rows and is back-ed by source code or primary docs.

### Wedge 1 — Seller-side runtime gap

**Statement:** Coinbase ships zero seller-side hosted runtime. n-payment ships `createPaidMcpServer` today and a managed gateway in 90 days.

**Evidence:** Matrix row 1. `src/agent/mcp-server.ts:1-270` ships the runtime. Bazaar MCP Server docs explicitly say sellers self-host (`docs.cdp.coinbase.com/x402/bazaar` § "How it works").

**Customer outcome:** *"I'm a developer with a paid tool. With Coinbase, I deploy my own server, configure x402 + Bazaar extensions, integrate the CDP Facilitator, settle a payment, and wait for indexing. With n-payment, I write `paidTool({...})` and `await server.listen(8787)` — done in 5 minutes."*

### Wedge 2 — 22 chains vs 3

**Statement:** Agentic Wallet MCP supports Base, Polygon, Solana. n-payment supports those plus Arbitrum, Optimism, BNB, GOAT, Morph (mainnet + Hoodi), Flare (Coston2 + Songbird + mainnet), Tempo, Creditcoin, Stellar, XRPL, World — 22 total.

**Evidence:** Matrix row 12. `src/types.ts:5-30` ChainKey enum. docs.cdp.coinbase.com/agentic-wallet/mcp/welcome states *"Payments are supported on Base, Polygon, and Solana."*

**Customer outcome:** *"I want to monetize my data API in the XRPL Japan corridor. With Coinbase, I can't — Agentic Wallet MCP doesn't support XRPL. With n-payment, I get XRPL RLUSD with auto AMM swap from XRP."*

### Wedge 3 — 13 payment flows vs 1

**Statement:** Coinbase MCP is x402-only. n-payment includes x402 plus 12 more flows.

**Evidence:** Matrix row 13. `src/types.ts` ProtocolType enum. docs.cdp.coinbase.com/agentic-wallet shows only x402.

**Customer outcome:** *"My sellers want sub-cent micropayments. With x402 alone, every call costs $0.001+ in facilitator fees. With Stellar MPP Session channels (n-payment ships these), the per-call cost approaches zero."*

### Wedge 4 — Agent commerce primitives

**Statement:** n-payment ships PricingEngine (Demand / Reputation / Outcome), SessionManager (batch + threshold settle), PaymentNegotiator, ReputationRouter, DelegationManager, AgentCard, EscrowManager. Coinbase MCP ships none of these.

**Evidence:** Matrix rows 14-21. Source: `src/agent/pricing.ts`, `src/agent/session.ts`, `src/agent/negotiator.ts`, `src/agent/reputation-router.ts`, `src/agent/delegation.ts`, `src/agent/card.ts`, `src/agent/escrow.ts`.

**Customer outcome:** *"I want my paid tool to charge more during peak demand or less for high-reputation callers. With Coinbase MCP, I'd build it from scratch. With n-payment, I drop in `DemandStrategy({factor: 0.1})` or `ReputationStrategy({discount: 0.5})`."*

### Wedge 5 — ERC-8004 identity + reputation

**Statement:** n-payment registers seller MCPs in the GOAT identity registry and accumulates reputation in the GOAT reputation registry. No Coinbase MCP product has identity.

**Evidence:** Matrix rows 16-17. `src/goat/identity.ts:1-95`. `GOAT_IDENTITY_REGISTRY = 0x8004A169FB4a3325136EB29fA0ceB6D2e539a432`, `GOAT_REPUTATION_REGISTRY = 0x8004BAa17C55a88189AE136b182e5fdA19dE9b63`.

**Customer outcome:** *"My buyer agent wants to filter for sellers with >100 verified positive feedback events. With Coinbase MCP, the `payTo` address is anonymous. With n-payment, I query `getSummary(agentId)` on the on-chain reputation registry."*

### Wedge 6 — Self-hostable, no vendor lock-in

**Statement:** n-payment is MIT-licensed, source-available, and supports self-hosted facilitators (Morph Hoodi, Flare X402Facilitator). Coinbase MCP runs on `api.cdp.coinbase.com` only.

**Evidence:** Matrix row 24. `src/morph/facilitator.ts`, `src/flare/x402.ts`. Coinbase Bazaar MCP endpoint is the singular `/v2/x402/discovery/mcp` URL.

**Customer outcome:** *"I'm a regulated FI in Korea. CDP Facilitator routes through Coinbase's US infra, which complicates compliance. With n-payment, I deploy `createMorphHoodiFacilitator` on my own AWS Singapore region with my own sponsor wallet."*

---

## C. Objection handling — the eight most likely "why not Coinbase?" questions

### Objection 1 — *"Coinbase has the network effect. Why would I pick a smaller player?"*

**Response:** Coinbase has the **buyer-side** network effect (94K x402 buyers, AgentCore Gateway pre-integration, Agentic Wallet MCP across 6 LLM clients). n-payment **rides** that network effect — every n-payment-Gateway-hosted MCP server settles through CDP Facilitator, gets indexed in Bazaar, and is auto-discoverable from every Bedrock-hosted agent and every Agentic Wallet MCP user. **Coinbase distribution comes free if you list.** What Coinbase doesn't ship — the seller-side runtime, the multi-chain, the multi-protocol, the pricing strategies, the identity, the treasury — n-payment ships natively.

### Objection 2 — *"I only need Base. Why pay for 22 chains?"*

**Response:** You don't pay for 22 chains; you pay for the chain you actually use. The SDK's tree-shaking eliminates unused adapters at build time (per `src/index.ts` peerDependency model). Even Base-only sellers get value from features Coinbase MCP lacks — pricing strategies, session manager, ERC-8004 reputation, Aave treasury yield. And the moment a Korean OFW corridor or a Stellar SME workflow becomes interesting, you're already on the right SDK.

### Objection 3 — *"x402 is the standard. Why care about MPP / Stellar Session / Morph?"*

**Response:** x402 charges $0.001/tx via CDP Facilitator. At 100K tx/mo, that's $100/mo of pure friction the seller absorbs (or Coinbase absorbs, depending on tier). Stellar MPP Session channels are **per-call free** — you settle in a single batch when the channel closes. For sub-cent micropayments (the Long Tail of agent calls), Stellar Session is 100x cheaper. n-payment lets you accept x402 *and* Stellar Session *and* Morph Hoodi *simultaneously* — buyers pick the cheapest rail, sellers don't care.

### Objection 4 — *"Doesn't Coinbase Bazaar already do discovery?"*

**Response:** Yes, and n-payment uses it. n-payment-Gateway-hosted MCPs declare the `bazaarResourceServerExtension` and route initial settlements through CDP Facilitator → automatic Bazaar listing. n-payment is **complementary to Bazaar discovery, competitive on the seller-side runtime**. The two products fit cleanly together. (This is the same logic Coinbase uses for Anthropic / AWS — multi-vendor by design.)

### Objection 5 — *"I'll just use the generic x402+MCP example from the docs. Why pay?"*

**Response:** The reference example is single-tool stdio (Claude Desktop only) and has no production hardening — no retry logic, no idempotency, no policy engine, no audit log, no batch settlement, no multi-chain. For prototyping, the example is fine. For 1K+ tx/mo with paying customers, you'll either rebuild it from scratch (3-6 weeks of dev time) or migrate to n-payment. The Gateway is $19/mo at the Pro tier — less than 4 hours of senior dev rate.

### Objection 6 — *"What about Anthropic shipping native paid-MCP support?"*

**Response:** Anthropic has not announced this. If they do, n-payment is the seller-side runtime that publishes to Anthropic's catalog — same way it publishes to Bazaar today. Anthropic and Coinbase have different product strategies: Anthropic is the agent-context layer, Coinbase is the payment + buyer-discovery layer. Neither will ship a *seller* hosting product in the foreseeable future. n-payment occupies the seller layer, which is multi-platform by definition.

### Objection 7 — *"I have a high-volume API. Won't your facilitator break?"*

**Response:** n-payment supports three facilitator backends: CDP Facilitator (free tier, $0.001/tx above tier), self-hosted Morph Hoodi facilitator (zero-cost beyond your gas budget), self-hosted Flare X402Facilitator. The Gateway runs the appropriate backend based on your tier. At Team and Enterprise volume, you pay zero facilitator fees because we deploy the Morph Hoodi runtime in your account.

### Objection 8 — *"Why should I trust n-payment with my sellers' funds?"*

**Response:** **n-payment never custodies funds.** USDC settles directly buyer-to-seller via on-chain x402 (or whichever protocol). The Gateway is a runtime + dashboard + reputation overlay; it does not hold seller balances. Same custody model Coinbase uses for Bazaar discovery. The seller's `payTo` address is the only place USDC lands. The volume fee charged by Gateway (0.5% above the tier allowance) is settled separately, not deducted from the seller's USDC.

---

## D. Win patterns + loss patterns

### Where n-payment wins decisively

1. **Multi-chain seller** — needs at least one chain Coinbase doesn't support (XRPL, Stellar, GOAT, Morph, Flare, Creditcoin, Tempo, BNB, Arbitrum, Optimism). **n-payment is the only option.**
2. **Multi-protocol seller** — needs at least one flow beyond x402 (Stellar Session for sub-cent micropayments, Morph Hoodi for zero-ETH buyers, Flare Gasless for FXRP). **Same.**
3. **Agent-commerce-heavy seller** — needs PricingEngine, ReputationRouter, DelegationManager, EscrowManager. **n-payment is the only option.**
4. **Identity-aware seller** — needs ERC-8004 registration + reputation. **n-payment is the only option.**
5. **Self-hosted-mandate seller** — regulated FI / corporate compliance, can't depend on Coinbase US infra. **n-payment is the only option.**
6. **Multi-publisher organization** — wants team access controls + per-publisher analytics. **n-payment Team tier is the only option.**

### Where Coinbase MCP wins (today)

1. **Pure Base + USDC + x402 buyer-side need** — a developer who only consumes paid APIs from Claude Desktop on Base. Agentic Wallet MCP is the simpler choice. (n-payment can match this if we ship `@n-payment/wallet-mcp`, but that's a Phase 2 product.)
2. **Want zero infrastructure decisions** — Bazaar MCP Server hosted by Coinbase Just Works. (n-payment Gateway matches once it ships in Sept 2026.)

### Loss patterns to mitigate

| Loss pattern | Mitigation |
|---|---|
| "I tried installing your SDK and got 6 npm warnings about missing peer deps" | v1.0 architecture refresh splits into core + per-protocol packages (per `2026-06-01/03-architecture-security-upgrade.md`) |
| "Your hosted gateway isn't live yet" | The SDK works without Gateway today. Gateway is enhancement, not requirement. Ship the lighthouse paid MCPs first to prove the value, then close on the Gateway. |
| "Coinbase has the brand" | Lead with primary data and source-grounded claims, not brand. Show the `createPaidMcpServer` 5-line snippet. Engineering credibility wins this. |

---

## E. Three positioning lines, battle-tested

Run all three through the [`positioning-ideas`](../../../../.kiro/skills/positioning-ideas/SKILL.md) lens. Pick one for the website hero; rotate the others through case studies and outreach.

### Line 1 — Stripe analog

> **The Stripe for paid MCP servers.**
> Publish your tool as a paid MCP in 5 minutes. Sell across 22 chains and 13 payment flows. Built on the open SDK that Coinbase Bazaar, AWS Bedrock, Claude, and Cursor already speak.

**Best for:** general developer audience, pitch deck, hero tagline.

### Line 2 — Gap-narrative

> **The seller-side runtime Coinbase chose not to ship.**
> Coinbase Bazaar discovers your tool. Agentic Wallet MCP lets buyers pay you. n-payment is what you actually run.

**Best for:** Coinbase-aware developers, technical conversations, foundation pitches. Direct, primary-source-supportable claim.

### Line 3 — Multi-protocol-bridge

> **One SDK. Twenty-two chains. Thirteen payment flows. The standards war is over for you.**
> Whether your buyer holds USDC on Base, RLUSD on XRPL, FXRP on Flare, or PegBTC on GOAT, your tool gets paid. n-payment abstracts the standard so you can focus on the tool.

**Best for:** chain foundation BD (XRPL, Stellar, Flare, Morph, GOAT — anyone who is not Base/Polygon/Solana), Asia distribution, regulated FI conversations.

---

## F. Five questions a Coinbase-leaning prospect will ask, with one-liner answers

| Question | One-line answer |
|---|---|
| *"Doesn't Coinbase already do this?"* | Coinbase ships buyer-side wallet + discovery; we ship seller-side runtime. Different layer. |
| *"What chains does Agentic Wallet MCP support?"* | 3 — Base, Polygon, Solana. We ship 22. |
| *"How long does it take to publish a paid MCP?"* | 5 lines of code, 5 minutes. With Coinbase: deploy own server, configure extension, settle once, wait for indexing. |
| *"Will my MCP be discoverable in Coinbase Bazaar?"* | Yes — n-payment Gateway routes settlement through CDP Facilitator, which auto-indexes you. |
| *"What's the cost?"* | SDK is MIT-licensed and free. Gateway: free tier covers 1K tx/mo; $19/$49/$99 tiers above that, plus 0.5% volume fee above tier allowance. |

---

## G. The pre-mortem — three scenarios that could break this battlecard

Run via `pre-mortem` skill. Each scenario rated tiger / paper-tiger / elephant.

### Scenario 1 — Coinbase ships hosted seller runtime in Q3 2026

**Type:** Tiger (real risk, but mitigatable)
**Likelihood:** 30-40% within 12 months
**Impact:** High — directly competes with mcp.n-payment.dev
**Mitigation:** Ship Gateway by Sept 2026. Lock in 100+ paying sellers + ERC-8004 reputation history before Coinbase enters. Brand-position as "chain-agnostic" against their inevitable "Base-first" framing.

### Scenario 2 — Anthropic ships a paid-MCP catalog (not runtime) and locks Coinbase Bazaar out

**Type:** Paper Tiger
**Likelihood:** 30%
**Impact:** Low for n-payment — if Anthropic has a paid-MCP catalog, n-payment publishes to it the same way it publishes to Bazaar. Multi-distribution by design.
**Mitigation:** Track `modelcontextprotocol.io` for catalog announcements. Ship a generic catalog adapter in the Gateway.

### Scenario 3 — MCP standard fragments (Claude-MCP vs OpenAI-Tools vs LangChain Tools)

**Type:** Elephant (unlikely but devastating)
**Likelihood:** 15%
**Impact:** High — would require multi-transport runtime
**Mitigation:** n-payment's `AgentProvider` is already transport-agnostic. Adding new wire formats (e.g., OpenAI Tools) is one new file alongside `mcp-server.ts`, reusing the same `handleToolCall`. The architecture is positioned for fragmentation, but the product would still need a few weeks of work to formalize.

---

## H. Distribution strategy in 5 lines

1. **List every n-payment-Gateway-hosted MCP in Coinbase Bazaar** — automatic via CDP settlement.
2. **Target AWS Bedrock AgentCore Gateway adoption** — Bazaar listing inheritance lands enterprise distribution.
3. **Submit to MCP catalog directories** — modelcontextprotocol.io, awesome-mcp lists.
4. **Author 5 lighthouse paid MCPs across 5 chains** — case studies + co-marketing with foundations.
5. **Hackathon channel** — every n-payment hackathon submission ships a paid MCP + lists on Gateway.

(Full plan: [`05-beachhead-attack-plan.md`](./05-beachhead-attack-plan.md).)

---

## Cross-references

- Coinbase MCP triad teardown: [`01-coinbase-mcp-triad-teardown.md`](./01-coinbase-mcp-triad-teardown.md)
- n-payment paid-MCP anatomy: [`02-n-payment-mcp-anatomy.md`](./02-n-payment-mcp-anatomy.md)
- Market state + standards-war scoreboard: [`03-agentic-market-state-2026-06.md`](./03-agentic-market-state-2026-06.md)
- Beachhead attack plan: [`05-beachhead-attack-plan.md`](./05-beachhead-attack-plan.md)
