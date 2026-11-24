# 01 — Base "Denim" Protocol Upgrade Technical Analysis

**Source Post:** [x.com/base/status/2121510162208858569](https://x.com/base/status/2121510162208858569) · **Deployment:** Base Mainnet November 2026.

---

### 1. The Denim Upgrade Core Pillars

The Denim protocol upgrade represents a foundational shift in how Base produces blocks, sequences transactions, and exposes timing metadata to smart contracts:

```
                            BASE PROTOCOL EVOLUTION
  ┌────────────────────────────────────┐       ┌────────────────────────────────────┐
  │       LEGACY OP STACK MODEL        │       │         BASE DENIM UPGRADE         │
  │ • Block Cadence: 2.0 Seconds       │  ───► │ • Block Cadence: 200 Milliseconds  │
  │ • Sub-Block Layer: Flashblocks     │       │ • Flashblocks: RETIRED             │
  │ • Timing: 1-second block.timestamp │       │ • Timing: BaseTime (Millisecond)   │
  │ • Output: 43,200 blocks/day        │       │ • Output: 432,000 blocks/day       │
  └────────────────────────────────────┘       └────────────────────────────────────┘
```

#### A. 200ms Native Canonical Blocks
- Block production time was reduced tenfold from **2,000ms down to 200ms**.
- Base now produces **5 canonical blocks per second**.
- Each 200ms block is a complete canonical block containing its own block header, transaction receipts, state root, and block hash.

#### B. Complete Retirement of Flashblocks
- Under the previous architecture, Base used "Flashblocks" as an experimental, provisional preconfirmation mechanism between 2-second blocks.
- **Denim officially retired Flashblocks.**
- Applications no longer need to subscribe to provisional feeds (`newFlashblocks`) or manage soft-confirmations. Every 200ms block confirmed by the sequencer is a canonical head.

#### C. `BaseTime` On-Chain Millisecond Predeploy
- Standard EVM compatibility requires `block.timestamp` to report time in whole seconds.
- Denim solved this by introducing the **`BaseTime` predeploy contract**.
- Each 200ms block contains a system deposit transaction (immediately after the L1 attributes deposit) that injects the sub-second millisecond timestamp.
- Smart contracts can query `BaseTime` to obtain authenticated, millisecond-precision Unix timestamps.
- JSON-RPC endpoints support `timestampMs` and `blockTimestampMs` across blocks, transactions, and logs.

#### D. B20 Token Standard & PolicyRegistry Adjustments
- Enforces strict policy validations, including preventing self-address wash trading loops and introducing the `NOT` operator in policy filters.

---

### 2. The 10x Block Velocity Shift

Because Base now produces 5 blocks every second, `block.number` advances **10 times faster**:
- **Daily Block Production:** 432,000 blocks/day (compared to 43,200 previously).
- **Implication for Trading Bots:** Any trading logic or cooldown timers that measure time using block intervals (e.g. `blocksToWait = 10`) now expire in **2.0 seconds** instead of 20 seconds.
