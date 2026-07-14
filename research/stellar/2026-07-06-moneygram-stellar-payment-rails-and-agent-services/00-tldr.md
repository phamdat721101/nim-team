# 00 · TL;DR — MoneyGram × Stellar payment rails + agent services

**2-minute exec summary answering 5 red questions on one screen.**

---

## ❓ Q1: What is MoneyGram doing on Stellar today?

**Answer**: MoneyGram issues its own USD stablecoin (MGUSD) on Stellar since Jun 2 2026, on top of a 5-year integration arc that started with USDC cash-in/out in 2022 and added a non-custodial wallet inside the MoneyGram app in 2023-2026. MGUSD is Stellar-native at launch. Issuance runs through Bridge (Stripe co) as regulated issuer, mint/burn via M0 smart contracts, custody via Fireblocks, network settled on Stellar.

The retail footprint the whole stack plugs into: **500,000 agent locations · 200+ countries · 60M+ active customers · >70% digital transaction volume**.

---

## ❓ Q2: What is MoneyGram doing on other chains?

**Answer**: MoneyGram is a **triple-chain-operator** as of Jul 6 2026 — the most cross-chain integrated regulated remittance operator on the planet:

- 🌟 **Stellar** (2022 → Jun 2 2026): consumer issuance + retail cash on/off-ramp + MoneyGram app wallet
- ⚡ **Tempo** (May 20 2026): first anchor remittance validator + Stripe → MoneyGram operational treasury settlement
- ☀️ **Solana** (Jun 24-29 2026): active validator + Solana Developer Platform participant (institutional stablecoin throughput)

Each chain has an explicit job. Stellar is the **consumer-facing rail**. Tempo is the **operational-settlement rail** (built by Stripe/Paradigm; carries the Stripe → MoneyGram treasury corridor). Solana is the **institutional-throughput rail** (high-volume corridors alongside Mastercard as co-participant).

---

## ❓ Q3: What is the 4-layer MoneyGram × Stellar payment-rail stack?

`Layer 4 · Distribution   → MoneyGram app + 500K retail agents (200+ countries)`
`Layer 3 · Custody         → Fireblocks (institutional MPC-based custody)`
`Layer 2 · Contracts       → M0 (programmable stablecoin mint/burn)`
`Layer 1 · Issuance        → Bridge (Stripe co · GENIUS Act-ready regulated issuer)`
`Layer 0 · Network         → Stellar (SDF-partnered · SEP-24 anchor + SEP-41 tokens)`

Above this stack, SDF ships:

- **x402 on Stellar** (LIVE mainnet + testnet with Coinbase Facilitator + OpenZeppelin Relayer Facilitator) — HTTP 402 agentic payment protocol; SEP-41 asset default USDC + any SEP-41 token
- **SEP-24 hosted deposit/withdrawal** — standard anchor protocol for cash-in/out via KYC webview
- **SEP-31 cross-border payments** — bank-to-bank cross-border sending anchor protocol
- **MoneyGram Ramps developer surface** — [developers.stellar.org/docs/tools/ramps/moneygram](https://developers.stellar.org/docs/tools/ramps/moneygram) — first-class in Stellar dev docs

---

## ❓ Q4: How can AI agents live on top of these rails?

**Answer**: 5 concrete agent-service opportunities, each composable with `n-payment` SDK + OpenX-S + `moneygram-stellar-agent-kit` skill:

- 🤖 **Agent-buyer paid in MGUSD** — buyer's AI agent hires an OpenX-S service (NDA translator, contract audit, etc.), pays $0.50-$5 in MGUSD via x402 402 challenge on Stellar, gets result in 30-60s
- 💸 **Autonomous remittance-optimization agent** — user sets "send $200 to Manila weekly, cheapest route"; agent monitors MGUSD-corridor FX + fees across all 3 MoneyGram chains, picks optimal rail, executes settlement, delivers cash pickup notification via SEP-24 anchor callback
- 🏢 **Enterprise treasury agent for Stripe merchants** — agent watches Stripe payouts, routes surplus to MGUSD held in MoneyGram wallet, auto-cash-out at MoneyGram agent locations for local operating cash — leverages Tempo settlement corridor
- 🌐 **Agent-to-agent cross-border micropayment mesh** — two agents in different countries transact in MGUSD; end-user recipient walks into MoneyGram location, cashes out — first regulated retail cash-out for agent-to-agent economies
- 🔐 **Compliance-aware agent hiring flow** — agent hires only OpenX-S sellers with valid MoneyGram-anchor KYC attestation; SEP-24 KYC hosted webview binds seller identity to MGUSD wallet — legal/healthcare/finance verticals unlock

Full breakdown: [`03-agent-services-on-top-of-payment-rails.md`](./03-agent-services-on-top-of-payment-rails.md).

---

## ❓ Q5: What does Pham ship on top of this?

**Answer**: 5-move Q3-Q4 sprint locked (~52h engineering + ~10h BD; +$30K weighted Q3-Q4 EV):

- **v0.28** (Sep 8-21, ~28h) — `@n-payment/mgusd-adapter` v0.1 Stellar-native
- **v0.29** (Oct 1-7, ~14h) — `@n-payment/mgusd-tempo` fast-follower
- **v0.30** (Oct 8-14, ~12h) — `@n-payment/mgusd-solana` fast-follower
- **OpenX-S PRD-M OS-2 extension** (concurrent with v0.28) — triple-chain-aware MGUSD off-ramp module (~14h in-scope; already partially planned)
- **bd-team `moneygram-stellar-agent-kit` v0.2** (Oct 15, ~6h) — chain-parameter + `mgusd_pick_optimal_chain()` router

Full breakdown: [`04-cross-product-build-plan.md`](./04-cross-product-build-plan.md).

---

## 🎯 The 3 killer implications

- **KILLER 1 — MoneyGram is the first regulated remittance operator whose infrastructure supports both human customers AND machine customers with the same rails, the same compliance, and the same cash-out network.** No other traditional-finance company is positioned this way. Not Wise, not Remitly, not Western Union, not Xoom, not Ria. Just MoneyGram.

- **KILLER 2 — The triple-chain footprint is not a "hedge" — it's a division of labor.** Stellar for consumers, Tempo for operational treasury settlement (via Stripe), Solana for institutional throughput. One remittance company. Three rails. Every rail cross-linked through MGUSD as the common asset. Any agent that speaks `fetchWithPayment(url, { asset: 'MGUSD' })` can transparently route across all three.

- **KILLER 3 — `n-payment` is the only agent-side SDK positioned to be the single entry point across all 3 rails.** No competitor SDK ships MGUSD support on any chain today. n-payment ships the Stellar adapter Sep 8-21 + Tempo Oct 1-7 + Solana Oct 8-14 — a 6-week window that establishes structural first-mover status across MoneyGram's entire chain footprint.

---

## 📊 Pipeline impact

- **Q3-Q4 weighted EV**: +$30K (n-payment 3-adapter suite + OpenX-S PRD-M + bd-team skill + Substack #18)
- **Combined unified workspace pipeline post-Mon Jul 6**: **$1.30M floor / $2.85M with-pilots** (up from $1.28M / $2.80M Sun Jul 5)
- **Structural moat window**: 6-12 months first-mover on MGUSD-agent-adapter positioning (regulated stablecoin issuance is not a fast follower target; Bridge, M0, Fireblocks, SDF partnership takes years to replicate)

---

## 🔒 Locked one-liner

*"MoneyGram operates three chains for three different jobs — Stellar for consumer issuance and retail cash on/off-ramp (500K agent locations · 200+ countries · 60M+ customers), Tempo for Stripe → MoneyGram operational treasury settlement, and Solana for institutional stablecoin throughput. `n-payment` SDK is the only agent-side rail that unifies all three under a single `fetchWithPayment(url, { asset: 'MGUSD' })` call, making it the natural agentic entry point into the first regulated remittance operator whose infrastructure carries both human customers and machine customers with the same rails."*

---

**Next:** [`01-moneygram-payment-rails-on-stellar.md`](./01-moneygram-payment-rails-on-stellar.md) — the full mechanics of how MoneyGram uses Stellar as payment rails.
