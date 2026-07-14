# 01 — n-payment SDK: Deep Analysis + BD Outreach Playbook

**Generated:** 2026-05-27
**Methodology:** Gstack investigate + AutoResearch competitive landscape
**Sources:** Notion page `N-Payment Solution`, n-payment v0.11 codebase, agentic-market-research KB

---

## TL;DR

n-payment is positioned as "another x402 wrapper" in its public-facing materials. The codebase tells a much bigger story: 10 protocols, 17 chains, full agent-finance OS. The defensible position is "the protocol bridge that makes the standards war irrelevant for builders" — Stripe-for-agent-payment-standards.

The BD opportunity is real but blocked by three things: (1) the Notion page undersells the asset by ~70%, (2) there is no live multi-chain demo, (3) "Proof of Work" is currently 6 substack notes (narrative), not transaction counts and explorer links.

Close those gaps, run the 10-target outreach sequence, and 2 foundation grants ($50K) + 3 production integrations are in reach within 90 days.

---

## Part A — What n-payment SDK actually is

### A1. The one-liner that should be on the Notion page

> n-payment is the only SDK that lets a developer call `fetchWithPayment(url)` once, and have the payment succeed across 10 protocols and 17 chains, with policy controls, identity, and yield routing built in.

The Notion page calls it "the financial engine for the agentic economy." That's a vision statement. The codebase tells a much more concrete story.

### A2. The pitch-vs-reality gap (the most important strategic finding)

The Notion 1-pager pitches **3 capabilities**. The repo ships **a full agent-finance OS**. Every chain-foundation BD person you talk to will ask "what else have you got?" — and the answer in the doc is shorter than the answer in the code.

| Notion says | Code actually ships |
|---|---|
| "Payment Services as Native Agent-Skills" (x402, MPP) | x402 + MPP + GOAT x402 + Stellar x402 + Stellar MPP (charge + session channels) + XRPL + Morph HMAC + SpaceRouter + Circle Nanopayments + Solana x402 — **10 protocols** |
| "Cross-chain Liquidity & XRP Bridging" | 17 chain configs (Base, Arbitrum, GOAT, Tempo, Stellar, XRPL, Solana, Morph, Creditcoin × mainnet+testnet), unified `ChainKey` typing, `getChainsForProtocol()` lookup |
| "Smart Capital: Earn Yield While Awaiting Execution" | BTC Lending vault on GOAT, Trustless Work escrow on Stellar, DIA oracle, off-ramp to fiat (MoonPay-shape) |
| (not mentioned) | **Policy engine** — spending limits per tx/hour/day, rate limiting, blocklist, full audit logs |
| (not mentioned) | **AP2 protocol** (Google/FIDO standard) — `CheckoutMandate`, `PaymentMandate`, `VerifiableIntent` |
| (not mentioned) | **ERC-8004 identity** — `GOAT_IDENTITY_REGISTRY` + `GOAT_REPUTATION_REGISTRY` already wired |
| (not mentioned) | **Settlement primitives** — `BatchSettlementManager`, `StreamingPaymentManager`, `Permit2Signer` |
| (not mentioned) | **Agent Commerce v0.5** — `paidTool`, `AgentProvider`, `AgentClient`, `PricingEngine` (demand/reputation/outcome strategies), `NegotiationManager`, `ReputationRouter`, `DelegationManager` (multi-agent), `AgentCard` |
| (not mentioned) | **Bazaar discovery client** + **Faucet** + **Circle Gateway gas-free nanopayments** |

The right column is the real pitch. It's the difference between "another x402 wrapper" and "the only thing in the market that lets a chain foundation say *yes* to all eight agent-payment standards at once."

### A3. Proof-of-work quality: honest read

**Strong:**
- Adapter pattern is clean (`PaymentAdapter` interface segregates `protocol`, `detect`, `pay`). New chains plug in without touching call sites. That's what protocol-agnostic actually means at the code level.
- `createPaywall` middleware returns dual 402 challenges (x402 + MPP + XRPL headers) on the same response. A seller endpoint accepts payment from any client without per-protocol forks.
- Stellar adapters fall back gracefully: try `@stellar/mpp` SDK, fall through to manual SAC transfer. That's the kind of detail that tells a foundation BD lead "these people have actually shipped this on testnets."

**Honest gaps to flag (better to surface in outreach than have prospects find them):**
- The 6 substack notes linked as "Proof of Work" are blog posts, not benchmarks. Foundations want **transaction counts, gas costs, latency P50/P95, and reference deployments**.
- No public reference deployment is visible from the Notion doc. One live "this agent paid this API across 4 chains in this session, here's the explorer link" demo would do more work than all 6 notes combined.
- Versioning: code is at v0.11, agent commerce v0.5, settlement v0.8. External readers see "still pre-1.0." Either commit to a 1.0 cut for the BD push or own the v0.11 framing as "shipped fast, integrations in flight."

### A4. The category n-payment is actually in

It is **not** a competitor to x402, MPP, or AP2. Those are standards.
It is **not** a marketplace like agentic.market or mech.market.
It is **not** a single-chain payment SDK like Coinbase AgentKit.

It is an **integration layer** that turns the standards war into a non-issue for the developer building on top.

> What Stripe is to card networks (Visa/Mastercard/Amex), n-payment is to agent-payment standards (x402/MPP/AP2/Stellar MPP/XRPL).

Stripe didn't pick a winner among card networks. They abstracted them and the merchants stopped caring. That's the available wedge here.

---

## Part B — Competitive landscape

Filtered to what affects the outreach decision.

### B1. Direct competitive landscape

| Player | What they ship | Threat level |
|---|---|---|
| Coinbase AgentKit + CDP | x402-only, Base-first, single-protocol SDK | Low. Different scope. High partnership potential. |
| MPP (Tempo) reference SDK | MPP-only | Low. n-payment already wraps it. |
| Stellar OpenZeppelin Channels | Stellar payment channels | Low. Already wrapped. |
| Skyfire KYA | Identity + agent wallet | Adjacent. Could be partner. |
| Crossmint Agent Wallets | Multi-chain agent wallets | Adjacent. Wallet-side, not routing. |
| Halliday AWP | Workflow protocol ($26M raised, a16z lead) | Adjacent. Workflow ≠ payment routing. |
| **Any future "x402 + MPP" multi-protocol SDK** | hypothetical | **The actual threat.** No one has shipped it yet at n-payment's surface area. Speed is the moat. |

### B2. Defensible positioning

> "The protocol bridge that makes the standards war irrelevant for builders."

Sub-positions per audience:
- **For chain foundations:** "Bring agent payments to your chain in 1 PR. We already wrap x402, MPP, your native bridge, and the relevant identity/policy primitives."
- **For web3 projects (apps, infra, marketplaces):** "Stop picking sides. Accept payment from any agent on any chain through one SDK call. Ship in a day."
- **For seller services (paid APIs, paid tools):** "One paywall middleware, dual 402 challenges, three protocols of payment acceptance, zero re-architecture."

### B3. Risks and how to neutralize them

| Risk | Likelihood | Neutralizer |
|---|---|---|
| Coinbase ships own multi-protocol SDK | Medium-low | Position as complement: "We make non-Base chains x402-compatible, expanding USDC velocity overall." |
| Standards consolidate to x402-only, multi-protocol surface becomes overkill | Medium | Stay protocol-agnostic. If x402 wins, n-payment is still the best x402 SDK + best policy engine + best identity wrapper. |
| Foundations build their own x402 facilitator + SDK in-house | Medium-high | This is the actual outreach race. Get there first with a "we already shipped it for you" PR. |
| A funded competitor launches a multi-protocol SDK | Medium | Speed + breadth of integrations is the moat. The 17-chain list is a real lead. |

---

## Part C — BD Outreach Playbook

### C1. ICP segmentation — three buckets

#### Bucket 1 — Chain foundations (highest leverage)

JTBD: "We want our chain to be relevant in the agent economy and we don't have an x402 facilitator or agent-payment story."

Targets ranked by urgency:

1. **XRPL Foundation / Ripple** — XRPL adapter already in code. RLUSD, no x402 story.
2. **Stellar Development Foundation** — Stellar adapters (x402 + MPP) shipped. SCF grants exist.
3. **GOAT Network** — already deeply integrated. Identity registry + reputation registry. Co-marketing announce.
4. **Morph Network** — Morph HMAC adapter shipped. AltFee + Reference Key are their thing.
5. **Tempo / MPP team** — Tempo in chain list, MPP in protocols. Joint "MPP outside Tempo" GTM.
6. **Creditcoin Foundation** — both networks in `ChainKey`. RWA agents angle.
7. **Solana Foundation** — Solana x402 adapter exists. Solana wants non-trader agent use cases.
8. **Linea / Status Network / Base ecosystem teams** — secondary.

#### Bucket 2 — Web3 projects building agentic products

JTBD: "We want our agent product to accept payment / pay other services without writing our own settlement layer."

Targets:
- **Virtuals Protocol** — 5,000+ agents, ACP (ERC-8004) on Arbitrum. Need a payment SDK their agents can call.
- **Theoriq (ChainML)** — $14M raised, agent reputation focus. Reputation alignment.
- **Olas (mech.market)** — task-marketplace agents, OLAS token. Pitch as payment plumbing under mech tasks.
- **Halliday (AWP)** — workflow protocol. Workflows need payment steps.
- **Bittensor subnets running paid services** — SN8 (Taoshi), data subnets selling outputs.
- **Almanak / Giza / Brian** — DeFi agent platforms.

#### Bucket 3 — Seller services (long tail)

Lower per-deal value, useful for case studies and bundle inclusion. Use to generate proof points feeding Buckets 1 and 2.

### C2. Messaging hooks (ready-to-copy)

#### For chain foundations

**Subject:** Make your chain x402-native this week, not next quarter

> Hi [name],
>
> n-payment SDK already ships an adapter for [their chain] in v0.11. That means any developer using n-payment can call `fetchWithPayment(url)` against a paid endpoint settling on [their chain] today.
>
> What we're proposing: a 2-week joint sprint to (1) cut a 1.0 release with [their chain] as a first-class citizen, (2) ship one reference paid API on [their chain] that we co-announce, (3) get [their chain] on the x402 Bazaar adopter list with our facilitator. We bring the SDK, the integration code, and the joint blog post. You bring the chain, the foundation grant, and the BD reach.
>
> The reason this matters now: x402 ran 75M tx and $24M USDC volume in the last 30 days. Every chain not on that list is leaving agent-economy demand on the table. The window to be early is small.
>
> 30-min call this week?

#### For web3 projects

**Subject:** 1 SDK call, 10 protocols, your agents can pay anyone

> Hi [name],
>
> [Their product] agents probably already need to pay external services. Right now you're either picking one chain (and locking out the rest) or building your own multi-protocol payment layer (and burning 3 months on plumbing).
>
> n-payment SDK is one `npm install` and one `fetchWithPayment()` call. Behind it: x402, MPP, XRPL, Stellar (×2 protocols), Solana, GOAT, Morph, Circle Gateway, AP2 mandates, ERC-8004 identity, plus a policy engine for spending limits and audit logs.
>
> Sample integration in [their language] in a 30-min screenshare. If it doesn't get your agents paying real services on testnet by the end of the call, I owe you a beer. Open to a slot this week?

#### For seller services (Twitter-friendly)

> Saw you ship [their paid API]. n-payment's `createPaywall` returns dual 402 challenges (x402 + MPP + XRPL) on the same endpoint, so your buyers can pay from any chain without you forking the integration. Worth a 15-min look?

### C3. The four deal structures

#### Structure 1 — Foundation grant / integration partnership (Bucket 1)

- **What:** Foundation funds an integration sprint ($10K-$50K). n-payment delivers a 1.0 release that treats their chain as first-class. Joint blog post, joint conference talk.
- **Why they say yes:** Maps directly to existing developer-relations grant programs (SDF, XRPL Foundation, Solana Foundation).
- **Ask:** $25K integration grant + co-marketing commitment + foundation introductions to top 5 agent-economy projects on their chain.

#### Structure 2 — Reference deployment + revenue share (Bucket 2)

- **What:** n-payment integrates into one of their paid agent flows. Take 0.5-1% on payments routed through n-payment.
- **Why they say yes:** They get a multi-protocol payment layer for free upfront. You get a real production case study + ongoing revenue.
- **Ask:** Free integration. Revenue share kicks in after first 1,000 paid tx through their agents.

#### Structure 3 — Bundle inclusion / co-listing (Bucket 3)

- **What:** Co-author a "Multi-protocol agent payments" bundle on agentic.market that uses n-payment under the hood.
- **Why they say yes:** Bundle inclusion is the highest-leverage seller move on agentic.market.
- **Ask:** Co-author + co-promote + agree they recommend n-payment in their docs.

#### Structure 4 — Embedded financial services license (high-value, slower)

- **What:** Foundation or large project licenses a private/branded version with their treasury/yield/policy specifics baked in.
- **Why they say yes:** They get an in-house payment SDK without hiring a 5-person team.
- **Ask:** $75K license + $5K/mo support retainer + adoption commitment for their grantees.

### C4. The 10-target outreach sequence

Execute in parallel. Simple Notion/sheet tracker.

| # | Target | Bucket | Hook | Ideal deal | Owner |
|---|---|---|---|---|---|
| 1 | XRPL Foundation BD | Chain foundation | "We already wrap XRPL + RLUSD payments for agents" | Structure 1, $25K integration grant | You |
| 2 | Stellar Development Foundation | Chain foundation | "Stellar x402 + MPP adapters shipped, ready for SCF spotlight" | Structure 1, SCF grant | You |
| 3 | GOAT Network team | Chain foundation | "Our v0.11 deepest-integrated with GOAT identity registry + BTC lending. Joint announce?" | Structure 1, co-marketing | You |
| 4 | Morph Network DevRel | Chain foundation | "Morph HMAC adapter live in n-payment. Lets your AltFee work end-to-end with x402 Bazaar discovery." | Structure 1 | You |
| 5 | Virtuals Protocol BD | Web3 project | "5K agents need a payment SDK. Drop-in." | Structure 2, revenue share | You |
| 6 | Theoriq team | Web3 project | "ReputationRouter + ERC-8004 alignment. Your reputation, our payment plumbing." | Structure 2 | You |
| 7 | Halliday team | Web3 project | "AWP workflows need payment steps. n-payment is the step." | Structure 2 | You |
| 8 | Olas / mech.market | Web3 project | "Mech tasks + n-payment settlement = clean agent-economy primitive" | Structure 2 | You |
| 9 | Skyfire / Crossmint partnership lead | Adjacent | "Identity + payment = full stack. Co-pitch?" | Structure 4 partnership | You |
| 10 | Coinbase CDP / agentic.market editorial team | Adjacent | "Multi-protocol bundle author for the bundle category" | Structure 3, bundle co-author | You |

### C5. Three things to ship before high-stakes outreach

These close the proof-of-work gap. Do them in parallel with the cold sends.

1. **A live demo URL.** "Watch one agent pay 4 services across 4 chains in 30 seconds." One link, embedded explorer transactions. This single artifact will outperform every substack note. Estimated effort: ~2 hours with the existing SDK.

2. **A README-shaped one-pager that exposes the actual surface.** Take the table from §A2 (Notion vs reality), reverse it: lead with 10 protocols, 17 chains, 7 capability areas. Ship as a Substack note + add a link from the Notion page. ~1 hour.

3. **A `grants/` directory in the repo** with one filled-in template per bucket. Stellar SDF grant application, XRPL Foundation Reference Implementation grant, Solana Foundation Composable Cyberspace grant. Pre-fill 80% of each. ~3 hours.

### C6. Success metrics — 90-day predictions

| Outcome | 30 days | 60 days | 90 days |
|---|---|---|---|
| Foundation grants secured | 0 | 1 ($25K) | 2 ($50K total) |
| Web3 project integrations shipped | 0 | 1 reference | 3 in production |
| n-payment-routed tx volume | 0 | 1,000 | 10,000+ |
| Co-marketing posts/announcements | 0 | 2 | 5 |
| 1.0 release | no | yes | yes |
| Notion 1-pager updated to match reality | yes (week 1) | — | — |

If you hit 3 of those at 60 days, the playbook is working. If you hit 0 at 60 days, the messaging is wrong — most likely the live demo is missing.

---

## What to do this week

1. **Update the Notion `N-Payment Solution` page** to match the codebase. Use the table from §A2 as the new "Capabilities" section. The current page is leaving 70% of your asset value off the table.
2. **Build the 30-second live multi-chain demo** (§C5 #1). One URL, four explorer links, one screen recording. Then queue the 10 outreach emails from §C4 with this demo embedded.

---

## Cross-references

- Hackathon strategy that uses n-payment as the build base: [`02-hackathon-strategy-n-payment.md`](./02-hackathon-strategy-n-payment.md)
- Clean-sheet view (forget n-payment, what's missing in agentic dev): [`03-ecosystem-gaps-and-trustpay.md`](./03-ecosystem-gaps-and-trustpay.md)
- Tactical action checklist: [`04-action-checklist.md`](./04-action-checklist.md)
