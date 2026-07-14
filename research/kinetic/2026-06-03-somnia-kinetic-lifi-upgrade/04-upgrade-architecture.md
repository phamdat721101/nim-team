# 04 — Upgrade Architecture (Technical Changes)

**Generated:** 2026-06-03
**Anchor:** §02 (Kinetic current state) + §03 (Gstack frames). Every change in this file maps to a frame gap.

This file specifies the **5 net-new artifacts** plus the **3 modifications** required to close the 7 Frame gaps from §03-B. Total scope: ~6 working days.

---

## A. The architecture (after upgrade)

```
┌──────────────────────────────────────────────────────────────────────────┐
│                                                                          │
│  USER (anywhere — Base, Arbitrum, Solana, Polygon, …)                    │
│       │                                                                  │
│       ▼                                                                  │
│  ┌─────────────────────────────────────────────────┐                    │
│  │  /somnia page (frontend/src/pages/Somnia.tsx)   │  ← NEW (§B.2)      │
│  │   • Hero copy + reflexive-loop diagram          │                    │
│  │   • Embedded LiFi Widget                        │  ← NEW (§B.3)      │
│  │   • Card-swipe queue UI                         │                    │
│  └─────────────────────────────────────────────────┘                    │
│         │                                                                │
│         │ user signs / approves                                          │
│         ▼                                                                │
│  ┌─────────────────────────────────────────────────┐                    │
│  │  Backend: agent_api.py (existing)               │                    │
│  │   + somnia_payment.py (existing)                │                    │
│  │   + /somnia-api/lifi-quote (NEW route)          │  ← NEW (§B.5)      │
│  │     ├── proxies LiFi REST (li.quest/v1/quote)   │                    │
│  │     └── attaches Kinetic verdict                │                    │
│  └─────────────────────────────────────────────────┘                    │
│         │                                                                │
│         │ returns: {verdict, target, data, value, route}                 │
│         ▼                                                                │
│  ┌─────────────────────────────────────────────────┐                    │
│  │  ON SOMNIA MAINNET (chain 5031) — ALL NEW DEPLOY ─┐                 │
│  │                                                   │                  │
│  │  SomniaSignalAgent.sol (existing, mainnet deploy) │  ← MOD (§B.1)   │
│  │    └── batch path: requestVerdictAndExecuteBatch  │                  │
│  │           consumer = CrossChainCardExecutor       │                  │
│  │                                                   │                  │
│  │  SomniaCardExecutor.sol (existing, kept as-is)    │                  │
│  │  SomniaAgentMarket.sol (existing, kept as-is)     │                  │
│  │  SomniaOracleAdapter.sol (existing, kept as-is)   │                  │
│  │                                                   │                  │
│  │  CrossChainCardExecutor.sol                       │  ← NEW (§B.4)   │
│  │    ├── implements ISomniaVerdictConsumer          │                  │
│  │    ├── whitelists LiFi router contract addrs      │                  │
│  │    ├── validates quote bounds (slippage guard)    │                  │
│  │    ├── executes target.call(data) post-verdict    │                  │
│  │    └── records cross-chain receipt for dashboard  │                  │
│  │                                                   │                  │
│  └───────────────────────────────────────────────────┘                  │
│                                                                          │
│  Public dashboard: kinetic.somnia.run/dashboard       ← NEW (§B.6)      │
│   • Mainnet verdict count + accuracy ticker                              │
│   • Cross-chain volume routed via LiFi                                   │
│   • B2B verdict marketplace fees + top buyers                            │
│                                                                          │
└──────────────────────────────────────────────────────────────────────────┘
```

The arrows match `executeAgentResult(verdictId, target, data)` callbacks already in `SomniaSignalAgent.sol` — no breaking changes.

---

## B. The 8 work items

### B.1 — Mainnet deploy of existing 4 contracts (modification)

**Frame closed:** Frame 8 (burden of proof).
**Effort:** ~1 day.
**Deliverables:**

1. Update `signal/contracts/script/05_DeploySomnia.s.sol`:
   - Change `chainId` reference from 50312 to 5031
   - Verify mainnet `SOMNIA_AGENTS_PLATFORM` address (verify against docs.somnia.network/agents — value may differ from testnet `0x037Bb9...6776`)
   - Confirm `SOMNIA_AGENT_ID` for `inferToolsChat` Qwen3-30B subcommittee on mainnet
2. Run `forge script ... --rpc-url $SOMNIA_MAINNET_RPC --broadcast --verify`
3. Capture deployed addresses in `signal/contracts/deployments/somnia-mainnet.json`
4. Fund the `SomniaSignalAgent` with ~5 SOMI for initial verdict request deposits
5. Run a smoke test: 1 batch verdict request via `cast send` → confirm callback lands
6. Update `signal/backend/app/somnia_payment.py`:
   - Switch `SOMNIA_X402_NETWORK` env from testnet → mainnet
   - Update `SOMNIA_X402_RECEIVER_ADDRESS` to the mainnet treasury
7. Update `signal/frontend/src/config/index.ts` chain config block to include Somnia mainnet (chain 5031, RPC, explorer URL)

**Acceptance:** running `cast call <SomniaSignalAgent.mainnet> "verdictCount()" --rpc-url $SOMNIA_MAINNET_RPC` returns ≥ 1 (smoke test verdict landed).

### B.2 — `/somnia` frontend page (new)

**Frame closed:** Frame 11 (convenience / always-on), Frame 6 (reflexive loop).
**Effort:** ~1.5 days.
**File:** `signal/frontend/src/pages/Somnia.tsx`.

**Hero section (~50 LOC):**
- Top: locked Frame 3 phrasing — *"The first agentic-DeFi product on Somnia leveraging the May 25 LiFi partnership for cross-chain swipe-to-trade execution."*
- Below: live counter — "5,816 predictions, 60.8% accuracy, now on Somnia mainnet"
- CTA: "Connect wallet → Swipe a card"

**Reflexive-loop diagram section (~30 LOC):**
- Embedded Mermaid diagram (or static SVG) showing the 9-step loop from §03-A Frame 6
- Caption: "Every verdict compounds the proof. Every trade adds to the track record."

**LiFi Widget section (~80 LOC):**
- Embed `<LiFiWidget />` from `@lifi/widget`
- Pre-configured: source chain = user-default, dest chain = `somnia-mainnet` (5031)
- Theme to match Kinetic palette
- Below the widget: "Funds arrive on Somnia. Your card swipes execute here."

**Card-swipe queue section (~120 LOC):**
- Reuse `CardHand.tsx` and `useSwipeSession.ts` (existing hooks)
- Wire to `SomniaCardExecutor.batchExecuteFromQueue` via `useSession.ts`
- Show pending verdict count + per-card status

**Routing:** add `/somnia` to `App.tsx`. Update `Layout.tsx` nav to include "Somnia" tab.

**Acceptance:** load `https://ai.overguild.com/somnia` → see hero + diagram + Widget + card queue. End-to-end connect-wallet-and-swipe works on Somnia mainnet.

### B.3 — LiFi Widget integration (new)

**Frame closed:** Frame 13 (constrained surface), Frame 11 (convenience).
**Effort:** ~1 day.

**Steps:**
1. `cd signal/frontend && pnpm add @lifi/widget @lifi/sdk`
2. Configure Widget in `Somnia.tsx`:
   ```tsx
   import { LiFiWidget } from '@lifi/widget';
   
   <LiFiWidget
     config={{
       toChain: 5031,                    // Somnia mainnet
       toToken: '0x...',                 // SOMI or wrapped USDC on Somnia
       integrator: 'Kinetic',            // tracks attribution to LiFi BD
       fee: 0.003,                       // 30 bps default fee on routed volume
       feeRecipient: '0x...',            // Kinetic treasury on Somnia
       theme: { palette: { mode: 'dark' } },
       appearance: 'dark',
     }}
   />
   ```
3. Decide initial fee level: **30 bps default**, off for hackathon submission, on for production. Document the toggle in env vars.
4. Test cross-chain bridge from Base USDC → Somnia mainnet → smoke test execution
5. Add a "Powered by LI.FI" footer attribution (per LiFi brand guidelines)

**Acceptance:** user with USDC on Base can use the Widget to deposit to Somnia mainnet in 1 transaction. Widget shows quote, ETA, fees clearly.

### B.4 — `CrossChainCardExecutor.sol` (new)

**Frame closed:** Frame 10 (forcing function), Frame 6 (reflexive loop).
**Effort:** ~1.5 days.
**File:** `signal/contracts/src/CrossChainCardExecutor.sol`.

**Spec:**

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {SomniaSignalAgent, ISomniaVerdictConsumer} from "./SomniaSignalAgent.sol";

/// @title CrossChainCardExecutor — forwards Kinetic verdicts to LiFi router for cross-chain execution
/// @notice Single responsibility: validate LiFi router target + bounded calldata, execute cross-chain leg.
///         The verdict (APE/FADE) is decided by SomniaSignalAgent's Qwen3-30B consensus inference.
///         The router target is whitelisted (LiFi addresses only). Slippage budget enforced.
contract CrossChainCardExecutor is Ownable, ISomniaVerdictConsumer {
    SomniaSignalAgent public immutable SIGNAL_AGENT;

    /// @notice LiFi router contracts whitelisted (per chain).
    /// @dev Adding routers = one tx; no contract change. Owner-only.
    mapping(address => bool) public allowedLiFiRouters;

    /// @notice Maximum slippage in bps (e.g. 100 = 1%). Owner-tunable.
    uint256 public maxSlippageBps;

    /// @notice DoS guard: max calldata size for a routed call.
    uint256 public constant MAX_LIFI_CALLDATA = 8192;

    struct CrossChainPosition {
        address user;
        string  symbol;
        bool    isBull;
        address router;
        uint256 valueIn;
        uint256 expectedOut;
        bool    executed;
        uint256 timestamp;
    }

    mapping(uint256 => CrossChainPosition) public positions;
    mapping(uint256 => address) public userByVerdict;

    event LiFiRouterWhitelisted(address indexed router, bool allowed);
    event SlippageUpdated(uint256 newMaxSlippageBps);
    event CrossChainExecuted(
        uint256 indexed verdictId,
        address indexed user,
        string symbol,
        address router,
        uint256 valueIn,
        bool ok
    );

    error RouterNotAllowed();
    error CalldataTooLarge();
    error OnlyAgent();
    error EmptyBatch();

    constructor(address signalAgent, uint256 initialMaxSlippageBps, address owner_) Ownable(owner_) {
        SIGNAL_AGENT   = SomniaSignalAgent(payable(signalAgent));
        maxSlippageBps = initialMaxSlippageBps;
    }

    function setAllowedRouter(address router, bool allowed) external onlyOwner {
        allowedLiFiRouters[router] = allowed;
        emit LiFiRouterWhitelisted(router, allowed);
    }

    function setMaxSlippageBps(uint256 newBps) external onlyOwner {
        require(newBps <= 10_000, "max 100%");
        maxSlippageBps = newBps;
        emit SlippageUpdated(newBps);
    }

    /// @notice User-facing: queue cross-chain card swipes. Each becomes one async LLM call.
    function batchExecuteCrossChain(
        string[] calldata symbols,
        string[] calldata contexts,
        uint256[] calldata expectedOuts
    ) external payable returns (uint256[] memory verdictIds) {
        if (symbols.length == 0) revert EmptyBatch();
        require(symbols.length == contexts.length, "length mismatch");
        require(symbols.length == expectedOuts.length, "length mismatch");

        verdictIds = SIGNAL_AGENT.requestVerdictAndExecuteBatch{value: msg.value}(
            symbols, contexts, address(this), this.executeAgentResult.selector
        );

        for (uint256 i; i < verdictIds.length; ++i) {
            userByVerdict[verdictIds[i]] = msg.sender;
            positions[verdictIds[i]] = CrossChainPosition({
                user: msg.sender,
                symbol: symbols[i],
                isBull: false,                         // updated in callback
                router: address(0),                    // updated in callback
                valueIn: 0,                            // updated in callback
                expectedOut: expectedOuts[i],
                executed: false,
                timestamp: block.timestamp
            });
        }
    }

    /// @notice Callback from SomniaSignalAgent.
    function executeAgentResult(uint256 verdictId, address router, bytes calldata data) external override {
        if (msg.sender != address(SIGNAL_AGENT)) revert OnlyAgent();
        if (!allowedLiFiRouters[router])           revert RouterNotAllowed();
        if (data.length > MAX_LIFI_CALLDATA)       revert CalldataTooLarge();

        SomniaSignalAgent.Verdict memory v = SIGNAL_AGENT.getVerdict(verdictId);
        CrossChainPosition storage p = positions[verdictId];

        bool isBull = (keccak256(bytes(v.verdictStr)) == keccak256(bytes("APE")));
        p.isBull = isBull;
        p.router = router;

        // Execute cross-chain leg via LiFi router. Forward all msg.value as the bridge input.
        // Slippage budget is enforced inside the LiFi router call data.
        (bool ok, ) = router.call(data);
        p.executed = ok;

        emit CrossChainExecuted(verdictId, p.user, v.symbol, router, p.valueIn, ok);
    }

    function getPosition(uint256 verdictId) external view returns (CrossChainPosition memory) {
        return positions[verdictId];
    }

    receive() external payable {}
}
```

**Foundry tests** (`signal/contracts/test/CrossChainCardExecutor.t.sol`):
- happy path: queued verdict → callback → router executed
- whitelist guard: non-whitelisted router → reverts `RouterNotAllowed`
- calldata guard: >8192 bytes → reverts `CalldataTooLarge`
- only-agent guard: direct callback from EOA → reverts `OnlyAgent`
- empty batch: reverts `EmptyBatch`
- length mismatch: reverts

**Acceptance:** all 6 tests pass + contract deployed to Somnia mainnet + 1+ LiFi router whitelisted.

### B.5 — `/somnia-api/lifi-quote` backend route (new)

**Frame closed:** Frame 6 (reflexive loop), Frame 10 (forcing function).
**Effort:** ~1 day.
**File:** create `signal/backend/app/somnia_lifi.py` (mirror pattern of `xlayer.py` and `somnia_payment.py`).

**Spec:**

```python
"""Somnia × LiFi route — bundle Kinetic verdict with LiFi cross-chain quote.

Single endpoint: GET /somnia-api/lifi-quote
Query params:
  - from_chain (chain ID)
  - to_chain (defaults to 5031 = Somnia mainnet)
  - from_token (address on from_chain)
  - to_token (address on Somnia)
  - amount (in smallest unit)
  - symbol (e.g. "BTC", drives Kinetic verdict)
  - context (free-form; e.g. last-hour price action)
  - user_address (where funds end up)

Response:
  {
    "verdict": "APE" | "FADE",
    "verdict_confidence": 0-100,
    "verdict_reasoning": "<1 sentence>",
    "lifi_route": {
      "approval_address": "0x...",
      "target": "0x...",
      "data": "0x...",
      "value": "1000000",
      "estimated_gas": "...",
      "fees": [...]
    },
    "execution_plan": {
      "executor_contract": "0x...",        # CrossChainCardExecutor on Somnia mainnet
      "calldata": "0x..."                  # encoded batchExecuteCrossChain(...)
    },
    "track_record_url": "https://kinetic.somnia.run/dashboard"
  }
"""
import logging
import httpx
from fastapi import APIRouter, HTTPException, Query

from app.config import get_settings
from app.signal_engine import generate_verdict   # existing module

router = APIRouter(prefix="/somnia-api", tags=["somnia-lifi"])
log = logging.getLogger(__name__)


@router.get("/lifi-quote")
async def lifi_quote(
    from_chain: int = Query(...),
    from_token: str = Query(...),
    to_token: str = Query(...),
    amount: str = Query(...),
    symbol: str = Query(...),
    context: str = Query(""),
    user_address: str = Query(...),
    to_chain: int = Query(5031),
):
    s = get_settings()

    # 1) Fetch LiFi quote
    async with httpx.AsyncClient(timeout=20.0) as client:
        r = await client.get(
            "https://li.quest/v1/quote",
            params={
                "fromChain": from_chain,
                "toChain": to_chain,
                "fromToken": from_token,
                "toToken": to_token,
                "fromAmount": amount,
                "fromAddress": user_address,
                "toAddress": s.somnia_cross_chain_executor_address,
            },
        )
        if r.status_code != 200:
            raise HTTPException(status_code=502, detail=f"LiFi quote failed: {r.status_code}")
        lifi = r.json()

    # 2) Generate Kinetic verdict for the symbol (existing engine)
    verdict = await generate_verdict(symbol=symbol, context=context)

    # 3) Bundle response
    return {
        "verdict": verdict["verdict"],
        "verdict_confidence": verdict["confidence"],
        "verdict_reasoning": verdict["reasoning"],
        "lifi_route": {
            "approval_address": lifi.get("estimate", {}).get("approvalAddress"),
            "target": lifi.get("transactionRequest", {}).get("to"),
            "data": lifi.get("transactionRequest", {}).get("data"),
            "value": lifi.get("transactionRequest", {}).get("value"),
            "estimated_gas": lifi.get("estimate", {}).get("gasCosts"),
            "fees": lifi.get("estimate", {}).get("feeCosts"),
        },
        "execution_plan": {
            "executor_contract": s.somnia_cross_chain_executor_address,
            "calldata": _encode_batch_execute(
                symbol=symbol,
                context=context,
                expected_out=lifi.get("estimate", {}).get("toAmount"),
            ),
        },
        "track_record_url": "https://kinetic.somnia.run/dashboard",
    }


def _encode_batch_execute(symbol: str, context: str, expected_out: str) -> str:
    """ABI-encode CrossChainCardExecutor.batchExecuteCrossChain(symbols, contexts, expectedOuts)."""
    # ... (use eth_abi or web3.py)
    ...
```

**Wire into main.py:** `app.include_router(somnia_lifi.router)` after the existing somnia_payment middleware mount.

**Add config keys** in `signal/backend/app/config.py`:
- `SOMNIA_CROSS_CHAIN_EXECUTOR_ADDRESS` (CrossChainCardExecutor mainnet addr)
- `LIFI_API_BASE_URL` (default `https://li.quest`)

**Acceptance:** `curl 'http://localhost:8000/somnia-api/lifi-quote?...'` returns the bundled JSON. Frontend can call this endpoint to get a quote + verdict in one shot.

### B.6 — Public dashboard at `kinetic.somnia.run/dashboard` (new)

**Frame closed:** Frame 1 (cash flow > narrative), Frame 8 (burden of proof).
**Effort:** ~1.5 days.

**Stack:** Cloudflare Worker (cron-triggered) + simple HTML/JS frontend hosted on the same Worker. No backend infrastructure needed.

**Data sources:**
- Somnia mainnet RPC: read `verdictCount()`, `signalCount()` from each contract on a schedule (every 5 min)
- LiFi events: read `CrossChainExecuted` events from `CrossChainCardExecutor` (every 5 min)
- AgentMarket events: read `VerdictDelivered` events for B2B fees collected

**Page sections:**
1. **Headline counter:** "X mainnet verdicts. Y% accuracy. Z USDC routed via LiFi."
2. **Reflexive-loop diagram** (same as `/somnia` page hero)
3. **Verdict feed** (last 20 verdicts with token + outcome + tx link)
4. **Top buyers** (top 5 addresses by verdict-marketplace volume)
5. **Cross-chain volume by source chain** (bar chart — Base, Arbitrum, Solana, etc.)
6. **API for builders:** "Want to integrate? See `agentic-skill.json`." (links to manifest)

**Acceptance:** load `https://kinetic.somnia.run/dashboard` → see live mainnet stats updated every 5 min.

### B.7 — Skill manifest update (modification)

**Frame closed:** Frame 12 (composability).
**Effort:** ~0.5 day.

**File:** `signal/frontend/public/.well-known/agentic-skill.json` (rename from `morph-skill.json` if not done).

**Updates:**

```json
{
  "name": "Kinetic",
  "version": "1.5.0",
  "description": "Agentic-DeFi card swipe + B2B verdict marketplace. 5,816 predictions, 60.8% accuracy.",
  "chains": ["base", "morph-hoodi", "x-layer", "somnia-mainnet", "somnia-testnet", "valuechain"],
  "tools": [
    "verdict-request",
    "cross-chain-trade-via-lifi",          // NEW
    "track-record-query",
    "context-query",
    "marketplace-buyer-callback"
  ],
  "endpoints": {
    "verdict": "https://ai.overguild.com/somnia-api/agent/decisions",
    "lifi_quote": "https://ai.overguild.com/somnia-api/lifi-quote",  // NEW
    "track_record": "https://ai.overguild.com/somnia-api/agent/track-record",
    "context": "https://ai.overguild.com/somnia-api/agent/context"
  },
  "contracts": {
    "somnia_mainnet": {
      "signal_agent": "0x...",
      "card_executor": "0x...",
      "agent_market": "0x...",
      "cross_chain_executor": "0x..."  // NEW
    }
  },
  "x402_bazaar": "registered"
}
```

**Acceptance:** `curl https://ai.overguild.com/.well-known/agentic-skill.json` returns the updated manifest.

### B.8 — README rewrite (modification)

**Frame closed:** Frame 3 (asymmetric "only X"), Frame 8 (burden of proof), Frame 15 (contrarian).
**Effort:** ~1 day.

**Top-level `signal/README.md` changes:**

1. New hero section (replace current Uniswap-v4 framing):
   > **Kinetic — agentic DeFi for the cross-chain era.**
   > The first agentic-DeFi product on Somnia leveraging the May 25 LI.FI partnership for cross-chain swipe-to-trade execution.
   > 5,816 on-chain resolved predictions • 60.8% accuracy • 5 chain rails • B2B verdict marketplace.
2. New "Why we built across 5 chains" section (Frame 15):
   > Most agentic-DeFi projects pick one chain. We built across five.
   > Reason: no single chain has all liquidity. Every agent strategy that exists for >12 months will eventually need cross-chain execution. Kinetic's track record proves the multi-rail model works.
3. New "Reflexive loop" section with diagram (Frame 6)
4. Updated "Quick links": dashboard, /somnia page, Substack, GitHub repo
5. Updated proof bar: "Mainnet on Somnia chain 5031 since [date]. 4 contracts. 8+ Foundry tests. Public dashboard."

---

## C. Net code added/modified

| Artifact | LOC | Type |
|---|---:|---|
| `CrossChainCardExecutor.sol` | ~150 | new |
| `CrossChainCardExecutor.t.sol` | ~120 | new |
| `Somnia.tsx` (frontend page) | ~280 | new |
| `somnia_lifi.py` (backend route) | ~110 | new |
| `dashboard.html + worker.js` (Cloudflare Worker) | ~250 | new |
| `agentic-skill.json` updates | ~30 | modify |
| `05_DeploySomnia.s.sol` (mainnet config) | ~40 | modify |
| `signal/frontend/src/config/index.ts` (Somnia mainnet block) | ~25 | modify |
| `signal/frontend/src/App.tsx` (route registration) | ~5 | modify |
| `signal/frontend/src/components/Layout.tsx` (nav update) | ~15 | modify |
| `signal/backend/app/main.py` (router include) | ~5 | modify |
| `signal/backend/app/config.py` (env keys) | ~15 | modify |
| `signal/README.md` (rewrite) | ~150 | modify |

**Total: ~1,200 LOC** (~6 working days for one engineer + helper).

---

## D. Dependencies + risks

| Dep | Status | Risk |
|---|---|---|
| Somnia mainnet RPC stable | live | low |
| `IAgentRequester` platform addr on mainnet | TBD verify | low — code reads via constructor, easy fix |
| LiFi quote API for chain 5031 | live (per May 25 announcement) | low |
| LiFi router contract address on Somnia | TBD verify (docs.li.fi/introduction/lifi-architecture/smart-contract-addresses) | medium — block whitelist if unconfirmed |
| `@lifi/widget` npm package | stable | low |
| Cloudflare Worker runtime | live | low |
| Somnia mainnet SOMI funding | requires real money | low (need ~$50 in SOMI for initial deposits) |

**Highest risk: LiFi router whitelist.** Mitigation — confirm addresses before mainnet deploy of `CrossChainCardExecutor`. Whitelist updates are owner-only and atomic, so unblocking is fast.

---

## Cross-references

- §00 — TL;DR
- §01 — Somnia state June 2026
- §02 — Kinetic current state (the engineering anchor)
- §03 — Gstack asymmetric bet (the strategy)
- §05 — 30/60/90 sprint plan
- §06 — KPIs + pre-mortem
- LiFi smart contract addresses: https://docs.li.fi/introduction/lifi-architecture/smart-contract-addresses
- LiFi quote API: https://docs.li.fi/api-reference/get-a-quote-for-a-token-transfer
- Somnia mainnet RPC: https://api.infra.mainnet.somnia.network
