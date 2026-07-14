# 2026-06-10 — Kinetic v3: Cross-Chain Prediction Card via LiFi (the Somnia × LiFi × Prophecy Wedge)

**Topic:** [Kinetic](../README.md)
**Date:** 2026-06-10 (Wednesday afternoon)
**Slug:** `kinetic-cross-chain-prediction-card-lifi`
**Owner:** Pham
**Status:** Research locked. Sprint window **Jul 9 → Jul 17 2026** (after Kinetic v2 Somnia-Native Edition mainnet deploy lands Jul 3).
**Methodology:** brain-skill ingest of latest Somnia Agents docs + LiFi docs (June 10 2026) + Kinetic source-code re-scan + 4 prior Kinetic Somnia sessions read (May 30 / Jun 1 / Jun 3 / Jun 8) + Gstack 15-frame applied.

---

## Locked sentence

> *Kinetic already has the prediction-card mode live (prophecy_card_pipeline + KineticProphecyBridge on testnet 50312 since Jun 9). Somnia × LiFi has been LIVE since May 25 2026. But the wedge nobody has shipped is the **one-click cross-chain swipe**: a user holds USDC on Base / Arbitrum / Eth, sees a prophecy card, swipes APE, and a single signature triggers LiFi to bridge their funds to Somnia, swipe the card on `KineticProphecyBridge`, and bind the bet to the prophecy market — atomically, in one transaction, over a Compact-lock + calls-on-delivery LiFi Intent. We are the first DeFi agentic product on Somnia where the prediction-card UX is chain-abstracted from Day 1.*

---

## Three "first-and-only" claims

### Claim 1 — First Somnia DeFi agentic product with chain-abstracted prediction-card UX

Today every Kinetic-on-Somnia user must already hold STT (testnet) or SOMI (mainnet) plus USDC on Somnia. **That is the friction**. Per the LiFi June 10 docs, AI agents executing on-chain are explicitly named as a target user — and LiFi's Intents primitive (Compact lock + calls-on-delivery) is purpose-built for the "user signs once, multi-step cross-chain execution" flow. **No competitor on Somnia has integrated LiFi Intents into a prediction-card UX.** Per somnia.network/ecosystem (Jun 8 2026) the LIVE projects are Somnex, dreamDEX (soon), Vistara (soon), browser.somnia.network — none speak prediction-cards × LiFi Intents.

### Claim 2 — First atomic "swipe + bridge + bet" composable transaction

The 2026-06-03 Somnia × LiFi upgrade session planned `CrossChainCardExecutor.sol` but **it has not shipped**. Meanwhile the prediction-card pipeline IS live (Jun 9 KineticProphecyBridge). v3 wires them: a single **`PredictionCardLiFiExecutor.sol`** that combines (a) LiFi Intents executor on the destination side, (b) `SomniaCardExecutor.batchExecuteFromQueue` for the swipe leg, (c) `KineticProphecyBridge.bindMarketToCard` for the prophecy attachment. **Atomic. One signature. One contract.**

### Claim 3 — First validator-consensus AI verdict on a cross-chain prediction-card swipe

When the user's swipe lands, the **Somnia LLM Inference** subnet (Qwen3-30B fixed seed, Phase 1 curated agent) runs a verdict for the symbol/context, the verdict's tool-call output is consensus-decided across validators, the safety-wall validates the LLM-emitted target+calldata, and only then is the bet bound to the prophecy market. **Validator-consensus AI provenance + cross-chain UX in one swipe is the canonical claim Somnia itself promotes** (per docs.somnia.network/agents — *"Markets with AI resolution"* is one of the top-3 use cases). Kinetic v3 is the only product that ships it.

---

## Files in this session

| # | File | Purpose |
|---|---|---|
| 00 | [`README.md`](./README.md) | This index |
| 01 | [`01-source-summary-somnia-lifi-state.md`](./01-source-summary-somnia-lifi-state.md) | Brain-skill synthesis of latest Somnia Agents docs + LiFi docs + AutoResearch refresh |
| 02 | [`02-kinetic-prediction-card-deepdive.md`](./02-kinetic-prediction-card-deepdive.md) | What's shipped today (4 contracts + KineticProphecyBridge + prophecy_card_pipeline) and what's planned but unbuilt (`CrossChainCardExecutor.sol`, `/somnia-api/lifi-quote`) |
| 03 | [`03-gap-matrix-cross-chain-ux.md`](./03-gap-matrix-cross-chain-ux.md) | Gap matrix: Kinetic capability × Somnia primitive × LiFi flow × prediction-card mode |
| 04 | [`04-gstack-15-frame-applied.md`](./04-gstack-15-frame-applied.md) | Gstack 15-frame scorecard for the v3 thesis |
| 05 | [`05-top-plays-and-prd-outline.md`](./05-top-plays-and-prd-outline.md) | The locked v3 architecture + 5-PRD outline targeting Jul 17 ship |
| 06 | [`06-30-60-90-plan-and-bd.md`](./06-30-60-90-plan-and-bd.md) | Rollout + Dreamathon Cohort 2 (Aug 31 deadline) + LiFi DevRel partner DM ladder |

---

## Critical numbers

| Item | Value | Source |
|---|---|---|
| Somnia mainnet chainId | **5031** | docs.somnia.network |
| Somnia testnet chainId | **50312** | docs.somnia.network |
| Somnia × LiFi partnership | **LIVE since May 25 2026** | li.fi/knowledge-hub |
| Somnia tx processed since Sep 2025 | 2B+ | somnia.network |
| Dreamathon Cohort 2 deadline | **Aug 31 2026** | dreamathon.xyz |
| Cohort 2 prize pool | $200K (10 teams × $20K) + Cracked Labs + Demo Day | dreamathon.xyz |
| Prophecy.social mainnet (read) | Somnia mainnet 5031 | KineticProphecyBridge.sol comments |
| Kinetic testnet (write) | Somnia testnet 50312 | same |
| KineticProphecyBridge ship date | Jun 9 2026 | git log |
| `prophecy_card_pipeline.py` v1 status | **deterministic synthesizer LIVE** (v2 swaps for Somnia LLM Inference) | source code |
| LiFi Intents primitive | Compact lock + calls-on-delivery | docs.li.fi (Jun 10 2026 ingest) |
| LiFi target user (named) | "AI agents executing on-chain" | docs.li.fi |

---

## Why now (June 10 2026)

1. **Prediction-card mode just shipped (Jun 9).** `KineticProphecyBridge.sol` + `prophecy_card_pipeline.py` are days old. Now is the moment to extend with the cross-chain layer before the prophecy-card UX hardens around the testnet-only flow.
2. **Somnia × LiFi has been live for 16 days.** The first-mover window for "first prediction-card product on Somnia × LiFi" is closing. Other Cohort 1 / Cohort 2 teams will see this gap and ship within 30-60 days.
3. **Dreamathon Cohort 2 deadline is Aug 31.** v3 ships Jul 17 → 6 weeks of mainnet usage data → strongest possible application.
4. **Kinetic v2 Somnia-Native Edition mainnet deploy targets Jul 3.** v3 LiFi cross-chain wedge ships immediately after, taking advantage of the freshly-deployed mainnet contracts (no separate mainnet deploy needed).
5. **No competitor has shipped cross-chain prediction-card UX on Somnia.** The window is open. Per the latest ecosystem snapshot, dreamDEX is "soon", Vistara is "soon", Somnex is DeFi-only (no prediction cards). **Kinetic claims solo category leadership.**

---

## Engineering footprint (preview — see PRD outline in file 05)

| New file | Lines | Purpose |
|---|---|---|
| `contracts/src/PredictionCardLiFiExecutor.sol` | +280 | atomic swipe + bridge + bet executor (LiFi Intents callback target) |
| `contracts/src/PredictionCardLiFiExecutor.t.sol` | +180 | foundry tests |
| `backend/app/lifi_intent_relay.py` | +220 | scans LiFi Compact-lock events, triggers cross-chain settlement |
| `backend/app/lifi_quote_endpoint.py` | +180 | `/somnia-api/lifi-quote` paid endpoint ($0.001/call) |
| `backend/app/prophecy_lifi_pipeline.py` | +160 | extends prophecy_card_pipeline with LiFi-aware card metadata |
| `frontend/src/pages/somnia/prediction.tsx` | +200 | LiFi Widget embedded on prediction-card swipe page |
| `frontend/src/components/CrossChainSwipeButton.tsx` | +130 | one-click cross-chain swipe button + intent generation |
| Tests + docs + examples | +400 | |
| **TOTAL** | **~1 750 LOC** | |

Engineering estimate: **~36 hours over 8 working days = ~4.5 h/day.** Compatible with parallel n-payment v0.25 Celo work (different repos, different focus).

---

## Day-30 → Day-90 outcomes (preview)

- **Day 8 (Jul 17):** v3 ships. `PredictionCardLiFiExecutor` deployed on Somnia mainnet 5031. First public demo: USDC on Base → swipe a prophecy card → bet binds on Somnia, all in one signature.
- **Day 14 (Jul 23):** Dreamathon Cohort 2 application drafted with v3 as the lead deliverable. LiFi DevRel partner DM sent.
- **Day 30 (Aug 9):** ≥100 cross-chain swipes recorded; ≥10 distinct origin chains used; LiFi co-marketing in motion.
- **Day 60 (Sep 8):** Dreamathon decision. ≥1 000 cross-chain swipes. Substack #2 published: *"How we made prediction-cards chain-abstract on Somnia."*
- **Day 90 (Oct 8):** ≥10 000 cross-chain swipes; named B2B integrators (e.g. Vistara or Somnex consuming our `PredictionCardLiFiExecutor` for their own products); Cracked Labs partnership active.

---

## Cross-references

- **Brain-skill ingests:** [`_ingest/2026-06-10-overview-agents-somnia-docs/`](../../../_ingest/2026-06-10-overview-agents-somnia-docs/) + [`_ingest/2026-06-10-universal-market-access-for-digital-assets-li-fi/`](../../../_ingest/2026-06-10-universal-market-access-for-digital-assets-li-fi/)
- **Prior Kinetic sessions:** [v2 Somnia-Native Edition Jun 8](../2026-06-08-kinetic-v2-somnia-native-edition/), [Prophecy Card Generator PRDs Jun 8](../2026-06-08-kinetic-prophecy-card-generator-prds/), [Somnia × LiFi upgrade Jun 3](../2026-06-03-somnia-kinetic-lifi-upgrade/), [Somnia × LiFi integration Jun 1](../2026-06-01-somnia-lifi-integration/), [Somnia gap-and-build May 30](../2026-05-30-somnia-gap-and-build-plan/)
- **Cross-product LiFi reference:** [`research/cross-product/2026-06-02-lifi-2026-refresh-and-three-product-integration/`](../../cross-product/2026-06-02-lifi-2026-refresh-and-three-product-integration/) — the Compact lock + calls-on-delivery pattern
- **Source code:** `/Users/phamdat/initia/signal/{contracts/src/, backend/app/, frontend/src/}`
- **Live demo:** `https://ai.overguild.com`
