# 03 · Agent Services on Top of MoneyGram × Stellar Payment Rails

**5 concrete agent-service opportunities that live on top of the MoneyGram × Stellar × Tempo × Solana payment stack, each composable with Pham's shipped products.**

---

## 🎯 The framing

MoneyGram gave us payment rails. SDF gave us agentic-payment primitives (x402 on Stellar + SEP-41 tokens + SEP-24 anchor + MoneyGram Ramps developer surface). Pham's stack gives us the agent side (`n-payment` SDK + OpenX-S + `moneygram-stellar-agent-kit` skill + HyperMove).

**The service layer**: AI agents that ride on these rails, priced per-task in MGUSD, with physical cash-out as the terminal endpoint.

**1-line stack diagram**:
`AI agent → n-payment SDK → x402 402 on Stellar → SEP-41 MGUSD payment → SDF Anchor (SEP-24) → MoneyGram Ramps API → MoneyGram Retail Location → local currency`

---

## 🤖 Service 1 · Agent-buyer paid in MGUSD

**The archetype**: an AI agent hires an OpenX-S service (translation, contract audit, research, code review, etc.) and pays for it in MGUSD via x402 on Stellar.

**Flow**:

1. Agent's browser or runtime holds an MGUSD balance on Stellar (via Freighter / Albedo / Hana / HOT / Klever / OneKey — all support auth-entry signing required for x402)
2. Agent hits an OpenX-S paywall endpoint at `openx-s.phamnim.dev/api/v1/<slug>` with no payment header
3. Server returns HTTP 402 + x402 challenge with MGUSD as requested asset
4. Agent's `n-payment` SDK signs the SEP-41 auth entry via wallet + calls the OpenZeppelin Relayer x402 Facilitator on Stellar mainnet
5. Server verifies payment + delivers the result inline within the same HTTP round-trip
6. On-chain: MGUSD moves from agent's wallet → OpenX-S seller (70%) → compute provider (25%) → platform (5%)

**Where this is different**:
- **Any SEP-41 token works** — MGUSD becomes a first-class agentic-payment asset the day its SEP-41 contract address is published
- **Cash-out endpoint** — unlike USDC-only agentic marketplaces, an MGUSD-earning seller can walk into a MoneyGram location and cash out in local currency
- **Regulated issuer + built-in KYC** — enterprise buyers care about "who issued the dollar my agent just paid you"; MGUSD's Bridge (Stripe co) + GENIUS Act-ready framing answers that

**Pham surface**:
- `n-payment` SDK v0.28: `@n-payment/mgusd-adapter` v0.1 exposes `fetchWithPayment(url, { asset: 'MGUSD', chain: 'stellar' })`
- OpenX-S PRD-M OS-2: paywall router accepts MGUSD as first-class payment asset in the same routing engine as USDC + EURC + YLDS

**Q3-Q4 ship**: Sep 8-21 v0.28 sprint (see [`04-cross-product-build-plan.md`](./04-cross-product-build-plan.md)).

---

## 💸 Service 2 · Autonomous remittance-optimization agent

**The archetype**: a user sets a recurring rule — *"send $200 to Manila weekly, cheapest route"* — and an autonomous agent monitors all 3 MoneyGram-supported chains (Stellar + Tempo + Solana) + all 4 MoneyGram-supported stablecoins on Stellar (USDC + EURC + YLDS + MGUSD) + FX + fees, picks the optimal rail, executes settlement, delivers cash pickup notification via SEP-24 anchor callback.

**Flow**:

1. User onboards agent via voice / chat: *"send $200 USD equivalent to my sister in Manila every Sunday, minimize total cost"*
2. Agent introspects available rails via `moneygram-stellar-agent-kit` skill v0.2:
   - Query MGUSD Stellar-native corridor cost + speed
   - Query USDC Stellar corridor cost + speed
   - Query MGUSD Tempo corridor cost + speed (if MGUSD deploys there Q4)
   - Query MGUSD Solana corridor cost + speed (if MGUSD deploys there Q4)
   - Compare against traditional MoneyGram card-funded transfer as baseline
3. Agent picks the optimal rail based on total-cost-to-recipient
4. Every Sunday: agent initiates the transfer via SEP-31 (cross-border payments API) → MoneyGram anchor executes → recipient receives pickup notification
5. Sister walks into MoneyGram location in Manila, cashes out in PHP

**Where this is different**:
- **First cross-chain remittance-optimization agent** — no traditional remittance-comparison tool works across on-chain rails + off-chain rails + multiple stablecoins simultaneously
- **The recipient never touches crypto** — the entire agent flow is invisible to the sister; she gets a normal MoneyGram cash pickup notification
- **The sender is a natural fit for premium AI-agent subscription** — "outsource my remittance to an AI that always picks the cheapest rail" is a $5-10/month value prop

**Pham surface**:
- `moneygram-stellar-agent-kit` v0.2 skill: adds `mgusd_pick_optimal_chain(amount, corridor)` + `mgusd_offramp_execute()` router
- `n-payment` SDK: cross-chain price-comparison utility (leverages existing 27-chain adapter registry)

**Q3-Q4 ship**: Oct 15 skill upgrade (~6h) + `n-payment` v0.30 fast-follower with cross-chain price comparison built-in.

---

## 🏢 Service 3 · Enterprise treasury agent for Stripe merchants

**The archetype**: a small merchant using Stripe (e-commerce shop, consulting firm, SaaS with international customers) wants to automate treasury: watch Stripe payouts, route surplus to MGUSD on Stellar, auto-cash-out at MoneyGram agent locations for local operating cash.

**Flow**:

1. Merchant onboards via OpenX-S "hire an agent" — picks the "Stripe treasury optimizer" service
2. Agent connects to merchant's Stripe account via read-only API + agent's own MoneyGram wallet (via SEP-24 KYC webview)
3. Every week, agent watches for Stripe payouts:
   - If payout > $1000 threshold → agent triggers Stripe → Tempo → MoneyGram treasury settlement corridor (Stripe already ships this per Tempo blog May 20)
   - Alternatively, direct card-funded conversion: agent buys MGUSD via Bridge issuance API, holds in MoneyGram wallet
4. On monthly cash-flow signal, agent triggers SEP-24 withdrawal at agent-specified MoneyGram location near merchant's operational hub
5. Merchant walks in, picks up cash for local operating expenses (rent, payroll for non-banked contractors, supplier payments in cash-only markets)

**Where this is different**:
- **The Tempo settlement corridor is the killer feature** — Stripe → MoneyGram treasury settlement is a real live corridor as of May 20 2026 (per Tempo blog); no other agentic-treasury tool captures this
- **Cash-out in cash-only markets** — merchants operating in emerging markets often need physical cash for payroll or supplier payments; the MoneyGram cash-out endpoint solves this without correspondent banking
- **Compliance-baked** — Stripe + Bridge + MoneyGram + SDF all sit under regulated frameworks (GENIUS Act + traditional money-transmitter licensing); the merchant inherits compliance posture

**Pham surface**:
- OpenX-S PRD-M as marketplace — Stripe treasury agent published as first-class service
- `n-payment` SDK v0.29 `@n-payment/mgusd-tempo` fast-follower — the Tempo settlement corridor adapter
- Requires: Stripe API integration primitive (net-new, small effort)

**Q3-Q4 ship**: Oct 1-7 v0.29 sprint + Stripe API primitive in-scope (~8h additional).

---

## 🌐 Service 4 · Agent-to-agent cross-border micropayment mesh

**The archetype**: two AI agents in different countries transact continuously in MGUSD — one agent orchestrates workflows, hires sub-agents for specialized tasks, sub-agents get paid in MGUSD, sub-agent operators cash out at local MoneyGram location.

**Flow**:

1. Primary agent (e.g., a hospital's operations orchestrator agent in NYC) receives a task requiring specialized translation services
2. Primary agent hires 5 specialist sub-agents via OpenX-S concierge — 3 are in the Philippines (translation), 1 in Colombia (compliance review), 1 in Vietnam (formatting)
3. Each sub-agent gets paid in MGUSD upon delivering their sub-task
4. Sub-agent operators (the humans behind the sub-agents) periodically cash out their MGUSD earnings at their local MoneyGram location in local currency
5. **Attestation chain** — each hire writes a `sub_agent_hires` row with `parent_hash` on Stellar, creating an on-chain proof of who did what (per OpenX PRD-U sub-agent orchestration spec)

**Where this is different**:
- **First regulated retail cash-out for agent-to-agent economies** — no other agentic marketplace has a physical cash-out endpoint for sub-agent earners
- **Emerging-market operator monetization** — Philippines/Colombia/Vietnam operators earn MGUSD and get local currency without needing a US bank account
- **Global agent labor pool** — an NYC hospital's agent can hire specialist agents anywhere in the world; earnings are paid same-block; cash-out is 500K locations in 200+ countries

**Pham surface**:
- OpenX PRD-U6 (sub-agent orchestration + revenue split 20/75/5) — already in-flight; extends naturally to MGUSD payments
- OpenX-S PRD-M as marketplace layer for sub-agents in emerging markets
- `moneygram-stellar-agent-kit` v0.2 skill — sub-agent operator uses `mgusd_offramp_execute()` from CLI or wallet

**Q3-Q4 ship**: leverages existing OpenX PRD-U6 + `@n-payment/mgusd-adapter` v0.28; no new engineering required beyond the base 3-adapter suite.

---

## 🔐 Service 5 · Compliance-aware agent hiring flow (regulated verticals)

**The archetype**: an enterprise buyer in a regulated vertical (healthcare, legal, finance) needs to hire an AI agent but must ensure the seller has valid KYC + operates under compliant infrastructure. The MoneyGram anchor SEP-24 hosted webview KYC becomes the compliance layer.

**Flow**:

1. Enterprise buyer signs into OpenX-S with corporate identity
2. Buyer browses agent catalog with compliance filter enabled: *"show only agents whose sellers have SEP-24 KYC-verified MoneyGram anchor accounts"*
3. OpenX-S filters catalog to sellers with valid `moneygram_kya_attestation` (net-new attestation type stored in `agents` table, added Q4 via PRD-M extension)
4. Buyer hires eligible agent; payment flows in MGUSD (or MGUSD Confidential variant per Rule #10 v4 for balance/amount privacy in regulated verticals)
5. Agent delivers result; payment settles; **audit trail is cryptographic + KYC-anchored to MoneyGram Ramps identity**

**Where this is different**:
- **First agentic marketplace with regulated-KYC compliance filter built into hiring flow** — enterprise buyers currently choose either "trust the platform's vetting" (opaque) or "run our own KYC" (expensive) — this offers cryptographic KYC via SEP-24 hosted webview
- **Confidential MGUSD variant** (once ERC7984 confidential extension deploys on Stellar per v4 Rule #10) hides balance + transfer amounts — critical for legal + healthcare use cases where AI-agent invoice metadata could leak sensitive info
- **Regulatory posture is "GENIUS Act-ready by construction"** — Bridge + MoneyGram + SDF stack is already aligned; the buyer inherits this compliance posture

**Pham surface**:
- OpenX-S PRD-M OS-4 Confidential Listings & Bidding (already in-scope Week-10 Sep 15-21) — extends to include MoneyGram-KYA-attested sellers
- `n-payment` v0.28 `@n-payment/mgusd-adapter` — leverages SEP-41 confidential extension when Rule #10 ships in Q3-Q4

**Q3-Q4 ship**: OS-4 sprint Sep 15-21 in OpenX-S PRD-M (already planned + unblocked); no new work required.

---

## 📊 Service prioritization matrix

| Service | Complexity | Time to first ship | Q3-Q4 EV (weighted) | Which product surface owns it? |
|---|---|---|---|---|
| **S1** Agent-buyer paid in MGUSD | ⭐⭐ | Sep 21 (v0.28 ships) | ~$8K (base case) | n-payment + OpenX-S PRD-M |
| **S2** Autonomous remittance-optimization agent | ⭐⭐⭐⭐ | Oct 15 (v0.30 + skill v0.2) | ~$10K (user-subscription model) | `moneygram-stellar-agent-kit` skill + OpenX-S marketplace |
| **S3** Enterprise treasury agent for Stripe merchants | ⭐⭐⭐⭐⭐ | Oct 7 (v0.29 Tempo ships) | ~$15K (SMB pilot) | OpenX-S + Tempo adapter |
| **S4** Agent-to-agent cross-border micropayment mesh | ⭐⭐⭐ | Sep 21 + PRD-U6 | ~$5K (natural fit; low direct revenue but distribution moat) | OpenX + OpenX-S sub-agent orchestration |
| **S5** Compliance-aware agent hiring flow | ⭐⭐⭐ | Sep 21 (OS-4 in-scope) | ~$20K (enterprise vertical pilot) | OpenX-S PRD-M OS-4 |

**Total S1-S5 weighted Q3-Q4 EV**: ~$58K (net new above baseline; some overlap with n-payment 3-adapter suite EV in section 04).

---

## 🎯 The killer combinations

**Combo 1: S1 × S4 (agent-buyer × sub-agent mesh)** — a single OpenX-S deployment where every hire is a sub-agent hire, and every sub-agent operator earns MGUSD they can cash out at MoneyGram. First regulated marketplace where agent-labor gets paid in a regulated retail-cashable stablecoin.

**Combo 2: S3 × S2 (Stripe treasury × remittance optimization)** — a merchant's treasury agent doesn't just cash out at MoneyGram; it also acts as the sender-side of remittance-optimization for the merchant's international payroll (contractors, freelancers, offshore team). The merchant's Stripe surplus becomes their payroll.

**Combo 3: S5 × Confidential MGUSD** — regulated verticals (hospital, legal firm, compliance consultancy) hire agents where the amounts + balances are cryptographically hidden via ERC7984 confidential extension, and the seller identity is SEP-24-KYC-attested via MoneyGram anchor. First privacy-preserving + compliance-hardened agentic marketplace on the planet.

---

## 🚀 What ships first (Q3 2026)

The natural sequencing:

1. **Sep 8-21 (v0.28)** — `@n-payment/mgusd-adapter` v0.1 Stellar-native ships → **Service 1 goes live**
2. **Sep 15-21 (OpenX-S PRD-M OS-4)** — Confidential Listings & Bidding ships → **Service 5 goes live**
3. **Sep 22** — OpenX-S + n-payment MGUSD hires cross-listed → **Service 4 auto-enabled (leverages existing PRD-U6)**
4. **Oct 1-7 (v0.29)** — `@n-payment/mgusd-tempo` fast-follower → **Service 3 partial ship** (still needs Stripe API primitive)
5. **Oct 8-14 (v0.30)** — `@n-payment/mgusd-solana` fast-follower → completes the triple-adapter suite
6. **Oct 15 (skill v0.2)** — `moneygram-stellar-agent-kit` v0.2 with router → **Service 2 goes live**
7. **Oct 20 (Substack #18)** — publish narrative combining all 5 services

**Aggregate ship window**: 6 weeks (Sep 8 - Oct 15) for full stack deployment.

---

## 🔒 Why this is defensible

- **Regulated stablecoin issuance is not a fast-follower target** — Bridge (Stripe co) + M0 + Fireblocks + SDF partnership takes 3-5 years to replicate; the moat is structural
- **500K retail cash-out network is not a fast-follower target either** — MoneyGram operates in 200+ countries with 5-year operational maturity; a competitor would need to acquire a comparable network or partner with it
- **The agent-side SDK moat** — `n-payment` is the only agent-side SDK positioned to ship MGUSD across all 3 MoneyGram chains simultaneously; first-mover status is 6-12 months minimum before any competitor ships equivalent multichain-MGUSD support

**Combined**: the S1-S5 stack has a **12-24 month structural defensibility window** before any competitor could ship a comparable regulated + multi-chain + cash-out-enabled + agent-native marketplace.

---

**Next:** [`04-cross-product-build-plan.md`](./04-cross-product-build-plan.md) — how Pham's 8 products compose against this stack + the locked Q3-Q4 sprint window + weighted EV.
