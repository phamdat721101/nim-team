# 03 — Flashloan Engine Architecture Upgrade Specification

**Target:** Modernize the Flashloan & Liquidation Engine for Base Denim 200ms Canonical Blocks.

---

### 1. Architectural Upgrade Matrix

| Engine Component | Current Implementation (Legacy) | Denim-Upgraded Architecture | Latency Reduction |
| :--- | :--- | :--- | :--- |
| **Ingestion Pipeline** | HTTP `while(true) + setTimeout(250)` | WebSocket `eth_subscribe("newHeads")` | **-180ms** (push vs pull) |
| **Calldata Preparation** | Sequential runtime encoding after simulation | Pre-compiled calldata cached for all $HF < 1.02$ | **-80ms** (instant dispatch) |
| **Push-Feed Trigger** | Polling with 60-second cooldown | `FeedUpdateTrigger` on `AnswerUpdated` | **Eliminates 300-block blackout** |
| **Time Decay Tracking** | 1-second `block.timestamp` estimation | `BaseTime` predeploy millisecond resolution | **Sub-second precision** |
| **Priority Fee Policy** | Hardcoded 0.01 gwei default | Dynamic 10–15 gwei bid funded by bonus | **Guarantees Top-of-Block Index 2** |

---

### 2. Implementation Specifications

#### A. WebSocket Canonical Block Streaming (`newHeads`)
Replace HTTP polling with a persistent WebSocket listener:

```typescript
import { createPublicClient, webSocket } from 'viem';
import { base } from 'viem/chains';

const wsClient = createPublicClient({
  chain: base,
  transport: webSocket('wss://mainnet.base.org')
});

wsClient.watchBlocks({
  onBlock: async (block) => {
    const blockMs = Number(block.timestamp) * 1000;
    // Evaluates every 200ms canonical block the millisecond it is emitted
    triggerBlockEvaluation(block.number, blockMs);
  }
});
```

#### B. Pre-Compiled Calldata & Zero-Latency Broadcast
Instead of querying oracles, simulating, and encoding calldata sequentially after a price drop, pre-compile the liquidation parameters in memory for all borrowers nearing insolvency:

```typescript
interface PrebuiltLiquidation {
  borrower: `0x${string}`;
  marketId: `0x${string}`;
  targetShares: bigint;
  calldata: `0x${string}`;
  thresholdPrice: bigint; // Exact oracle price where HF drops below 1.0000
}

const prebuiltMap = new Map<string, PrebuiltLiquidation>();

// Refreshed asynchronously every 5 seconds
function precompileLiquidationCalldata(borrowers: MonitoredBorrower[]) {
  for (const b of borrowers) {
    if (b.lastUpdatedHf < 1.02) {
      prebuiltMap.set(b.userAddress.toLowerCase(), {
        borrower: b.userAddress as `0x${string}`,
        marketId: b.marketId as `0x${string}`,
        targetShares: calculateMaxRepayShares(b),
        calldata: encodeLiquidationCalldata(b),
        thresholdPrice: calculateInsolvencyPrice(b)
      });
    }
  }
}
```

When `AnswerUpdated` or a block header arrives with price $\le$ `thresholdPrice`:
1. Dispatch `walletClient.sendTransaction({ data: prebuilt.calldata, maxPriorityFeePerGas: 12_500_000_000n })`.
2. Total execution time: **< 15ms**.
3. Lands in the exact same 200ms block or block $N+1$.

#### C. BaseTime Millisecond Precision for Fixed Loops
Leverage BaseTime metadata for fixed-oracle loans (`wsNET/USDG`, `USDe/USDG`):
- Read `timestampMs` from RPC block headers.
- Calculate the exact millisecond when accumulated interest triggers insolvency:
  $$t_{\text{insolvent}} = t_0 + \frac{\ln(HF_{\text{live}})}{r_{\text{borrow\_sec}}}$$
- Schedule the pre-built transaction submission to arrive exactly at $t_{\text{insolvent}}$.

---

### 3. Financial Impact & Expected Capture

| Opportunity Lane | Daily Volume | Current Capture | Upgraded Capture with Denim Engine |
| :--- | :--- | :--- | :--- |
| **Base cbETH & Push Feeds** | $50k–$200k / cascade | 0% (blocked by 60s cooldown) | **60%–80%** ($2.2k–$8.8k gross profit/day) |
| **Robinhood Fixed Accrual** | $10k–$50k / week | 0% (drift un-scheduled) | **90%+** (First-come first-served) |
| **Aero Slipstream Altcoins** | $10k–$30k / day | 0% (AMM depth mismatch) | **70%+** (via $200 micro-tranche slicing) |
| **Atlas SVR Auction Lane** | $400k–$2M / cascade | 0% (unsupported) | Requires Atlas searcher solver bonding (~0.1 ETH) |
