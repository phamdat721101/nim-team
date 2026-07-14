# 02 — Kinetic Current State (Engineering Anchor, June 3 2026)

**Generated:** 2026-06-03
**Source:** direct re-audit of `/Users/phamdat/initia/signal/` — `contracts/src/`, `contracts/test/`, `backend/app/`, `frontend/src/pages/`, `frontend/src/components/`, `frontend/src/hooks/`
**Method:** filesystem read + code-tree mapping. Verbatim file sizes + dates included so this snapshot is reproducible.

This file is the **engineering ground truth**. When deciding what to ship in §04 (upgrade architecture) and §05 (sprint), we anchor here. Anything claimed in §03-§06 that doesn't appear in this file is unbuilt.

---

## A. The Somnia contracts (4 shipped, all dated May 28 2026)

```
signal/contracts/src/
├── SomniaSignalAgent.sol       10,550 bytes  May 28
├── SomniaCardExecutor.sol      13,005 bytes  May 28
├── SomniaAgentMarket.sol        6,050 bytes  May 28
└── SomniaOracleAdapter.sol      3,380 bytes  May 27
```

### A1. `SomniaSignalAgent.sol`

Two paths in one contract (per Single-Responsibility split documented in source comments):

1. **Legacy path** — `requestSignal(symbol, context)` returns a JSON-string verdict `{"verdict":"APE","reasoning":"..."}`. Backwards-compatible with earlier Kinetic versions.
2. **Agentathon batch path** — `requestVerdictAndExecuteBatch(symbols[], contexts[], consumer, selector)` returns structured `(verdictStr, router, calldata)` via Somnia's deterministic LLM Inference (`inferToolsChat`). Subcommittee runs Qwen3-30B with fixed seed; consensus on tool-call output.

The batch path is **the LiFi-compatible surface** — the LLM emits `address router + bytes calldata` that match LiFi's quote response shape verbatim. Drop-in execution at the consumer.

Public methods exercised by tests:
- `requestSignal(symbol, context)` payable
- `requestVerdictAndExecuteBatch(symbols, contexts, consumer, consumerSelector)` payable
- `onSignalResponse(requestId, responses, status, request)` (callback)
- `onVerdictResponse(requestId, responses, status, request)` (callback)
- `getVerdict(verdictId)` view
- `verdictCount()` view

### A2. `SomniaCardExecutor.sol`

The "safety wall" between LLM-emitted calldata and DeFi routers. Implements `ISomniaVerdictConsumer`. Single responsibility: validate, dispatch, record.

Constants:
- `DEFAULT_CONVICTION_SCORE = 75`
- `DEFAULT_EXPIRY_SECONDS = 24 hours`
- `MAX_AGENT_CALLDATA = 4096` (DoS antibody)

Key methods:
- `setAllowedTarget(address, bool)` (owner-only whitelist)
- `batchExecuteFromQueue(Swipe[])` payable — frontend swipe surface
- `executeAgentResult(verdictId, target, data)` — callback from SomniaSignalAgent; validates whitelist, calldata size, executes `target.call(data)`, records position, commits ConvictionEngine
- `resolveExpired(verdictId, apiUrl, jsonPath)` payable — triggers oracle price request after 24h
- `resolveExpiredFromCache(verdictId)` — uses cached oracle price (free)
- `_finalize(verdictId, exitPrice)` — resolves card, mints ProofOfAlpha tier if qualified
- `onOracleResolution(oracleRequestId)` — oracle callback

Integration surfaces:
- `IConvictionEngine.commitConviction(cardHash, score, isBull)` + `resolveCard(cardHash, outcomePositive)`
- `IProofOfAlpha.mintAchievement(user, tier, wins, winRate, bestStreak)` (5 tiers: BRONZE_APE, SILVER_APE, GOLD_APE, DIAMOND_HANDS, SIGNAL_SAGE)

### A3. `SomniaAgentMarket.sol`

The B2B verdict marketplace — **the unique-to-Somnia primitive**. Implements `ISomniaVerdictConsumer`. Single responsibility: pricing + buyer dispatch.

Owner-tunable:
- `pricePerVerdict` (margin charged on top of platform deposit)
- `treasury` (where margin accrues)

Key methods:
- `setPricing(newPrice, newTreasury)` (owner)
- `requestVerdict(symbol, context, callbackSelector)` payable — buyer-facing API. Margin to treasury; rest forwards to platform via SignalAgent
- `executeAgentResult(verdictId, router, data)` — callback; forwards to buyer via `IVerdictBuyer.onKineticVerdict(buyerRequestId, verdictStr, router, routerCalldata)`
- `getBuyer(verdictId)` view

Buyer interface (other contracts implement this to consume Kinetic verdicts):
```solidity
interface IVerdictBuyer {
    function onKineticVerdict(
        uint256 buyerRequestId,
        string calldata verdictStr,
        address router,
        bytes calldata routerCalldata
    ) external;
}
```

**This is the contract that makes "B2B verdict marketplace" a real product.** Other Somnia contracts pay STT, get verdicts via callback, execute on their own routers. Pricing is owner-tunable (currently set to 0 in tests; production needs a sane default).

### A4. `SomniaOracleAdapter.sol`

Wraps Somnia's native JSON API agent into a price-feed primitive. Used by `SomniaCardExecutor` for entry/exit price snapshots.

Public surface:
- `requestPrice(symbol, apiUrl, jsonPath)` payable
- `getPrice(symbol)` view (cached)
- `onPriceResponse(...)` callback

---

## B. Backend rail (`somnia_payment.py`, May 28 2026)

```
signal/backend/app/somnia_payment.py    4,829 bytes
```

x402 ResourceServer pinned to `eip155:50312` (Somnia testnet). 4 routes, all priced in USDC equivalent:

| Route | Price | Description |
|---|---|---|
| `GET /api/v2/agent/decisions` | $0.001 | Validator-consensus verdicts (APE/FADE) with confidence, entry, target, stop |
| `GET /api/v2/agent/prices` | $0.001 | Real-time aggregated prices |
| `GET /api/v2/agent/track-record` | $0.01 | Historical accuracy across 5,816+ resolved predictions |
| `GET /api/v2/agent/context` | $0.01 | Macro market context (ETF flows, sector rotation) |

**Gating:** rail returns `(None, None)` (rail off) if `SOMNIA_X402_ENABLED != true` OR no receiver address configured. Other rails (Base, Morph, X Layer) stay byte-identical when this rail is off.

**Bazaar discovery extension** is registered — meaning these routes are discoverable in Coinbase's Bazaar marketplace.

---

## C. Other backend modules relevant to Somnia × LiFi (June 1-3 2026)

```
signal/backend/app/
├── main.py              72,126 bytes  Jun 03 12:59
├── db.py                51,165 bytes  Jun 03 12:48
├── config.py             7,628 bytes  Jun 03 12:49
├── sodex_client.py      14,219 bytes  Jun 03 12:34
├── trading_signal_engine.py  18,324 bytes  Jun 03 12:33
├── scheduler.py         28,168 bytes  Jun 02 15:09
├── agent_api.py         26,096 bytes  Jun 01 17:01
├── x402_payment.py       7,543 bytes  Jun 01 17:01
├── lp_recipe.py          3,694 bytes  Jun 01 16:46
├── lp_math.py            4,426 bytes  Jun 01 16:43
├── xlayer.py            12,907 bytes  Jun 01 16:43
├── content_engine.py    71,444 bytes  Jun 01 16:41
├── lp_advisory.py        5,633 bytes  Jun 01 16:40
├── volatility.py         4,002 bytes  Jun 01 16:37
├── dex_links.py          3,207 bytes  Jun 01 16:37
├── agent_main.py        18,893 bytes  May 29 14:14
├── somnia_payment.py     4,829 bytes  May 28 13:26
├── chain.py             30,840 bytes  May 22 12:40
├── x402_settler.py       7,212 bytes  May 19 14:06
├── price_feed.py         5,671 bytes  May 26 13:31
├── sosovalue_client.py  11,357 bytes  May 17 16:11
└── ... (32 more files)
```

**Critical observations:**
- `main.py` was modified June 3 — active development ongoing (this is good)
- No `lifi_client.py` or equivalent yet — **the LiFi integration is a green-field add**
- `somnia_payment.py` hasn't changed since May 28 — needs the `/somnia-api/lifi-quote` route added
- `agent_api.py` (June 1) is the canonical paid-API surface — LiFi quote endpoint should mirror its style
- `xlayer.py` exists as a chain-specific module — **`somnia_lifi.py` should follow the same pattern**

---

## D. Frontend state (`frontend/src/`, June 3 2026)

```
signal/frontend/src/
├── App.tsx
├── main.tsx
├── pages/
│   ├── Feed.tsx                37,018 bytes  Jun 03 12:35
│   ├── History.tsx              4,559 bytes  Jun 03 12:35
│   ├── Profile.tsx             18,117 bytes  Jun 03 12:35
│   ├── Portfolio.tsx           17,547 bytes  Jun 02 16:42
│   ├── Agent.tsx                6,966 bytes  May 29 14:22
│   ├── Marketplace.tsx         18,291 bytes  May 15 03:39
│   ├── SettlementSuccess.tsx
│   ├── TradeSuccess.tsx
│   └── agent/                  (subfolder)
├── components/
│   ├── TradingSignalCard.tsx
│   ├── LpConfigurator.tsx
│   ├── LpBattleCard.tsx
│   ├── ModePicker.tsx
│   ├── TokenCard.tsx
│   ├── Layout.tsx
│   ├── ChainGate.tsx
│   ├── NetworkBadge.tsx
│   └── ... (10 more)
├── hooks/                      (21 hooks)
└── config/
    ├── cardModes.ts
    └── index.ts
```

**Critical observations:**
- **No `Somnia.tsx` page exists yet.** Frame 11 (convenience / always-on) gap.
- **No `LiFiWidget` integration anywhere.** The drop-in component from `@lifi/widget` is not imported.
- Active pages: Feed, History, Portfolio, Profile, Agent, Marketplace
- `ChainGate.tsx` + `NetworkBadge.tsx` exist — chain switching infrastructure is there, just needs Somnia routing
- `Layout.tsx` (May 30) handles top-level layout — Somnia tab can be added there

---

## E. The 5,816-prediction track record (the cash-flow asset)

Per `README.md` of the Kinetic topic and live counter on `ai.overguild.com`:

- **5,816+ on-chain resolved predictions**
- **60.8% accuracy** (3,534 wins / 5,816 total)
- **Multi-rail** (Base + Morph Hoodi + X Layer + Somnia testnet + ValueChain via SoSoValue)
- **12-month track record** (oldest predictions from 2025 H2)

**This is non-clonable in less than 12 months.** Frame 1 (cash flow > narrative): the dashboard exists; the gap is publishing the *Somnia mainnet slice* of it once Somnia mainnet contracts are deployed.

---

## F. The 5 already-shipped rails (multi-rail story)

Per the Kinetic README §A and the 6 backend payment files:

| Rail | Chain ID | Backend module | Payment protocol | Status |
|---|---|---|---|---|
| Base | 8453 | `x402_payment.py` | x402 (Coinbase facilitator) | LIVE |
| Morph Hoodi | 2910 | (handled in `agent_main.py`) | x402 with sponsored facilitator | LIVE |
| X Layer | 196 | `xlayer.py` + `agent_main.py` | x402 + custom | LIVE |
| **Somnia testnet** | 50312 | `somnia_payment.py` | x402 with Somnia facilitator | LIVE |
| ValueChain | (TBD via SoSoValue) | `sodex_client.py` (June 3) | x402 + AKINDO | LIVE (testnet) |

**Multi-rail is the moat.** The only thing missing on Somnia is the mainnet variant — the *code* is ready.

---

## G. Test coverage (what's already proven)

```
signal/contracts/test/Somnia.t.sol       (8+ tests, per Kinetic README)
```

Per `Somnia.t.sol`, the following paths are covered:
- Happy-path verdict request → callback → execute (legacy + batch)
- Whitelist validation (target not allowed reverts)
- Calldata-size validation (over 4096 bytes reverts)
- Resolution (success + cached + oracle-failed paths)
- AgentMarket buyer dispatch (success + delivery + callback failure)
- ConvictionEngine integration (records on execute, resolves on outcome)
- ProofOfAlpha tier minting (idempotent re-mint blocked)

**Foundry test suite is comprehensive enough that mainnet deployment is low risk.** Add LiFi integration tests in §04.

---

## H. The 5 critical gaps (the §04 ship-list)

| # | Gap | Impact | Effort |
|---|---|---|---|
| 1 | **No Somnia mainnet deployment** of the 4 contracts | Frame 8 (burden of proof) — testnet receipts don't impress; mainnet receipts do | 1 day |
| 2 | **No `frontend/src/pages/Somnia.tsx`** | Frame 11 (convenience / always-on) — no `/somnia` URL = no place to send users | 1.5 days |
| 3 | **No LiFi Widget integration** | Frame 13 (constrained surface) — the cross-chain story is incomplete | 1 day |
| 4 | **No `CrossChainCardExecutor.sol`** | Frame 10 (forcing function) — drop-in match for LiFi quote shape | 1.5 days |
| 5 | **No `/somnia-api/lifi-quote` backend route** | Frame 6 (reflexive loop) — the verdict + LiFi-route bundle is the loop trigger | 1 day |

**Total effort: ~6 days.** Sprint plan in §05 spreads this across Days 1-9 with buffer.

---

## I. The "what's already strong" inventory

These map cleanly to Gstack frames that already score 3/3:

- **Frame 5 (anti-establishment authenticity)** — MIT-licensed, public predictions, no VC bag
- **Frame 12 (composability)** — `SomniaAgentMarket` is open buyer surface; `IVerdictBuyer` is third-party-friendly; LiFi integrates via standard quote shape
- **Frame 14 (rebalancing)** — already aligned with rotating-to category (agentic-DeFi + cross-chain)
- **Frame 15 (contrarian-but-defensible)** — "agentic-DeFi will be cross-chain composable, not single-chain native" is the contrarian thesis backed by 5,816 predictions across multi-rail

Don't break what's working. The §04 architecture changes are additive, not refactoring.

---

## Cross-references

- §00 — TL;DR (the bet shape)
- §01 — Somnia state June 2026 (market context)
- §03 — Gstack asymmetric bet (the strategy)
- §04 — Upgrade architecture (technical changes)
- §05 — 30/60/90 sprint plan
- §06 — KPIs + pre-mortem
- Source: `/Users/phamdat/initia/signal/`
- Live: https://ai.overguild.com
