# 05 — Beachhead Attack Plan: Paid-MCP-as-a-Service (Sharpened vs Coinbase Triad)

**Generated:** 2026-06-02
**Methodology:** `/beachhead-segment` + `/gtm-strategy` + `/pre-mortem` (Gstack)
**Anchor:** [`../2026-06-01-sdk-v019-deep-dive/04-revenue-use-cases-beachhead.md`](../2026-06-01-sdk-v019-deep-dive/04-revenue-use-cases-beachhead.md) — beachhead pick stands; this file refines the attack against the actual June 2026 Coinbase landscape.

---

## TL;DR

The June 1 beachhead — **Paid-MCP-as-a-Service** at `mcp.n-payment.dev` — survives the June 2 competitive scan. It actually sharpens, because:

1. **The named competitor (Base MCP) is dead.** Archived May 13, 2026.
2. **Coinbase's three live MCP products are all buyer-side** — by strategic choice. They will not ship a seller-side runtime in the 90-day window.
3. **Distribution comes free if we list.** Bazaar listing inheritance + AWS Bedrock AgentCore Gateway pre-integration = enterprise distribution at zero acquisition cost.
4. **Six wedges hold:** seller runtime gap, 22 vs 3 chains, 13 vs 1 flow, agent commerce primitives, ERC-8004 identity, self-host MIT.

The 90-day plan is therefore: **ship Gateway by Sept 1, 2026, with 5 lighthouse paid MCPs across 5 chains, indexed in Bazaar, callable from Bedrock, and positioned as "the chain-agnostic seller-side runtime Coinbase chose not to ship."**

---

## A. The pitch (one screen)

> **mcp.n-payment.dev** — the chain-agnostic paid-MCP gateway.
>
> Publish your tool as a paid MCP server in 5 minutes. Claude Desktop, AWS Bedrock AgentCore, Cursor, ChatGPT, Codex, and Gemini agents discover it via Coinbase Bazaar, pay you in USDC across 22 chains and 13 payment flows, and you keep 99%+ of revenue.
>
> Free tier: 1 server, 1,000 tx/month, automatic Bazaar indexing.
> Pro from $19/mo: managed facilitator, custom domain, ERC-8004 reputation, no infra.
>
> Built on n-payment, the open-source SDK that abstracts x402, MPP, Stellar, XRPL, Morph, Flare, GOAT, Solana, Aave, and 5+ more — so your tool's monetization survives the standards war.

---

## B. The three distribution wedges (free)

Each wedge is a distribution channel n-payment inherits at zero cost the moment Gateway ships.

### Wedge 1 — Coinbase Bazaar listing inheritance

**How it works:** Every n-payment-Gateway-hosted MCP server declares the `bazaarResourceServerExtension` and routes initial settlements through CDP Facilitator. Per `docs.cdp.coinbase.com/x402/bazaar`, *"the first successful settlement for a Bazaar-enabled route is when CDP catalogs it."* No registration step. No fee. **Automatic.**

**Implication:** Every paying Gateway customer is auto-discoverable in Coinbase Bazaar within hours of first traffic. 30-day rolling window means we keep them visible by maintaining traffic — Gateway dashboard surfaces this signal so sellers know to drive demand.

**Cost:** $0.001/tx CDP Facilitator fee on initial settlements (above free tier). Gateway absorbs this on Free + Pro tiers; passes through at Team + Enterprise.

### Wedge 2 — AWS Bedrock AgentCore Gateway pre-integration

**How it works:** AgentCore Gateway ships with **Coinbase x402 Bazaar** as a pre-populated target. Per AWS docs: *"Add the Coinbase x402 Bazaar MCP server as a target in a Gateway to discover 10,000+ existing paid MCP tools that support x402 microtransactions."*

**Implication:** Every Bedrock-hosted enterprise agent can call any Bazaar-listed seller out of the box. n-payment-Gateway-hosted MCPs ride this distribution.

**Acquisition motion:** Co-marketing AWS blog post + Bedrock AgentCore case study after first 1K cross-platform calls. Targets: enterprise AI teams who deploy Bedrock-hosted agents.

### Wedge 3 — MCP catalog directories

**Targets:**
- `modelcontextprotocol.io` (Anthropic-stewarded)
- `awesome-mcp` GitHub list
- Cursor's MCP marketplace (when opened)
- Future Claude Desktop catalog (when Anthropic ships paid-MCP discovery)

**Acquisition motion:** Submit each lighthouse paid MCP to all four directories at launch. Track catalog inclusion as a Gateway-level distribution metric.

---

## C. Five lighthouse paid MCPs (the case-study seeds)

Each MCP demonstrates one wedge of n-payment that Coinbase MCP cannot match. Each is a real product that earns real revenue. Each becomes a case study + co-marketing artifact.

| # | Paid MCP | Chain | Distinctive feature | Target buyer agent |
|---:|---|---|---|---|
| 1 | **Web3 Protocol Intelligence** | Base + Arbitrum + Polygon | Multi-chain, $0.05/call, demand-priced via PricingEngine | Trading agents, research agents on Bedrock |
| 2 | **agentic.market Bazaar Wrapper** | Base | x402-native bundle; uses `@x402/mcp` interop demo | Agent-runner case study |
| 3 | **Aave Yield Optimizer** | Base | 2-6.5% APY auto-routing; $0.01/call; **uses Aave treasury under the hood** | DeFi-agent fleets |
| 4 | **GOAT BTC Lending Advisor** | GOAT Network | PegBTC pricing; uses USDC Acquisition Router; ERC-8004 reputation-routed | BTC-hold agents, Bitcoin DeFi |
| 5 | **Stellar Remittance Escrow** | Stellar | Trustless Work escrow; XLM-cheap; APAC corridor | OFW remittance agents, SME workflows |

Each MCP is fundable as a $25K-$50K chain-foundation grant per the May 27 outreach playbook (use case 7 in the June 1 session). **Five grants × five chains = ~$200K capital + five case studies.** Capital funds Gateway development; case studies seed the marketplace.

---

## D. The 90-day execution timeline

### Weeks 1-4 — v1.0 SDK + Gateway foundation

Per `2026-06-01/03-architecture-security-upgrade.md` and `05-action-plan.md`, the SDK v1.0 prerequisites must ship first:

- Adapter Registry (replaces ~250 LOC `PaymentClient` constructor)
- Unified `PaymentChallenge` type (single envelope shape across 13 flows)
- Amount-aware pre-flight policy (close the `amount: 0n` silent-pass bug)
- Error taxonomy across adapters
- Split into `n-payment-core` + per-protocol packages (eliminate the 11-peerDep DX confusion)
- v1.0 release on npm

Gateway scaffold (parallel track):
- Cloudflare Workers + Hyperdrive for the MCP proxy
- Postgres for seller catalog + audit log
- Stripe billing for SaaS tiers
- GitHub OAuth for sign-up
- Free + Pro tier surfaces only (Team/Ent in Phase 2)

### Weeks 5-8 — Lighthouse paid MCPs + Gateway beta

- Build all 5 lighthouse MCPs against v1.0 SDK
- Wire each through Gateway (so the Gateway's "1-click publish" UX is dogfooded)
- Apply for chain-foundation grants (XRPL, Stellar, GOAT, Morph, Flare, BNB)
- Self-list each MCP in Coinbase Bazaar via CDP settlement
- Submit each to MCP catalog directories
- Closed beta with 10-20 hand-picked sellers from the BD pipeline (target: SoSoValue-style agentic API providers, hackathon-winning teams from earlier sessions)

### Weeks 9-12 — Public launch + first dollars

- Public launch (`mcp.n-payment.dev`)
- Coinbase Developer Blog case study pitch (after 1K paid calls cross-platform)
- AWS Bedrock AgentCore co-marketing post
- Hackathon channel: route every n-payment hackathon submission through Gateway
- First 50-100 Free signups, 5-15 Pro paying customers, 1-2 Team
- KPI gate: $145+ MRR by month 1, $534+ by month 2, $1,456+ by month 3 (per the June 1 model in `04-revenue-use-cases-beachhead.md` §C3)

---

## E. The kill-criteria (when to abandon)

To prevent escalating commitment, set explicit tripwires. Any one triggers a strategic re-plan, not a shutdown — but signals the beachhead has shifted.

| Tripwire | Threshold | Triggered move |
|---|---|---|
| Coinbase ships a hosted seller-side paid-MCP runtime | Anytime in next 90 days | Re-position from "Stripe for MCP" to "the multi-chain MCP gateway" — emphasize 22 vs 3 chains, the chain-foundation case studies, ERC-8004 identity. n-payment differentiates on chain breadth + agent commerce primitives, not on having a runtime. |
| Anthropic ships a hosted paid-MCP runtime | Anytime in next 6 months | Same response — re-position on multi-chain. Anthropic's runtime would be Anthropic-only by definition; n-payment is multi-platform. |
| First 90 days yield <$500 MRR | Day 90 | Pause new feature work. Investigate seller acquisition channel (probably hackathons + chain foundations are dry; look at YC startup outreach, x402 Discord, Cursor Discord). |
| 5 lighthouse MCPs generate <100 paid calls combined in 30 days | Day 60 | Investigate buyer-acquisition. Probably need to drive own buyer agents to seed inventory (similar to how agentic.market seeded Bundle authors). |
| Bazaar listing inheritance breaks (CDP changes indexing rules) | Anytime | Stand up own catalog at `discovery.mcp.n-payment.dev`. Standards-multi-vendor by design. |

---

## F. Pre-mortem — three failure scenarios + counter-moves

### Scenario A — "Sellers don't trust the Gateway with their settlement flow"

**Failure mode:** Sellers self-host the SDK but don't subscribe to Gateway because they don't want a third-party between their tool and CDP Facilitator.

**Counter-moves:**
1. **Custody-free architecture upfront.** USDC settles direct buyer-to-seller; Gateway is runtime + dashboard, never custodian. Make this the headline trust signal.
2. **Self-hosted Gateway tier.** Open-source the Gateway code (MIT). Sellers can run Gateway in their own infra at $0/mo or pay us $19/mo for the managed deployment. Same code, same dashboard.
3. **Reputation-only Lite tier.** Sellers who self-host can still get listed in `mcp.n-payment.dev` catalog + ERC-8004 reputation overlay for free. Reputation is the lock-in, not the runtime.

### Scenario B — "Buyers prefer Coinbase Agentic Wallet MCP and never discover us"

**Failure mode:** Buyer agents use `npx @coinbase/payments-mcp`, search via Bazaar, never see n-payment as a brand. Sellers paying us $19/mo for runtime they don't really need.

**Counter-moves:**
1. **This is by design — and it's fine.** The seller pays for runtime + ops, not for buyer marketing. Coinbase Bazaar discovery is the buyer surface; we ride it.
2. **Brand from the seller side.** "Powered by n-payment" badges on tool descriptions. Reputation page on `mcp.n-payment.dev/{handle}`. SDK docs links.
3. **Eventually ship `@n-payment/wallet-mcp`** — the buyer-side counterpart that supports 22 chains + 13 flows. Phase 2 product, not Phase 1.

### Scenario C — "Seller acquisition channel doesn't activate"

**Failure mode:** Free signups stay <100/mo. Pro conversion stays <5%.

**Counter-moves:**
1. **Hackathon channel is the highest-conviction acquisition motion.** Every n-payment hackathon submission ships a paid MCP. n-payment already has 4 active hackathon pushes (Morph, Somnia, SoSoValue, Somnia × LiFi).
2. **Chain-foundation grants double as case-study acquisition.** Each grant = 1 lighthouse + 1 case study + 1 co-marketing channel.
3. **YC + a16z portfolio outreach.** Per `agentic-market-research/04-distribution-gtm/seller-acquisition.md`, ~70% of agentic.market sellers come via CDP-adjacent surfaces. Mirror the channel: target YC-incubated AI companies via gstack-style direct outreach.

---

## G. Distribution channel ladder (sharpened)

Eight outreach channels, ranked by conversion:

| # | Channel | Conviction | First call to action |
|---:|---|:-:|---|
| 1 | **Hackathon submissions** ship paid MCPs | High | Update Morph hackathon plan to require Gateway listing |
| 2 | **Chain foundation grants** → 5 lighthouse MCPs | High | Apply for XRPL/Stellar/GOAT/Morph/Flare grants in week 5 |
| 3 | **Coinbase Bazaar self-listing** for every Gateway customer | High | Auto-declare bazaar extension in v1.0 SDK |
| 4 | **AWS Bedrock AgentCore** case study post | High | Build first lighthouse → 1K Bedrock calls → AWS post |
| 5 | **Anthropic / Cursor MCP catalogs** | Medium | Submit lighthouses + sample hosted servers at launch |
| 6 | **YC + agentic-AI startup outreach** | Medium | gstack-style cold email sequence with pitch |
| 7 | **Coinbase Developer Blog** case study | Medium | After 1K paid calls cross-platform, pitch to CDP team |
| 8 | **x402 Foundation / Linux Foundation** ecosystem channels | Low-medium | Sponsor x402 LF event, KubeCon talk |

Channels 1, 2, 3 are paid by chain-foundation grants. Channels 4-8 cost engineering time + content time, no direct cash.

---

## H. The three positioning lines, mapped to channels

Per battlecard `04-battlecard-n-payment-vs-coinbase-mcp.md` §E:

| Line | Best for channel |
|---|---|
| *"The Stripe for paid MCP servers"* | Channel 6 (YC startup outreach), website hero, pitch deck |
| *"The seller-side runtime Coinbase chose not to ship"* | Channel 7 (Coinbase Developer Blog), Channel 3 (Bazaar listing dashboard pitch) |
| *"One SDK. 22 chains. 13 flows."* | Channels 1-2 (hackathons + chain foundations), Channel 8 (LF/x402-Foundation) |

Rotate by audience. Don't lead with "Stripe" to chain foundations (insulting). Don't lead with "22 chains" to Coinbase-leaning prospects (defensive). Lead with "seller-side runtime" to Anthropic/Cursor (factual, primary-source-backed).

---

## I. The KPI dashboard (week-1 setup)

Track in the Gateway from day 1, surface in BD-team meeting reports:

| Tier | Weekly metric | Quarter target |
|---|---|---|
| **Acquisition** | Free signups | 100/wk by month 3 |
| **Activation** | First paid call (any seller) | <24h from signup median |
| **Conversion** | Free → Pro upgrade rate | 6-12% (PLG benchmark) |
| **Engagement** | Active Pro sellers (>=1 call in last 7d) | 80% retention |
| **Volume** | Total settled USDC across catalog | $50K/mo by month 6 |
| **Revenue** | MRR | $5K by month 6, $16K by month 12 |
| **Distribution** | Bazaar-indexed Gateway sellers | 100% of paying tier |
| **Distribution** | Bedrock-callable Gateway sellers | 100% of paying tier (inherits from Bazaar) |
| **Defensibility** | ERC-8004 registrations through Gateway | 50% of Pro+ tier by month 6 |
| **Defensibility** | Average reputation score per seller | track only — no public target |

---

## J. What to update in the BD outputs (carry-over to Notion + outreach)

| Asset | Status | Update |
|---|---|---|
| Notion N-Payment Solution page (`36bae753-f26b-80fc-8378-d8689b228c6b`) | Out of date (~v0.4 era) | Replace top section with §A pitch. Add §A1 of `02-n-payment-mcp-anatomy.md` 5-line code snippet. Add capability matrix from §A of `04-battlecard-n-payment-vs-coinbase-mcp.md`. |
| 10-target outreach sequence from May 27 session | Pre-Coinbase-MCP-triad context | Add 3 new targets: Anthropic MCP team, Cursor MCP team, AWS Bedrock AgentCore Gateway team. Update objection bank with the 8 from `04-battlecard...md` §C. |
| Hackathon submission plans (Morph, Somnia, SoSoValue, Somnia × LiFi) | Submission-template-only | Mandate: every hackathon submission ships a paid MCP server + lists on Gateway. Track Gateway listing as a hackathon KPI. |
| Foundation grant proposals (XRPL, Stellar, GOAT, Morph, Flare, Tempo, Creditcoin, Solana) | Generic adapter funding | Refocus: each grant funds one lighthouse paid MCP. Output is a (a) MCP server, (b) chain-native paid endpoint, (c) joint blog post, (d) Gateway listing. |
| Public README + landing copy | v0.11-era pitch | Lead with "the chain-agnostic paid-MCP gateway". Capability matrix below. Code snippet third. Pricing fourth. |

---

## K. Why this is winnable (final argument)

Three converging factors make Paid-MCP-as-a-Service the right beachhead today, and only today:

1. **Coinbase has explicitly opted out of the seller runtime.** Their decision is structural — running a hosted seller runtime would compete with the sellers Coinbase needs in Bazaar. They will not change this in 90 days.

2. **The competitive products are buyer-side and chain-narrow.** Agentic Wallet MCP is 3 chains + x402 only. Bazaar MCP is search + proxy. Neither offers the seller anything to *run*. n-payment Gateway lives in a different layer.

3. **The standards have stabilized just enough.** MCP protocol version `2025-11-25` is solid. x402 is dominant. ERC-8004 is the leading identity standard. ERC-8183 is the job-escrow standard. AP2 is the mandate standard. All five are wired in n-payment v0.19. **Spend the 90 days on packaging, not on protocol bets.**

The June 1 session had this right. The June 2 evidence sharpens it. The execution gates are the ones in §D, the tripwires are §E, and the runbook is the action plan in `2026-06-01/05-action-plan.md` updated against this file's §D.

---

## Cross-references

- Coinbase MCP triad teardown: [`01-coinbase-mcp-triad-teardown.md`](./01-coinbase-mcp-triad-teardown.md)
- n-payment paid-MCP anatomy: [`02-n-payment-mcp-anatomy.md`](./02-n-payment-mcp-anatomy.md)
- Market state + 8-segment scan: [`03-agentic-market-state-2026-06.md`](./03-agentic-market-state-2026-06.md)
- Battlecard with feature matrix: [`04-battlecard-n-payment-vs-coinbase-mcp.md`](./04-battlecard-n-payment-vs-coinbase-mcp.md)
- Anchor session (beachhead pick + revenue model): [`../2026-06-01-sdk-v019-deep-dive/04-revenue-use-cases-beachhead.md`](../2026-06-01-sdk-v019-deep-dive/04-revenue-use-cases-beachhead.md)
- Sprint plan + 90-day runbook: [`../2026-06-01-sdk-v019-deep-dive/05-action-plan.md`](../2026-06-01-sdk-v019-deep-dive/05-action-plan.md)
