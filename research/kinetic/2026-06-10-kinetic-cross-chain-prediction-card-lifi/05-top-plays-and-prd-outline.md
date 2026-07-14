# 05 — Top Plays + PRD Outline

**Generated:** 2026-06-10
**Sprint window:** Jul 9 → Jul 17 2026 (8 working days, ~36 hours engineering + ~6 hours docs/BD = ~42 hours)
**Ship target:** v3 deploy on Somnia mainnet 5031, Thursday Jul 17

---

## The locked architecture

```
┌──────────────────────────────────────────────────────────────────────┐
│                  USER (any chain — Base / Arbitrum / Eth)            │
│                  holds: USDC                                         │
└──────────────────────────────┬───────────────────────────────────────┘
                               │ 1 click on prediction-card
                               │ ↓
                ┌──────────────────────────────────┐
                │  CrossChainSwipeButton           │
                │  (frontend/somnia/prediction)    │
                │                                  │
                │  - calls /somnia-api/lifi-quote  │
                │  - displays best route preview   │
                │  - generates LiFi Intent         │
                │  - asks user to sign once        │
                └──────────────┬───────────────────┘
                               │ signed Intent (Compact lock)
                               ↓
                ┌──────────────────────────────────┐
                │  LiFi Solver Network             │
                │  - locks USDC on Base            │
                │  - bridges to Somnia (~30-90s)   │
                │  - on delivery, executes         │
                │    callback to:                  │
                └──────────────┬───────────────────┘
                               │ calls-on-delivery
                               ↓
                ┌──────────────────────────────────┐
                │  PredictionCardLiFiExecutor      │
                │  (Somnia mainnet 5031)           │
                │                                  │
                │  Step 1: receive USDC + 0.05 SOMI│
                │  Step 2: call SomniaCardExecutor │
                │          .batchExecuteFromQueue  │
                │          (validator-consensus AI │
                │           verdict in flight)     │
                │  Step 3: call ProphecyBridge     │
                │          .bindMarketToCard       │
                │  Step 4: emit SwipeCompleted     │
                └──────────────────────────────────┘
                               ↓
                Returns success → user sees verdict + bet status
```

The whole flow: **one signature, ~30-90 seconds, atomic.**

---

## 5 PRDs

### PRD-A — `PredictionCardLiFiExecutor.sol` (Day 1-2, ~10 h)

```
contracts/src/PredictionCardLiFiExecutor.sol  +280 lines
contracts/test/PredictionCardLiFiExecutor.t.sol +180 lines
```

**Responsibilities:**
1. Receive USDC + a small SOMI amount from LiFi delivery callback
2. Invoke `SomniaCardExecutor.batchExecuteFromQueue` with the swipe symbols and contexts
3. Invoke `KineticProphecyBridge.bindMarketToCard` with the prophecy market id
4. Handle failures with refund-to-origin via LiFi's reverse-intent path
5. Emit `SwipeCompleted(user, prophecyMarketId, cardHash, verdictId)` for off-chain indexing

**Interface:**
```solidity
function executeFromLiFi(
    bytes calldata lifiData,
    uint256 prophecyMarketId,
    string calldata symbol,
    string calldata context,
    uint256 swipeStakeUsdc
) external payable;
```

`lifiData` is the LiFi-encoded execution authorization. `prophecyMarketId` ties the swipe to a prophecy.social market. `swipeStakeUsdc` is the user's stake (already delivered into the contract by LiFi).

**Acceptance:**
- Foundry test: simulate LiFi delivery, assert SwipeCompleted event with correct user attribution
- Failure test: mid-flight oracle failure → contract refunds USDC to origin chain via LiFi reverse-intent
- Gas test: full flow ≤ 300 K gas (Somnia sub-cent)

---

### PRD-B — `lifi_intent_relay.py` (Day 3, ~5 h)

```
backend/app/lifi_intent_relay.py  +220 lines
backend/app/tests/test_lifi_intent_relay.py +120 lines
```

**Responsibilities:**
1. Subscribe to LiFi Compact-lock events (origin-chain WebSocket or polling)
2. Match locked intents to pending Kinetic swipes via `lifi_origin_tx_hash` index
3. Trigger the destination-side `executeFromLiFi` call when the Solver delivers
4. Detect failed intents → flip status to `FAILED_REFUNDED`
5. Update `cards.lifi_status` (PENDING / DELIVERED / EXECUTED / FAILED_REFUNDED)

**Acceptance:**
- Simulated origin-chain Compact-lock → 30s SLA to call `executeFromLiFi`
- Failure-mode: simulated bridge timeout → status flips to FAILED_REFUNDED within 10 minutes

---

### PRD-C — `lifi_quote_endpoint.py` (Day 4, ~4 h)

```
backend/app/lifi_quote_endpoint.py  +180 lines
```

**Responsibilities:**
1. Mount `GET /somnia-api/lifi-quote` paid endpoint at $0.001/call (via the existing somnia_payment.py rail)
2. Accept query params: `fromChain`, `fromToken`, `fromAddress`, `toAmount`, `prophecyMarketId`
3. Proxy to LiFi `https://li.quest/v1/quote` with `toChain=5031` + `toAddress=PredictionCardLiFiExecutor`
4. Augment LiFi's quote with our destination-side calldata (the `executeFromLiFi` payload)
5. Return a single signed-ready intent + cost preview (gas + LiFi fee + Kinetic fee)

**Acceptance:**
- E2E: get quote for `USDC on Base → swipe BTC card with prophecy market 12345`
- Response includes a single transaction object the user can sign

---

### PRD-D — `prophecy_lifi_pipeline.py` (Day 5, ~5 h)

```
backend/app/prophecy_lifi_pipeline.py  +160 lines
backend/app/db.py: add lifi_origin_tx_hash + lifi_status fields  +30 lines
```

Extends `prophecy_card_pipeline.py` with LiFi-aware metadata so cards can be discovered by users on any chain:
- Adds `min_swipe_stake_usdc` to card metadata
- Pre-computes a default LiFi quote shape (placeholder origin chain) for fast UI render
- Tags cards as "cross-chain-ready" when bound to a `KineticProphecyBridge` market

---

### PRD-E — Frontend prediction page + CrossChainSwipeButton (Day 6-7, ~10 h)

```
frontend/src/pages/somnia/prediction.tsx        +200 lines
frontend/src/components/CrossChainSwipeButton.tsx +130 lines
frontend/src/hooks/useLifiQuote.ts              +90 lines
frontend/src/lib/lifiClient.ts                  +80 lines
```

**Responsibilities:**
1. Render the prediction-card swipe UI with LiFi Widget embedded
2. `CrossChainSwipeButton` generates the Intent on swipe action
3. User signs once via wallet (any chain)
4. Live status panel polls `lifi_intent_relay` status
5. Show verdict result + bet confirmation when delivered

**Acceptance:**
- User on Base with USDC clicks APE → signs once → sees "Bridging…" → "Verdict: APE locked" → "Bet bound to Prophecy market #12345"

---

### PRD-F — Release + Dreamathon application + LiFi DevRel DM (Day 8, ~8 h: 2 eng + 6 BD)

```
contracts/script/DeployPredictionCardLiFi.s.sol  +60 lines
docs/v3-cross-chain-prediction-card.md           +200 lines
README.md updates                                 +30 lines
```

**Tasks:**
1. Deploy `PredictionCardLiFiExecutor` to Somnia mainnet 5031
2. Whitelist the contract in LiFi's allowed-callback registry (DM partner DM)
3. Smoke-test the full flow on mainnet with $1 USDC on Base
4. Write Substack #2 draft: *"Cross-chain prediction-cards on Somnia in one signature"*
5. Draft Dreamathon Cohort 2 application (Aug 31 deadline) — use v3 as lead deliverable
6. Send LiFi DevRel partner DM with mainnet trace screenshot

---

## Sprint calendar

| Day | Date | Focus | Hours |
|---|---|---|---:|
| Day 1 | Wed Jul 9 | PRD-A (executor scaffolding) | 5 |
| Day 2 | Thu Jul 10 | PRD-A (tests + foundry) | 5 |
| Day 3 | Fri Jul 11 | PRD-B (intent relay) | 5 |
| Day 4 | Sat Jul 12 | PRD-C (quote endpoint) | 4 |
| Day 5 | Sun Jul 13 | PRD-D (pipeline + DB) | 5 |
| Day 6 | Mon Jul 14 | PRD-E (frontend page) | 5 |
| Day 7 | Tue Jul 15 | PRD-E (CrossChainSwipeButton + hooks) | 5 |
| Day 8 | Wed Jul 16 | PRD-F (mainnet deploy + smoke + Substack) | 8 |
| Ship | Thu Jul 17 | LiFi DevRel DM + Dreamathon application drafted + Twitter thread | 4 |
| **Total** | | | **~46 h** |

Engineering shadow cost: ~46 h × ~$150/h = ~$6.9K equivalent.

---

## Cross-product compounding (what v3 unlocks for the workspace)

| Compounding play | Day-X | Effort |
|---|---|---:|
| n-payment v0.25 Celo's `feeCurrency` adapter integrates with `PredictionCardLiFiExecutor` (gas paid in USDC) | Day-30+ | ~4 h |
| n-payment v0.26 Frax `sfrxUSD` pre-funded swipes (idle stake earns Aave V4 yield while waiting) | Day-60+ | ~6 h |
| OpenX seller-payout → swipe-prophecy demo (earn brain query fees, swipe with proceeds) | Day-30+ | ~4 h |
| bd-team brain → autonomous Substack drafter writes from prediction-card outcomes | Day-7+ | ~2 h |

**All compoundings are deferred — v3 ships standalone first.**

---

## What v3 deliberately does NOT build

- Custom Somnia Phase-2 Agent (out of scope; Phase 2 not yet GA)
- B2B verdict marketplace cross-chain (`SomniaAgentMarket` cross-chain wrapper)
- Card NFT cross-chain bridge (`KineticCardNFT` is on Somnia)
- LiFi Solver Marketplace listing (we'd be a *consumer*, not provider)
- Mainnet-to-testnet downgrade flow (we ship mainnet-first)
- Pre-Compact-lock ERC-20 approval flows (LiFi handles this in their UI/SDK)

---

## Acceptance criteria for v3

- [ ] `PredictionCardLiFiExecutor.sol` deployed on Somnia mainnet 5031 (chainId 5031)
- [ ] `lifi_intent_relay.py` running in production, watching mainnet
- [ ] `/somnia-api/lifi-quote` paid endpoint live
- [ ] `frontend/somnia/prediction` page accessible, LiFi Widget embedded
- [ ] E2E demo: USDC on Base → swipe → bet confirmed on Somnia, < 90s, 1 signature
- [ ] Substack #2 published Jul 21 (Day-4 post-ship)
- [ ] LiFi DevRel partner DM sent + Dreamathon Cohort 2 application drafted

File 06 details the 30/60/90 plan and BD ladder.
