# MoneyGram × Stellar — Payment Rails + Agent Services on Top of Payment Rails

**Session date:** Mon Jul 6, 2026 · **Topic:** Stellar · **Author:** bd-team

Deep-dive on how MoneyGram works with Stellar as payment rails today (June 2026 baseline) + what agent services can be built on top of those rails using Pham's shipped stack (`n-payment` SDK + OpenX-S PRD-M + HyperMove + `moneygram-stellar-agent-kit` skill + bd-team brain-skill).

---

## 📁 Session map

| # | File | What it covers |
|---|---|---|
| 00 | [00-tldr.md](./00-tldr.md) | 2-minute exec summary — the 4-layer stack, the 3-chain footprint, the 5 agent-service opportunities |
| 01 | [01-moneygram-payment-rails-on-stellar.md](./01-moneygram-payment-rails-on-stellar.md) | How MoneyGram uses Stellar as payment rails — 5-year integration arc (2021 USDC → 2023 wallet → 2026 MGUSD) + full 4-partner stack (Bridge + M0 + Fireblocks + SDF) + 500K retail agent network mechanics + SEP-24/SEP-31 anchor protocol usage |
| 02 | [02-triple-chain-operator-footprint.md](./02-triple-chain-operator-footprint.md) | MoneyGram's chain division of labor (Stellar consumer + Tempo settlement + Solana institutional) with per-chain role + public status + partnership graph |
| 03 | [03-agent-services-on-top-of-payment-rails.md](./03-agent-services-on-top-of-payment-rails.md) | 5 concrete agent-service opportunities on top of MoneyGram × Stellar payment rails — from AI translator paid in MGUSD to autonomous remittance-optimization agents |
| 04 | [04-cross-product-build-plan.md](./04-cross-product-build-plan.md) | How Pham's 8 products compose against the MoneyGram × Stellar × Tempo × Solana stack — locked build moves + Q3-Q4 sprint window + weighted EV |

**Total:** ~1 600 lines across 5 files.

---

## 🎯 The one-sentence framing

> **MoneyGram operates 3 chains for 3 different jobs — Stellar for consumer issuance and retail cash on/off-ramp (500K agent locations · 200+ countries · 60M+ customers), Tempo for Stripe → MoneyGram operational treasury settlement, and Solana for institutional stablecoin throughput. On top of those payment rails, autonomous AI agents can now be built as first-class buyers, sellers, and orchestrators via x402 on Stellar + `n-payment` SDK + OpenX-S PRD-M — creating the first regulated remittance operator whose infrastructure supports both human customers and machine customers with the same rails, the same compliance, and the same cash-out network.**

---

## 🧭 1-line stack diagram

`AI agent → n-payment SDK → x402 402 challenge on Stellar → SEP-41 MGUSD/USDC payment → SDF Anchor Platform (SEP-24 anchor) → MoneyGram Ramps API → MoneyGram Retail Location → cash out in local currency`

The same rail carries human customers through the MoneyGram app; the agent-side entry is `fetchWithPayment(url)` with MGUSD as the settlement asset.

---

## 🔑 Load-bearing facts locked

- **MoneyGram footprint**: 500K retail agent locations · 200+ countries · 60M+ active customers · >70% digital transactions ([source: MoneyGram press release Jun 2 2026](https://www.prnewswire.com/news-releases/moneygram-launches-mgusd-a-stablecoin-to-power-its-own-global-network-302787799.html))
- **MGUSD**: USD-pegged stablecoin issued by Bridge (Stripe company) on Stellar since Jun 2 2026. Mint/burn via M0 smart contracts. Custody via Fireblocks. Stellar-native. Framed as "GENIUS Act-ready issuer."
- **USDC on Stellar via MoneyGram**: LIVE since 2022 (Oct 2021 announcement, Jun 2022 activation). ~30 cash-in markets + 180+ cash-out markets. Still active alongside MGUSD.
- **MoneyGram digital wallet**: Non-custodial wallet embedded in MoneyGram app (announced Sep 2023, rolled out 2024-2026 in next-gen app; available in ~40 KYC markets). Holds MGUSD + USDC + fiat.
- **Chain footprint** (as of Jul 6 2026): Stellar (MGUSD issuer + retail anchor · 2022 → 2026) + Tempo (first anchor remittance validator · May 20 2026) + Solana (active validator · Jun 24-29 2026)
- **Stripe → MoneyGram settlement corridor**: Tempo carries the operational treasury settlement flow using onchain infrastructure (per Tempo blog May 20 2026)
- **SDF MoneyGram Ramps developer surface**: [developers.stellar.org/docs/tools/ramps/moneygram](https://developers.stellar.org/docs/tools/ramps/moneygram) — first-class in Stellar dev docs nav bar under Tools > Ramps
- **x402 on Stellar**: LIVE on both testnet + mainnet. Coinbase Facilitator (testnet, sponsored fees) + OpenZeppelin Relayer Facilitator (both). SEP-41 compliant tokens — USDC default; MGUSD when SEP-41 contract address published

---

## 🎁 What this deep-dive delivers

- **For BD** — a copy-pasteable partnership brief for outreach to MoneyGram Investor Relations + Tempo BD + Bridge (Stripe crypto) with mapped composition points
- **For engineering** — a canonical reference for the `@n-payment/mgusd-adapter` v0.28 spec + OpenX-S PRD-M OS-2 triple-chain awareness
- **For narrative** — Substack #18 (Stellar, Sun Jul 20) 6th-pillar draft + 8-tweet thread hook
- **For workspace** — a lasting research asset that composes with 6 prior Stellar sessions + 5 prior XRPL sessions + Sakana Fugu collab thesis

---

## 🔗 Prior related sessions

- [2026-06-04 MoneyGram MGUSD Modular Stablecoin Stack](../2026-06-04-moneygram-mgusd-modular-stablecoin-stack/) — original 4-layer teardown (Bridge + M0 + Fireblocks + SDF)
- [2026-06-29 OpenX-S Stellar-Native AI Agent Marketplace PRD-M](../../openx/2026-06-29-stellar-native-openx-proposal/) — OS-2 (MGUSD off-ramp module)
- [2026-07-01 ZK Stellar Privacy AI Memory](../2026-07-01-zk-stellar-privacy-ai-memory/) — Confidential Token + Privacy Pool primitives
- [2026-07-04 Stellar Confidential Tokens](../2026-07-04-stellar-confidential-tokens/) — SEP-41 confidential-variant + ERC7984
- [2026-07-05 Daily briefing v4](../daily/2026-07-05-stellar-briefing.md) — Rule #9 first refinement (dual-chain-operator)
- [2026-07-06 Daily briefing v4.1](../daily/2026-07-06-stellar-briefing.md) — Rule #9 second refinement (triple-chain-operator) ← today's parent daily

---

## 📎 Canonical sources

**Primary:**

- MoneyGram press release Jun 2 2026 (MGUSD launch): [prnewswire.com](https://www.prnewswire.com/news-releases/moneygram-launches-mgusd-a-stablecoin-to-power-its-own-global-network-302787799.html)
- MoneyGram press release May 20 2026 (Tempo anchor validator): [prnewswire.com](https://www.prnewswire.com/news-releases/moneygram-becomes-tempos-anchor-remittance-validator-in-strategic-blockchain-partnership-302776990.html)
- Tempo Team May 20 2026: [tempo.xyz](https://tempo.xyz/blog/moneygram-joins-tempo-as-first-remittance-validator-and-settlement-partner)
- fintechmagazine Jun 29 2026 (Solana validator): [fintechmagazine.com](https://fintechmagazine.com/news/blockchain-solana-gains-moneygram-as-active-validator)
- SDF MoneyGram Ramps developer surface: [developers.stellar.org](https://developers.stellar.org/docs/tools/ramps/moneygram)
- SDF Anchor Platform SEP-24 guide: [developers.stellar.org](https://developers.stellar.org/docs/build/apps/example-application-tutorial/anchor-integration/sep24)
- SDF x402 on Stellar: [developers.stellar.org/docs/build/agentic-payments/x402](https://developers.stellar.org/docs/build/agentic-payments/x402)
- SDF x402 on Stellar (blog): [stellar.org/blog](https://stellar.org/blog/foundation-news/x402-on-stellar)

**Secondary (Eco Stablepedia cluster):**

- [What Is MGUSD? MoneyGram's Stellar-Native Stablecoin Explained](https://eco.com/support/en/articles/15346514-what-is-mgusd-moneygram-s-stellar-native-stablecoin-explained)
- [MoneyGram Crypto: 5-Year Integration Arc](https://eco.com/support/en/articles/15346499-moneygram-crypto-how-moneygram-integrates-digital-currencies)
- [MoneyGram's 500K Cash-Out Network: How MGUSD Plugs Into Retail](https://eco.com/support/en/articles/15346526-moneygram-s-500k-cash-out-network-how-mgusd-plugs-into-retail)
- [MGUSD for Remittances: What Changes for Cross-Border Senders](https://eco.com/support/en/articles/15346528-mgusd-for-remittances-what-changes-for-cross-border-senders)
- [MGUSD vs USDC: How MoneyGram's New Stablecoin Differs](https://eco.com/support/en/articles/15346530-mgusd-vs-usdc-how-moneygram-s-new-stablecoin-differs)
- [Stellar Stablecoins 2026: USDC, EURC, YLDS, MGUSD](https://eco.com/support/en/articles/15346519-stellar-stablecoins-2026-usdc-eurc-mgusd-and-how-they-differ)

**Tertiary:**

- ainvest Jul 3 2026 (Stellar tokenization outpaces XRP): [ainvest.com](https://www.ainvest.com/news/stellar-xlm-surges-tokenization-growth-outpaces-xrp-stablecoin-tvl-hits-record-2607/)
- theblock May 20 2026 (Tempo anchor validator): [theblock.co](https://www.theblock.co/post/402043/moneygram-remittance-validator-stripe-tempo-blockchain)
- CCN LatAm remittances via MoneyGram × Stellar: [ccn.com](https://www.ccn.com/education/crypto/moneygram-stellar-stablecoin-remittances-latin-america/)

---

## 🚀 What ships next

- **Wed Jul 8** — Protocol 27 Zipper vote outcome → if approved, ship n-payment v0.21.1 delegate-bundle hotfix + update OpenX-S PRD-M OS-1 to leverage `SOROBAN_CREDENTIALS_ADDRESS_WITH_DELEGATES` for cleaner agent-side auth
- **Sun Jul 20** — Substack #18 (Stellar) publish window
- **Sep 8-21** — n-payment v0.28 `@n-payment/mgusd-adapter` v0.1 sprint (~28h)
- **Oct 1-14** — v0.29 (Tempo) + v0.30 (Solana) fast-followers (~26h combined)
- **Oct 28-29** — Meridian 2026 Lisbon: full product family live on the same chain SDF & MoneyGram share

---

**End of README.**
