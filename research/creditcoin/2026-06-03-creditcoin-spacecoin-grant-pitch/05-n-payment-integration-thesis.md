# 05 — n-payment Integration Thesis (Gstack Lens)

**Generated:** 2026-06-03
**Method:** Gstack frames (Garry Tan / YC) — beachhead-segment + ideal-customer-profile + value-proposition + growth-loops + monetization-strategy + competitor-analysis + pre-mortem — applied to the n-payment × Creditcoin × SpaceRouter integration. Cross-references prior sessions [`../../n-payment/2026-06-01-sdk-v019-deep-dive/04-revenue-use-cases-beachhead.md`](../../n-payment/2026-06-01-sdk-v019-deep-dive/04-revenue-use-cases-beachhead.md) (the Paid-MCP-as-a-Service general thesis) and [`../../n-payment/2026-06-02-mcp-base-competitive-intelligence/05-beachhead-attack-plan.md`](../../n-payment/2026-06-02-mcp-base-competitive-intelligence/05-beachhead-attack-plan.md) (the 90-day attack plan).

This is the **strategic synthesis** that ties the previous four files together. Read this when you want the "why and how" before reading §06 (the "what and when").

---

## A. The thesis in one paragraph

n-payment SDK already ships the only multi-protocol agent-payment SDK with first-class **Creditcoin + SpaceRouter** integration. The integration is real (not vapor), demoable (public Substack May 19 2026), and operationally serious (named error codes, 5-day timelock, EIP-712 receipts on the CONNECT, smart Cloudflare-block fallback). The wedge use case is **AI agents that get blocked from datacenter IPs and need residential proxy paid in crypto**. The platform vision is **Universal Smart Contracts as the cross-chain agent-reputation oracle**. The grant from CEIP funds the gap between wedge and platform: **3 lighthouse paid MCPs + a hosted gateway demo + an open-source USC reputation oracle module**, all shipped in 90 days.

---

## B. Beachhead segment — pick the smallest credible market

**The Gstack frame:** *the segment where (1) pain is burning, (2) willingness to pay is high, (3) we can win share, (4) referrals compound.*

### B1. Three candidate segments evaluated

| Segment | Burning pain | WTP | Winnable | Referral loop | Score |
|---|:-:|:-:|:-:|:-:|:-:|
| **AI-agent web-scraping & retrieval-augmented agents** (target) | **5** — Cloudflare blocks every datacenter IP daily. Without residential proxy, the agent literally doesn't function. | **5** — current spend is $50-$5K / month on premium proxy. Crypto-native settlement is a feature, not a downgrade. | **5** — no other multi-protocol payment SDK ships SpaceRouter. We're alone in the lane. | **5** — every shipped agent becomes a public reference. | **20/20** |
| Agent-DeFi (cross-chain via USC) | 3 — Halliday + ClawRouter + Theoriq are competing | 4 | 3 | 4 | 14/20 |
| RWA agents on Creditcoin (Credal-composing) | 3 — long sales cycle | 3 | 4 | 3 | 13/20 |

**Winner: agent-web-scraping / retrieval.** Pain is daily and operational, not aspirational.

### B2. Why this segment for *this* grant specifically

- It is the **closest fit** to SpaceRouter's existing positioning ("Route AI agents through residential proxies").
- It is the **fastest-to-cash** beachhead: a builder can integrate today, ship tomorrow.
- It **maps cleanly to the BUIDL CTC DePIN track** if a 2026 cycle runs.
- It composes with **every** future product axis (USC reputation, agent-DeFi, RWA agents) — none of those work if the agent can't reach the public web.

### B3. Why NOT lead with USC platform

USC is **the platform vision**, not the wedge. Three reasons not to lead with it:

1. **USC v2 is testnet (not mainnet) as of 2026-06-03.** Building a product around testnet infrastructure is risky messaging.
2. **The CEIP committee has seen 100 platforms.** They want a wedge that ships in Week 4.
3. **The platform compounds the wedge, not the other way around.** Once n-payment Gateway has volume, USC adds a new layer atop existing volume.

---

## C. Ideal customer profile (ICP)

### C1. Persona "Aria" — solo agent dev, 1-3 engineer team

| Attribute | Value |
|---|---|
| Title | Founder / lead engineer at a small AI company (1-10 ppl) |
| Stack | Claude / Cursor / Windsurf agent that browses the public web; Python / TypeScript; Cloudflare Workers or Bun for edge; viem or ethers for crypto |
| Use case | RAG agent that scrapes news, e-commerce, prices, regulatory filings |
| Current pain (top 3) | (1) Cloudflare 1010 / 1020 blocks half their requests. (2) Premium proxies cost $7-$15/GB and bill monthly. (3) No audit trail when the agent misbehaves and burns budget. |
| Current spend | $200 - $5,000 / month on proxy + $50 - $1K / month on LLM + sundry |
| Crypto literacy | Holds USDC + ETH; has used Coinbase, MetaMask. Has tried x402 informally. |
| Why they pick n-payment | "I want my agent to keep working, pay only for what it uses, get an on-chain receipt, and stop my $7/GB bills from ballooning." |
| Why $SPACE doesn't scare them | n-payment SDK abstracts the 18-decimal token; they see the same `parseEther` UX they already know from ETH. |

### C2. Anti-personas (do NOT chase)

- **Enterprise procurement at a Fortune 500.** Wrong sales cycle, wrong product depth, wrong TIME (the grant is 90 days, not 9 months).
- **Pure DeFi yield agents.** They don't have a public-web problem.
- **Solana memecoin trading bots.** They have an MEV problem, not a residential-proxy problem.
- **Consumer-facing AI products.** They use centralized APIs (Bright Data through their backend); they don't write 402 code.

---

## D. Value propositions — six anchors

The Gstack frame asks: *for the ICP, what 4-6 specific value statements differentiate?*

### D1. Anchor 1 — "Two prompts to a paid AI agent on residential IPs"

*"Tell your agent: 'check my balance on creditcoin-mainnet'. Then: 'pay for httpbin.org/ip through SpaceRouter, region KR, residential IPs'. Two prompts. Zero crypto setup beyond funding the wallet."*

Evidence: §01-A4 (Substack post + repo + skill UX).

### D2. Anchor 2 — "The only SDK that ships first-class Creditcoin + SpaceRouter"

*"22 chains in `chains.ts`. Creditcoin is one of them. SpaceRouter is the only proxy protocol. Public May 19 2026 walkthrough proves it."*

Evidence: §01-A2, §01-A3, §02-E (competitive landscape table).

### D3. Anchor 3 — "Your agent gets unblocked, automatically"

*"`ctx.proxy = 'auto'`. Cloudflare 1010 blocks → SDK retries through SpaceRouter residential. The agent never knew it was blocked."*

Evidence: §04-H4 (smart-fallback heuristic).

### D4. Anchor 4 — "Sub-cent per-call accounting, on-chain audit"

*"Every request: signed EIP-712 receipt, batched to gateway, audited on-chain. Withdraw any time (5-day timelock). No subscriptions. No surprise overage fees."*

Evidence: §04-D1 (two-leg payment), §04-H2 (named error codes).

### D5. Anchor 5 — "Crypto-native economics — 18-decimal SPACE works in every existing tool"

*"`check_balance --chain creditcoin-mainnet`. `generate_qr --amount 5 --chain creditcoin-mainnet`. The 18-decimal SPACE token is invisible. The SDK does the unit-math for you."*

Evidence: §01-A2 (chains.ts), prior n-payment session §A4 SDK abstraction.

### D6. Anchor 6 — "Roadmap to Universal Smart Contracts as cross-chain agent-reputation oracle"

*"In the next 6 months, n-payment ships a USC contract on Creditcoin that lets any contract — on Creditcoin, Base, Solana — read an agent's reputation as recorded across every chain. That's a moat no other agent-payment SDK can build."*

Evidence: §03-D5 (3 USC products), §03-D2 (3-actor decentralized oracle).

---

## E. Growth loops — five candidates, two flagship

The Gstack frame: *which compounding loops drive sustainable growth?*

### E1. Five candidate loops

| # | Loop | Type | Strength |
|---|---|---|---|
| 1 | **Paid-MCP catalog network effect.** Each shipped MCP brings buyers; buyers bring more MCPs. | Marketplace | Strong |
| 2 | **SpaceRouter Provider onboarding via paid MCP.** New providers paid in $SPACE → $SPACE economy thickens → more buyers attracted. | Two-sided | Strong |
| 3 | **Substack walkthrough → GitHub → npm install.** Each post is evergreen distribution. | Content | Medium |
| 4 | **Coinbase Bazaar / AWS Bedrock / Cursor MCP catalog inheritance.** Once published, every agent host can find n-payment-served MCPs. | Distribution-channel | Strong |
| 5 | **Discord engagement loop in Creditcoin's 60K-member server.** Weekly office hours → builders pick up SDK → ship MCPs → return as ambassadors. | Community | Medium |

### E2. The two flagship loops to fund

**Loop A — "Provider × Buyer two-sided".** The grant funds the **Provider Onboarding paid MCP** (and equivalent UX). New providers earn $SPACE. New buyers find more residential nodes. Both sides compound.

```
new operator hears about $SPACE earnings
   → uses n-payment Provider Onboarding MCP ($5 SPACE)
   → gets staked + verified faster
   → starts serving traffic
   → more providers = more coverage = better buyer experience
   → buyers ship more agents
   → buyers consume more bandwidth
   → providers earn more
   → operator-friend hears about $SPACE earnings
```

**Loop B — "Lighthouse MCP catalog network effect".** The grant funds **3 lighthouse paid MCPs** that ship through n-payment Gateway. Each becomes a discoverable seller in Coinbase Bazaar + AWS Bedrock + Cursor catalogs. Each adds a buyer cohort. Each new buyer makes the next MCP a smarter listing.

```
ship lighthouse MCP #1 (Creditcoin Research)
   → first 100 calls
   → published in Bazaar, Bedrock, Cursor catalogs
   → Aria (ICP) finds it, integrates into her agent
   → her agent's success drives a tweet / blog
   → ship lighthouse MCP #2 (SpaceRouter Provider Onboarding)
   → second cohort of buyers find catalog
   → some of them publish MCPs of their own using n-payment SDK
```

### E3. Why these two and not the others

- Substack content (#3) is real but doesn't compound on its own; it amplifies the others.
- Catalog inheritance (#4) is the *channel* — the loop runs *through* it.
- Discord engagement (#5) requires Creditcoin's blessing → fund it as a stretch goal in §06.

---

## F. Monetization — the 4-tier SaaS + volume fee

The Gstack frame: *how do we charge in a way that aligns with growth?*

### F1. Tier structure

| Tier | Price | Includes | Limit |
|---|---|---|---|
| **Free / Open-source** | $0 | Self-host n-payment v0.20+ from npm; SpaceRouter integration; Creditcoin chains; full SDK | Self-managed escrow + gateway = your problem |
| **Hobbyist** | **$19/mo** | Hosted Gateway access, $50 in $SPACE included, 5 paid MCPs published | 100K calls/mo |
| **Pro** | **$49/mo** | Everything above + advanced policy engine + analytics dashboard + priority support, $200 in $SPACE included | 1M calls/mo |
| **Team** | **$99/mo** | Everything above + multi-agent delegation + custom domain (`yourorg.spacerouter.run`) + audit log export, $500 in $SPACE included | 10M calls/mo |
| **Volume fee** | **0.5% of $SPACE volume** | Applies to all paid tiers, on top of subscription | (None — that's the upside) |

### F2. Modeled revenue (from §02-D and prior n-payment-2026-06-01-sdk-v019-deep-dive §04)

| Time | Hobbyist | Pro | Team | Volume fee | **MRR** |
|---|---:|---:|---:|---:|---:|
| Week 8 | 30 × $19 = $570 | 10 × $49 = $490 | 4 × $99 = $396 | $50 | **$1,506** |
| Week 16 | 80 × $19 = $1,520 | 30 × $49 = $1,470 | 10 × $99 = $990 | $300 | **$4,280** |
| Month 12 | 200 × $19 = $3,800 | 80 × $49 = $3,920 | 30 × $99 = $2,970 | $5,000 | **$15,690** |

**Conservative MRR target after grant:** **$1.5K by Day 60, $5K by Day 120.** These are the numbers that go in §06.

### F3. Why this pricing for this grant

1. **The CEIP committee values sustainability.** A $19/mo SaaS with 200 customers in 12 months is sustainable; a token-emission-funded subsidy is not.
2. **Volume fee aligns with $SPACE economy.** If $SPACE pumps and routing volume thickens, n-payment revenue scales without raising prices.
3. **Free tier preserves OSS positioning.** Important for npm + GitHub credibility.
4. **The numbers are small but defensible.** Don't pitch $1M ARR by Day 90. The committee penalizes overclaims.

---

## G. Defensibility — three layers

### G1. Today (Day 0)

- **Code in production** — v0.19, MIT, Creditcoin + SpaceRouter wired
- **Public proof** — Substack May 19 2026 walkthrough with mainnet contract addresses
- **Founder relationship vector** — n-payment is the *only* SDK that maps to Tae's stack symmetrically (Creditcoin + Spacecoin)

### G2. Day 90 (after the grant)

- **Hosted Gateway lock-in** — 5+ paid MCPs distributing through `agents.spacerouter.run`. Switching cost: rewriting their integration.
- **Smart-fallback heuristic** — auto-route on Cloudflare 1010/1020. No competitor has the heuristic library.
- **The catalog network effect** — discoverability compounds.

### G3. Day 180+ (the moat)

- **USC reputation oracle** — single Creditcoin contract that any chain can query. **Nobody else can build this without being on Creditcoin.**
- **18-decimal SPACE abstraction depth** — the SDK has dozens of small-but-correct decisions across `check_balance`, `generate_qr`, `policy_check`, `negotiate`, `delegate_budget`, etc. Hard to clone in a weekend.
- **Two-sided distribution via SpaceCoin's `skills/space-router/`** + Creditcoin Discord + Coinbase Bazaar + AWS Bedrock — each placement compounds.

### G4. What we are NOT defensible against

- **A bigger team that decides to build the same thing.** Halliday could redirect 5 engineers and ship a Creditcoin adapter in 6 weeks. Mitigation: ship faster, lock in distribution channels first.
- **A pivot from Creditcoin / Tae's office.** If they decide DePIN/agent isn't a priority, the program shrinks. Mitigation: keep the SDK ecosystem-neutral; we're already on 22 chains.
- **A SpaceRouter security incident.** Mitigation: the 5-day timelock + named-error UX limits buyer-side blast radius. Document-out the risk in CEIP §M.

---

## H. Engineering action list (the v0.20 ship-list)

These are the concrete code changes the grant funds. Stack-ranked by Creditcoin/SpaceRouter relevance.

| # | Issue | Effort | Why |
|---|---|---:|---|
| 1 | **`README.md` v0.20 quickstart leads with Creditcoin + SpaceRouter** (currently leads with x402 on Base). Move the Substack walkthrough into the SDK README as the "first 5 minutes" recipe. | 0.5 day | The first README is the front door. Make Creditcoin the front door. |
| 2 | **Lighthouse paid MCP #1 — Creditcoin Research MCP.** Reads CTC tx, USC verification status, Spacecoin satellite telemetry. Charges $0.05 in $SPACE per call. Hosted at `creditcoin-research.spacerouter.run`. | 4 days | First seller in catalog. |
| 3 | **Lighthouse paid MCP #2 — SpaceRouter Provider Onboarding MCP.** `onboard_provider`, `verify_stake`, `serve_first_request`. Charges $5 SPACE flat. | 3 days | Two-sided flywheel (Loop A). |
| 4 | **Lighthouse paid MCP #3 — Cloudflare-Block Bypass MCP.** `fetch_with_fallback(url, region?, ipType?)`. Charges $0.10 SPACE per call. | 3 days | Direct-fit ICP value-prop demo. |
| 5 | **Hosted Gateway `agents.spacerouter.run`.** Cloudflare Worker / Bun edge, multi-tenant, dashboard. | 6 days | The SaaS surface. |
| 6 | **`SpaceRouterClient.healthcheck()` + dashboard.** Per-region availability, $SPACE volume, provider count. Public. | 2 days | The credibility metric for re-up conversation. |
| 7 | **`policy_check` integration with $SPACE token.** Spending caps in SPACE-equivalent + USDC-equivalent (using a price oracle). | 2 days | Policy engine is a v1.0 feature already. Light extension. |
| 8 | **`UscReputationOracle` minimum-viable Solidity contract** on Creditcoin testnet (cc3-testnet, chainId 102031). Reads ERC-8004 reputation from Base via USC. | 4 days | Platform-vision proof. Not in critical path but huge BD signal. |
| 9 | **`@n-payment/skill` upstream PR into SpaceCoin's `skills/space-router/` directory.** | 1 day | Two-sided distribution. |
| 10 | **Substack post #2 — "Why we built n-payment on Creditcoin."** | 1 day | CEIP-committee-facing proof. |
| 11 | **Code coverage to 80% on `src/spacerouter/*` + audit-log review.** | 3 days | v1.0 hardening. Already in roadmap. |
| 12 | **Public dashboard at `n-payment.dev/dashboard`** — live $SPACE volume routed through SDK, MCP catalog, gateway uptime. | 3 days | The grant deliverable that re-ups the conversation. |

**Total effort:** ~32 working days. Achievable in 90 days even with BD interruptions.

---

## I. Pre-mortem — what could go wrong, ranked

The Gstack frame: *imagine the project failed; explain why.*

### I1. Tigers (real problems, address now)

| # | Risk | Likelihood | Impact | Mitigation |
|---|---|:-:|:-:|---|
| T1 | **CEIP committee doesn't fund agent-payment SDKs.** They've historically backed credit-RWA + DeFi. | 30% | Catastrophic | Lead pitch with Creditcoin-cross-chain + DePIN angle, NOT generic agent-payment. Anchor to Tae's stack design. |
| T2 | **Halliday / Skyfire ships Creditcoin adapter in <90 days.** | 20% | High | Ship Gateway + 3 lighthouse MCPs in 60 days, not 90. Lock distribution channels. |
| T3 | **SpaceRouter Provider count fails to grow → buyers churn.** | 25% | High | Ship Provider Onboarding paid MCP in M1; co-fund a Discord ambassador push for new operators. |
| T4 | **18-decimal SPACE corner-case bug in production.** | 15% | High | Test coverage to 80% on `src/spacerouter/*`; add fuzz tests for `parseUnits` paths. Already in §H#11. |
| T5 | **$SPACE token volatility crushes provider economics.** | 30% | Medium | Ship USDC-equivalent quote layer in v0.21 (post-grant). Document as known risk. |

### I2. Paper Tigers (overblown, monitor)

- "What if Coinbase ships their own residential proxy?" — Coinbase is buyer-side, not seller-side, and they have no satellite stack. Adjacent threat at most.
- "What if Cloudflare blocks SpaceRouter IPs?" — Cloudflare blocks datacenter, not residential. Residential proxies are *the* answer to Cloudflare. SpaceRouter wins by being residential.
- "What if Creditcoin loses RPC reliability?" — Mainnet has 9 years of uptime; rare risk.

### I3. Elephants (unspoken; surface now)

- **Pham is a solo builder.** The grant must not require 80h/week sustained. §06's milestones are calibrated for a solo + part-time helper cadence.
- **Founder relationships matter more than code.** The cold CEIP submission alone is a 30% baseline; +intro from Tae's office takes it to 60%+. Spend BD time on the warm intro.
- **The Substack post is already running ahead of the SDK README.** Sync them up in v0.20. Pham's external surface should match Pham's npm surface.

---

## J. The thesis in 5 lines (for the agent to repeat verbatim)

1. **The wedge.** AI agents need residential IPs paid in crypto. n-payment + SpaceRouter ships it on Creditcoin.
2. **The proof.** v0.19 on npm. May 19 2026 Substack walkthrough. 1,200+ LOC of dedicated SpaceRouter code.
3. **The grant.** $100K from CEIP funds 3 lighthouse paid MCPs + hosted gateway + USC reputation oracle module — 90 days, 6 milestones, $1.5K MRR target.
4. **The moat.** Code in production today. Catalog network effect by Day 90. USC reputation oracle by Day 180. 18-decimal SPACE abstraction depth always.
5. **The flywheel.** More providers ⇄ better coverage ⇄ more buyers ⇄ more $SPACE volume ⇄ Creditcoin economic activity ⇄ committee reputation ⇄ next-round funding.

---

## Cross-references

- §00 (TL;DR), §01 (product context), §02 (market intel), §03 (Creditcoin deep-dive), §04 (SpaceCoin/SpaceRouter deep-dive)
- §06 (next file) — the grant pitch + 90-day plan that operationalizes everything in this file.
- Prior n-payment session beachhead analysis: [`../../n-payment/2026-06-01-sdk-v019-deep-dive/04-revenue-use-cases-beachhead.md`](../../n-payment/2026-06-01-sdk-v019-deep-dive/04-revenue-use-cases-beachhead.md)
- Prior n-payment session attack plan: [`../../n-payment/2026-06-02-mcp-base-competitive-intelligence/05-beachhead-attack-plan.md`](../../n-payment/2026-06-02-mcp-base-competitive-intelligence/05-beachhead-attack-plan.md)
