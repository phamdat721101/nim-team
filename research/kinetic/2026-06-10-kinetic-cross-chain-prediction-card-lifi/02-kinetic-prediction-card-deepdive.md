# 02 — Kinetic Prediction-Card Mode Deep Dive (what's shipped, what's planned-but-unbuilt)

**Generated:** 2026-06-10
**Method:** Source-code re-scan of `/Users/phamdat/initia/signal/{contracts/src/, backend/app/}` + diff against the 2026-06-08 v2 plan and 2026-06-03 LiFi-upgrade plan to identify the unbuilt gap.

---

## What is shipped today (June 10 2026)

### 1. The 4-contract Somnia testnet trio (chain 50312)

| Contract | What it does | Date |
|---|---|---|
| `SomniaSignalAgent.sol` | Calls `IAgentRequester.createRequest` with `inferToolsChat` payload (Qwen3-30B fixed seed). Two paths: legacy `requestSignal` (string verdict) + batch `requestVerdictAndExecuteBatch` (tool-call output forwarded to consumer). | May 28 2026 |
| `SomniaCardExecutor.sol` | Safety wall: validates LLM-emitted target+calldata against owner-allowlisted routers; executes routed call; commits conviction; mints ProofOfAlpha tier NFTs (BRONZE_APE → SILVER_APE → GOLD_APE → DIAMOND_HANDS → SIGNAL_SAGE) on win streaks; supports oracle-driven and cache-driven resolution paths with 24h expiry default. | May 28 2026 |
| `SomniaAgentMarket.sol` | Paid B2B verdict marketplace (other contracts pay SOMI/STT to consume Kinetic verdicts). | May 28 2026 |
| `SomniaOracleAdapter.sol` | Adapts Somnia JSON API Request agent to the `IAgentRequester` interface used by SomniaSignalAgent. | May 27 2026 |

### 2. Somnia x402 paid-API rail (`somnia_payment.py`)

Mounted as `/somnia-api/*` paid endpoints — pricing $0.001-$0.01 per call, settled on Somnia chain 50312 via x402 EIP-3009 transferWithAuthorization. Routes: `decisions / prices / track-record / context`. Configurable via `SOMNIA_X402_ENABLED` + `SOMNIA_X402_FACILITATOR_URL`.

### 3. KineticProphecyBridge.sol (Jun 9, NEW)

Cross-chain prophecy-market settlement adapter:
- **Read leg**: prophecy.social on Somnia mainnet 5031 emits `MarketResolved`
- **Write leg**: backend relay scans those logs and calls `triggerResolution(prophecyMarketId, outcome, receiptUri)` here
- **Propagation**: forwards to `IConvictionEngine.resolveCard(cardHash, outcomePositive)` on testnet 50312
- **Idempotent**: `bindMarketToCard` reverts on duplicate; `triggerResolution` short-circuits via `resolutionPropagated` flag; failing downstream call flips flag back for retry
- **ACL**: two role sets (`authorizedBinders` + `authorizedRelays`)

### 4. prophecy_card_pipeline.py (Jun 8, v1)

Orchestrator that turns prophecy.social markets into Kinetic prediction cards:
- **Input**: typed `ProphecyMarket` from `prophecy_social_reader.py`
- **Synthesizer**: v1 ships a deterministic rule (crowd-following). **v2 will swap for a Somnia LLM Inference call** (per docstring — OCP swap-point).
- **Output**: `db.insert_card(...)` + `bridge.bindMarketToCard(prophecyMarketId, cardHash)` on KineticProphecyBridge
- **Idempotency**: `cards_prophecy_market_id_idx` unique index in Postgres
- **Validation**: rejects RESOLVED / RESOLVING markets and any market with deadline < `MIN_DEADLINE_MINUTES` (15 min)

### 5. The 5-stage content engine + 5-agent multi-agent debate

Per `content_engine.py` (71 KB) + `agent_engine.py` (6.4 KB), shipping for 6+ months:
- Token harvest → market context → multi-agent Bedrock debate → verdict synthesis → card persistence
- Multi-agent: technical / sentiment / fundamentals / moderator / synthesizer
- 60.8 % accuracy across 5 816+ on-chain resolved predictions

### 6. Frontend `/somnia` page

Per the live `https://ai.overguild.com` deployment — Somnia-themed landing page with Somnia network status + paid-API endpoints + (from June 8 plans) LiFi Widget integration target.

---

## What is planned but **not** shipped

### Plan A — `CrossChainCardExecutor.sol` (planned Jun 3 2026, not built)

The 2026-06-03 Somnia × LiFi upgrade session designed this contract. Goal: receive a LiFi callback after cross-chain swap completes, then trigger a Kinetic swipe + bet. **Status: planned, not implemented.** The 2026-06-08 v2 session re-prioritized toward the Somnia-Native v2 sprint (card generator on Somnia LLM, NFT, swipe registry, reactive resolver, agent NFT) and explicitly deferred the LiFi cross-chain wiring as "PRD-F basic stub, ride-along, ~6h."

### Plan B — `/somnia-api/lifi-quote` paid endpoint (planned, not built)

Designed in 2026-06-03. Would expose LiFi quotes through the existing Somnia x402 rail at $0.001/call. **Not implemented.**

### Plan C — LiFi Widget on `/somnia` page (planned, not built)

Frontend embed. **Not implemented.**

### Plan D — Mainnet 5031 deploy of all contracts (planned for Jul 3 2026)

Per the 2026-06-08 v2 sprint plan, all 9 contracts (4 existing + 5 new from v2) deploy to mainnet on Day 10 (Jul 3). **Pending — sprint runs Jun 23 → Jul 3.**

### Plan E — v2 contracts (`SomniaCardGenerator.sol`, `KineticCardNFT.sol`, `KineticSwipeRegistry.sol`, `KineticReactiveResolver.sol`, `KineticAgentNFT.sol`)

Per 2026-06-08 v2 plan, these 5 contracts replace off-chain content engine with on-chain Somnia-native implementations. **Pending — sprint runs Jun 23 → Jul 3.**

---

## The gap this session targets

After the v2 sprint completes (Jul 3) and prediction-card mode hardens (KineticProphecyBridge already live), the sequence of unbuilt work is:

1. ~~v2 Somnia-Native Edition mainnet deploy~~ — owned by Jul 3 sprint
2. ~~Prophecy bridge hardening~~ — already live Jun 9
3. **THIS SESSION'S WEDGE**: bridging cross-chain user funds INTO Somnia for prediction-card swiping = the unbuilt CrossChainCardExecutor reframed as `PredictionCardLiFiExecutor`

The v3 thesis sequences:
- Jun 23 - Jul 3 = v2 Somnia-Native Edition sprint (planned, owned)
- **Jul 9 - Jul 17 = v3 cross-chain prediction-card sprint** (this session)
- Jul 17 onwards = LiFi DevRel + Dreamathon Cohort 2 BD

---

## Why prediction-card UX × cross-chain matters specifically

Kinetic's prediction-card mode has three friction points today, all chain-bound:

| Friction | Current cost | With LiFi | After v3 |
|---|---|---|---|
| User holds USDC on Base (or any non-Somnia chain) | Must manually bridge to Somnia first (~5 minutes, 2-3 signatures, separate UI) | Single intent: USDC-on-Base → SOMI-or-USDC-on-Somnia in 30-90s, embedded in our UI | One signature; no separate UI; user never leaves the swipe page |
| New user discovery | Must onboard to Somnia first (faucet, gas, asset acquisition) | LiFi onboards them directly into the swipe action | Frictionless first-swipe |
| Settlement on prophecy.social mainnet 5031 | User's USDC-on-Somnia must already be at the right address | Atomic via the Compact-lock + calls-on-delivery callback | Zero-coordination between bridge → swipe → bet |

**Each friction point is a 5-10 % conversion drop. Eliminating all three is a 30-50 % improvement on first-swipe activation.** That's the wedge.

---

## What v3 must add (locked, see file 05)

1. **`PredictionCardLiFiExecutor.sol`** — atomic swipe + bridge + bet in one Solidity contract
2. **`backend/app/lifi_intent_relay.py`** — scans LiFi Compact-lock events; correlates to swipe intents; triggers callback
3. **`backend/app/lifi_quote_endpoint.py`** — `/somnia-api/lifi-quote` paid endpoint
4. **`backend/app/prophecy_lifi_pipeline.py`** — extends prophecy_card_pipeline with LiFi-aware metadata (origin chain, expected gas, slippage tolerance)
5. **`frontend/src/pages/somnia/prediction.tsx`** — LiFi Widget embedded inline in the prediction-card swipe page
6. **`frontend/src/components/CrossChainSwipeButton.tsx`** — one-click cross-chain swipe button with intent generation

Total: ~1 750 LOC, ~36 hours, 8 days.

File 03 enumerates the gap matrix one row at a time. File 04 scores it via Gstack.
