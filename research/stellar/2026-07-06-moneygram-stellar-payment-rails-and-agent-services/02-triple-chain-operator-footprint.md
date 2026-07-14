# 02 · Triple-Chain-Operator Footprint — Stellar + Tempo + Solana

**MoneyGram's chain division of labor as of Jul 6 2026 — one remittance company, three chains, three distinct jobs.**

---

## 🎯 The one-sentence framing

> **MoneyGram is not chain-neutral. It is chain-composed. Each of its 3 chains has an explicit job: Stellar carries end-user consumer flow, Tempo carries operational treasury settlement (via Stripe), and Solana carries institutional throughput. Combined, MoneyGram becomes the first regulated remittance operator whose infrastructure spans a consumer chain + a settlement chain + a scale chain simultaneously — with MGUSD as the potential common asset across all three.**

---

## 📊 Overview table

| Chain | Role | Since | Public status | Public product | Partners |
|---|---|---|---|---|---|
| 🌟 **Stellar** | Consumer issuance + retail cash on/off-ramp | 2021 announce → 2022 USDC live → **2026 MGUSD issuer** | LIVE mainnet | 500K retail agents · 200+ countries · MoneyGram app self-custodial wallet · SEP-24 anchor · MoneyGram Ramps in SDF docs | SDF · Bridge · M0 · Fireblocks |
| ⚡ **Tempo** | Operational settlement (Stripe → MoneyGram treasury) | **May 20 2026** | LIVE partnership; settlement in live traffic | Anchor remittance validator role + Stripe onchain settlement corridor | Stripe · Paradigm · Tempo Foundation |
| ☀️ **Solana** | Institutional throughput (high-volume corridors) | **Jun 24-29 2026** | LIVE validator node | Active validator + Solana Developer Platform participant (AI-ready, API-driven, compliant financial products) | Solana Foundation · Mastercard (co-participant) |

---

## 🌟 Chain 1 · Stellar (consumer)

**Role**: End-user consumer flow — issuance of MGUSD, retail cash-in/cash-out, MoneyGram app wallet.

**Since**: 2021 partnership announce → Jun 2022 USDC cash-in/out live → Sep 2023 MoneyGram Wallet announce → 2024-2026 next-gen app rollout → **Jun 2 2026 MGUSD issuance**.

**Why Stellar for consumer**:
- 500K retail agent network + 200+ countries already SEP-24-anchor integrated since 2022 (5 years of operational maturity)
- Sub-cent transaction fees + ~5-second finality (matches "cash-like" UX)
- SEP-41 native asset issuance without smart contract deployment (compare to ERC-20 on EVM which requires contract deployment + gas costs at every mint)
- Trustline-based asset onboarding (each user opts-in to hold MGUSD via a trustline — regulatory-hygienic; no unwanted airdrops)
- Denelle Dixon (SDF CEO) direct positioning at MGUSD launch: *"Stellar was built for real-world utility at institutional scale. Our five-year partnership with MoneyGram is proof that stablecoins have moved well beyond pilots."*

**Anthony Soohoo (MoneyGram CEO) direct positioning**:
- *"The stablecoin market has largely focused on the asset itself. MoneyGram is taking a fundamentally different approach. MGUSD is the stablecoin we built for our customers."*

**Product artifacts on Stellar**:
- MGUSD SEP-41 token (issuer address + contract address published TBD as of Jul 6)
- USDC on Stellar (Circle-issued, cash-out integration active since 2022)
- EURC on Stellar (Circle-issued Euro stablecoin, sustained)
- YLDS on Stellar (Figure-issued yield-bearing stablecoin, sustained)
- MoneyGram Ramps developer surface at developers.stellar.org
- Non-custodial wallet in MoneyGram app (US-first, global rollout)

**Reference article**: [eco.com/support/en/articles/15346519-stellar-stablecoins-2026](https://eco.com/support/en/articles/15346519-stellar-stablecoins-2026-usdc-eurc-mgusd-and-how-they-differ) — "Stellar Stablecoins 2026: USDC, EURC, MGUSD, and How They Differ"

---

## ⚡ Chain 2 · Tempo (operational settlement)

**Role**: Operational treasury settlement — Stripe → MoneyGram flows using onchain infrastructure.

**Since**: **May 20 2026 partnership announce** ([tempo.xyz blog](https://tempo.xyz/blog/moneygram-joins-tempo-as-first-remittance-validator-and-settlement-partner) + [MoneyGram PRNewswire](https://www.prnewswire.com/news-releases/moneygram-becomes-tempos-anchor-remittance-validator-in-strategic-blockchain-partnership-302776990.html) + [theblock May 20](https://www.theblock.co/post/402043/moneygram-remittance-validator-stripe-tempo-blockchain)).

**Why Tempo for settlement**:
- Tempo is **Stripe + Paradigm-incubated L1** purpose-built for payments; Stripe carries global merchant volume + regulated fiat rails; the Tempo corridor becomes the natural pipe for Stripe merchant settlement to reach MoneyGram treasury
- Founding validator cohort includes **Stripe + Visa + Zodia Custody + Anthropic** — regulated + institutional-grade + AI-forward participants
- Direct Tempo quote from partnership blog: *"On settlement, MoneyGram, Tempo, and Stripe plan to bring stablecoin settlement into live flows, with Stripe to settle to MoneyGram through Tempo using onchain infrastructure. This will enable more efficient treasury operations across MoneyGram's global footprint."*
- Also: **OUSD (Open USD) launched on Tempo Jul 1 2026** — meaning Tempo hosts a competitor to MGUSD but MoneyGram is a validator (chain-agnostic operational positioning)

**Anthony Soohoo (MoneyGram CEO) direct quote (Tempo partnership)**:
- *"As stablecoins and blockchain technology become more deeply integrated into mainstream financial services, MoneyGram is actively building the next era of payments infrastructure. Tempo, as a purpose-built blockchain for payments that shares our focus on solving real consumer problems, is a natural partner."*

**Product artifacts on Tempo**:
- MoneyGram validator node (first remittance validator; select institutional group)
- Stripe → MoneyGram settlement corridor (onchain, using stablecoins including MGUSD and OUSD)
- Treasury operations across MoneyGram's global footprint (efficiency layer)

**Not publicly disclosed**:
- Whether MGUSD is issued on Tempo (would require Bridge to co-issue on Tempo — likely Q4 2026)
- Exact settlement cadence between Stripe and MoneyGram
- Volume routed through Tempo corridor
- Whether Tempo carries recipient-facing consumer flows or only operational-treasury flows

**Key insight**: **Tempo is the corridor for the Stripe-branded stablecoin stack** (USDB, MGUSD, OUSD) — MoneyGram's presence there is both a validator seat AND a settlement recipient. This is fundamentally different from Stellar (where MoneyGram is issuer + consumer) and Solana (where MoneyGram is validator + institutional partner).

---

## ☀️ Chain 3 · Solana (institutional throughput)

**Role**: Institutional stablecoin throughput — high-volume corridors + AI-ready API-driven financial products.

**Since**: **Jun 24-29 2026** ([fintechmagazine Jun 29](https://fintechmagazine.com/news/blockchain-solana-gains-moneygram-as-active-validator) + [thefintechtimes Jun 24](https://thefintechtimes.com/moneygram-steps-up-as-solana-validator-to-power-institutional-blockchain-infrastructure/) + [crypto-economy Jun 24](https://crypto-economy.com/moneygram-becomes-solana-validator-to-support-faster-more-secure-stablecoin-transactions/)).

**Why Solana for institutional throughput**:
- **Sub-cent transaction fees + sub-second finality** — matches high-frequency institutional flow requirements
- **Solana Developer Platform**: AI-ready, API-driven environment for building compliant financial products; MoneyGram joins to build alongside Mastercard as co-institutional participant
- **Validator seat = protocol-level participation** — MoneyGram now stakes SOL, processes transaction blocks, helps secure the network at the protocol level (not just "we use Solana")

**Luke Tuttle (MoneyGram Chief Product & Tech Officer) direct quote**:
- *"Running a validator puts MoneyGram inside Solana's consensus. We stake Solana, process transaction blocks and help secure the network at the protocol level. We help run the rails we move money on. At the same time, as part of Solana Developer Platform, we're actively innovating to make money movement seamless wherever the users are and in whatever form of money it may be."*

**Anthony Soohoo (MoneyGram CEO) direct quote (Solana launch)**:
- *"MoneyGram has spent the past several years integrating blockchain into our payment infrastructure, and everything we are building now leverages this foundation. Engaging with Solana is the next step in that journey. We believe the future of global money movement will be built on open, interoperable stablecoin rails that anyone, anywhere can access. Building that future requires compliance, regulatory clarity and operational scale. MoneyGram brings all three. We're helping make blockchain infrastructure a core part of global money movement."*

**Sheraz Shere (GM Payments and Commerce, Solana Foundation) direct quote**:
- *"MoneyGram's decision to launch a validator on Solana and join Solana Developer Platform reflects a commitment to the Solana ecosystem. Players like MoneyGram, with global scale and experience serving customers across markets, are engaging with Solana as more payments activity moves onchain."*

**Product artifacts on Solana**:
- MoneyGram validator node (institutional-participant validator)
- Solana Developer Platform integration (AI-ready + API-driven)
- Compliant financial products in-development (per Solana Developer Platform positioning)

**Not publicly disclosed**:
- Whether MGUSD will be issued on Solana (Bridge already has Stripe stablecoin stack on Solana per USDB pattern)
- Volume commitments or corridor use cases specifically for Solana
- Whether Solana carries any consumer-facing flows or only institutional flows
- Timeline for shipping API-driven products via Solana Developer Platform

**Key insight**: **Solana joins MoneyGram's stack as institutional throughput**, specifically alongside Mastercard as co-participant. This positions Solana as the **enterprise/institutional-facing rail** vs Stellar (consumer) and Tempo (operational treasury settlement).

---

## 🧭 Chain division of labor — locked framework

| Dimension | 🌟 Stellar | ⚡ Tempo | ☀️ Solana |
|---|---|---|---|
| **Primary audience** | End-user consumers | Stripe merchants + MoneyGram treasury | Institutions + AI-native financial products |
| **Primary transaction pattern** | Consumer remittance (small $, high frequency, cash-out) | Operational settlement (large $, batch cadence) | Institutional flows (high $, high frequency, no cash-out) |
| **MoneyGram role** | Issuer + retail cash on/off-ramp anchor | Validator + settlement recipient | Validator + AI-ready dev platform participant |
| **Cash-out endpoint** | Yes (500K retail locations) | No (operational-only) | No (institutional-only) |
| **Common asset** | MGUSD-native + USDC + EURC + YLDS | MGUSD (likely Q4) + OUSD + USDC | MGUSD (likely Q4) + USDC + USDT + others |
| **Foundation partner** | SDF | Tempo Foundation (Stripe + Paradigm) | Solana Foundation |
| **Institutional cohort** | Circle + Figure + SDF-partnered enterprises | Stripe + Visa + Zodia + Anthropic | Mastercard + Solana Foundation |
| **Regulatory posture** | GENIUS-Act aligned via Bridge + SEP-anchored KYC | GENIUS-Act aligned via Bridge (co-issued) + Stripe compliance | Solana-native compliance (Solana Developer Platform) |
| **UX for end user** | Cash-like: 500K agent locations, MoneyGram app wallet | Not user-facing | Not user-facing |
| **UX for AI agent** | x402 + SEP-41 MGUSD + SEP-24 anchor cash-out | Tempo native onchain settlement (dev tools evolving) | Solana API + Developer Platform (agent-native) |

---

## 📈 Multichain-operator escalation matrix (from v4.1 Rule #9)

The framework for tracking whether MoneyGram's chain footprint expands further:

**Escalation triggers** (any single trigger = Critical + workspace-wide cross-link):

- 🚨 MoneyGram announces 4th chain (Base / Arbitrum / Ethereum / Sui / Aptos / XRPL / NEAR / any other)
- 🚨 Western Union / Wise / Remitly / Xoom / Ria / any other regulated remittance operator matches MoneyGram's 3+ chain footprint (i.e., a peer becomes multichain-operator too)
- 🚨 MGUSD supply on any single chain crosses $500M / $1B / $5B threshold
- 🚨 Confidential-variant MGUSD deployed on any chain (Rule #10 cross-link)

**Escalation payload**:
- Update Rule #9 v4.1 chain footprint table
- Cross-link to XRPL v4.4 Rule #24 (corporate-chain-land-grab) + Flare v3.7 Rule #16 (corporate-chain proliferation)
- Update `@n-payment/mgusd-adapter` roadmap with new-chain fast-follower
- Notify OpenX-S PRD-M OS-2 team for triple-rail extension update

---

## 🔗 The "Bridge stack cross-chain" question

Because Bridge (Stripe co) is the regulated issuer for MGUSD, and Bridge also issues USDB (Stripe's own stablecoin) + is positioned as "AWS of Branded Stablecoins" per prior Stellar research (Jun 4 modular-stablecoin-stack session), the natural question is:

> **Will MGUSD ship as a multi-chain asset via Bridge's issuance infrastructure, or stay Stellar-native?**

**Signals pointing toward multi-chain expansion**:
- MoneyGram is now validator on 3 chains — logical to expand MGUSD to all 3
- Bridge has multi-chain issuance capability (proven with USDB)
- Anthony Soohoo's language: *"open, interoperable stablecoin rails that anyone, anywhere can access"* — implies chain-agnostic issuance intent
- OUSD 5-chain rollout template (Solana + Stellar + Base + Polygon + Tempo) shows Bridge can issue multi-chain via Open Standard consortium

**Signals pointing toward Stellar-native**:
- Denelle Dixon's language at launch positions Stellar as the "real-world utility at institutional scale" chain — the Stellar-first framing was strong
- The retail cash-out network is Stellar-integrated via SEP-24 anchor — expanding to Tempo/Solana requires equivalent SEP-24-like anchor infrastructure on those chains
- 60M+ active customers already inside MoneyGram app on Stellar-integrated flow — chain migration = UX disruption

**Q3-Q4 monitor**: track for MGUSD expansion announcement. If Bridge issues MGUSD on Tempo or Solana, escalate Critical + update Rule #9 v4.1 → v5.

---

## 🌐 Cross-workspace pattern coherence

MoneyGram's triple-chain-operator footprint is now a workspace-wide cross-referenced signal:

- **XRPL v4.4 Rule #24** — corporate-chain-land-grab (Robinhood Chain + Tempo + Base + Circle Arc + Tether-backed chains) — MoneyGram is validator on Tempo, so cross-workspace signal
- **XRPL v4.4 Rule #23 refinement** — Anthropic + OpenAI as Tempo design partners — MoneyGram is anchor remittance validator alongside them; same rail carries AI-lab + remittance-operator flows
- **Flare v3.7 Rule #16** — corporate-owned L1/L2 chain proliferation — Tempo is corporate-chain-owned by Stripe/Paradigm; MoneyGram's validator seat is a signal
- **Stellar v4.1 Rule #9** — cross-chain multichain-operator status tracker for branded-remittance stablecoin issuers — MoneyGram triple-chain is the anchor cohort member

**Pattern**: **every major regulated-payment operator is now positioning as chain-agnostic multichain-operator**. Ripple (Monica Long multichain thesis via XRPL v4.4), MoneyGram (Stellar + Tempo + Solana), Stripe (Bridge stack across Stellar + Tempo + Ethereum-USDB), Circle (USDC multi-chain via CCTP), Tether (USDT0 omnichain via LayerZero). **The single agent-side rail that captures value across all these positioning is `n-payment` SDK** — that's the moat.

---

**Next:** [`03-agent-services-on-top-of-payment-rails.md`](./03-agent-services-on-top-of-payment-rails.md) — the 5 agent-service opportunities on top of the MoneyGram × Stellar × Tempo × Solana stack.
