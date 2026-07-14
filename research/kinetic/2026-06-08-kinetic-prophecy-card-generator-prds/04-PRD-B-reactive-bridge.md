# 04 — PRD-B: `KineticProphecyBridge.sol` reactive bridge contract

**Component:** New Solidity contract on Somnia mainnet 5031
**Owner:** Pham
**Dependencies:** PRD-A reader for backfill; v2's `KineticReactiveResolver.sol` for resolution propagation
**Sprint slot:** Day 6 (4h marginal effort, parallel with v2 KineticSwipeRegistry development)

---

## 1 — Problem

Even with PRD-A's polling-based reader, Kinetic backend has to actively poll for resolved Prophecy markets to settle our swipers. This:
- Consumes RPC quota
- Adds 30-60s lag between Prophecy resolution and Kinetic settlement
- Requires backend infra to stay up to honor commitments

**Somnia's reactive Solidity primitives let a contract subscribe to events from another contract directly on-chain.** This eliminates the polling, eliminates the backend dependency, and makes Kinetic settlement near-instant on Prophecy resolution.

---

## 2 — Objectives

1. Subscribe to `MarketResolved` events on the Prophecy.social `ProphecyMarket` contract.
2. On every resolution, call `KineticReactiveResolver.resolveProphecyCard(prophecyMarketId, outcome, receiptUri)` to propagate settlement into Kinetic state.
3. Maintain an on-chain mapping of `prophecyMarketId → kineticCardId` so settlement can find the right Kinetic card.
4. Allow Kinetic backend to register card-to-prophecy bindings via a permissioned function.

---

## 3 — Solution: contract structure

```
contracts/src/
├── KineticProphecyBridge.sol         ← NEW (this PRD, ~150 LOC)
└── KineticReactiveResolver.sol       ← MODIFIED (v2 contract; +1 function ~30 LOC)
```

### Contract: `KineticProphecyBridge.sol`

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {KineticReactiveResolver} from "./KineticReactiveResolver.sol";

/// @notice Listens to prophecy.social MarketResolved events on Somnia mainnet
///         and propagates settlement to Kinetic's reactive resolver.
///         Single responsibility: bridge event domain (Prophecy → Kinetic).
contract KineticProphecyBridge is Ownable {
    /// @notice The prophecy.social market contract being subscribed to.
    address public immutable PROPHECY_MARKET;
    
    /// @notice Kinetic's resolver — receives propagated settlements.
    KineticReactiveResolver public immutable RESOLVER;
    
    /// @notice prophecyMarketId → kineticCardId binding.
    /// @dev Set by Kinetic backend at card-generation time.
    mapping(uint256 => uint256) public prophecyToKineticCard;
    
    /// @notice Track resolutions we've already propagated (idempotency).
    mapping(uint256 => bool) public resolutionPropagated;
    
    /// @notice Authorized binders — only Kinetic backend can register bindings.
    mapping(address => bool) public authorizedBinders;
    
    event Bound(uint256 indexed prophecyMarketId, uint256 indexed kineticCardId, address indexed binder);
    event ResolutionPropagated(uint256 indexed prophecyMarketId, bool outcome, string receiptUri);
    event PropagationFailed(uint256 indexed prophecyMarketId, string reason);
    event BinderAuthorized(address indexed binder, bool authorized);
    
    error AlreadyBound();
    error UnknownMarket();
    error AlreadyPropagated();
    error NotAuthorized();
    
    constructor(address prophecyMarket, address resolver, address owner_) Ownable(owner_) {
        require(prophecyMarket != address(0) && resolver != address(0), "zero addr");
        PROPHECY_MARKET = prophecyMarket;
        RESOLVER = KineticReactiveResolver(resolver);
        authorizedBinders[owner_] = true;
    }
    
    // ─── Owner setters ─────────────────────────────────────────────
    function setBinder(address binder, bool authorized) external onlyOwner {
        authorizedBinders[binder] = authorized;
        emit BinderAuthorized(binder, authorized);
    }
    
    // ─── Binding (called by Kinetic backend at card-generation time) ──
    function bindMarketToCard(uint256 prophecyMarketId, uint256 kineticCardId) external {
        if (!authorizedBinders[msg.sender]) revert NotAuthorized();
        if (prophecyToKineticCard[prophecyMarketId] != 0) revert AlreadyBound();
        prophecyToKineticCard[prophecyMarketId] = kineticCardId;
        emit Bound(prophecyMarketId, kineticCardId, msg.sender);
    }
    
    // ─── Reactive subscription (Somnia native) ─────────────────────
    /// @notice Triggered automatically by Somnia validators when ProphecyMarket
    ///         emits MarketResolved. Pseudo-syntax — actual reactive Solidity
    ///         keyword TBD per Day-1 verification of Somnia's reactive extension syntax.
    /// @dev    Falls back to manual triggerResolution() callable by anyone for
    ///         backfill or if reactive extension is not yet stable on mainnet.
    function onProphecyMarketResolved(
        uint256 prophecyMarketId,
        bool outcome,
        string calldata receiptUri
    ) external {
        // Reactive extension authorization: only the configured Prophecy contract may trigger.
        // (If reactive Solidity uses a sentinel msg.sender or a special precompile, replace this guard.)
        require(msg.sender == PROPHECY_MARKET || msg.sender == owner(), "only prophecy or owner");
        _propagate(prophecyMarketId, outcome, receiptUri);
    }
    
    /// @notice Manual fallback — anyone can trigger settlement after resolution
    ///         is observable on-chain. Idempotent.
    function triggerResolution(uint256 prophecyMarketId, bool outcome, string calldata receiptUri) external {
        // Anyone may call; the function is idempotent and reads outcome from
        // the live Prophecy contract via low-level call to avoid trusting caller args.
        // (Defense in depth — caller-supplied outcome is checked against on-chain state.)
        _verifyOutcomeOnChain(prophecyMarketId, outcome);
        _propagate(prophecyMarketId, outcome, receiptUri);
    }
    
    // ─── Internal ──────────────────────────────────────────────────
    function _propagate(uint256 prophecyMarketId, bool outcome, string calldata receiptUri) internal {
        if (resolutionPropagated[prophecyMarketId]) revert AlreadyPropagated();
        uint256 kineticCardId = prophecyToKineticCard[prophecyMarketId];
        if (kineticCardId == 0) revert UnknownMarket();
        
        resolutionPropagated[prophecyMarketId] = true;
        
        try RESOLVER.resolveProphecyCard(kineticCardId, outcome, receiptUri) {
            emit ResolutionPropagated(prophecyMarketId, outcome, receiptUri);
        } catch (bytes memory reason) {
            // Non-bubble — let the event capture failure for off-chain observability,
            // and allow manual retry via triggerResolution.
            resolutionPropagated[prophecyMarketId] = false;
            emit PropagationFailed(prophecyMarketId, _bytesToString(reason));
        }
    }
    
    function _verifyOutcomeOnChain(uint256 prophecyMarketId, bool claimedOutcome) internal view {
        // Low-level call to ProphecyMarket.getMarket(id) — extracts status + outcome.
        // Concrete implementation deferred until Day-1 ABI lock.
        (bool ok, bytes memory data) = PROPHECY_MARKET.staticcall(
            abi.encodeWithSignature("getMarket(uint256)", prophecyMarketId)
        );
        require(ok, "prophecy read failed");
        // Decode to extract outcome+status; structure depends on actual ABI.
        // Pseudo:
        //   (..., uint8 status, bool outcome, ...) = abi.decode(data, (...));
        //   require(status == 2, "not resolved");
        //   require(outcome == claimedOutcome, "outcome mismatch");
        // Full decode lands once ABI is verified.
    }
    
    function _bytesToString(bytes memory data) internal pure returns (string memory) {
        if (data.length == 0) return "unknown";
        return string(data);
    }
}
```

### Modification: `KineticReactiveResolver.sol`

Add one new function (called by `KineticProphecyBridge`):

```solidity
/// @notice Settles all Kinetic swipers on the named card based on Prophecy's outcome.
function resolveProphecyCard(uint256 cardId, bool outcome, string calldata receiptUri) external {
    require(msg.sender == PROPHECY_BRIDGE, "only bridge");
    // Identical settlement flow to native cards' resolution path:
    // 1. Mark card resolved
    // 2. Update ConvictionEngine reputation for all swipers
    // 3. Mint reward NFTs to winning swipers (if any)
    // 4. Store receiptUri for transparency
    _settleSwipers(cardId, outcome);
    cardReceiptUri[cardId] = receiptUri;
    emit ProphecyCardResolved(cardId, outcome, receiptUri);
}
```

---

## 4 — Implementation: tasks

### Task B1 — Verify Somnia reactive Solidity syntax (30 min)

- [ ] B1.1: Read [`docs.somnia.network/developer`](https://docs.somnia.network/developer) section on reactive Solidity / Solidity extensions
- [ ] B1.2: Confirm whether reactive functions use a keyword (`onEvent`, `reactive`) or a registry pattern
- [ ] B1.3: If reactive extensions are not yet stable on mainnet, document the gap and mark fallback path as canonical for v2
- [ ] B1.4: Update the contract source above to match actual syntax (delete the pseudo-syntax pre-comment)

### Task B2 — Write `KineticProphecyBridge.sol` (90 min)

**File:** `signal/contracts/src/KineticProphecyBridge.sol`

- [ ] B2.1: Copy the contract structure above into the file
- [ ] B2.2: Replace pseudo-syntax with actual reactive Solidity syntax (from B1)
- [ ] B2.3: Decode `getMarket(id)` return tuple per actual ABI (from PRD-A Day-1 discovery)
- [ ] B2.4: Adjust `resolutionPropagated` reset on `_propagate` failure for retry semantics
- [ ] B2.5: Add NatSpec docs to all external functions

### Task B3 — Modify `KineticReactiveResolver.sol` (30 min)

**File:** `signal/contracts/src/KineticReactiveResolver.sol`

- [ ] B3.1: Add `address public immutable PROPHECY_BRIDGE` field
- [ ] B3.2: Update constructor to take prophecy bridge address
- [ ] B3.3: Add `resolveProphecyCard(uint256 cardId, bool outcome, string calldata receiptUri)` function
- [ ] B3.4: Add `cardReceiptUri[cardId]` mapping (string)
- [ ] B3.5: Add `event ProphecyCardResolved(uint256 indexed cardId, bool outcome, string receiptUri)`
- [ ] B3.6: Refactor `_settleSwipers` to be reusable across native + Prophecy resolution paths (it's the same logic)

### Task B4 — Tests (60 min)

**File:** `signal/contracts/test/KineticProphecyBridge.t.sol`

- [ ] B4.1: Setup — deploy mock ProphecyMarket + real KineticReactiveResolver + KineticProphecyBridge
- [ ] B4.2: Test: `bindMarketToCard` reverts when called by non-binder
- [ ] B4.3: Test: `bindMarketToCard` reverts on duplicate binding
- [ ] B4.4: Test: `triggerResolution` settles correctly, updates ConvictionEngine
- [ ] B4.5: Test: `triggerResolution` is idempotent (second call reverts with `AlreadyPropagated`)
- [ ] B4.6: Test: failed propagation re-allows retry (resolutionPropagated reset)
- [ ] B4.7: Test: `_verifyOutcomeOnChain` rejects mismatched outcome claim
- [ ] B4.8: Test: reactive subscription triggers settlement (mock the reactive trigger)

### Task B5 — Deployment script (30 min)

**File:** `signal/contracts/script/06_DeploySomniaV2.s.sol` (extend the v2 deploy script)

- [ ] B5.1: Add `KineticProphecyBridge` deployment after `KineticReactiveResolver`
- [ ] B5.2: Pass real Prophecy contract address (from PRD-A Day-1) and resolver address
- [ ] B5.3: Authorize the Kinetic backend hot wallet as a binder
- [ ] B5.4: Update `KineticReactiveResolver.PROPHECY_BRIDGE` field via a setter call
- [ ] B5.5: Print all addresses to deployment log

### Task B6 — Backend integration hook (15 min)

**File:** `signal/backend/app/somnia_card_pipeline.py` (PRD-C creates this; B6 just adds the hook)

- [ ] B6.1: Add a step to the pipeline: after card NFT mint, call `KineticProphecyBridge.bindMarketToCard(prophecyMarketId, kineticCardId)`
- [ ] B6.2: Use the existing `chain_ops.submit` pattern for crash-safe idempotent on-chain writes
- [ ] B6.3: Log binding with structured log line (`prophecy_bridge:bound:prophecy={id}:kinetic={id}`)

### Task B7 — Polling fallback (45 min)

**File:** `signal/backend/app/prophecy_event_poller.py`

- [ ] B7.1: Background asyncio task — polls `prophecy_social_reader.fetch_recent_resolutions(since_block, limit)` every 30s
- [ ] B7.2: For each resolution, check if Kinetic has a bound card via `KineticProphecyBridge.prophecyToKineticCard(id)`
- [ ] B7.3: If yes, call `triggerResolution(...)` to manually propagate (idempotent)
- [ ] B7.4: Track last-processed block in DB to avoid re-scanning
- [ ] B7.5: Wire into existing `signal/backend/app/scheduler.py` — kept as fallback even after reactive subscription is live

---

## 5 — Acceptance criteria

- [ ] `KineticProphecyBridge.sol` compiles with Foundry (`forge build`)
- [ ] All 8 tests pass (`forge test --match-contract KineticProphecyBridge`)
- [ ] Mainnet deployment script exits cleanly
- [ ] After deploy: bind one prophecy market → one Kinetic card via `bindMarketToCard`
- [ ] Trigger a manual `triggerResolution` for an already-resolved Prophecy market
- [ ] Observe `ProphecyCardResolved` event emitted by `KineticReactiveResolver`
- [ ] Verify ConvictionEngine reputation updated for at least one swiper
- [ ] Polling fallback runs in scheduler without errors

---

## 6 — Risks + Mitigations

| Risk | Mitigation |
|---|---|
| Somnia reactive Solidity syntax not yet stable | Polling fallback (B7) — same outcome, 30s lag instead of instant |
| Prophecy contract doesn't emit `MarketResolved` (uses different event) | Day-1 verification + ABI adjustment; bridge code is structurally agnostic |
| Reactive trigger cannot prove caller is Prophecy | Bridge re-verifies outcome via `staticcall(getMarket)` — defense in depth |
| Resolution propagation reverts (e.g. resolver bug) | Try/catch + `PropagationFailed` event + `triggerResolution` retry path |

---

## 7 — Cross-references

- Master PRD: [`./02-PRD-master.md`](./02-PRD-master.md)
- Discovery + ABI: [`./01-prophecy-discovery-and-data-model.md`](./01-prophecy-discovery-and-data-model.md)
- Backend reader (used by polling fallback): [`./03-PRD-A-prophecy-reader.md`](./03-PRD-A-prophecy-reader.md)
- Card pipeline (calls `bindMarketToCard`): [`./05-PRD-C-card-pipeline.md`](./05-PRD-C-card-pipeline.md)
- Resolution sync (downstream of `ProphecyCardResolved`): [`./06-PRD-D-resolution-sync-and-frontend.md`](./06-PRD-D-resolution-sync-and-frontend.md)

---

## 8 — Marginal effort summary

| Task | Effort |
|---|---|
| B1 — Verify reactive syntax | 30 min |
| B2 — Write contract | 90 min |
| B3 — Modify resolver | 30 min |
| B4 — Tests | 60 min |
| B5 — Deploy script | 30 min |
| B6 — Backend hook | 15 min |
| B7 — Polling fallback | 45 min |
| **Total** | **~5h** (rounds to 4h marginal because B6 happens during PRD-C's slack time) |
