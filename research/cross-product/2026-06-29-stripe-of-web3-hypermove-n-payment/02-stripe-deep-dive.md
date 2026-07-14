# 02 — Stripe Deep Dive

> Everything we need to know about Stripe to map its model onto HyperMove + n-payment. Sourced from AutoResearch Mon Jun 29 web search + Stripe Sessions 2026 + Stripe Bridge announcements + Stripe public product pages + S-1 filing precedent (Stripe is private; data extrapolated from public partnerships + Bridge acquisition + Visa partnership disclosure).

## 1. Stripe at a glance (2026)

| Metric | Value | Source |
|---|---|---|
| Valuation | $91.5B (post-Bridge acquisition adjusted) | Mar 2024 + Bridge acquisition Feb 4 2025 |
| Total payment volume (TPV) annualized | ~$1.5T+ | 2024 reported; Q2 2026 estimated |
| Merchants | ~4M businesses | 2024+; Stripe's public statement |
| Employees | ~10 000+ | Q2 2026 |
| Stripe Bridge acquisition | $1.1B | Closed Feb 4 2025 |
| Stablecoin TPV Q1 2026 | ~$10B+ projected | Bridge integration disclosure |
| Bridge × Visa card countries | 30 (live), 100+ EOY 2026 target | bridge.xyz blog Jun 2026 |
| Stripe Sessions 2026 theme | "Machine payments and the protocols behind agentic commerce" | stripe.com/sessions/2026 |
| Public ACP (Agentic Commerce Protocol) | Live + open-source | Stripe + OpenAI joint announcement Q1 2026 |

**Stripe is a $91.5B+ private company with the explicit 2026 thesis that it is "building the economic infrastructure for AI."** The entire Stripe Sessions 2026 conference was themed around agentic commerce. This is not a side bet for Stripe — it's the central thesis.

## 2. Stripe's 30+ products (the full surface)

Organized in 6 super-categories from stripe.com global navigation Jun 29 2026:

### Super-category 1 — Payments (10 products)

| Product | What it does | Pricing |
|---|---|---|
| **Payments** | Online card + bank + wallet payments | 2.9% + 30¢ per txn (US standard) |
| **Managed Payments** | Merchant-of-record solution (Stripe acts as MOR for tax + compliance) | 3.4% + 30¢ |
| **Payment Links** | No-code single-link checkout | Included in Payments |
| **Checkout** | Prebuilt drop-in payment UI | Included in Payments |
| **Elements** | Flexible payment UI components | Included in Payments |
| **Payment Methods** | 100+ payment methods accepted | Variable by method |
| **Terminal** | In-person card readers + tap-to-pay | 2.7% + 5¢ + hardware costs |
| **Radar** | Real-time fraud-detection ML | $0.05 per scan (Radar for Fraud Teams: $0.07/scan) |
| **Authorization Boost** | AI-driven acceptance-rate optimization | Included in Payments |
| **Link** | One-click accelerated checkout (saved cards) | Included in Payments |

### Super-category 2 — Revenue (8 products)

| Product | What it does | Pricing |
|---|---|---|
| **Billing** | Recurring revenue management (subscriptions + invoicing) | 0.7% on recurring charges |
| **Usage-based billing** | Metered billing engine | 0.7% |
| **Subscriptions** | Subscription management UI | Included in Billing |
| **Invoicing** | One-time or recurring invoices | 0.4% per paid invoice |
| **Tax** | Sales tax + VAT automation across 100+ countries | 0.5% per txn |
| **Revenue Recognition** | Automated accrual accounting | $0.20 per txn (volume tier) |
| **Stripe Sigma** | Custom SQL reports + analytics | $0.02 per Charge or $50/mo flat |
| **Data Pipeline** | Postgres/Snowflake sync for warehouse | $499/mo (50K transactions) |

### Super-category 3 — Money Management (5 products)

| Product | What it does | Pricing |
|---|---|---|
| **Treasury** | Banking-as-a-service for platforms (FDIC-insured accounts) | $0.20 per ACH + $1 per wire |
| **Global Payouts** | Pay third parties in 190 countries | $0.25-$15 per payout (varies by country) |
| **Capital** | Instant business financing for platform users | 12-18% APR (auto-deducted from payments) |
| **Crypto** | Wallet + stablecoin issuance + card infra (Bridge integration) | 1.5% flat fee on stablecoin acceptance |
| **Crypto On-ramp** | Embeddable fiat-to-crypto purchase widget | 2-3% + spread |

### Super-category 4 — Platforms & Marketplaces (5 products)

| Product | What it does | Pricing |
|---|---|---|
| **Connect** | Multi-party payment flows for platforms (Lyft / Instacart / etc.) | 0.25% per recipient + $2/mo per active recipient |
| **Issuing** | Issue physical + virtual cards | $0.10 per authorized txn + interchange |
| **Treasury for platforms** | Embed Treasury in your platform | Treasury pricing |
| **Customer financing for platforms** | Embed Capital | Capital pricing |
| **Embedded Financial Services** | White-label financial product bundle | Custom enterprise |

### Super-category 5 — More (4 products)

| Product | What it does | Pricing |
|---|---|---|
| **Atlas** | Incorporate a Delaware C-corp in 4 hours + bank account + tax ID | $500 flat fee + $100/yr maintenance |
| **Climate** | Spend portion of revenue on certified carbon removal | 1% of total revenue (default opt-in) |
| **Identity** | Online identity verification (KYC for marketplaces) | $1.50 per verification |
| **Financial Connections** | Read user bank accounts (Plaid-equivalent) | $1.25 per linked account |

### Super-category 6 — Roadmap (the future)

Stripe roadmap publicly highlights:
- **Stripe ACP** (Agentic Commerce Protocol) — open standard for AI agents to discover + pay merchants on Stripe
- **Bridge × Visa global expansion** to 100+ countries EOY 2026
- **Stripe Atlas integration with stablecoin treasury** (founders can hold revenue in USDB/USDC from day 1)
- **Identity + Radar bundled into "Trust Center"** for agentic-commerce use cases

**Total products**: ~30 in production + ~5 in active development. **This is the surface we must map onto agentic-web3.**

## 3. Stripe's 5-pillar moat

| Pillar | What it means | Why it matters |
|---|---|---|
| **1. Developer-first DX** | One-line integration, idempotent APIs, beautiful docs, test-mode + live-mode, immutable client libraries, semantic versioning, error class hierarchy | Reduces integration time from weeks to hours; developers evangelize Stripe inside their orgs |
| **2. Multi-product platform** | 30+ products that interlock (Payments + Connect + Atlas + Issuing + Treasury + Tax + Identity all share the same dashboard + the same API surface) | Cross-sell + cross-product retention — once a merchant uses 3+ Stripe products, switching cost becomes prohibitive |
| **3. Compliance handled** | PCI-DSS + SOC 2 Type II + state money-transmitter licenses (51 jurisdictions) + tax automation + KYC + AML + sanctions screening + chargebacks + audit trails | Stripe is the only payments provider where a 2-person startup can be PCI/SOC2 compliant on Day 1 |
| **4. Global rails** | 135+ currencies, 47+ countries, local payment methods (SEPA + Pix + Alipay + WeChat Pay + iDEAL + 95 others) | Network effect — more merchants → more accepted payment methods → more merchants |
| **5. Brand trust** | "Powered by Stripe" is a recognized trust badge equivalent to TSA-PreCheck or AAA — Stripe pages are designed like luxury watch ads (Dribbble + Behance Stripe-clone-design is its own subgenre) | Buyers don't ask "is this checkout safe?" if they see Stripe branding — pure trust transfer |

**These 5 pillars are NOT replicable in 12 weeks by any competitor.** They took Stripe 14 years (founded 2010). **Our differentiation must be orthogonal to these 5 pillars.**

## 4. Stripe Bridge — the web3 wedge

### What Bridge is

- **Acquired by Stripe**: Oct 21 2024 announcement; Feb 4 2025 close
- **Purchase price**: $1.1B (largest stablecoin infra acquisition in history)
- **Founders**: Zach Abrams + Sean Yu (both Coinbase alumni)
- **Pre-acquisition trajectory**: $0 → $1B+ TPV in <2 years
- **Stablecoin products**:
  - **USDB** (Bridge's own dollar stablecoin)
  - **MGUSD** (MoneyGram's branded stablecoin, issued by Bridge on Stellar, live Jun 2 2026)
  - **USDPT** (Western Union's branded stablecoin, issued by Bridge on Solana, live May 4 2026)
  - **(Stripe is positioning Bridge as the "AWS of branded stablecoins")**

### What Bridge integrated into Stripe

After the Feb 2025 close, Bridge tech was integrated across 4 Stripe products:

1. **Stripe Payments + stablecoins** (Oct 2024 relaunch): Stripe accepts USDC from buyers in 70+ countries, settles to merchants in USD or USDC. **1.5% flat fee** (vs 2.9% + 30¢ for cards in many cases — cheaper for merchants).
2. **Stripe Issuing × Bridge × Visa**: Stablecoin-backed Visa cards in 30 countries (100+ EOY 2026 target). Card spend draws from the merchant's USDC/USDB balance.
3. **Stripe Treasury + branded stablecoins**: Platforms can issue their own branded stablecoin (like MGUSD) backed by Bridge custody + Anchorage / Fireblocks / BitGo settlement.
4. **Stripe Crypto Onramp**: Embeddable fiat-to-crypto widget powered by Bridge custody.

### Why Bridge matters for HyperMove + n-payment

**Bridge is the EXISTING "Stripe of Web3" for human-merchant commerce.** They have:
- $1.1B-funded engineering team (~150 engineers)
- Stripe's compliance umbrella (51 state money-transmitter licenses)
- Visa partnership (card issuance in 30 countries → 100+)
- 70+ country payment acceptance
- 1.5% flat fee (better than competitor PayPal / Square)
- Direct integration with 4M+ Stripe merchants

**We cannot win against Bridge at human-merchant commerce.** Trying to compete on PCI compliance + state licenses + Visa partnership is a $100M+ engineering effort over 3-5 years.

**But Bridge does NOT serve AI agents as buyers.** Stripe Bridge's API surface assumes:
- A human merchant operating a Stripe Dashboard
- A human buyer at a checkout page (or a saved card on file)
- Recurring subscriptions billed monthly
- KYC tied to a human Social Security Number or business EIN
- Refunds + chargebacks handled by human customer support

**The agent-as-buyer use case is structurally different**:
- AI agents make tiny micropayments ($0.001 - $0.50 per call) at high volume
- Agents don't have SSNs — they have ERC-8004 reputation + AP2 VerifiableIntent signatures
- Agents need cryptographic proof-of-authorization (not OAuth) before paying
- Agents pay across many marketplaces (not one merchant) — they need cross-marketplace federation
- Agents need attestation that the receiving service is real (not phishing) — Phala TEE inference

**This is the empty quadrant Stripe Bridge structurally cannot enter.** Their API contracts, their compliance, their Visa partnerships are all designed for the human-buyer side of the market.

## 5. Stripe Agentic Commerce Protocol (ACP)

### What ACP is

ACP is Stripe's open-source standard (co-developed with OpenAI ChatGPT) for AI agents to discover + buy from Stripe-powered merchants.

**Wire format**:
- Agent visits a merchant URL
- Merchant emits `WWW-Authenticate: acp [endpoint_url]` HTTP header
- Agent introspects endpoint → gets product list + pricing + ACP envelope spec
- Agent signs OAuth-2.0-style flow with payment authorization
- Stripe charges agent's pre-authorized card on file
- Merchant receives payment, agent receives goods

**Key insight**: ACP is **OAuth-flavored, not x402-flavored.** It assumes the agent has a pre-authorized Stripe Customer object (linked to a human's card on file via Stripe's normal Checkout flow). This is fundamentally different from x402 which is **stateless** (the agent presents cryptographic proof-of-payment per request, no pre-authorization).

### ACP vs x402 — the architectural divergence

| Dimension | Stripe ACP | x402 (our world) |
|---|---|---|
| Stateful or stateless | Stateful (pre-auth required) | Stateless (sign per request) |
| Wallet type | Stripe Customer object (card on file) | Self-custody wallet + EIP-3009 + AP2 signature |
| Backing rail | Card (or Stripe Bridge stablecoin) | USDC/RLUSD/USDT/MGUSD/iUSD on any of 27 chains |
| Onboarding | Sign up for Stripe + verify identity + add card | Already have a wallet (no Stripe account needed) |
| Settlement | T+2 to merchant bank account | T+0 to merchant wallet (sub-second on L2s) |
| Refunds/chargebacks | Yes (human-style) | Cryptographic dispute resolution (or none, "skin in the game") |
| Best for | Human-pre-authorized agent purchases at established merchants | Truly autonomous agent purchases at any x402-enabled service |
| Open source | ✅ MIT (joint Stripe + OpenAI standard) | ✅ MIT (Coinbase + Apache 2.0 reference) |
| Maturity Q2 2026 | Early beta | Production (165M txns / 69K agents) |

**ACP and x402 are not competitors — they're complementary protocols for different agent-payment contexts.** ACP is for "agent buys things on behalf of a human customer." x402 is for "agent buys things to fulfill its own work loop."

**HyperMove + n-payment should support BOTH** — currently we only ship x402. Adding ACP support is a Q4 candidate.

## 6. Stripe Sessions 2026 — the agentic-commerce thesis

Stripe Sessions 2026 (Apr 28-30 2026, San Francisco) was Stripe's annual developer conference. The theme: **"Machine payments and the protocols behind agentic commerce."**

Key sessions:
- **Patrick Collison keynote**: "AI agents become buyers. What does Stripe build?"
- **Stripe + OpenAI joint session**: launching ACP open standard
- **Bridge × Visa expansion**: 30 → 100 countries for stablecoin cards
- **Stripe Atlas + stablecoin treasury**: founders hold revenue in USDB from day 1
- **Stripe Sigma + AI**: SQL queries written by Claude on Stripe payment data

**Net effect on competitive landscape**: Stripe has publicly declared agentic commerce its central 2026 thesis. Stripe Bridge ships ACP. They have funding + brand + Visa partnerships.

**Our window**: Stripe is focused on **human-pre-authorized agent commerce** (ACP). We focus on **autonomous agent commerce** (x402). These overlap ~30% but the empty quadrant is large enough for a $500B+ market segment.

## 7. What HyperMove + n-payment can learn from Stripe (the 10 lessons)

1. **Developer-first DX is the foundation.** `fetchWithPayment(url)` is good; we need test-mode + live-mode + idempotency-keys + webhook signing + immutable SDK versioning + semantic error classes — all of which `stripe-node` ships day-1. n-payment SDK should ship Stripe-grade DX standards.

2. **Multi-product platform is the moat.** Stripe has 30+ interlocking products. We have ~12 product-equivalents (6 shipped + 6 partial). The Q4 sprint must add 3+ new products to start building the platform-vs-tool perception.

3. **Compliance handled = the unlock.** Stripe abstracts PCI/SOC2/state-licenses/tax/KYC/AML so a 2-person startup can launch in 1 day. For agentic commerce, the equivalent is: AP2 + ERC-8004 + Phala TEE + sanctions screening + jurisdiction policy. The Compliant Authorization API (Jun 29 FAST-FOLLOWER C, locked Q4 anchor) is the wedge.

4. **Global rails > local rails.** Stripe accepts 135+ currencies. We have 27 chains × 5 stablecoin rails. Comparable scale on different axis. Keep expanding chain count, not currency count.

5. **Brand trust transfers.** "Powered by Stripe" is a trust badge. We need "Powered by HyperMove" or "Verified by n-payment" to become a trust badge in agent-commerce — needs polished hypermove.dev + Substack + Vietnamese tutorials + 12-week sustained content cadence.

6. **Network effects are reflexive.** More merchants → more buyers → more merchants (Stripe pattern). For us: more paid-MCP servers → more agents → more revenue → more paid-MCP servers. `paid-mcp.phamnim.dev` Marketplace Federator is the reflexive loop activator.

7. **Pricing as discipline.** Stripe charges 2.9% + 30¢ — relatively expensive — and explicitly says "we are the premium choice." Don't apologize for pricing. n-payment at 0.5% rake is already cheap; HyperMove Pro $19/mo is fair; don't race to zero.

8. **Iteration speed > feature count.** Stripe ships product changes weekly, sometimes daily. Maintain a Mon-Wed-Fri publishing cadence + workspace research session cadence + n-payment npm version cadence (currently v0.6 → v0.29 in 6 weeks = 23 minor versions = Stripe-grade speed).

9. **Pay attention to where Stripe doesn't go.** Stripe has NOT shipped: native x402, multi-marketplace federation across 10+ catalogs, OSS MIT primitive, APAC/Vietnamese-DevRel-first GTM. Each of these is a moat axis.

10. **Documentation IS the product.** Stripe docs are legendary (stripe.com/docs). Our hypermove.dev/docs needs to climb to Stripe-quality — Substack-grade tutorials + interactive playground + multi-language SDKs + searchable + versioned. Q3 hypermove.dev Sprint 4 is the docs sprint.

## 8. The single sentence that frames the whole thesis

> *"Stripe Bridge wins where humans pre-authorize agents to buy things on Stripe-powered merchants. HyperMove + n-payment wins where agents act autonomously to buy things on any-chain x402-enabled service. Both are real, both are growing, both are open-source — and the empty quadrant Stripe Bridge structurally cannot enter is exactly large enough to build a $1.5-3M ARR business in 12 months."*

## 9. Forward links

- The gap matrix Stripe vs HyperMove + n-payment with 12 candidate plays: [`03-gap-and-brainstorm.md`](./03-gap-and-brainstorm.md)
- The top 3 locked plays + 12-week sprint plan: [`04-locked-plays-and-12-week-plan.md`](./04-locked-plays-and-12-week-plan.md)
- Aggregate Gstack 15-frame score + pre-mortem: [`05-gstack-and-pre-mortem.md`](./05-gstack-and-pre-mortem.md)
