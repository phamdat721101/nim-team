# 07 -- Build with All 13 Workspace Products (Wave 2 Integration Blueprint)

> **Session:** [`2026-11-06-emerging-defi-wave-2-bitcoin-fixed-rate-parallel-evm`](./README.md)  
> **Topic:** [All DeFi Protocol](../README.md)  
> **Framework:** Cross-Product Architectural Synthesis against [`_brain/product-state.md`](file:///Users/phamdat/biz-team/bd-team/_brain/product-state.md)

---

## 1. Product Integration Matrix

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                        WAVE 2 PROTOCOL INTEGRATION MATRIX (13 PRODUCTS)                                │
├────┬─────────────────────────────┬──────────────────────────┬──────────────────────────────────────────┤
│ #  │ Product                     │ Target Wave 2 Protocol   │ Specific Architectural Move              │
├────┼─────────────────────────────┼──────────────────────────┼──────────────────────────────────────────┤
│ 1  │ OpenX                       │ Babylon BTCfi & Silo v3  │ TEE-attested sentinels monitoring native │
│    │                             │                          │ Bitcoin UTXO stakes & RWA debt silos     │
│ 2  │ HyperMove                   │ Monad & Meteora DLMM Pro │ WebMCP tools for parallel EVM CLOBs      │
│    │                             │                          │ and Solana decaying-fee liquidity bins   │
│ 3  │ n-payment SDK               │ Morpho Midnight & UStb   │ Fixed-term note treasury sweep &         │
│    │                             │                          │ BlackRock BUIDL stable settlement        │
│ 4  │ payment-skill               │ Initia & Meteora         │ Multi-VM Minitia script-safe payment     │
│    │                             │                          │ policy verification                      │
│ 5  │ agent-payment               │ Ethena UStb              │ CEX-hedged x402 reverse proxy with       │
│    │                             │                          │ zero-haircut BUIDL margin                │
│ 6  │ openx-rollover              │ Morpho Midnight          │ Floating-to-fixed debt refinancing       │
│    │                             │                          │ engine locking in 90-day rates           │
│ 7  │ rollover-skill              │ Curvance & Silo v3       │ Self-repaying yield loan automation &    │
│    │                             │                          │ Dutch auction flash liquidations         │
│ 8  │ test-payment                │ Monad Testnet v0.16.5    │ High-frequency 10,000 TPS parallel       │
│    │                             │                          │ payment load tests                       │
│ 9  │ OpenX-S                     │ Babylon BTC Staking      │ Anchor Bitcoin state proofs to Stellar   │
│    │                             │                          │ Soroban contracts                        │
│ 10 │ Kinetic                     │ Monad Kuru CLOB          │ Sub-second on-chain prediction book      │
│    │                             │                          │ resolution                               │
│ 11 │ openx-deep-research-analyst │ Babylon Aave v4 Proposal │ Governance watchdog tracking Aave v4     │
│    │                             │                          │ native BTC risk parameters               │
│ 12 │ brain-skill / openx-builder │ Meteora DLMM Pro         │ Dynamic fee parameter ingestion into     │
│    │                             │                          │ OpenX developer cards                    │
│ 13 │ nim-skill                   │ All Wave 2 Targets       │ UF-SAVE dual-stream verification and     │
│    │                             │                          │ EDGE-01 to EDGE-05 delivery gates        │
└────┴─────────────────────────────┴──────────────────────────┴──────────────────────────────────────────┘
```

---

## 2. Concrete Code & Interface Specifications

### Move 1: Floating-to-Fixed Debt Refinancer (`openx-rollover`)
```typescript
// openx-rollover/src/adapters/morpho-midnight.ts
export interface MidnightDebtRefinanceIntent {
  marketId: string; // e.g. cbBTC-USDC-90D
  borrowerAddress: string;
  variableDebtAmount: bigint;
  maxFixedRateBps: number; // e.g. 580 bps (5.80% APY)
  tenorDays: number; // 30, 90, 180, 360
}

export async function simulateMidnightRefinance(intent: MidnightDebtRefinanceIntent) {
  // 1. Fetch live order book on Morpho Midnight Base singleton
  const bestOffer = await queryMidnightBestLendOrder(intent.marketId, intent.tenorDays);
  if (bestOffer.rateBps > intent.maxFixedRateBps) {
    return { canExecute: false, reason: 'FIXED_RATE_EXCEEDS_MAX_HURDLE' };
  }
  // 2. Construct atomic batch calldata:
  //    a. Flash borrow USDC from Morpho Blue (0 bps)
  //    b. Repay variable borrow position on Morpho Blue
  //    c. Borrow fixed-term USDC from Morpho Midnight order book
  //    d. Repay flash borrow (0 bps fee)
  return {
    canExecute: true,
    annualInterestSaved: calculateInterestSpread(currentVariableRate, bestOffer.rateBps, intent.variableDebtAmount),
    atomicCalldata: encodeBatchRefinance(intent, bestOffer)
  };
}
```

### Move 2: Parallel EVM High-Speed Quoter (`HyperMove`)
```typescript
// HyperMove/src/tools/monad-kuru-clob.ts
import { WebMCPTool } from '../webmcp/types.js';

export const monadPlaceLimitOrderTool: WebMCPTool = {
  name: 'monad_place_limit_order',
  description: 'Submits an on-chain limit order to Monad Kuru CLOB with sub-second parallel execution',
  parameters: {
    type: 'object',
    properties: {
      marketSymbol: { type: 'string', enum: ['MON/USDC', 'cbBTC/USDC'] },
      side: { type: 'string', enum: ['BUY', 'SELL'] },
      limitPrice: { type: 'string' },
      quantity: { type: 'string' }
    },
    required: ['marketSymbol', 'side', 'limitPrice', 'quantity']
  },
  execute: async (params) => {
    // Dispatches via Monad's parallel RPC endpoint with optimistic noncing
    return await executeParallelClobTransaction(params);
  }
};
```

### Move 3: Treasury Reserve Staking (`n-payment SDK`)
```typescript
// n-payment/src/treasury/ustb-secures.ts
export async function allocateIdleTreasuryToUStb(agentAddress: string, amountUsdc: bigint) {
  // Routes idle USDC into BlackRock BUIDL-backed UStb via Securitize atomic mint
  // Secures 4.5% - 5.0% sovereign Treasury yield, insulating against negative crypto funding rates
  return await prepareSecuritizeMintPayload(agentAddress, amountUsdc);
}
```
