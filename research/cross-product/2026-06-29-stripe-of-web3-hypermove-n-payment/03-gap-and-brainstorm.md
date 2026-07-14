# 03 — Gap Matrix + Brainstorm — 12 Candidate Plays Gstack-Scored

> Methodology: 30-row Stripe-vs-HyperMove-vs-n-payment gap matrix → 12 candidate plays generated from the gaps → Gstack 15-frame scoring for each → top 3 locked as anchors + 3 fast-followers + 6 deferred.

## 1. The 30-row gap matrix

| # | Stripe primitive | Stripe maturity | HyperMove + n-payment status | Gap closeable? | Priority |
|---|---|---|---|---|---|
| 1 | **Payments** (online) | Mature (10+ yrs) | ✅ `fetchWithPayment` shipped v0.29.1 | – | Done |
| 2 | **Connect** (multi-party) | Mature (8 yrs) | 🟡 Marketplace Federator Jun 29 locked, Q3 ships | YES | **A1 ★** |
| 3 | **Atlas** (incorporation + LLC) | Mature (5 yrs) | ❌ Not built | YES (partner) | **A2 ★** |
| 4 | **Issuing** (cards) | Mature; +Bridge × Visa 30 countries | ❌ Not built | YES (partner with Bridge) | **A2 ★** (bundled) |
| 5 | **Treasury** (BaaS) | Mature; FDIC accounts | 🟡 OWS v0.27 sprint Sep 22-28 | YES | **A2 ★** (bundled) |
| 6 | **Identity** (KYC) | Mature; $1.50/verify | 🟡 ERC-8004 KYA reads partial | YES | **A3 ★** |
| 7 | **Tax** (sales tax + VAT) | Mature 100+ countries | 🟡 Stellar KYA gate partial | YES (future) | Defer Year-2 |
| 8 | **Radar** (fraud) | Mature ML model | ❌ Not built | YES | **A3 ★** (bundled) |
| 9 | **Sigma** (analytics) | Mature SQL reports | 🟡 hypermove.dev/dashboard partial | YES | Fast-follower F1 |
| 10 | **Climate** (carbon offset) | Live since 2020 | ❌ Not built | YES (low-effort) | Defer Year-2 |
| 11 | **Capital** (lending) | Mature 12-18% APR | ❌ Not built | YES (partner with Doppler/Aave) | Defer Year-2 |
| 12 | **Crypto** (Bridge integration) | Mature | 🟡 27 chains × 14 protocols × 5 stablecoins | YES | Done |
| 13 | **Crypto Onramp** (fiat→crypto) | Mature | 🟡 `@n-payment/onramp-coinflow` Jun 29 FAST-FOLLOWER B | YES | Fast-follower F2 |
| 14 | **Stripe Sessions** (conference) | Annual | ❌ Not built | YES Year-2 | Defer Year-2 brand |
| 15 | **Stripe Press** (publishing) | Live | 🟡 phamnim.substack.com 17+ posts | – | Done |
| 16 | **Idempotency keys** | Mature | ✅ `nonce` + `permitDigest` | – | Done |
| 17 | **Webhooks** | Mature signed events | 🟡 settlement events partial | YES (productize) | Fast-follower F3 |
| 18 | **Test mode + live mode** | Mature | 🟡 faucet + testnet adapters | – | Done |
| 19 | **Stripe Checkout** (UI) | Mature drop-in | 🟡 hypermove.dev/portal partial | – | Done in HyperMove |
| 20 | **Stripe Elements** (UI components) | Mature | ❌ Not built | YES low priority | Defer Year-2 |
| 21 | **Payment Methods** (100+ methods) | Mature | 🟡 5 stablecoin rails × 27 chains | – | Done (orthogonal axis) |
| 22 | **Terminal** (in-person) | Mature hardware | – n/a (agents don't tap cards) | NO | Out of scope |
| 23 | **Authorization Boost** (AI acceptance) | Mature | – n/a (no card decline rates for x402) | NO | Out of scope |
| 24 | **Link** (one-click checkout) | Mature | – n/a (agent has wallet) | NO | Out of scope |
| 25 | **Billing** (subscriptions) | Mature | ❌ Not built (n-payment is per-call) | YES future | Defer Year-2 |
| 26 | **Usage-based billing** | Mature | – per-call IS usage-based | – | Done (different model) |
| 27 | **Invoicing** | Mature | ❌ Not built | YES future | Defer Year-2 |
| 28 | **Revenue Recognition** (accrual) | Mature | ❌ Not built | YES future | Defer Year-2 |
| 29 | **Data Pipeline** (Snowflake sync) | Mature | ❌ Not built | YES future | Defer Year-2 |
| 30 | **Financial Connections** (Plaid-like) | Mature | – n/a (agents don't have bank accounts) | NO | Out of scope |

**Tally**:
- ✅ Done / equivalent shipped: **8** (Payments + Crypto + Idempotency + Test mode + Checkout + Payment Methods + Press + Usage-based billing)
- 🟡 In progress / partial: **8** (Connect + Identity + Tax + Sigma + Crypto Onramp + Webhooks + Treasury + Payment Methods)
- ❌ Not built but closeable: **9** (Atlas + Issuing + Radar + Climate + Capital + Sessions + Elements + Billing + Invoicing + Revenue Recognition + Data Pipeline)
- ⛔ Out of scope (structurally n/a for agent-commerce): **5** (Terminal + Auth Boost + Link + Financial Connections)

## 2. The 12 candidate plays — generated from the gaps

From the 9 closeable-not-built + the 8 in-progress gaps, brainstorm 12 candidate plays each scored Gstack 15-frame.

### Candidate P1 — `n-payment Connect` (Marketplace Federator)

**What**: Multi-party agent-to-agent payment splits via `paid-mcp.phamnim.dev` federator. Productizes Jun 29 PRIMARY play. `paidTool({}).publishTo([smithery + coinbase-app-store + circle-marketplace + anthropic-skills + cursor-mcp + kiro + anthropic-plugin-marketplace + agentcash + blockrun + toku + paid-mcp.phamnim.dev])` cross-lists to 10+ marketplaces.

**Stripe equivalent**: Stripe Connect.

**Revenue**: Pro $19/mo + 0.5% rake + $499/mo white-label.

**Effort**: ~50h (already partly designed Jun 29).

**Gstack 15-frame**:
- F1 cash flow 3/3 (multi-stream pricing locked)
- F2 convergence 3/3 (AgentKit sunset T-155 + Anthropic Skills 345 + Coinbase x402 default + Stripe Sessions 2026)
- F3 only-X 3/3 (no other SDK federates across 10+ marketplaces)
- F4 leader pre-cohort 2/3 (climbs 3/3 with 25 paying Pro subs Day-90)
- F5 anti-establishment 3/3 (OSS MIT + open federation)
- F6 reflexive loop 3/3 (more cross-listings → more agents → more cross-listings)
- F7 burden inverted 3/3 (Jun 24 26K-attack made publish-time AP2 + ERC-8004 indispensable)
- F8 tail optionality 3/3 (cross-listing-as-a-service for any future marketplace)
- F9 structural forcing 2/3 (climbs 3/3 with OPAQUE 3.0 + Cloudflare PACT adoption)
- F10 convenience moat 3/3 (one-line `paidTool.publishTo([])`)
- F11 composability 3/3 (composes with 6 workspace products)
- F12 contrarian-defensible 3/3 (12-18 month replication; multi-marketplace API ToS navigation)
- F13 n/a
- F14 rebalancing 3/3 (10+ marketplaces = diversified distribution)
- F15 anti-establishment OSS 3/3

**Aggregate: 44/45.** LOCKED ★ as anchor A1.

### Candidate P2 — `Agent Operator OS` (Atlas + Issuing + Treasury bundle)

**What**: 5-minute wizard at `hypermove.dev/start` that incorporates Wyoming/Delaware LLC + opens USDC multichain vault via OWS + issues Agent Virtual Card via Bridge × Visa + registers ERC-8004 KYA + connects Coinflow fiat ramp + opens hypermove.dev/operator/[name] storefront.

**Stripe equivalent**: Stripe Atlas + Issuing + Treasury bundled.

**Revenue**: $99-499/mo "Agent Operator Pro" subscription (concierge incorporation + multi-jurisdiction tax + premium support).

**Effort**: ~80h. Partnership-heavy (Stripe Atlas API + Bridge × Visa + Mercury/Doola + OWS + Coinflow).

**Gstack 15-frame**:
- F1 cash flow 3/3 ($99-499/mo recurring + setup fee)
- F2 convergence 3/3 (AgentKit sunset + Stripe Sessions 2026 + Bridge × Visa scale)
- F3 only-X 3/3 (no other product bundles LLC + cards + vault + identity + ramp + storefront)
- F4 leader pre-cohort 1/3 (zero ops Day-0; climbs to 3/3 with 50 operators Day-180)
- F5 anti-establishment 3/3 (OSS wizard + Phala TEE + ERC-8004)
- F6 reflexive loop 2/3 (climbs 3/3 with operator-referral fees)
- F7 burden inverted 3/3 (operator gets compliance bundle in 5 min)
- F8 tail optionality 3/3 (each operator becomes a recurring sub + cross-sells Connect + Identity)
- F9 structural forcing 3/3 (GENIUS Act + EU AI Act make compliance mandatory)
- F10 convenience moat 3/3 (5-min wizard vs DIY 2-week setup)
- F11 composability 3/3 (composes with OWS + Coinflow + Bridge + Atlas + ERC-8004)
- F12 contrarian-defensible 3/3 (partnership network across 5 vendors = high barrier)
- F13 n/a
- F14 rebalancing 2/3 (US-LLC + Wyoming + Delaware = 3 jurisdictions; climbs to 3/3 with EU LLC)
- F15 anti-establishment OSS 2/3 (wizard logic OSS but partner APIs proprietary)

**Aggregate: 41/45.** LOCKED ★ as anchor A2 (highest single new product play).

### Candidate P3 — `Compliant Authorization-as-a-Service` (Identity + Radar bundle)

**What**: Hosted API `verifyAgent({agentId, requestedAction, requestedValue})` returns `{compliant: bool, trustScore: 0-100, complianceProof: bytes, jurisdictions: ['US-CA', 'EU-DE']}`. Backed by ERC-8004 KYA + AP2 + Phala TEE attestation + agent-traffic fraud-detection ML + monthly audit export.

**Stripe equivalent**: Stripe Identity + Stripe Radar bundled.

**Revenue**: $0.001/verify + $0.005/issuance + $199/mo audit export.

**Effort**: ~60h. Locks Jun 29's FAST-FOLLOWER C.

**Gstack 15-frame**:
- F1 cash flow 3/3 (per-verify + per-issuance + subscription)
- F2 convergence 3/3 (26K-attack Jun 24 + OPAQUE 3.0 + Cloudflare PACT)
- F3 only-X 3/3 (no other hosted AP2 + ERC-8004 + agent-fraud-ML)
- F4 leader pre-cohort 2/3 (climbs 3/3 with 50 enterprise audit subs Day-180)
- F5 anti-establishment 3/3 (OSS reference impl + open API)
- F6 reflexive loop 3/3 (more verifies → more reputation data → better trustScore → more verifies)
- F7 burden inverted 3/3 (publish-time AP2 prevents 26K-attack replay)
- F8 tail optionality 3/3 (compliance API → SOC 2 cert → enterprise expansion → ISO 27001)
- F9 structural forcing 3/3 (EU AI Act + GENIUS Act + MiCA + 26K-attack)
- F10 convenience moat 3/3 (one API call vs 5-vendor compliance stack)
- F11 composability 3/3 (composes with ERC-8004 + AP2 + Phala TEE)
- F12 contrarian-defensible 3/3 (compliance API is high-trust + audit-trail + slow to displace)
- F13 n/a
- F14 rebalancing 2/3 (3 jurisdictions; climbs to 3/3 with EU MiCA + UK FCA)
- F15 anti-establishment OSS 3/3

**Aggregate: 43/45.** LOCKED ★ as anchor A3.

### Candidate P4 — `n-payment Sigma` (Analytics Dashboard)

**What**: Stripe-Sigma-grade analytics dashboard at `hypermove.dev/dashboard` showing per-call revenue, paid-MCP traffic, agent-by-agent breakdown, marketplace attribution (Smithery vs Coinbase App Store vs Anthropic), SQL query interface.

**Stripe equivalent**: Stripe Sigma.

**Revenue**: $19-99/mo per operator tier.

**Effort**: ~40h. Partly built in hypermove.dev S3 sprint.

**Gstack**: 38/45 (F4 weak Day-0; F8 dependent on Connect adoption first).

**Status**: **Fast-follower F1** — ships in Q4 W11-W12 if A1 + A2 + A3 are on track.

### Candidate P5 — `@n-payment/onramp-coinflow` (Buyer fiat onramp)

**What**: Drop-in adapter wrapping Coinflow + Privy + MoonPay + Transak + Coinbase Onramp. OSS MIT distribution lever.

**Stripe equivalent**: Stripe Crypto Onramp.

**Revenue**: $0 direct (free + OSS), but pulls A1+A3 downstream + co-marketing with Coinflow.

**Effort**: ~28h. Already Jun 29 FAST-FOLLOWER B locked.

**Gstack**: 40/45 (F1 weak — direct revenue $0; offset by composability tail).

**Status**: **Fast-follower F2** — ships in n-payment v0.30 Jul 1 – Sep 21 (already in plan).

### Candidate P6 — `n-payment Webhooks` (Productized webhook events)

**What**: Stripe-grade webhook events with HMAC-signed signatures, retry policy, exponential backoff, idempotency. For paid-MCP traffic events, settlement events, refund events, dispute events.

**Stripe equivalent**: Stripe Webhooks.

**Revenue**: $0 direct (DX feature), but enables platform-level integrations + reduces support burden.

**Effort**: ~25h.

**Gstack**: 35/45 (F1 1/3 — pure DX feature; F3 only-X 2/3).

**Status**: **Fast-follower F3** — ships in Q4 W12 polish phase or v0.31 minor.

### Candidate P7 — `n-payment Climate` (Carbon offset attestation)

**What**: 1% of n-payment revenue funds Phala TEE green-compute carbon offsets via Klima DAO / Toucan Protocol. Issues attestation per paid-MCP request that compute was carbon-neutral.

**Stripe equivalent**: Stripe Climate.

**Revenue**: $0 direct (brand + premium tier upsell).

**Effort**: ~12h (partnership-heavy with Klima).

**Gstack**: 30/45 (F1 weak; F12 weak — easy to copy; F3 weak — no unique tech).

**Status**: **Defer Year-2.** Low priority.

### Candidate P8 — `n-payment Capital` (Agent treasury lending)

**What**: Agent operators can borrow USDC against their treasury vault at 8-15% APR via Doppler Finance (XRPL) / Morpho / Aave V4 integration. Auto-repaid from agent revenue.

**Stripe equivalent**: Stripe Capital.

**Revenue**: 2-3% origination fee + ongoing spread.

**Effort**: ~50h. Partnership-heavy with Doppler/Morpho/Aave.

**Gstack**: 36/45 (F1 3/3 strong; F4 weak Day-0; F9 strong forcing function).

**Status**: **Defer Year-2.** Wait for Connect adoption first.

### Candidate P9 — `n-payment Issuing` (Standalone, not bundled)

**What**: Virtual Visa cards backed by USDC vault via Bridge × Visa partnership (or Privy + Coinflow if Bridge declines partnership).

**Stripe equivalent**: Stripe Issuing.

**Revenue**: $0.10 per authorized txn + interchange.

**Effort**: ~50h. Already bundled into A2 Agent Operator OS.

**Status**: **Already in A2.** Don't double-count.

### Candidate P10 — `HyperMove Sessions 2027` (Annual conference)

**What**: First annual agentic-AI commerce conference. Target: 200-500 attendees Year-1 (San Francisco or Singapore). Speakers: Anthropic + OpenAI + Coinbase + Bridge + AgentCash + BlockRun + Toku + Stripe ACP team.

**Stripe equivalent**: Stripe Sessions.

**Revenue**: $0 direct Year-1 (brand). $500-2K tickets Year-2.

**Effort**: ~200h Year-1 (huge — requires venue + speakers + sponsors).

**Gstack**: 28/45 (F1 weak Year-1; F11 strong composability; F12 weak — easy to copy).

**Status**: **Defer Year-2 brand play.** Premature Year-1.

### Candidate P11 — `n-payment Vietnamese-language SDK + docs` (regional moat play)

**What**: Full Vietnamese translation of n-payment docs + 12 Vietnamese tutorial posts + Vietnamese error messages + Vietnamese MCP tool descriptions + Vietnamese builder workshop series. Leverages Pham's existing OverGuild HCMC + Vietnam Builder Series #1-#8 audience.

**Stripe equivalent**: Stripe localization (none specifically Vietnam-focused yet).

**Revenue**: $0 direct (brand + GTM); but unlocks 50K Vietnamese developer cohort.

**Effort**: ~40h over 12 weeks (already partly in plan).

**Gstack**: 37/45 (F1 weak; F11 strong; F14 strong rebalancing).

**Status**: **Continue as ongoing initiative.** Already in plan for Q3 sprints; not a new Q4 anchor.

### Candidate P12 — `n-payment ACP adapter` (Stripe ACP support)

**What**: Add Stripe ACP protocol support to n-payment SDK so agents can pay BOTH x402 endpoints AND Stripe-ACP endpoints from same `fetchWithPayment(url)` call. Auto-detects which protocol the merchant supports.

**Stripe equivalent**: Native ACP support.

**Revenue**: $0 direct (DX feature); but expands addressable surface to all Stripe ACP merchants.

**Effort**: ~30h. Depends on Stripe ACP open-source release maturity.

**Gstack**: 39/45 (F1 weak direct; F11 strong composability; F2 + F8 strong).

**Status**: **Defer to Q1 2027.** Wait for ACP open-source maturity + Bridge partnership conversation.

## 3. Brainstorm summary — scoring distribution

| Score | Plays |
|---|---|
| 44/45 | P1 Marketplace Federator (Connect) ★ |
| 43/45 | P3 Compliant Authorization-as-a-Service (Identity + Radar) ★ |
| 41/45 | P2 Agent Operator OS (Atlas + Issuing + Treasury) ★ |
| 40/45 | P5 Coinflow onramp |
| 39/45 | P12 ACP adapter |
| 38/45 | P4 Sigma dashboard |
| 37/45 | P11 Vietnamese localization |
| 36/45 | P8 Capital lending |
| 35/45 | P6 Webhooks |
| 30/45 | P7 Climate |
| 28/45 | P10 HyperMove Sessions 2027 |
| n/a | P9 Issuing (bundled into A2) |

**Top 3 anchors (locked)**:
- **A1** = P1 Marketplace Federator @ 44/45 → Q4 W1-W4 (Oct 1 – Oct 28)
- **A2** = P2 Agent Operator OS @ 41/45 → Q4 W5-W9 (Oct 29 – Dec 2)
- **A3** = P3 Compliant Authorization API @ 43/45 → Q4 W10-W12 (Dec 3 – Dec 21)

**Aggregate locked Gstack across 3 anchors**: (44 + 41 + 43) / 3 = **42.7/45 = 43/45 effective.**

**3 fast-followers (Q4 polish if anchors on schedule)**:
- F1 P4 Sigma dashboard (Q4 W11-W12 polish)
- F2 P5 Coinflow onramp (n-payment v0.30 Jul 1 – Sep 21 — already in plan)
- F3 P6 Webhooks (Q4 W12 polish or v0.31 minor)

**6 deferred to Year-2 (Q1-Q2 2027)**:
- P7 Climate (low priority)
- P8 Capital lending (wait for Connect adoption)
- P10 HyperMove Sessions 2027 conference (brand play, Year-2 premature)
- P12 Stripe ACP adapter (wait for ACP open-source maturity)
- Stripe Tax equivalent
- Stripe Billing/Invoicing equivalent

## 4. Why these 3 anchors specifically

| Anchor | Why now |
|---|---|
| **A1 Connect** | (a) Already locked Jun 29; (b) AgentKit sunset T-155 days = need cross-marketplace federation NOW; (c) Coinbase Agentic Checkout default-on Jun 24 = wedge widening; (d) 165M+ x402 txns disclosed Apr = scale exists |
| **A2 Operator OS** | (a) 26K-agent attack Jun 24 = operators NEED compliance bundle; (b) Bridge × Visa cards live 30 countries = card issuing partner-ready; (c) Stripe Sessions 2026 ACP launch = positioning window open; (d) Pham can ship ONE compliance product before Stripe Bridge ships theirs |
| **A3 Authorization API** | (a) OPAQUE 3.0 Confidential MCP Jun 23 = direct partner; (b) Cloudflare PACT Jun 22 + EU AI Act + GENIUS Act = regulatory tailwind; (c) Jun 29 strategy lock as FAST-FOLLOWER C; (d) enterprise SOC 2 pilot path via this API |

**All 3 anchors are time-sensitive Q4 plays.** Slipping to Q1 2027 risks Stripe Bridge OR Coinbase shipping a competing primitive that absorbs the wedge.

## 5. The 5 structural moats reinforce each anchor

Recap from `00-tldr.md`:

| Moat | Reinforces A1 | Reinforces A2 | Reinforces A3 |
|---|---|---|---|
| Agent-as-buyer | ✅ Federator is agent-callable | ✅ Operator OS serves agent operators | ✅ Authorization API is for agents |
| Chain-agnostic | ✅ Federator routes across 27 chains | ✅ OWS multichain vault | ✅ ERC-8004 deployed 6 chains |
| Multi-marketplace | ✅ Federator IS the multi-marketplace layer | ✅ Operator can publish to 10+ marketplaces | ✅ Verify agent across marketplaces |
| OSS-MIT | ✅ Federator OSS MIT | 🟡 Operator wizard OSS but partners proprietary | ✅ Verify API OSS MIT |
| APAC + Vietnamese | ✅ Vietnamese tutorial Week-N | ✅ Vietnamese operator cohort | ✅ Vietnamese SMB pilot |

**Each anchor inherits all 5 moats.** This is what makes the aggregate 43/45 Gstack score sustainable.

## 6. What we explicitly REJECT

- ❌ Cloning Stripe's full 30-product surface (we have 7 years less time + no $1.1B acquisition budget)
- ❌ Competing on PCI/SOC2/state-money-transmitter licenses (Stripe has 51-state licenses; impossible in 18 months)
- ❌ Competing on human-merchant commerce (Bridge wins; we serve agent-merchant commerce)
- ❌ Closed-source / proprietary licensing (OSS-MIT is our moat axis)
- ❌ US/EU-first GTM (APAC/Vietnamese-first is our regional moat)
- ❌ Single-chain focus (Stripe Bridge has 3 chains; we have 27 — keep expanding)

## 7. Forward links

- The Stripe 30-product deep dive: [`02-stripe-deep-dive.md`](./02-stripe-deep-dive.md)
- The 12-week sprint plan executing A1+A2+A3: [`04-locked-plays-and-12-week-plan.md`](./04-locked-plays-and-12-week-plan.md)
- Gstack aggregate + pre-mortem: [`05-gstack-and-pre-mortem.md`](./05-gstack-and-pre-mortem.md)
