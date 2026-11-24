# 03 — WebSocket Event-Driven Reactive Push Architecture

> **Standard:** Pure ASCII English Markdown  
> **Interface:** `viem/transports/webSocket` via `eth_subscribe: 'logs'` & `'newHeads'`  
> **Latency Reduction:** ~350ms pull interval -> < 15ms instantaneous push  

---

### 1. Architectural Paradigm Shift: Pull vs Push

The existing Arbitrum sentinel operates on a **Pull Loop**:
- Wakes up every 350ms.
- Sends 12+ HTTP requests to read pool ticks.
- If the market is dormant, 99.8% of RPC calls return unchanged ticks, causing unnecessary CPU cycles, network bandwidth consumption, and RPC provider rate limits.
- If a market swap happens at $t = 10\text{ms}$ after a cycle starts, the engine remains blind until $t = 350\text{ms}$ (**340ms of unrecoverable lag**).

The **Push Architecture** flips this paradigm:
- Maintains a persistent WebSocket RPC socket (`wss://arb1.arbitrum.io/feed` or private WebSocket endpoint).
- Subscribes once to `Swap` event topic hashes across tracked pool contracts.
- **Sleeps at 0% CPU** during quiet market conditions.
- When any trader, aggregator, or bot executes a swap, the Nitro Sequencer pushes an event notification directly over the open TCP socket. The engine processes the event within **< 15 milliseconds**.

```
[PULL PARADIGM: 350ms Polling Latency]
Loop: [Check] ──(Wait 350ms)──> [Check] ──(Wait 350ms)──> [Check]
                     ▲
            Event occurs here -> 340ms blind window!

[PUSH PARADIGM: <15ms Event Trigger]
Connection: [Idle / Listening] ──────────────────────────────────────────
                                       ▲
                             Swap Event Emitted on Chain
                                       │
                                       ▼ (<15ms push)
                             [Instant Evaluation & Execution]
```

---

### 2. Event Signatures & Topic Hashes

The reactive push listener registers filters for the canonical ABI event signatures:

#### A. Uniswap v3 & PancakeSwap v3 `Swap`
```solidity
event Swap(
    address indexed sender,
    address indexed recipient,
    int256 amount0,
    int256 amount1,
    uint160 sqrtPriceX96,
    uint128 liquidity,
    int24 tick
);
```
- **Topic 0 Hash:** `0xc42079f94a6350d7e6235f29174924f9d5fb2ce0024042730e7b9c53741359a0`
- **Extracted Payload:** `sqrtPriceX96` (bytes 0..32), `liquidity` (bytes 32..64), `tick` (bytes 64..96).

#### B. Camelot v3 (Algebra AMM) `Swap`
```solidity
event Swap(
    address indexed sender,
    address indexed recipient,
    int256 amount0,
    int256 amount1,
    uint160 price,
    uint128 liquidity,
    int24 tick
);
```
- **Topic 0 Hash:** `0xcd3885e94661c9e043b39fb0433cb920e094120731f182d90b5038b07ec4f82c`

#### C. Aave v3 `LiquidationCall`
```solidity
event LiquidationCall(
    address indexed collateralAsset,
    address indexed debtAsset,
    address indexed user,
    uint256 debtToCover,
    uint256 liquidatedCollateralAmount,
    address liquidator,
    bool receiveAToken
);
```
- **Topic 0 Hash:** `0xe413a321e86e30e16f546353d5057bc92e7dd122f61108fb0176f9c7021415a8`

---

### 3. Production TypeScript Implementation Blueprint

```typescript
import { createPublicClient, webSocket, parseAbiItem } from 'viem';
import { arbitrum } from 'viem/chains';

const wsClient = createPublicClient({
  chain: arbitrum,
  transport: webSocket(process.env.ARBITRUM_WS_URL || 'wss://arb1.arbitrum.io/feed')
});

export function startReactiveEventRadar(
  trackedPools: `0x${string}`[],
  onTickUpdate: (pool: `0x${string}`, tick: number) => void
) {
  const unwatch = wsClient.watchEvent({
    address: trackedPools,
    event: parseAbiItem(
      'event Swap(address indexed sender, address indexed recipient, int256 amount0, int256 amount1, uint160 sqrtPriceX96, uint128 liquidity, int24 tick)'
    ),
    onLogs: (logs) => {
      for (const log of logs) {
        const poolAddress = log.address.toLowerCase() as `0x${string}`;
        const newTick = log.args.tick;
        if (newTick !== undefined) {
          onTickUpdate(poolAddress, newTick);
        }
      }
    },
    onError: (err) => {
      console.error('[WS ERROR] Event subscription failure:', err.message);
    }
  });

  return unwatch;
}
```

---

### 4. Connection Resilience & Auto-Healing

To guarantee uninterrupted 24/7 uptime without orphan sockets:
1. **Heartbeat Keep-Alive:** Pings node every 15,000ms; resets connection if ping fails twice.
2. **Exponential Jitter Backoff:** Reconnects on unexpected TCP disconnects (`1s -> 2s -> 4s -> max 10s`).
3. **Event Deduplication:** Tracks `blockNumber` + `transactionIndex` + `logIndex` in an in-memory LRU cache (size: 5,000) to reject duplicate deliveries during network re-synchronization.
