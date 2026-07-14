# 03 — Kinetic × LiFi × Somnia: Integration Architecture

**Generated:** 2026-06-01
**Frame:** Spec the three integration touchpoints (contract layer, frontend layer, backend layer) so the 9-day sprint in [`04-action-plan-7-day-sprint.md`](./04-action-plan-7-day-sprint.md) is implementation-grade.
**Source:** `/Users/phamdat/initia/signal/contracts/src/`, `frontend/src/pages/`, `backend/app/somnia_payment.py` + LiFi docs from §01.
**Methodology:** Gstack `/spec` discipline (precise, executable). Drops into the May 30 build plan at Day 4-5.

---

## TL;DR

Three integration points. Each ~1 day of focused work. All three are net-additive to the existing Kinetic codebase — no breaking changes to current rails (Base, Morph, X Layer, Somnia).

| Layer | What we ship | LOC | File path |
|---|---|---:|---|
| **1. Contract** | `CrossChainCardExecutor.sol` — verdict-bound, slippage-guarded LiFi router caller | ~120 | `contracts/src/CrossChainCardExecutor.sol` |
| **2. Frontend** | `<LiFiWidget />` drop-in on `/somnia` page + asset picker hook + status polling | ~80 | `frontend/src/pages/Somnia.tsx`, `frontend/src/hooks/useLiFi.ts` |
| **3. Backend** | `/somnia-api/lifi-quote` endpoint — proxies LiFi quote, attaches verdict, returns one bundle | ~150 | `backend/app/lifi_proxy.py` (new), `backend/app/main.py` (route) |
| **Total** | | **~350** | |

Plus deploy scripts, tests, documentation, and the demo video — call it ~500 LOC end-to-end.

The integration plugs into Kinetic's existing primitives:
- The contract reuses `SomniaSignalAgent`'s verdict ID for binding.
- The frontend reuses Kinetic's existing wallet/auth via Privy.
- The backend reuses the x402 paid-API rail in `somnia_payment.py`.

No breaking changes. No re-architecture. Cleanly additive.

---

## §1. Architecture diagram (the wire-up)

```
                                       ┌─────────────────────────────────────┐
                                       │   USER (on Base / Solana / etc.)    │
                                       │   wallet: USDC on source chain      │
                                       └──────────────┬──────────────────────┘
                                                      │
                                                      ▼
                              ┌───────────────────────────────────────────┐
                              │   KINETIC FRONTEND  (/somnia page)        │
                              │                                           │
                              │   <Somnia.tsx>                            │
                              │     ├── card-swipe (existing)             │
                              │     ├── <LiFiWidget />  ← NEW, drop-in    │
                              │     ├── useLiFi() hook   ← NEW, ~30 LOC   │
                              │     └── verdict + status polling          │
                              └──────────────┬────────────────────────────┘
                                             │ POST /somnia-api/lifi-quote
                                             ▼
        ┌────────────────────────────────────────────────────────────────────┐
        │   KINETIC BACKEND  (FastAPI app)                                   │
        │                                                                    │
        │   somnia_payment.py (existing x402 rail)                           │
        │     └── /somnia-api/{decisions,prices,track-record,context}        │
        │                                                                    │
        │   lifi_proxy.py  ← NEW                                             │
        │     └── /somnia-api/lifi-quote                                     │
        │           1. Take card request (symbol, amount, source asset)      │
        │           2. Run multi-agent debate → verdict ID + tool-call hint  │
        │           3. Call LiFi /v1/quote with verdict's intent             │
        │           4. Return bundle: {verdict, route, executionPlan}        │
        └──────────────────┬──────────────────────────────────┬──────────────┘
                           │                                  │
                           ▼                                  ▼
        ┌────────────────────────────────┐    ┌───────────────────────────┐
        │  LI.FI API (li.quest/v1/*)     │    │  SomniaSignalAgent.sol    │
        │  /quote → (target, data, value)│    │  (existing on testnet,    │
        │  /status → execution monitoring│    │   Day 1 mainnet deploy)   │
        └──────────────┬─────────────────┘    │  requestVerdict + execute │
                       │                       └───────────┬───────────────┘
                       │ (target, data, value)             │ verdict ID
                       ▼                                   ▼
        ┌──────────────────────────────────────────────────────────────────┐
        │  CrossChainCardExecutor.sol  ← NEW, ~120 LOC                     │
        │                                                                  │
        │   executeWithVerdict(                                            │
        │     bytes32 verdictId,                                           │
        │     address router,        ← must be in WHITELISTED_ROUTERS     │
        │     bytes calldata data,   ← LiFi calldata                      │
        │     uint256 value,                                               │
        │     uint256 minDestAmount  ← slippage guard                     │
        │   )                                                              │
        │     1. require(verdict exists & matches sender's intent)         │
        │     2. require(router in whitelist)                              │
        │     3. router.call{value}(data)                                  │
        │     4. emit ExecutionAttempted(verdictId, router, txhash)        │
        └──────────────────────────────┬───────────────────────────────────┘
                                       │
                                       ▼
        ┌──────────────────────────────────────────────────────────────────┐
        │  LiFiDiamond  (LiFi router on Somnia, address from /v1/chains)   │
        │  - executes bridge + swap                                        │
        │  - emits LiFi events                                             │
        └──────────────────────────────────────────────────────────────────┘
```

Three external boundaries:
1. **User ↔ Kinetic frontend** — handled by existing React app + new Widget
2. **Kinetic ↔ LiFi** — both backend (REST API) and on-chain (LiFiDiamond contract)
3. **Kinetic ↔ Somnia** — existing `SomniaSignalAgent` + new `CrossChainCardExecutor`

---

## §2. Layer 1 — `CrossChainCardExecutor.sol` (the new contract)

### §2.1 What it does

Takes a verdict ID + LiFi quote tuple, validates safely, executes via the LiFi router. The contract is the on-chain enforcement of "you can only execute this trade if (a) it matches a real Kinetic verdict, (b) the router is sanctioned, (c) the destination amount meets the slippage bound."

### §2.2 Key invariants

1. **Verdict-binding.** `executeWithVerdict(verdictId, ...)` reverts if the verdict doesn't exist OR was already executed.
2. **Router whitelist.** Only addresses in `WHITELISTED_ROUTERS` (initially: LiFi mainnet, LiFi testnet, plus future fallbacks) can be called. Owner-controlled.
3. **Slippage guard.** Caller declares `minDestAmount`. Contract checks balance delta on a known destination token after execution. (For cross-chain bridges, the destination check is on the source-chain wrapped token; the destination chain delivery is monitored async via LiFi status API.)
4. **No fund custody.** Contract never holds funds for >1 transaction. Pre-pull only what's needed for the LiFi call; refund any leftover.
5. **Re-entrancy guard.** OpenZeppelin `ReentrancyGuard`. LiFi's router contract has been audited but defense in depth.
6. **Pause-able.** Owner can pause via `Pausable`. Critical for force-majeure (LiFi exploit, RPC issue).

### §2.3 Interface

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

interface ISomniaSignalAgent {
    function getVerdict(bytes32 verdictId)
        external view returns (address requester, address asset, uint256 amount, bool executed);
    function markExecuted(bytes32 verdictId) external;
}

contract CrossChainCardExecutor is Ownable, Pausable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    ISomniaSignalAgent public immutable signalAgent;
    mapping(address => bool) public WHITELISTED_ROUTERS;

    event ExecutionAttempted(bytes32 indexed verdictId, address indexed router, bytes32 txHash);
    event RouterWhitelisted(address indexed router, bool allowed);

    error UnknownRouter(address router);
    error VerdictMismatch();
    error AlreadyExecuted();
    error InsufficientDestAmount(uint256 actual, uint256 minimum);

    constructor(address _signalAgent, address[] memory _routers) Ownable(msg.sender) {
        signalAgent = ISomniaSignalAgent(_signalAgent);
        for (uint256 i; i < _routers.length; i++) {
            WHITELISTED_ROUTERS[_routers[i]] = true;
            emit RouterWhitelisted(_routers[i], true);
        }
    }

    function setRouter(address router, bool allowed) external onlyOwner {
        WHITELISTED_ROUTERS[router] = allowed;
        emit RouterWhitelisted(router, allowed);
    }

    function pause() external onlyOwner { _pause(); }
    function unpause() external onlyOwner { _unpause(); }

    /// @notice Execute a cross-chain trade bound to a Kinetic verdict.
    /// @param verdictId   The verdict from SomniaSignalAgent.
    /// @param router      LiFiDiamond (or fallback). Must be whitelisted.
    /// @param data        Calldata returned by LiFi /v1/quote (transactionRequest.data).
    /// @param value       Native value to forward (transactionRequest.value).
    /// @param srcToken    The token being sent (matches LiFi quote fromToken).
    /// @param srcAmount   Amount of srcToken to pre-approve.
    /// @param destToken   Final destination token on this chain (for slippage check).
    /// @param minDestAmount  Minimum amount of destToken expected after execution.
    function executeWithVerdict(
        bytes32 verdictId,
        address router,
        bytes calldata data,
        uint256 value,
        address srcToken,
        uint256 srcAmount,
        address destToken,
        uint256 minDestAmount
    ) external payable nonReentrant whenNotPaused {
        if (!WHITELISTED_ROUTERS[router]) revert UnknownRouter(router);

        // 1. Bind to the verdict
        (address requester, address verdictAsset,, bool executed) = signalAgent.getVerdict(verdictId);
        if (executed) revert AlreadyExecuted();
        if (requester != msg.sender || verdictAsset != srcToken) revert VerdictMismatch();
        signalAgent.markExecuted(verdictId);

        // 2. Pull funds + approve router
        if (srcToken != address(0) && srcAmount > 0) {
            IERC20(srcToken).safeTransferFrom(msg.sender, address(this), srcAmount);
            IERC20(srcToken).forceApprove(router, srcAmount);
        }

        // 3. Snapshot destination balance for slippage check
        uint256 destBefore = destToken == address(0)
            ? address(this).balance
            : IERC20(destToken).balanceOf(address(this));

        // 4. Execute via the LiFi router
        (bool ok, bytes memory ret) = router.call{value: value}(data);
        require(ok, _extractRevert(ret));

        // 5. Slippage guard (on this chain; destination-chain delivery monitored off-chain via LiFi status API)
        uint256 destAfter = destToken == address(0)
            ? address(this).balance
            : IERC20(destToken).balanceOf(address(this));
        uint256 delta = destAfter - destBefore;
        // For pure-cross-chain, delta on this chain may be 0 — slippage check applied only when destToken bridge is same-chain.
        // For same-chain swaps + cross-chain forwards, this is the meaningful check.
        if (destToken != address(0) && delta < minDestAmount) {
            revert InsufficientDestAmount(delta, minDestAmount);
        }

        // 6. Forward any remainder back to the user
        if (delta > 0) {
            if (destToken == address(0)) {
                payable(msg.sender).transfer(delta);
            } else {
                IERC20(destToken).safeTransfer(msg.sender, delta);
            }
        }

        emit ExecutionAttempted(verdictId, router, blockhash(block.number - 1));
    }

    function _extractRevert(bytes memory ret) internal pure returns (string memory) {
        if (ret.length < 68) return "ROUTER_CALL_FAILED";
        assembly { ret := add(ret, 0x04) }
        return abi.decode(ret, (string));
    }

    receive() external payable {}
}
```

### §2.4 Tests required (Foundry)

Mirror the existing `contracts/test/Somnia.t.sol` style. Covered branches:

1. Happy path: verdict valid, router whitelisted, execution succeeds, slippage met.
2. Revert: router not whitelisted.
3. Revert: verdict already executed.
4. Revert: msg.sender ≠ verdict requester.
5. Revert: srcToken ≠ verdict asset.
6. Revert: slippage exceeded (LiFi quote returns less than minDestAmount).
7. Pause + unpause.
8. Add/remove router whitelist.
9. Refund of leftover dest tokens to user.
10. Re-entrancy attack via malicious router (proves OZ guard works).

10 tests, ~250 LOC of test code.

### §2.5 Deploy script

Add `contracts/script/06_DeployCrossChainCardExecutor.s.sol` patterned on `05_DeploySomnia.s.sol`. Reads:

```bash
SIGNAL_AGENT_ADDRESS=0x...
LIFI_ROUTERS_SOMNIA=0x...,0x...
```

Constructs with the resolved `SomniaSignalAgent` address + initial whitelist. Verifies on `explorer.somnia.network`.

---

## §3. Layer 2 — Frontend `/somnia` page with LiFi Widget

### §3.1 What we ship

Three additions to `frontend/src/pages/Somnia.tsx`:

1. **`<LiFiWidget />` component** — official drop-in. Configured with Somnia as the canonical destination + STT as preferred output token + brand-color matching Kinetic palette.
2. **`useLiFi()` hook** — wraps quote-fetching, status polling, and verdict binding. ~30 LOC.
3. **Verdict + Widget integration** — when the user has a card open and swipes "long", the verdict ID is passed to `useLiFi` which injects it into the calldata before submission.

### §3.2 Widget config (illustrative)

```tsx
// frontend/src/pages/Somnia.tsx (new lines only)
import { LiFiWidget, type WidgetConfig } from '@lifi/widget';
import { useLiFi } from '../hooks/useLiFi';

const widgetConfig: WidgetConfig = {
  integrator: 'kinetic',
  fee: 0,           // 0 bps for Dreamathon submission; flip to 0.001 (10 bps) post-cohort
  toChain: 5031,    // Somnia mainnet (confirmed via /v1/chains on Day 0)
  toToken: '0x...', // STT address on Somnia
  appearance: 'dark',
  theme: { palette: { primary: { main: '#YOUR_KINETIC_COLOR' } } },
  // Hide source picker; pre-fill from connected wallet
  variant: 'compact',
};

export function SomniaPage() {
  const { verdictId, executionPlan, isLoading } = useLiFi();
  return (
    <main>
      <CardSwipe ... />
      <LiFiWidget config={widgetConfig} />
      {executionPlan && <ExecutionStatusToast ... />}
    </main>
  );
}
```

### §3.3 `useLiFi` hook

```typescript
// frontend/src/hooks/useLiFi.ts
import { useState } from 'react';
import { writeContract } from '@wagmi/core';
import { CROSS_CHAIN_EXECUTOR_ABI } from '../abi/CrossChainCardExecutor';

export function useLiFi() {
  const [verdictId, setVerdictId] = useState<`0x${string}` | null>(null);
  const [executionPlan, setExecutionPlan] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  async function quoteAndExecute(symbol: string, amount: bigint, srcChainId: number) {
    setIsLoading(true);
    // 1. Hit Kinetic backend; gets back {verdict, route, executionPlan}
    const r = await fetch('/somnia-api/lifi-quote', {
      method: 'POST',
      body: JSON.stringify({ symbol, amount: String(amount), srcChainId }),
    });
    const { verdict, executionPlan: plan } = await r.json();
    setVerdictId(verdict.id);
    setExecutionPlan(plan);

    // 2. Execute via CrossChainCardExecutor
    const tx = await writeContract({
      address: CROSS_CHAIN_EXECUTOR_ADDRESS,
      abi: CROSS_CHAIN_EXECUTOR_ABI,
      functionName: 'executeWithVerdict',
      args: [verdict.id, plan.router, plan.data, plan.value, plan.srcToken, plan.srcAmount, plan.destToken, plan.minDestAmount],
      value: plan.value,
    });

    // 3. Poll LiFi status API
    pollLiFiStatus(tx);
    setIsLoading(false);
  }

  return { verdictId, executionPlan, isLoading, quoteAndExecute };
}
```

This is ~30 LOC of integration code, plus ~20 LOC of polling helper. Total frontend layer: ~80 LOC.

---

## §4. Layer 3 — Backend `/somnia-api/lifi-quote` endpoint

### §4.1 What it does

Single endpoint that combines (a) Kinetic verdict generation with (b) LiFi quote retrieval into one bundle. Saves the frontend two API hops + handles the LiFi API key auth server-side.

### §4.2 Endpoint shape

```
POST /somnia-api/lifi-quote

Request body:
  {
    "symbol":      "ETH",
    "amount":      "1000000",    // USDC, 6 decimals
    "srcChainId":  8453,         // Base
    "srcToken":    "0x...",      // USDC on Base
    "userAddress": "0x...",
    "x402Payment": "..."         // (optional) x402 payment header for paid tier
  }

Response body:
  {
    "verdict": {
      "id":          "0xVERDICT_ID",
      "verdictStr":  "long",
      "confidence":  0.74,
      "trackRecord": { "calls": 5816, "accuracy": 0.608 }
    },
    "route": {
      "fromChainId": 8453,
      "toChainId":   5031,
      "fromAmount":  "1000000",
      "toAmount":    "997500",
      "fees":        [...],
      "estimatedDuration": 120     // seconds
    },
    "executionPlan": {
      "router":         "0xLiFiDiamondOnBase",
      "data":           "0x...",
      "value":          "0",
      "srcToken":       "0x...",
      "srcAmount":      "1000000",
      "destToken":      "0xSTT_on_somnia",
      "minDestAmount":  "990000"   // 5 bps slippage budget
    }
  }
```

### §4.3 Backend implementation sketch

```python
# backend/app/lifi_proxy.py
from fastapi import APIRouter, HTTPException
from typing import Annotated
import httpx
from .signal_engine import generate_verdict   # existing
from .somnia_payment import x402_paywall      # existing

router = APIRouter(prefix="/somnia-api", tags=["lifi"])
LIFI_API = "https://li.quest/v1"

@router.post("/lifi-quote")
async def lifi_quote(req: LiFiQuoteRequest):
    # 1. Generate verdict via existing multi-agent debate
    verdict = await generate_verdict(req.symbol, req.amount)
    if verdict.signal == "skip":
        raise HTTPException(422, "Verdict says skip; no trade.")

    # 2. Map verdict -> trade intent
    to_token = await resolve_target_token(verdict, req.srcChainId)

    # 3. Call LiFi /quote
    async with httpx.AsyncClient() as client:
        lifi_resp = await client.get(f"{LIFI_API}/quote", params={
            "fromChain":   req.srcChainId,
            "toChain":     5031,            # Somnia
            "fromToken":   req.srcToken,
            "toToken":     to_token,
            "fromAmount":  req.amount,
            "fromAddress": req.userAddress,
            "toAddress":   req.userAddress,
            "integrator":  "kinetic",
            "fee":         "0",
            # "fee": "0.001"  # 10 bps, post-cohort
        })
    if lifi_resp.status_code != 200:
        raise HTTPException(502, f"LiFi quote failed: {lifi_resp.text}")
    q = lifi_resp.json()

    # 4. Bundle response
    return {
        "verdict": verdict.dict(),
        "route":   q["estimate"],
        "executionPlan": {
            "router":        q["transactionRequest"]["to"],
            "data":          q["transactionRequest"]["data"],
            "value":         q["transactionRequest"]["value"],
            "srcToken":      req.srcToken,
            "srcAmount":     req.amount,
            "destToken":     to_token,
            "minDestAmount": str(int(q["estimate"]["toAmount"]) * 9995 // 10000),  # 5 bps
        },
    }
```

~80 LOC including request/response models. Plus tests (~70 LOC). Total: ~150 LOC.

### §4.4 x402 paid tier (optional, post-cohort)

The endpoint should be free for the demo. Post-cohort, gate it behind x402:

```python
# wraps the @router.post above
@x402_paywall(price="0.005", chain="somnia")
@router.post("/lifi-quote")
async def lifi_quote_paid(req): ...
```

`x402_paywall` already exists in `somnia_payment.py`. One-line decorator.

### §4.5 Status endpoint

Add a sister route for polling:

```
GET /somnia-api/lifi-status?txHash=0x...
```

Proxies to LiFi `/v1/status` and adds a Kinetic-specific cache + verdict-correlation. ~30 LOC.

---

## §5. Value-prop refresh (with the LiFi anchor)

Compare the May 30 6-part JTBD against the June 1 expansion:

| JTBD Part | May 30 framing | June 1 framing (with LiFi) |
|---|---|---|
| **Who** | (a) Somnia Solidity builders, (b) Somnia retail traders | Same. Plus: (c) **any user with USDC on any chain** who wants Somnia DeFi without manual bridging |
| **Why** | Builders want AI verdicts; retail wants signals | Same. Plus: **users on other chains want to access Somnia DeFi without 5-step bridging** |
| **What before** | Telegram alpha, off-chain AI APIs | Same. Plus: **manual bridge-then-swap-then-trade across 3 separate dApps** |
| **How (Kinetic's solution)** | Card swipe + verdict + Somnia execution | Card swipe + verdict + LiFi-routed cross-chain execution |
| **What after** | Track-record-backed signals, builder-callable verdicts | Same. Plus: **trade lands on Somnia, profit returns to user's preferred chain, all in one flow** |
| **Alternatives** | Bloomberg, Olas, Brian, Chainlink Functions | Same. Plus: Jumper Exchange (cross-chain UI but no agent), Bungee, manual MetaMask flow |

The Wedge ICP changes from 2 to 3 personas. The third (cross-chain user without Somnia exposure) is the **single largest TAM**, because it includes everyone with USDC on Base/Solana/Arbitrum/Polygon/etc. — that's the entire DeFi user base.

---

## §6. Sequencing within the 9-day sprint

The May 30 plan ran Days 0-7. Add LiFi as Days 4-5 (replacing the Day 4 "stats endpoint + cross-rail proof" which was lower-leverage):

| Day | Track | Output |
|---|---|---|
| 0 | Setup (May 30 plan) | Confirm Somnia Agents Platform addr; faucet; **NEW: `curl /v1/chains` to confirm Somnia coverage on LiFi** |
| 1 | Mainnet deploy + README rewrite (May 30) | Deploy Somnia mainnet; ERC-8004 registries; rewrite top of README |
| 2 | `/somnia` page + skill manifest (May 30) | `Somnia.tsx` baseline + `agentic-skill.json` |
| 3 | Reference buyer + demo (May 30) | `SomniaBuyerExample.sol` + 90s video |
| **4** | **LiFi Layer 1 + 2 (NEW)** | **`CrossChainCardExecutor.sol` + tests + deploy. `<LiFiWidget />` + `useLiFi` hook integration on `/somnia`** |
| **5** | **LiFi Layer 3 + cross-chain demo (NEW)** | **`/somnia-api/lifi-quote` route + tests. Updated demo video showing full cross-chain swipe.** |
| 6 | Pitch + persona (May 30) | Application paragraph; persona doc |
| 7 | Tutorial + integration example (May 30) | Cross-chain integration tutorial |
| 8 | **NEW** | LiFi BD outreach: email partnership team with deployed demo + Cohort 2 timing |
| 9 | Submit + buffer | Dreamathon submission via `dreamathon.supafund.xyz`; build-in-public closing |

Net: 9 days (was 7). 2 days added are pure-engineering on a constrained spec; risk is bounded.

---

## §7. Code-delta summary (refresh of May 30 §8)

### Net-new code

| File | Lines | Purpose | Layer |
|---|---:|---|---|
| `contracts/src/CrossChainCardExecutor.sol` | ~120 | Verdict-bound LiFi router caller | 1 |
| `contracts/test/CrossChainCardExecutor.t.sol` | ~250 | 10 Foundry tests | 1 |
| `contracts/script/06_DeployCrossChainCardExecutor.s.sol` | ~80 | Mainnet deploy script | 1 |
| `frontend/src/hooks/useLiFi.ts` | ~50 | Hook for quote + execute + poll | 2 |
| `frontend/src/pages/Somnia.tsx` (additions) | ~30 | Widget integration into existing page | 2 |
| `frontend/src/abi/CrossChainCardExecutor.ts` | ~50 | ABI export | 2 |
| `backend/app/lifi_proxy.py` | ~150 | `/lifi-quote` + `/lifi-status` endpoints | 3 |
| `backend/tests/test_lifi_proxy.py` | ~70 | Endpoint tests | 3 |
| `docs/SOMNIA-LIFI-INTEGRATION.md` | ~300 | Builder tutorial | docs |
| **Total net new** | **~1,100** | (incl. tests + docs) | |

The May 30 plan was ~1,440 LOC. Adding LiFi: net new ~1,100 LOC. Combined sprint: ~2,540 LOC across 9 days.

### Edit-only

| File | Edit |
|---|---|
| `frontend/src/pages/Somnia.tsx` | Inject Widget + hook |
| `backend/app/main.py` | Register `lifi_proxy` router |
| `frontend/public/.well-known/agentic-skill.json` | Add `tools: [cross-chain-trade-via-lifi]` |
| `README.md` (top section) | Add LiFi line to capability matrix |
| `docs/SOMNIA-DEPLOY.md` | Append section on `CrossChainCardExecutor` deploy |

---

## §8. Pre-mortem (what could break this integration specifically)

| Risk | Severity | Probability | Mitigation |
|---|---|---|---|
| LiFi `/v1/chains` doesn't include Somnia 5031 | High | Medium | Pivot to Outcome C in §02 §1 — Kinetic becomes integration advocate, partnership pitch instead of consumption pitch |
| LiFi API rate limits hit during Dreamathon demo | Medium | Low | LiFi offers a Partner Portal account; sign up Day 0; use partner key |
| Slippage guard reverts on legitimate routes | Medium | Medium | Use 5 bps default + per-asset tuning; expose user override in Widget |
| LiFi router address changes | Medium | Low | Owner-controlled `setRouter` function; can update without redeploy |
| Cross-chain bridge times out during demo video recording | Medium | Medium | Pre-record on a known-fast route (e.g., Base → Polygon LayerZero); have fallback testnet recording |
| LiFi Widget doesn't theme to Kinetic's brand | Low | Low | LiFi Widget supports full theming via `appearance` and `theme` props |
| Calldata length exceeds Somnia gas limits | Medium | Low | LiFi calldata is bounded; well within Somnia's 30M gas block; verify with one full-size test on testnet first |

The chain-coverage risk is the only one that materially changes the plan; everything else is bounded engineering.

---

## §9. The contract-pattern reusable across Somnia ecosystem

`CrossChainCardExecutor.sol` is intentionally generic. The verdict-binding + router-whitelist + slippage-guard pattern should be **published as a reference for the Somnia ecosystem**, not kept proprietary. Three reasons:

1. **More users for LiFi-on-Somnia** = better LiFi support = better Kinetic UX over time.
2. **Other Somnia builders forking the pattern** ships the LiFi-Kinetic-Somnia partnership story even further.
3. **Open-source signaling for Dreamathon** is positive — judges reward composable infra.

Document the pattern in the tutorial. License: MIT (matches Somnia agentathon repo).

---

## §10. Take-aways

- Three integration layers, ~1,100 LOC total, 2 days of work on top of the May 30 plan.
- Mechanical drop-in compatibility because Kinetic's existing `target.call(data)` pattern matches LiFi's quote response shape exactly.
- Day 0 task: confirm `Somnia ∈ /v1/chains`. The answer determines whether days 4-5 ship code or open partnerships.
- The contract pattern is reusable for the entire Somnia ecosystem; publishing it strengthens both the Dreamathon submission and the LiFi BD pitch.

## Cross-references

- LiFi mastery: [`01-lifi-mastery.md`](./01-lifi-mastery.md)
- Gap analysis update: [`02-somnia-lifi-fit-and-gaps.md`](./02-somnia-lifi-fit-and-gaps.md)
- 9-day sprint plan: [`04-action-plan-7-day-sprint.md`](./04-action-plan-7-day-sprint.md)
- Existing Kinetic Somnia contracts: `/Users/phamdat/initia/signal/contracts/src/SomniaSignalAgent.sol`, `SomniaCardExecutor.sol`, `SomniaOracleAdapter.sol`, `SomniaAgentMarket.sol`
- LiFi smart contract addresses: https://docs.li.fi/introduction/lifi-architecture/smart-contract-addresses
- LiFi quote API: https://docs.li.fi/api-reference/get-quote-cross-chain-token-transfer
