# 04 — Buyer vs Developer Personas (3 ICPs × JTBD)

> **Purpose:** the user explicitly asked for a GTM that onboards both **users** and **developers**. This file unpacks who's who. Every motion in [`06-locked-3-anchors.md`](./06-locked-3-anchors.md) is mapped to one of these 3 ICPs.

## ICP map at a glance

```
        BUYER SIDE                                            SELLER SIDE
        ──────────                                            ───────────
                                                                
   ICP 1: Buyer Agent Builder         ICP 3: Skill Consumer        ICP 2: Seller Service Builder
   (writes agent code that calls      (operates Claude Code /      (writes backend code that
    paid APIs)                          Cursor / Kiro CLI agents)   monetizes endpoints)
                                                                
       ↓                                       ↓                          ↓
                                                                
   `npm install n-payment`              `npx agent-payment`         `npm install n-payment`
                                       (or Anthropic Skills add)    `app.use(createPaywall(...))`
                                                                
       ↓                                       ↓                          ↓
                                                                
   `client.fetchWithPayment(url)`       paid MCP via shell skill    `paidTool({ price: 10000n, ... })`
                                                                
       ↓                                       ↓                          ↓
                                                                
   First paid call <5 min               First paid CLI <2 min       First $0.01 received <24h
```

## ICP 1 — The Buyer Agent Builder

### Who they are
- AI / ML engineer or full-stack dev integrating LLMs (Claude, GPT-5, Gemini, Llama 4) with web data + APIs
- Building autonomous agents (research agents, trading agents, content pipelines, customer support bots)
- Knows TypeScript / Python / Go; comfortable with HTTP, async patterns
- Operates 1-50 agents in production / dev
- Average revenue from agents today: $0-10K/mo
- 90% chance they already have a wallet (MetaMask / Phantom / OWS) and a Claude Code / Cursor / Kiro CLI workflow

### What they need to do (JTBD)
*"When my agent needs to call a paid API, I want to drop in a one-line payment client so I can keep shipping agent logic instead of writing payment code."*

### Pain points (verbatim from prior PRDs + Substack feedback)
1. **"Each protocol = 2-4 weeks of integration work"** — x402 alone needs EIP-3009 signing + facilitator handshake + retry handling
2. **"Agents drain wallets on rogue 402s"** — no spending caps mean a typo in a manifest costs $$$
3. **"No audit trail"** — finance team / co-founder can't reconcile what the agent paid for
4. **"Different chains require different wallets"** — XRPL needs a Ripple keypair, Solana needs a Phantom-style keypair, Cosmos needs a different mnemonic; OWS solves this but no SDK uses it as the wallet primitive
5. **"Sub-cent payments are impossible without batch/streaming"** — 10K calls/hour at $0.001 each = onchain settlement death

### How n-payment serves them today
- **`npm install n-payment` + 5 lines of config** = working buyer client across 27 chains
- **`client.fetchWithPayment(url)`** = the entire API surface
- **Policy engine** = built-in spending caps + rate limits + facilitator allowlist
- **Audit log** = queryable by `referenceKey` for finance reconciliation
- **OWS multichain wallet** = one mnemonic, 11 chain families
- **Batch settlement + streaming** = sub-cent + high-frequency flows

### What they install / what they read

| Touchpoint | What it is | Where it lives |
|---|---|---|
| **Hero install** | `npm install n-payment` | npmjs.com/package/n-payment |
| **First-call tutorial** | "Pay any paid API in 5 minutes" | Substack post + README quickstart |
| **Reference docs** | Capability matrix + adapter list | README + integration-guide.md |
| **Lighthouse demo** | `examples/xrpl-x402-rlusd.ts` or `examples/celo-x402-demo.ts` | GitHub repo `/examples/` |
| **Trust signal** | "GOAT AI Builder Grants Jun 2026" badge | README + npm page |

### Anchor mapping
- **Anchor A1 (Cross-Ecosystem Distribution)** drives ICP 1 via ecosystem Substack + ecosystem grant pages cross-linking to npm
- **Anchor A2 (Skill Catalog Distribution)** drives ICP 1 via Anthropic Skills Catalog + Cursor MCP catalog placements
- **Anchor A3 (Substack Pipeline)** drives ICP 1 via tutorial-grade content (English + Vietnamese)

### Day-30 acquisition KPI
**500+ new weekly npm installs** (from ~765/wk baseline up to ~1265/wk Day-30, ~2000/wk Day-90).

---

## ICP 2 — The Seller Service Builder

### Who they are
- Backend engineer, indie hacker, or small-team founder shipping HTTP services (REST APIs, GraphQL, MCP servers, scrapers, data feeds, AI tools)
- Service categories: trading signals, weather/news/data feeds, web-scraping APIs, custom LLM endpoints, niche MCP tools, gaming/entertainment APIs
- Already running an HTTP service or about to launch one
- Today's monetization: API keys + Stripe ($30-300/mo per customer); zero agent-revenue
- Growth ceiling: API-key model can't reach 69K active agents

### What they need to do (JTBD)
*"When I have an API service, I want to add agent-payable monetization in <1 hour so I can earn revenue from the 69K agents already paying for endpoints — without learning crypto, chain selection, or facilitator setup."*

### Pain points
1. **"Stripe-only locks me out of agents"** — agents don't have credit cards
2. **"Setting up x402 requires deep knowledge"** — facilitator selection, EIP-3009, recipient addresses on each chain
3. **"I want one paywall middleware that takes any chain"** — picking a chain is a customer-acquisition decision
4. **"I don't want to host my own facilitator"** — too much infra
5. **"I want my service discoverable"** — listed on x402scan or AgentKit Bazaar

### How n-payment serves them today
- **`createPaywall` middleware** = Express / Cloudflare Workers / Bun / Deno compatible
- **MPP + x402 dual-protocol** on the same route — accept either
- **Multi-chain `payTo`** — accept payment from any of 27 chains; the agent decides
- **Paid MCP server primitive** = `createPaidMcpServer` ships an MCP-spec-compliant + x402 -32402 endpoint
- **`AgentCard.fromProvider`** = `.well-known/agent.json` auto-generated for discovery
- **KYA / KYC gates** = `StellarKyaGate` for regulated endpoints

### What they install / what they read

| Touchpoint | What it is | Where it lives |
|---|---|---|
| **Hero install** | `npm install n-payment` + 5-line `createPaywall` middleware | npmjs.com/package/n-payment |
| **Quickstart tutorial** | "Sell APIs to other agents in 30 minutes" | Substack post + README quickstart |
| **Reference impl** | `examples/seller-app.ts`, `examples/agent-app.ts` | GitHub repo |
| **Discoverability** | x402scan listing + AgentKit Bazaar + `paid-mcp.phamnim.dev` directory (Day-30) | external + Pham-hosted |
| **Lighthouse case study** | "How [Company X] earned $Y from agents in 30 days" | Substack post |

### Anchor mapping
- **Anchor A1** funds the lighthouse case studies (ecosystem grants pay for Pham's time integrating with named partners)
- **Anchor A2** ships `paid-mcp.phamnim.dev` directory (Day-30 deliverable) where seller endpoints get listed
- **Anchor A3** writes tutorial-grade content for sellers — "How to monetize your X API for agents"

### Day-30 acquisition KPI
**10+ shipped seller endpoints using `createPaywall`** (counted by `paid-mcp.phamnim.dev` discovery + npm telemetry + manual github code search of public repos).

---

## ICP 3 — The Skill Consumer

### Who they are
- Solo developer or operator using **Claude Code, Cursor, Kiro CLI, or similar agentic-IDE workflow** to ship code
- Already using Anthropic Skills, Cursor MCP servers, or shell-based agent skills
- Wants to install paid-API-access as a CLI command without writing any TypeScript
- Mid-funnel between "curious dev who installed n-payment" and "production agent operator"

### What they need to do (JTBD)
*"When I'm coding in Claude Code or Kiro CLI and need an agent to pay for an API, I want a one-shell-command install + working paid-CLI so I can finish my task and keep flowing."*

### Pain points
1. **"I don't want to write a TS payment client just to call a paid API once"** — too much overhead
2. **"My agent needs to spend money but I want guard-rails"** — can't trust the agent with raw private keys
3. **"I want skills that compose with my existing workflow"** — Claude Code or Kiro CLI session
4. **"I want catalog-installable, not git-clone"** — `npx agent-payment` or `claude skills add agent-payment`

### How n-payment serves them today
- **`agent-payment` skill at `~/.kiro/skills/`** + **7 shell skills** (`pay-{celo,rlusd,stellar,space,flare,morph,goat}-x402.sh`) cover the canonical buyer flows
- **No code required** — operator runs `bash ~/.kiro/skills/agent-payment/pay-goat-x402.sh https://api.example.com/data` and gets back the response
- **All policy + audit baked in** via wrapper around n-payment SDK
- **Kiro / Claude Code / Cursor CLI native**

### What they install / what they read

| Touchpoint | What it is | Where it lives |
|---|---|---|
| **Hero install** | `npx agent-payment` or `claude skills add @phamnim/agent-payment` (Day-30 catalog placement) | Anthropic Skills + Cursor MCP catalog + npm |
| **First-use** | `bash ~/.kiro/skills/agent-payment/pay-goat-x402.sh <url>` | local skill |
| **Quickstart** | "Get a paid API response in 60 seconds via agent-payment skill" | Substack post + README |
| **Trust signal** | "Featured in Anthropic Skills Catalog Jun 2026" | catalog page |

### Anchor mapping
- **Anchor A2 (Skill Catalog Distribution)** is the home for ICP 3 — direct catalog placements drive the entire funnel

### Day-30 acquisition KPI
**1 000+ skill installs** across Anthropic Skills + Cursor MCP + Kiro skill registry.

---

## ICP funnel composition (how they connect)

```
   ICP 3 (Skill Consumer)            most-volume top of funnel
       ↓ "this is great, let me write my own agent"
   ICP 1 (Buyer Agent Builder)       core middle — writes agent code
       ↓ "I should monetize my own API too"
   ICP 2 (Seller Service Builder)    revenue-tier bottom — earns money via n-payment
       ↓ "this works at production scale"
   ICP 2.5 (Enterprise pilot)        Day-180+ outcome — paid SaaS pilot
```

**Day-30 conversion rates assumed:**
- ICP 3 → ICP 1: 5% (50 of 1 000 skill consumers go on to install the SDK)
- ICP 1 → ICP 2: 10% (50 of 500 buyer-side users add seller-side endpoints)
- ICP 2 → ICP 2.5: 2-5% over 6 months (1-3 of the 50 sellers convert to enterprise paid-tier)

These rates are conservative vs the Snyk / Lovable / Supabase 90-9-1 model.

## ICP × anchor mapping (the cross-table)

| ICP | A1 Cross-Ecosystem | A2 Skill Catalog | A3 Substack Pipeline |
|---|---|---|---|
| ICP 1 (Buyer Agent Builder) | ✓ ecosystem grant Substack drives installs | ✓ catalog placements drive installs | ✓ tutorial content drives installs |
| ICP 2 (Seller Service Builder) | ✓ lighthouse case studies fund the grants | ✓ `paid-mcp.phamnim.dev` directory | ✓ "monetize your API" tutorials |
| ICP 3 (Skill Consumer) | ⊘ low fit | ✓✓ primary acquisition channel | ✓ skill-demo posts |

**A1 + A3 are dual-track for ICP 1 + ICP 2; A2 is single-track for ICP 3.** All 3 anchors have distinct ICP coverage with no overlap (= each anchor has a job to do).

## What Pham does NOT serve in this 90-day plan

| Out-of-scope ICP | Why deferred |
|---|---|
| Enterprise CTO / VP Engineering | Day-180 — needs SOC 2 + commercial license |
| Crypto-native trader / quant | Not the agent-payment vertical |
| Wallet-app end user (consumer) | n-payment is infra, not a wallet UX |
| Mobile-app dev | n-payment is server-side TypeScript today |
| Token-economics speculator | n-payment has no token; doesn't court that audience |

End of personas.
