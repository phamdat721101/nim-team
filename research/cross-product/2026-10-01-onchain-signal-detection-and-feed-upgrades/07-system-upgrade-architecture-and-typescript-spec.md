# 07 — System Upgrade Architecture & TypeScript Specification

> **Standard:** Pure ASCII English Markdown  
> **Runtime Target:** Node.js 22 LTS / TypeScript 5.5+ (`scripts/`)  
> **Core Module:** `scripts/lib/signal-engine/`  

---

### 1. Multi-Signal Engine Topology

The upgraded architecture organizes the 6 on-chain decentralized signal modules into a unified **Reactive Signal Router** that feeds into the existing `ArbitrumFlashLoanExecutor.sol`:

```
+----------------------------------------------------------------------------------------------------+
|                                     MULTI-SIGNAL RADAR ENGINE                                      |
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|  [CHANNEL 1: FAST FEED DECODER]        [CHANNEL 2: ORACLE RADAR]       [CHANNEL 3: EVENT STREAM]  |
|   - Nitro Sequencer Inbox Feed          - Chainlink 0.5% deviation      - WebSocket Push Listener  |
|   - Sub-20ms pending backrun            - Pre-calculates borrower HF    - Instant Swap log stream  |
|                 │                                    │                              │              |
|                 └──────────────────────────────┬─────┴──────────────────────────────┘              |
|                                                ▼                                                   |
|  [CHANNEL 4: STABLE INVARIANT SKEW]    [CHANNEL 5: PENDLE BASIS]       [CHANNEL 6: TICK VACUUM]    |
|   - Curve & Balancer balance skew       - Fixed-income yield carry      - Tick bitmap gap scanner  |
|   - Non-linear curvature repeg          - PT discount vs borrow APY     - Gamma price elasticity   |
|                 │                                    │                              │              |
|                 └──────────────────────────────┬─────┴──────────────────────────────┘              |
|                                                ▼                                                   |
|                              [UNIFIED SIGNAL ARBITER & SIZER]                                      |
|                                - Normalizes all signals into Expected Net USD                      |
|                                - Applies liquidity depth sizing ladder                             |
|                                - Filters out signals with Net Margin <= 0                          |
|                                                │                                                   |
|                                                ▼                                                   |
|                             [PREFLIGHT EVM SIMULATOR (eth_call)]                                   |
|                                - Atomic verification against live Nitro state                      |
|                                - Enforces endingBalance >= assets + minProfit                      |
|                                                │                                                   |
|                                                ▼ (Passed)                                          |
|                              [ATOMIC FLASH LOAN EXECUTION]                                         |
|                                - Morpho Blue (0 bps) / Balancer (0 bps)                            |
|                                - Direct Sequencer Broadcast                                        |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
```

---

### 2. TypeScript Signal Interface Specification

All 6 signal channels implement a shared contract interface:

```typescript
export enum SignalChannelType {
  NITRO_FAST_FEED = 'NITRO_FAST_FEED',
  ORACLE_DEVIATION = 'ORACLE_DEVIATION',
  REACTIVE_EVENT_PUSH = 'REACTIVE_EVENT_PUSH',
  STABLESWAP_INVARIANT = 'STABLESWAP_INVARIANT',
  PENDLE_RATE_BASIS = 'PENDLE_RATE_BASIS',
  TICK_VACUUM_GAMMA = 'TICK_VACUUM_GAMMA'
}

export interface UnifiedSignal {
  channel: SignalChannelType;
  pairOrMarket: string;
  flashToken: `0x${string}`;
  flashDecimals: number;
  recommendedSizeUsd: number;
  expectedGrossBps: number;
  roundTripFeeBps: number;
  expectedNetUsd: number;
  executionPayload: {
    targetContract: `0x${string}`;
    functionName: string;
    args: any[];
  };
  urgency: 'BLOCK_IMMEDIATE' | 'SAME_BATCH' | 'CARRY_BASIS';
}
```

---

### 3. Zod Schema Verification

```typescript
import { z } from 'zod';

export const UnifiedSignalSchema = z.object({
  channel: z.nativeEnum(SignalChannelType),
  pairOrMarket: z.string().min(3),
  flashToken: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
  flashDecimals: z.number().int().min(6).max(18),
  recommendedSizeUsd: z.number().positive(),
  expectedGrossBps: z.number().positive(),
  roundTripFeeBps: z.number().nonnegative(),
  expectedNetUsd: z.number().positive(),
  executionPayload: z.object({
    targetContract: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
    functionName: z.string(),
    args: z.array(z.any())
  }),
  urgency: z.enum(['BLOCK_IMMEDIATE', 'SAME_BATCH', 'CARRY_BASIS'])
});
```

---

### 4. Implementation Phasing & Safe Rollout

To ensure zero risk to existing operations:

1. **Phase 1: Read-Only Telemetry (Shadow Mode):**
   - Deploy `scripts/test-advanced-signals-radar.ts` connecting to live Arbitrum One.
   - Run in dry-run mode alongside the live daemon (`task-3601`).
   - Log signal accuracy, false positive rate, and execution latency.
2. **Phase 2: WebSocket Push Upgrade:**
   - Migrate `execute-arbitrum-dex-arbitrage.ts` from 350ms HTTP polling to WebSocket push streams for DEX tick updates.
3. **Phase 3: StableSwap & Pendle Expansion:**
   - Add automated triggers for Curve USDe/USDC skew and Pendle sUSDai PT discount carry.
4. **Phase 4: Fast Feed Backrunning:**
   - Connect dedicated node feed for sub-20ms calldata decoding and backrunning.
