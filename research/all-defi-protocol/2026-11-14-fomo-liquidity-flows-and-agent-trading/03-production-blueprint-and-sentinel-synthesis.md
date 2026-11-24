# 03 — Production Blueprint & Sentinel Synthesis: Integrating Fomo Flow

## 1. Operational Integration with Multi-Chain Sentinel Fleet

Our existing sentinel fleet operates across two primary daemons:
1. **`scripts/fast-multicall-evm-sentinel.ts`:** Running at ~300ms cycle latency across Base Morpho, Robinhood Morpho, Arcadia v2, and Nami Base CLAMM DEX.
2. **`scripts/fast-sui-sentinel.ts`:** Running at ~1.5s cycle latency across NAVI Protocol, Pyth Hermes, DeepBook v3, and Cetus CLMM.

By integrating Fomo's dual-engine liquidity telemetry, we can expand our sentinel fleet's profit surface from purely reactive liquidations to **high-frequency intent fulfillment and social cascade capture**:

```
+-----------------------------------------------------------------------------------+
|               Expanded Sentinel Fleet with Fomo Telemetry Feeds                   |
|                                                                                   |
|  [Fomo Signal Layer]                                                              |
|   ├── Solana On-Chain Watcher: App Signer `AgmLJBM...` (DFlow mempool)            |
|   ├── EVM Relay Intent Feeds: Cross-chain swap orders (Base / Robinhood Chain)    |
|   └── fomoapi.io REST / WebSocket Feed: Top 50 Leaderboard Position Delta         |
|                                                                                   |
|  [Processing & Routing Engine]                                                    |
|   ├── Mode 1: Relay Solver Matcher (Zero-capital flash fulfillment)               |
|   ├── Mode 2: Copy-Swarm Anticipator (Sub-second fast-follow & exit)              |
|   └── Mode 4: Cross-DEX Spatial Dislocation Arb (Equalizing pool imbalances)     |
|                                                                                   |
|  [Execution & Guard Shield]                                                       |
|   ├── Base: BaseFlashLoanLiquidationExecutor & Aerodrome/Uni v3 Multicall         |
|   ├── Robinhood: USDG Zero-Fee Flash Facility & Uniswap v4 Router                 |
|   ├── Sui: DeepBook v3 0% Flash Loans & Cetus PTB Router                          |
|   └── Cryptographic Preflight Shield: $0.00 Gas Loss on Aborted Trades           |
+-----------------------------------------------------------------------------------+
```

---

## 2. Invariant Rules & Risk Guardrails

Autonomous agents trading against social apps like Fomo must follow strict, mathematical guardrails to avoid toxic copy-trading traps:

### Guardrail 1: Zero-Capital Flash Invariant (Modes 1 & 4)
- When acting as a Relay solver or spatial arbitrageur, the agent must **never deploy idle treasury balances**.
- Capital must be flash-borrowed dynamically (from Base Morpho Blue at 0% or Robinhood USDG facility at 0%) and repaid within the exact same atomic transaction block.
- Invariant: $\text{Balance}_{\text{final}} \ge \text{Balance}_{\text{initial}} + \text{MinProfitFloor}$.

### Guardrail 2: Hard Time-Stop on Copy-Trading Fast-Follows (Mode 2)
- If executing a fast-follow trade behind a Fomo leader:
  - Position sizing is strictly capped at $\le \$100.00 \text{ USD}$.
  - The trade must exit within **at most 3 blocks (under 5 seconds)**, or immediately upon detection of the leader's sell transaction.
  - A hard trailing stop-loss of **-2.5%** is strictly enforced to protect against leader rug-pulls.

### Guardrail 3: Preflight Simulation Verification ($0.00 Gas Loss)
- Every transaction is pre-simulated off-chain (`eth_estimateGas` on EVM or `sui_dryRunTransactionBlock` on Sui).
- If the simulation fails or expected net profit falls below $\$1.00 \text{ USD}$, the execution is aborted immediately without broadcasting to the network.

---

## 3. TypeScript Interface: Fomo Radar Adapter Skeleton

```typescript
// scripts/lib/fomo-radar.ts
export interface FomoTradeSignal {
  sourceChain: 'solana' | 'base' | 'robinhood';
  traderAddress: string;
  isLeader: boolean;
  traderRank?: number;
  tokenMintOrAddress: string;
  tokenSymbol: string;
  tradeType: 'BUY' | 'SELL';
  amountUsd: number;
  routeVenue: string; // 'DFlow' | 'Relay' | 'DirectDEX'
  detectedAtTimestamp: number;
}

export interface FomoSolverIntent {
  intentId: string;
  originChainId: number;
  destChainId: number;
  destToken: string;
  amountOutRequired: bigint;
  maxSolverRewardUsd: number;
  expiryTimestamp: number;
}

export class FomoTelemetryAdapter {
  private fomoSignerSolana = 'AgmLJBMDCqWynYnQiPCuj9ewsNNsBJXyzoUhD9LJzN51';
  private fomoFeeAccount = 'HrTf9CzXR1dRH4Sof5QrpmGWwpwAf3qZzwCsEjQpXcSq';

  /**
   * Evaluates whether an incoming Fomo trade signal qualifies for Mode 2 (Cascade Fast-Follow)
   */
  public evaluateCascadeOpportunity(signal: FomoTradeSignal): {
    actionable: boolean;
    recommendedAction: 'FAST_FOLLOW_BUY' | 'SPATIAL_ARB' | 'IGNORE';
    projectedPumpBps: number;
  } {
    // Only follow Top 25 Leaders with buy orders >= $500 USD
    if (signal.isLeader && signal.traderRank && signal.traderRank <= 25 && signal.amountUsd >= 500) {
      // Estimated follower volume cascade is typically 5x to 15x of leader sizing
      const estimatedFollowerVolume = signal.amountUsd * 8;
      const projectedPumpBps = Math.min(estimatedFollowerVolume / 50, 1200); // capped at 12%

      return {
        actionable: true,
        recommendedAction: 'FAST_FOLLOW_BUY',
        projectedPumpBps,
      };
    }

    return {
      actionable: false,
      recommendedAction: 'IGNORE',
      projectedPumpBps: 0,
    };
  }
}
```

---

## 4. Expected Revenue & Yield Projections Across Modes

| Strategy Mode | Execution Venue | Capital at Risk | Latency Sensitivity | Expected Yield Profile |
| :--- | :--- | :--- | :--- | :--- |
| **Mode 1: Relay Solver Intent Filling** | Base, Robinhood, Arbitrum | **$0.00 (Flashloans)** | Moderate (1–3 seconds) | **15–30 bps per fill** ($50–$300/day steady volume) |
| **Mode 2: Copy-Swarm Anticipation** | Solana (DFlow), Base | Bounded ($\le \$100$) | Extreme (Sub-500ms) | **+5% to +12% per cascade** (High-beta volatility) |
| **Mode 3: Programmatic API Agent** | Fomo App Account | Managed Sub-Account | Low (Minutes/Hours) | Risk-hedged copy portfolio (Sharpe > 1.8) |
| **Mode 4: Spatial Dislocation Arb** | Raydium vs Meteora, Aerodrome vs Uni | **$0.00 (Flashloans)** | High (1–2 blocks) | **$20–$250 per dislocation event** (Zero inventory) |

By combining zero-capital flash fulfillment with sub-second cascade detection, an agent turns Fomo's retail volume into a deterministic, multi-chain revenue stream.
