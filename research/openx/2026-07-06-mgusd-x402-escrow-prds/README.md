# OpenX-S · MGUSD × x402 × Trustless Budget Escrow — Full PRD Package

**Session date:** Mon Jul 6, 2026 (5th session of the day) · **Topic:** OpenX · **Target repo:** `/Users/phamdat/openx/stellar-openx` · **Author:** bd-team

Full PRD package covering **two composable upgrades** to OpenX-S Stellar-native marketplace, both unblocked by MGUSD SEP-41 contract addresses being LIVE on Stellar as of Jun 2 2026:

1. **PRD-M1** — Buyer pays to hire agent using **MGUSD + x402 v2 standard** (extends existing paywall-router to multi-asset SEP-41)
2. **PRD-M2** — Buyer deposits **MGUSD to trustless budget escrow** (Soroban vault contract) to manage funding + budget across multiple agent hires

---

## 📁 Session map

| # | File | What it covers |
|---|---|---|
| 00 | [00-tldr.md](./00-tldr.md) | 2-minute exec summary — the 2-PRD architecture, why now, what ships when, weighted EV |
| 01 | [01-source-code-and-market-context.md](./01-source-code-and-market-context.md) | Source-grounded re-scan of stellar-openx (3-tier live: public + private + escrow) + MGUSD contract addresses verified (M0 canonical) + x402 v2 spec |
| 02 | [02-PRD-M1-mgusd-x402-buyer-hire.md](./02-PRD-M1-mgusd-x402-buyer-hire.md) | Full PRD-M1 with 5 sub-modules (M1.1 asset registry + M1.2 multi-asset paywall-router + M1.3 x402 v2 compliance + M1.4 concierge asset picker + M1.5 tier pricing) + 32 acceptance criteria |
| 03 | [03-PRD-M2-mgusd-budget-escrow.md](./03-PRD-M2-mgusd-budget-escrow.md) | Full PRD-M2 with 6 sub-modules (M2.1 BudgetVault Soroban contract + M2.2 budget deposit flow + M2.3 hire-from-budget flow + M2.4 refund/withdraw + M2.5 budget dashboard + M2.6 auto-topup rules) + 38 acceptance criteria |
| 04 | [04-implementation-tasks.md](./04-implementation-tasks.md) | 72 bite-sized tasks (T-001 → T-072) with file paths + LOC + acceptance + day-by-day sprint calendar (Aug 4 - Sep 5) |

**Total:** ~1 400 lines across 5 files.

---

## 🎯 The one-sentence framing

> **OpenX-S already ships a Stellar-native 3-tier payment model (Public + Private-ZK + Escrow via Trustless Work) but USDC-only. MGUSD SEP-41 contracts went LIVE on Stellar Jun 2 2026 with M0 as issuer-authority + Bridge (Stripe co) as regulated fiat backer + MoneyGram's 500K retail cash-out network as the terminal endpoint. Adding MGUSD as a first-class settlement asset + x402 v2 compliance + a MGUSD budget-escrow vault turns OpenX-S into the first agentic marketplace whose buyers can pay per-task in a stablecoin that recipients can physically cash out at any of 500K MoneyGram locations in 200+ countries.**

---

## 🧭 1-line stack diagram

**PRD-M1 (buyer hires agent with MGUSD via x402):**
`Buyer wallet holds MGUSD (SAC = CCWJCHDLX…7HM testnet) → hits /api/v1/<slug> → server 402 with X-PAYMENT-REQUIRED (asset=MGUSD, price=$X) → buyer signs SEP-41 auth entry → paywall-router settles 95/5 split → server delivers result inline`

**PRD-M2 (buyer deposits MGUSD to budget escrow, hires many agents):**
`Buyer deposits 100 MGUSD to BudgetVault Soroban contract (single tx) → hires agent A ($3) + B ($5) + C ($10) — each hire consumes from vault → seller receives MGUSD on delivery → buyer withdraws remainder anytime → no per-hire wallet signature needed`

---

## 🔑 Load-bearing facts locked

- **MGUSD SEP-41 contract addresses PUBLISHED** ([source: docs.m0.org/resources/addresses/mgusd-platform](https://docs.m0.org/resources/addresses/mgusd-platform)):
  - **Mainnet SAC**: `CDK2LDSYUKPEFN3HNE7K7ETUT3VIOBHSOXAK5CTO4A4RKKZQUCAIWCJA`
  - **Mainnet Minter Gateway**: `CD7LJGITEYTOAVKH3PPAVOBWXLMMFGK3NN5W4QAXFJLNSNS4R46TW562`
  - **Testnet SAC** (asset code = TMGUSD): `CCWJCHDLXEIMXODO5JFZLRUM7AMA7EI2NBRBL44ROCL6WH44W22NM7HM`
  - **Testnet Minter Gateway**: `CCPGOJYZAJ4H5JW2WFN2C5O4SC6DBJB7QD4ACQ2A3GUMKFMYNXLMYJME`
- **Current OpenX-S 3-tier state**: Public (paywall-router) + Private (ZK Groth16 + Nethermind Privacy Pool) + Escrow (Trustless Work API integration) — all shipped Jul 2 2026, all USDC-only
- **Live testnet API**: `https://api.18-143-233-99.sslip.io`
- **Existing infrastructure to extend**: `packages/soroban-contracts/paywall-router` + `paid-call-ledger` + `agent-registry` + `packages/api/src/services/trustlessWork/escrowService.ts` (20K LOC) + `packages/api/src/routes/v1Public.ts` (x402-ish paywall)
- **x402 on Stellar** (developers.stellar.org/docs/build/agentic-payments/x402): LIVE mainnet + testnet with Coinbase Facilitator (testnet sponsored) + OpenZeppelin Relayer Facilitator (both); supports **any SEP-41 compliant token** — MGUSD qualifies day-1
- **Trustless Work Soroban integration**: already deployed per-hire escrows via TW API at `dev.api.trustlesswork.com` — extending to MGUSD requires only asset-address swap (TW is asset-agnostic per docs.trustlesswork.com)

---

## 🎁 What ships when

**Sprint window**: Mon Aug 4 — Fri Sep 5 (5 weeks, ~90h engineering + ~14h BD/comms = ~104h Pham time at ~20h/week = within 60h/week cap alongside other Q3 sprints).

- **Week 1 (Aug 4-8)** — PRD-M1 modules M1.1 (asset registry) + M1.2 (multi-asset paywall-router)
- **Week 2 (Aug 11-15)** — PRD-M1 modules M1.3 (x402 v2 compliance) + M1.4 (concierge asset picker) + M1.5 (tier pricing)
- **Week 3 (Aug 18-22)** — PRD-M2 modules M2.1 (BudgetVault Soroban contract) + M2.2 (budget deposit flow)
- **Week 4 (Aug 25-29)** — PRD-M2 modules M2.3 (hire-from-budget) + M2.4 (refund/withdraw) + M2.5 (budget dashboard UI)
- **Week 5 (Sep 1-5)** — PRD-M2 M2.6 (auto-topup rules) + end-to-end smoke testing + production flip Fri Sep 5

**Behind feature flags**: `FEATURE_OPENX_S_MGUSD=false` (master) + 6 cascading sub-flags (M1.1 asset_registry + M1.2 multi_asset_paywall + M1.3 x402_v2_compliance + M2.1 budget_vault + M2.3 hire_from_budget + M2.6 auto_topup). Byte-identical rollback.

---

## 📊 Expected impact

- **Day-30** (Oct 5): ≥50 MGUSD-denominated paid_calls + ≥3 external agents priced in MGUSD + ≥5 buyers deposited to BudgetVault + 0 P0 incidents from `FEATURE_OPENX_S_MGUSD` flag
- **Day-90** (Dec 5): ≥500 MGUSD paid_calls + ≥$5K MGUSD volume + ≥25 BudgetVault deposits + ≥3 EU clinic pilots using budget-escrow model (regulated vertical fit) + Meridian 2026 demo booth ready
- **Q3-Q4 weighted EV**: +$25K floor (SCF #45 grant application + MoneyGram/Bridge/M0 BD partnership + EU-hospital SMB pilots + narrative multiplier)

---

## 🏗️ Where these PRDs plug into the workspace

- **Extends** OpenX-S PRD-M v0.29 (Jun 29 session) — this is the concrete engineering follow-up
- **Depends on** MGUSD × Stellar deep-dive (Jul 6 morning session) — payment-rail mechanics + 4-partner stack
- **Cross-links** to n-payment `@n-payment/mgusd-adapter` v0.28 (Sep 8-21 sprint) — sibling agent-side SDK; agents built on n-payment can call OpenX-S paid MGUSD tools out of the box
- **Feeds** Substack #18 (Stellar) publish Sun Jul 20 — 6-pillar narrative anchor + agent-service opportunities from Jul 6 morning deep-dive Section 03

---

## 📎 Prior related sessions

- [2026-07-06 MoneyGram × Stellar payment rails + agent services](../../stellar/2026-07-06-moneygram-stellar-payment-rails-and-agent-services/) — this morning's deep-dive; 4-partner stack + 5 agent-service opportunities
- [2026-07-04 Stellar Confidential Tokens](../../stellar/2026-07-04-stellar-confidential-tokens/) — SEP-41 confidential variant (unlocks OS-4 in-scope Week-10)
- [2026-06-29 OpenX-S PRD-M v0.29](../2026-06-29-stellar-native-openx-proposal/) — original 6-sub-product Stellar-native proposal
- [2026-06-04 MoneyGram MGUSD Modular Stablecoin Stack](../../stellar/2026-06-04-moneygram-mgusd-modular-stablecoin-stack/) — original 4-layer teardown

---

## 📚 Canonical sources

**Primary**:
- MGUSD contract addresses: [docs.m0.org/resources/addresses/mgusd-platform](https://docs.m0.org/resources/addresses/mgusd-platform)
- MGUSD technical docs: [docs.m0.org/protocol/stellar](https://docs.m0.org/protocol/stellar)
- Stellar x402: [developers.stellar.org/docs/build/agentic-payments/x402](https://developers.stellar.org/docs/build/agentic-payments/x402)
- SEP-41 spec: [github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0041.md](https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0041.md)
- Trustless Work docs: [docs.trustlesswork.com](https://docs.trustlesswork.com)
- x402 Facilitator (Built on Stellar): [developers.stellar.org/docs/build/apps/x402/built-on-stellar](https://developers.stellar.org/docs/build/apps/x402/built-on-stellar)
- OpenZeppelin Relayer x402 Plugin: [github.com/OpenZeppelin/relayer-plugin-x402-facilitator](https://github.com/OpenZeppelin/relayer-plugin-x402-facilitator)

**Secondary**:
- MGUSD explainer: [eco.com/support/en/articles/15346514](https://eco.com/support/en/articles/15346514-what-is-mgusd-moneygram-s-stellar-native-stablecoin-explained)
- x402 v2 vs v1 breakdown: [ai-agent-economy.hashnode.dev](https://ai-agent-economy.hashnode.dev/x402-v2-complete-guide-no-more-version-confusion)

---

## 🚀 What ships next

- **Now** — This PRD package (5 files, ~1400 lines)
- **Aug 4 (T-4 weeks)** — v0.30.0 sprint kickoff → M1.1 asset registry + M1.2 multi-asset paywall-router
- **Aug 22 (mid-sprint gate)** — PRD-M1 shipped to staging; if 3/3 acceptance criteria pass, proceed to PRD-M2
- **Sep 5 (production flip)** — both PRDs live behind master flag; toggle `FEATURE_OPENX_S_MGUSD=true` after 24h staging soak
- **Oct 28-29** — Meridian 2026 Lisbon demo booth: "hire an AI agent on OpenX-S, pay in MGUSD, recipient cashes out at MoneyGram" live end-to-end demo

---

**End of README.**
