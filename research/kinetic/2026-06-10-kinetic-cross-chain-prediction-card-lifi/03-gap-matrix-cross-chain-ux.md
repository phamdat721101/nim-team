# 03 — Gap Matrix: Cross-Chain UX × Prediction-Card Mode

**Generated:** 2026-06-10
**Method:** Walk every (Kinetic capability × Somnia primitive × LiFi flow × prediction-card mode) intersection. Mark each cell **closed / partial / open**.

---

## Reading the matrix

- **Closed** ✅ = capability exists end-to-end today
- **Partial** 🟡 = building blocks exist; wiring missing
- **Open** ❌ = net new work
- **(★)** = highest-leverage gaps used to construct the v3 plays

---

## Master matrix

| Capability | Kinetic today (post-v2 mainnet) | Somnia primitive available | LiFi primitive available | Prediction-card mode delta |
|---|---|---|---|---|
| **User holds non-Somnia stable, wants to swipe a card** | ❌ Open. User must manually bridge to Somnia first. | n/a (chain-bound) | ✅ `quote()` API + Widget + Intents | ★ Open. v3 must wire all three together. |
| **One-signature cross-chain swipe** | ❌ Open. Today: ~3 signatures (bridge → approve → swipe). | Reactive Solidity for callback execution | ✅ Compact lock + calls-on-delivery Intent | ★ Open. THE killer move. |
| **Validator-consensus AI verdict during swipe** | ✅ Closed. `SomniaSignalAgent.requestVerdictAndExecuteBatch` already calls `inferToolsChat`. | ✅ LLM Inference Phase 1 agent live | n/a | ✅ Closed. Composable as-is. |
| **Bind cross-chain swipe to a prophecy market** | 🟡 Partial. `KineticProphecyBridge.bindMarketToCard` exists; needs LiFi-aware caller. | n/a | n/a | ★ Partial. Wire ProphecyBridge as the LiFi callback target. |
| **Settle prediction outcome cross-chain** | ✅ Closed. `KineticProphecyBridge.triggerResolution` propagates from mainnet 5031 → testnet 50312. | n/a | n/a | ✅ Closed. |
| **Discover prophecy markets and generate cards** | ✅ Closed. `prophecy_card_pipeline.py` v1 ships deterministic synthesizer. | (planned v2 swap to Somnia LLM) | n/a | ✅ Closed for v3 (v2 LLM swap is separate). |
| **Pay for swipe gas in non-SOMI/STT asset** | ❌ Open. Current contracts require native gas. | Phase-1 agents take SOMI/STT only. (Fee abstraction not on Somnia.) | ✅ LiFi can include a "buy SOMI for gas" leg in the Intent | ★ Open. v3 includes a `gas-for-swipe` LiFi step. |
| **Multi-card batch swipe across chains** | 🟡 Partial. `SomniaCardExecutor.batchExecuteFromQueue` exists but assumes user is already on Somnia. | ✅ Batch path works on-chain | ✅ LiFi supports batched intents | 🟡 Partial. Batch wrapper around `PredictionCardLiFiExecutor`. |
| **B2B agentic consumption of cross-chain swipe** | 🟡 Partial. `SomniaAgentMarket.sol` exposes paid verdicts. | n/a | ✅ LiFi For Agents | ★ Partial. v3 exposes `/somnia-api/lifi-quote` + cross-chain swipe API for B2B. |
| **Cross-chain UX in the swipe page UI** | ❌ Open. `/somnia` page has no LiFi Widget. | n/a | ✅ Widget drop-in | ★ Open. v3 ships LiFi Widget inline + `CrossChainSwipeButton`. |
| **Idempotent cross-chain bet attribution** | 🟡 Partial. KineticProphecyBridge has `resolutionPropagated` flag. v3 needs origin-tx idempotency. | n/a | ✅ LiFi tx hashes | 🟡 Partial. Add `lifi_origin_tx_hash` to `cards` table + index. |
| **Surface LiFi route reliability data to user** | ❌ Open. No UI today. | n/a | ✅ LiFi route quality metadata | 🟡 Partial. Show "fastest / cheapest / safest" route preview before swipe. |
| **Failure-mode handling (bridge fails mid-swipe)** | ❌ Open. v2 plan didn't address. | n/a | ✅ LiFi monitoring + fallback routing | ★ Open. v3 must include retry + refund-to-origin path. |

**Cells marked ★ = the highest-leverage gaps. v3 closes them.**

---

## Gap concentration

| Gap class | Count | Status |
|---|---:|---|
| Total cells | 13 | |
| Closed today | 3 | ✅ |
| Partial (wiring missing) | 5 | 🟡 |
| Open (net new) | 5 | ❌ |
| ★ High-leverage | 6 | (mix of partial + open) |

**v3 closes 6 of 13 cells (46 %).** That's a similar success ratio to the prior cross-product Frax session (44 %) and the n-payment v0.25 Celo session (~50 % of Celo primitives wired to n-payment).

---

## What v3 closes (the 6 ★ cells)

1. **One-signature cross-chain swipe** — `PredictionCardLiFiExecutor.sol` becomes the Compact-lock callback target; calls `SomniaCardExecutor.batchExecuteFromQueue` + `KineticProphecyBridge.bindMarketToCard` atomically.
2. **User holds non-Somnia stable** — LiFi Widget + `CrossChainSwipeButton` generates the Intent; user signs once.
3. **Bind cross-chain swipe to prophecy market** — the same `PredictionCardLiFiExecutor` knows the prophecy market id from intent metadata.
4. **Pay for swipe gas in non-SOMI/STT asset** — LiFi Intent includes a `0.05 SOMI for gas` step before the swipe call.
5. **B2B agentic consumption of cross-chain swipe** — `/somnia-api/lifi-quote` paid endpoint exposes the cross-chain quote workflow at $0.001/call; B2B agents can plan their own cross-chain swipes via Kinetic's API.
6. **Cross-chain UX in the swipe page UI** — `frontend/src/pages/somnia/prediction.tsx` embeds LiFi Widget inline; user never leaves the page.

The remaining ★ cell:
7. **Failure-mode handling** — handled by LiFi's built-in monitoring + fallback routing, with our `lifi_intent_relay.py` watching for failed intents and triggering refund flows.

---

## What v3 deliberately does NOT close (deferred to v4 / v5)

- **Custom Somnia Phase-2 Agents** — when Phase 2 ships (later 2026), we'd build a `KineticPredictionAgent` as a custom agent. Out of scope.
- **B2B verdict marketplace cross-chain** — `SomniaAgentMarket` is single-chain today; cross-chain consumption deferred.
- **Prediction-card NFT cross-chain transfer** — `KineticCardNFT` (planned in v2) is on Somnia; cross-chain bridging of card NFTs is a v5 candidate.
- **LiFi Solver Marketplace integration** — exposing our verdict feed as a LiFi solver route is a v6 candidate.
- **Mainnet 5031 prediction-card NFT minting** — depends on v2 sprint (Jul 3) shipping first.

---

## Cross-product compounding (with the other workspace plays)

The v3 wedge composes with the broader workspace:

| Other product / session | How it compounds |
|---|---|
| **n-payment v0.25 Celo** (ships Jul 16) | Celo's fee abstraction primitive maps to "pay swipe gas in stablecoin" — our `PredictionCardLiFiExecutor` could route a Celo-USDC user through fee-abstracted Celo settlement → LiFi Intent → Somnia. **Day-90 stretch goal.** |
| **n-payment v0.26 Frax** (ships Aug 28) | frxUSD on Aave V4 yield-streaming = idle balance earns yield while waiting to swipe. Pre-funded LiFi Intents using sfrxUSD = the "yield-while-you-wait" UX. |
| **OpenX seller-payout** | OpenX seller earnings can flow into a Kinetic prediction-card via LiFi Intent — *"earn brain query fees, swipe a prophecy with the proceeds, settle in one tx."* |
| **bd-team brain-skill** | Every prophecy market becomes a Substack-publishable narrative — bd-team's autonomous Substack drafter can use this session's PRD-D output. |

---

## What's next

File 04 = Gstack 15-frame applied to the v3 thesis. File 05 = locked PRD outline. File 06 = 30/60/90 + Dreamathon Cohort 2 + LiFi DevRel ladder.
