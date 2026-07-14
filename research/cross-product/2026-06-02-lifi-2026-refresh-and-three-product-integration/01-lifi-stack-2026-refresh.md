# 01 — LiFi Stack 2026 Refresh: What's New Since June 1

**Generated:** 2026-06-02
**Lens:** `/competitive-teardown` + `/positioning-ideas` (Gstack)
**Sources:** Primary-source web fetches of `li.fi/earn`, `docs.li.fi/introduction/introduction`, `docs.li.fi/lifi-intents/introduction`. Footer navigation reveals full product menu.

---

## TL;DR

LiFi's product surface has expanded from a routing API + Widget + Composer into a **6-product stack with explicit "Agentic Commerce" use-case framing** and a shipped **Intents/Solver Marketplace + MCP Server + Earn productized vault hub**. The two new primitives — Intents (with Compact lock + calls-on-delivery) and Earn (vault aggregation) — change LiFi from "the bridge router" into "the agentic-execution + agentic-treasury substrate." Our integration plan changes accordingly.

---

## A. The full 2026 product menu (from footer navigation)

Direct from the LiFi marketing site footer captured in the web fetch:

| # | Product | Status | What it does |
|---:|---|---|---|
| 1 | **API / SDK** | live | REST + TypeScript routing |
| 2 | **Widget** | live | React drop-in swap+bridge UI |
| 3 | **LI.FI Composer** | live | Multi-step transaction primitive |
| 4 | **LI.FI Deposit** | live | New transaction type for DeFi (single-tx zap-into-protocol) |
| 5 | **LI.FI Earn** | **NEW** | Productized vault aggregation hub |
| 6 | **LI.FI Intents** | **NEW** | Solver-network marketplace |
| 7 | **Stablecoin API** | live | Stablecoin-specific routing optimizations |

And under "Use Cases":
- RWA, DeFi Protocols, Payments, Wallets, **Neobanks (NEW)**, **Agentic Commerce (NEW)**

The June 1 mastery doc covered #1-3 deeply and mentioned #5-6 as "future." Today we lock #4-#7 plus the new Use Cases.

---

## B. LiFi Earn — productized vault aggregation hub (`li.fi/earn`)

### B1. The pitch (verbatim)

> *"The fastest way to launch and monetize an Earn feature. Access market-leading yield products from 20+ vault protocols through a single integration — with built-in cross-chain execution across 60+ chains. No integration and maintenance overhead."*

### B2. Three core use cases

| Use case | What it does |
|---|---|
| **Vault Discovery** | Filter by chain, asset, protocol, TVL, APY |
| **Cross-chain Execution** | Deposit into vaults on any chain regardless of where funds originate |
| **Portfolio Tracking** | Show positions, balances, returns in standardized format |

### B3. Six structural benefits

| Benefit | What it means |
|---|---|
| **Fastest GTM** | Zero-to-Earn-product with one integration |
| **Fully configurable** | Control over protocol selection, product design, disclosures, user eligibility |
| **Built-in monetization** | Configure fees on deposits → revenue stream |
| **Execution safeguards** | Gas estimation, slippage protection, transaction structuring |
| **Automated orchestration** | LiFi handles swap → bridge → deposit flows behind the scenes |
| **Any-token deposits** | Users deposit into vaults regardless of source token/chain |

### B4. Why this matters for our products

- **Kinetic's idle treasury** (between verdict resolutions) goes from 0% APY to 5-15% via LiFi Earn vault zaps. ~$0.5-2K/month additional revenue at $50K-100K idle balance scale.
- **OpenX publishers' earnings balances** can auto-deposit into yield vaults during the wait between earning and monthly withdrawal. Adds ~3-8% APY to seller economics.
- **n-payment Aave Treasury Manager** (`src/aave/`) gets a "LiFi Earn" alternative adapter — same yield outcome, but multi-protocol aggregated, multi-chain-aware.

### B5. The monetization angle

> *"Configure fees on deposits and create new revenue streams from your Earn offering."*

Each product can charge a **deposit fee** on top of LiFi's routing fee. Conservative: 5-10 bps on routed yield deposits. Compounds with the existing partner-fee mechanism (5-10 bps on routed swaps).

---

## C. LiFi Intents / Solver Marketplace (the killer new primitive)

This is the architectural change that matters most. Full detail per `docs.li.fi/lifi-intents/introduction`:

### C1. What it is

> *"LI.FI's intent marketplace for cross-chain and same-chain transfers, where the order server matches user intents against solver standing quotes."*

It's the **official foundation of the Open Intents Framework (OIF)** — an Ethereum-Foundation-led permissionless interoperability initiative. This means LiFi's intents architecture is the *reference implementation* for the broader Web3 intents standard.

### C2. The 5-step flow

```
1. User expresses intent
   → deposits tokens into Input Settler (Escrow OR Compact resource lock)
   → defines desired output outcome (no execution details)

2. Intent distributed
   → Lock generates proof of deposit
   → broadcast to order server + solver network

3. Intent matched
   → Order server matches against existing solver standing quotes
   → not live per-intent RFQ; based on inventory

4. Solver delivers
   → Winning solver delivers requested assets on destination chain
   → uses solver's own capital (fast settlement)

5. Verification + settlement
   → Output Settler records fill, generates attestations
   → Oracle / Input Settler verifies delivery
   → Locked funds released to solver
```

### C3. Five integrator features

Per the docs "What You Get as an Integrator":

| Feature | What it unlocks |
|---|---|
| **Competitive pricing** | Solver competition = better than direct quote |
| **Fast settlement** | Solver uses own capital → user gets assets before settlement completes |
| **Same-chain + cross-chain** | One unified API for both |
| **Optional gasless order submission** | Off-chain submission costs the user $0; only deposit lock has gas |
| **Calls on delivery** | Attach calldata to intent → triggers custom logic after asset delivery |

### C4. Two lock models — pick one per use case

| Lock | Mechanic | Best for |
|---|---|---|
| **Escrow (`InputSettlerEscrow`)** | Per-intent lock — user funds escrowed per order | One-off cross-chain trades, large value, single-purpose intents |
| **Compact (`InputSettlerCompact`)** | Deposit-based — fund once, issue MANY intents from allocated balance | **Agent-economy unit economics** — agent funds 100 USDC once, issues 1000 small intents |

**The Compact model is the agentic-payment substrate.** This is what enables the AI-memory-agentic pattern in [`02-two-agentic-patterns.md`](./02-two-agentic-patterns.md).

### C5. Order types supported

- **Limit** — fixed price
- **Exclusive limit** — limit with exclusive solver assignment
- **Dutch auction** — price decays over time until filled (mev-resistant)
- **Exclusive Dutch auction** — Dutch auction with exclusive solver

### C6. Authentication

> *"Integrator endpoints are fully open with no API key or rate limits. Solvers must register for an API key via the solver UI."*

**Free for our 3 products to integrate** as integrators. Only solvers (a different role we'd never play) need credentials.

### C7. The Reputation system for solvers

LiFi tracks solver reputation across fill rate, time-to-fill, slashing events. **For our products, this means:** when our agents declare an intent, LiFi's order server preferentially routes to high-reputation solvers — *baked-in trust signal that we don't have to reason about ourselves.*

### C8. The MCP Server (huge for n-payment)

LiFi ships its own **Intents MCP Server**:
- `docs.li.fi/lifi-intents/mcp-server/overview`
- Installation page exists
- "Available Tools" page exists
- "Examples" page exists

**This is a SHIPPED MCP server with documented tools that AI agents can call to create intents, track status, etc.** For n-payment Gateway, this is gold:
1. **Reference customer** — LiFi MCP Server hosts on n-payment Gateway? Coinbase Bazaar discovers it via the Gateway's CDP-Facilitator settlement loop. n-payment becomes the "where you find LiFi's MCP."
2. **Inspiration for our own paid MCPs** — LiFi tools work; our 5 lighthouse paid MCPs (per `n-payment/2026-06-02-mcp-base-competitive-intelligence/05-beachhead-attack-plan.md` §C) can mirror this surface shape.
3. **Direct integration into Kinetic's multi-agent debate** — Kinetic's verdict-formulating agents call LiFi MCP Server tools as one of their reasoning steps ("get me the cheapest cross-chain route to do X").

---

## D. The "Calls on Delivery" superpower

The most-overlooked feature in LiFi Intents is **calls on delivery**:

> *"Attach calldata to intents for custom logic after asset delivery."*

What this enables:
- Intent: "Send 10 USDC from Polygon to Stellar wallet 0xABC, **then call `releaseMemory(brainId)` on contract 0xDEF on Stellar after delivery**"
- LiFi solver fills the cross-chain payment, then triggers the post-delivery call atomically

This is the **glue that makes intents into a complete agentic-execution rail**, not just a payment rail. For our products:
- **OpenX:** intent funds brain query + triggers brain release in one atomic flow
- **Kinetic:** intent funds verdict subscription + triggers verdict consumption
- **n-payment:** intent funds paid-MCP call + triggers tool execution

No separate orchestration layer needed. **One intent = pay + execute + finalize.**

---

## E. Agentic Commerce as a sanctioned use case

Footer navigation lists **"Agentic Commerce"** as a Use Case (alongside RWA, DeFi Protocols, Payments, Wallets, Neobanks). And docs include `/agents/overview`.

The implication: LiFi explicitly markets to projects that want to do agentic commerce. **Our 3 products are in their published target customer set.** Approaching LiFi BD with:

> *"We're building three agentic-commerce products on Stellar (n-payment + OpenX + Kinetic). All 3 plug into LiFi Intents as the cross-chain liquidity layer. We want to be your reference customer for the Agentic Commerce use case."*

…is high-conversion BD copy because it matches their stated positioning.

---

## F. The Open Intents Framework (OIF) connection

> *"LI.FI Intent/Solver Marketplace is the official foundation of the Open Intents Framework (OIF), an open-source initiative led by the Ethereum Foundation for permissionless interoperability."*

This is meta-standard alignment. Building on LiFi Intents = building on the EF-blessed reference impl. Implications:

- **Future-proof** — OIF will likely become the dominant cross-chain intents standard. We're already aligned.
- **Marketing leverage** — "OIF-compatible" is a high-credibility badge for hackathon judges and SCF reviewers.
- **Optionality** — if a non-LiFi OIF implementation emerges later, our integration patterns transfer because the intent-shape standard is the same.

---

## G. The full LiFi stack as it stands June 2026

```
┌────────────────────────────────────────────────────────────────────────────┐
│                                LI.FI 2026                                   │
├────────────────────────────────────────────────────────────────────────────┤
│  CALLER SURFACES (6 products)                                              │
│   API + SDK   Widget   Composer   Deposit   Earn(NEW)   Intents(NEW)       │
│                                                                            │
│  USE CASES                                                                 │
│   RWA   DeFi   Payments   Wallets   Neobanks(NEW)   Agentic Commerce(NEW)  │
│                                                                            │
│  AGENT TOOLS                                                               │
│   /agents/overview docs   Intents MCP Server   "calls on delivery" calldata│
├────────────────────────────────────────────────────────────────────────────┤
│  ROUTING ENGINE                                                            │
│   Smart order routing   Token standard abstraction   Execution monitoring  │
│   Fallback rerouting   Gas optimization                                    │
├────────────────────────────────────────────────────────────────────────────┤
│  INTENT/SOLVER LAYER (NEW)                                                 │
│   Order Server   Standing Quotes   Solver Network   Reputation             │
│   Escrow Lock   Compact Lock   Output Settlers   Oracle Verification       │
│                                                                            │
│  YIELD HUB (NEW via Earn)                                                  │
│   20+ vault protocols   60+ chains   APY/TVL filters   Portfolio tracking  │
├────────────────────────────────────────────────────────────────────────────┤
│  AGGREGATION LAYER                                                         │
│   Bridges   DEX aggregators   Solvers   Perp orderbooks   Yield protocols  │
├────────────────────────────────────────────────────────────────────────────┤
│  SETTLEMENT LAYER                                                          │
│   LiFiDiamond contract on every supported chain                            │
│   Plus Input/Output Settlers for Intents flow                              │
└────────────────────────────────────────────────────────────────────────────┘
```

The two NEW horizontal layers (Intent/Solver + Yield Hub) are the substrate change. Everything below them is unchanged from June 1.

---

## H. Headline metrics (from June 1 doc, still valid)

| Metric | Value |
|---|---:|
| Total transfer volume | **$80B+** |
| Total transfers | **100M+** |
| Partners | **1,000+** |
| Supported chains | **60+** |
| Supported assets | broad including Ondo RWAs |

These didn't change in the June 2 fetch. Ecosystem-scale is the moat.

---

## I. What this implies for our 3 products (one-line each)

| Product | June 1 LiFi role | June 2 LiFi role |
|---|---|---|
| **Kinetic** | "Cross-chain executor for card swipes via API" | "Multi-product LiFi consumer: Earn for treasury + Intents for execution + MCP for agent reasoning" |
| **OpenX** | not on the integration list | "Cross-chain payment substrate for any-chain buyer → Stellar-side seller, with calls-on-delivery brain release" |
| **n-payment** | not on the integration list | "LiFi Intents = flow #14; Compact lock = batch agent payments; LiFi MCP = lighthouse customer for the Gateway" |

The detail of how each integration ships is in [`03-three-product-integration-playbook.md`](./03-three-product-integration-playbook.md).

---

## J. The strategic recap (3 lines)

1. **LiFi's evolution from "bridge router" to "agentic substrate" is complete as of June 2026** — Earn + Intents + MCP Server + Agentic Commerce use case are shipped.
2. **The Compact lock + calls-on-delivery + MCP Server combo is a complete payment+execution rail for AI agents** — no other stack ships this.
3. **One n-payment-side integration of LiFi Intents (~250 LOC adapter) gives all 3 of our products LiFi capabilities for free** — biggest cross-product synergy of the week.

---

## Cross-references

- Two agentic patterns enabled: [`02-two-agentic-patterns.md`](./02-two-agentic-patterns.md)
- Three-product integration playbook: [`03-three-product-integration-playbook.md`](./03-three-product-integration-playbook.md)
- Prior LiFi mastery (still valid): [`../../kinetic/2026-06-01-somnia-lifi-integration/01-lifi-mastery.md`](../../kinetic/2026-06-01-somnia-lifi-integration/01-lifi-mastery.md)
- LiFi Earn: https://li.fi/earn
- LiFi docs intro: https://docs.li.fi/introduction/introduction
- LiFi Intents intro: https://docs.li.fi/lifi-intents/introduction
- LiFi For Agents: https://docs.li.fi/agents/overview
- LiFi Intents MCP Server: https://docs.li.fi/lifi-intents/mcp-server/overview
- Open Intents Framework: https://openintents.xyz/
