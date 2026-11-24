# 01 — Real-Time Data and Oracle Lag Audit

**Date:** 2026-11-15 03:35 UTC. Empirical measurement via [verify-realtime-data-feeds.ts](../../../scripts/verify-realtime-data-feeds.ts).

---

### 1. Empirical Block Lag Across Networks

To verify whether the running sentinels operate on real-time data or cached state, we queried the latest block headers and timestamps across all 4 networks against UTC wall clock time:

| Network | Chain ID | Latest Block / Checkpoint | Block Timestamp (UTC) | Wall Clock Lag | Freshness Verdict |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Base Mainnet** | 8453 | `#57617070` | `2026-11-15T03:36:29Z` | **0 seconds** | **Real-Time Head** (0.2s block time) |
| **Arbitrum One** | 42161 | `#524352571` | `2026-11-15T03:36:29Z` | **0 seconds** | **Real-Time Head** (0.25s block time) |
| **Robinhood Chain**| 4663 | `#114670652` | `2026-11-15T03:36:29Z` | **0 seconds** | **Real-Time Head** (0.5s block time) |
| **Sui Mainnet** | 4btiuiM | Checkpoint `#89412034` | `2026-11-15T03:36:28Z` | **1.2 seconds** | **Real-Time gRPC Stream** |

**Conclusion:** The public RPC clients are receiving the latest published blocks with 0–1 second latency. There is no block caching or indexer delay at the RPC level.

---

### 2. Multi-Transport RPC Resilience Upgrade

Earlier in the 17,250-cycle run, the primary Base endpoint `https://mainnet.base.org/` experienced socket drops. We upgraded [scripts/lib/live-config.ts](../../../scripts/lib/live-config.ts) to utilize `viem/fallback`:

```typescript
const transport = fallback([
  http(process.env.BASE_RPC_URL || 'https://mainnet.base.org'),
  http('https://base-rpc.publicnode.com'),
  http('https://base.drpc.org'),
  http('https://1rpc.io/base')
], { rank: false });
```

This ensures that if any single public RPC node throttles requests or encounters transient network disconnects, the sentinel automatically switches to alternative nodes within milliseconds without dropping cycles.

---

### 3. Radar vs Execution Data Freshness Architecture

The engine uses a two-tier data pipeline to achieve sub-350ms speed while ensuring zero false-alarm executions:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ 1. RADAR PHASE (~316ms per cycle | 2,717 Borrowers)                        │
│    - Batched Multicall3 pulls live oracle price() on-chain.                │
│    - Fast projection: HF_est = lastUpdatedHf * (livePrice / baselinePrice)  │
│    - Purpose: Screen 2,717 borrowers in 300ms without flooding RPC.        │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │
                              If HF_est < 1.0000
                                       │
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│ 2. EXECUTION GATE (Triggered on-demand before simulation)                  │
│    - Direct on-chain read: morpho.position(marketId, borrower)             │
│    - Direct on-chain read: morpho.market(marketId)                         │
│    - Bit-exact math: computeExactMorphoHealth(collateral, shares, price...) │
│    - Result: If borrowShares == 0, zero debt immediately.                  │
│              If debtAssets <= maxBorrow, update exact HF & skip sim.       │
└─────────────────────────────────────────────────────────────────────────────┘
```

#### Why Direct `position()` Reads are Critical: The `wsNET` Proof
During cycle #17,250, the Robinhood drift radar projected borrower `0x8ddB67c8...` at HF 1.0006 based on scaled registry debt ($5,219 USDG). 

Direct on-chain inspection via [scripts/inspect-wsnet-live.ts](../../../scripts/inspect-wsnet-live.ts) proved:
- `Position: [38335578n, 3541931441352270n, 9453736749128861710n]`
- The borrower had **partially repaid $1,301 USDG** (actual debt: $3,918 USDG).
- Actual on-chain HF was **1.098422**, not 1.0006!
- Because our upgraded engine performs the exact on-chain health gate before broadcasting, it avoided sending a failing transaction, saving $0.00 in wasted gas.

---

### 4. Oracle Feed Types and Latency Behavior

| Collateral / Market | Oracle Contract | Feed Type | Latency Behavior |
| :--- | :--- | :--- | :--- |
| **cbBTC / USDC (Base)** | `0x663BECd1...` | Chainlink SVR (`DualAggregator`) | Price only drops inside the Atlas searcher bundle. Does not move in public mempool. |
| **cbETH / WETH (Base)** | `0xB03855Ad...` | Push Feed (`AccessControlledOCR2`) | Price updates on-chain via public transactions. True open race. |
| **USDe / USDG (Robinhood)** | `0xE64849bd...` | Fixed Oracle (`1.0000`) + Backup SVR | Zero price volatility. Moves only on interest accrual or wrapper switch. |
| **SUI / NAVI** | `Pool 0` | Pyth Hermes + NAVI Oracle Stored | Pyth Hermes updates sub-second; NAVI stored price lags until updated by searcher PTB. |
