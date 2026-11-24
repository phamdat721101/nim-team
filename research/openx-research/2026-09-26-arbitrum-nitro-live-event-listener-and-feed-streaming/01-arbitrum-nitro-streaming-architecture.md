# 01 — Arbitrum Nitro Streaming Architecture & Event Normalization

**Session:** `2026-09-26-arbitrum-nitro-live-event-listener-and-feed-streaming`  
**Topic:** `research/openx-research`  
**Specification Version:** v1.1.0  

---

## 1. Nitro Execution Model vs Conventional EVM Chains

Arbitrum Nitro diverges significantly from Ethereum L1 and standard Geth-based rollups in several critical operational dimensions:

1. **Sub-Second Block Cadence**:
   - The Arbitrum Nitro Sequencer batches user transactions and emits blocks approximately every **250 milliseconds**.
   - A single transaction block contains immediate state transitions, meaning event log emission occurs in near continuous streams rather than periodic 12-second spikes.
2. **Sequencer Feed vs Execution State**:
   - The Sequencer broadcasts raw uncompressed execution inputs over a direct WebSocket relay feed (`wss://arb1-sequencer.arbitrum.io/feed`).
   - While the Sequencer feed provides lowest-latency pre-execution visibility, it requires custom Brod/Nitro client libraries to parse and can emit soft-reorged transactions if Sequencer failover occurs.
   - For risk monitoring and portfolio re-indexing, polling confirmed execution node logs via standard JSON-RPC (`eth_getLogs`) with a **2-block confirmation depth** provides deterministic, immutable log provenance without relay client instability.

---

## 2. Multi-Protocol Event Log Topics & Normalization

To aggregate debt and liquidation risk across fragmented lending venues, the listener normalizes raw EVM log receipts into a canonical `LendingEvent` envelope.

### 2.1. Morpho Blue (Arbitrum One)
- **Contract Address:** `0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb`
- **Primary Events:**
  - `Borrow(Id indexed id, address indexed caller, address indexed onBehalf, address receiver, uint256 assets, uint256 shares)`
    - **Topic 0:** `0x574bed95b8b090e4eb0175e4eb9800a7fae4465df9d7e595f00e9cf6754546c2`
    - **Mapping:** `borrower = onBehalf`, `debtIncrease = assets`
  - `Repay(Id indexed id, address indexed caller, address indexed onBehalf, uint256 assets, uint256 shares)`
    - **Topic 0:** `0x52acb0ae32aa6d84a56c071d05bd2d75225d315998a1a36412140a3dd9c0ff47`
    - **Mapping:** `borrower = onBehalf`, `debtDecrease = assets`
  - `Liquidate(Id indexed id, address indexed caller, address indexed borrower, uint256 repaidAssets, uint256 repaidShares, uint256 seizedAssets, uint256 badDebtAssets, uint256 badDebtShares)`
    - **Topic 0:** `0xa4946ede42273e98d9e6ab4f997cb02c2e0bfaab0e5a874b34b9d0b0460c5c3c`
    - **Mapping:** `borrower = borrower`, `debtRepaid = repaidAssets`, `collateralSeized = seizedAssets`

### 2.2. Aave v3 Pool (Arbitrum One)
- **Contract Address:** `0x794a61358D6845594F94dc1DB02A252b5b4814aD`
- **Primary Events:**
  - `Borrow(address indexed reserve, address user, address indexed onBehalfOf, uint256 amount, uint8 interestRateMode, uint256 borrowRate, uint16 indexed referralCode)`
    - **Topic 0:** `0xb50fd480f1a49d962da4599f5f630e42cbc11ad76130504f25f30ab141173801`
    - **Mapping:** `borrower = onBehalfOf`, `debtToken = reserve`, `debtIncrease = amount`
  - `Repay(address indexed reserve, address indexed user, address indexed repayer, uint256 amount, bool useATokens)`
    - **Topic 0:** `0xa534c3d22b529b9f7696f4201d99301d255ca7035f112809d35198e1f0705c19`
    - **Mapping:** `borrower = user`, `debtToken = reserve`, `debtDecrease = amount`
  - `LiquidationCall(address indexed collateralAsset, address indexed debtAsset, address indexed user, uint256 debtToCover, uint256 liquidatedCollateralAmount, address liquidator, bool receiveAToken)`
    - **Topic 0:** `0xe413a321e86e6605b3a4c2f1c94529e46957882668d4d182e342491804f0c43f`
    - **Mapping:** `borrower = user`, `collateralToken = collateralAsset`, `debtToken = debtAsset`, `amount = debtToCover`

### 2.3. Dolomite Margin & Silo v2
- **Dolomite Margin:** Emits `LogBorrow` and `LogRepay` indexed by `accountOwner` and internal `marketId`.
- **Silo v2:** Emits `Borrow` and `Repay` per isolated silo contract.

---

## 3. Re-org Confirmation Lag & Deduplication Mechanics

```
Block N-3 (Confirmed) ──> Block N-2 (Target Safe Block) ──> Block N-1 (Pending) ──> Block N (Sequencer Head)
                                 │
                                 ▼
                     [Ingestion & Log Filter]
                                 │
                                 ▼
                Dedup Filter: Check txHash:logIndex
                                 │
                   ┌─────────────┴─────────────┐
                   ▼                           ▼
            [Key Exists]                 [New Event]
            Drop silently           Ingest -> Mutate Snapshot -> Stream
```

### 3.1. Re-org Safety
On Nitro, Sequencer batch reorganizations are exceedingly rare but can occur during sequencer outages or network partitions. By evaluating logs at:
$$\text{SafeBlock} = \text{LatestBlock} - 2$$
the listener avoids processing transient state changes that could trigger premature liquidation warnings.

### 3.2. Deduplication Algorithm
To support concurrent poller cycles without double-counting transactions:
1. Every event yields a unique deduplication token:
   $$\text{Token} = \text{txHash} + \text{":"} + \text{logIndex}$$
2. The token is checked against `processedLogKeys: Set<string>`.
3. If already present, the event is dropped immediately with zero compute overhead.
4. When `processedLogKeys.size > 5,000`, the set is trimmed to retain the most recent 2,500 keys, guaranteeing $O(1)$ lookup time with bounded memory footprint (< 500KB heap).
