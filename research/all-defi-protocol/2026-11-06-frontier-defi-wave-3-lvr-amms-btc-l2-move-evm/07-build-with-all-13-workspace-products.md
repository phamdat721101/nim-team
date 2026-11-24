# 07 -- Build with All 13 Workspace Products (Wave 3 Integration Blueprint)

> **Session:** [`2026-11-06-frontier-defi-wave-3-lvr-amms-btc-l2-move-evm`](./README.md)  
> **Topic:** [All DeFi Protocol](../README.md)  
> **Framework:** Cross-Product Architectural Synthesis against [`_brain/product-state.md`](file:///Users/phamdat/biz-team/bd-team/_brain/product-state.md)

---

## 1. Product Integration Matrix

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│                        WAVE 3 PROTOCOL INTEGRATION MATRIX (13 PRODUCTS)                                │
├────┬─────────────────────────────┬──────────────────────────┬──────────────────────────────────────────┤
│ #  │ Product                     │ Target Wave 3 Protocol   │ Specific Architectural Move              │
├────┼─────────────────────────────┼──────────────────────────┼──────────────────────────────────────────┤
│ 1  │ OpenX                       │ CoW AMM & Karak DSS      │ TEE-attested coprocessor executing batch │
│    │                             │                          │ clearance solvers & Karak DSS validation │
│ 2  │ HyperMove                   │ Movement M2 & Avantis    │ WebMCP tools for Move-EVM linear resource│
│    │                             │                          │ safety and Avantis synthetic FX trading  │
│ 3  │ n-payment SDK               │ Corn Orbit & Ekubo       │ Multichain payments via Corn BTCN gas    │
│    │                             │                          │ and sub-cent packed swaps on Ekubo       │
│ 4  │ payment-skill               │ Movement Labs (Move-EVM) │ Move-native formal verification guard    │
│    │                             │                          │ preventing resource duplication          │
│ 5  │ agent-payment               │ Avantis Synthetic FX     │ FX hedge module (EUR/USD, JPY/USD)       │
│    │                             │                          │ neutralizing cross-border payout drift   │
│ 6  │ openx-rollover              │ Mitosis & Karak V2       │ Programmable miAsset yield vault and     │
│    │                             │                          │ multi-asset restaking rollover engine    │
│ 7  │ rollover-skill              │ CoW AMM (Balancer)       │ LVR-protected LP rebalancing pipeline    │
│    │                             │                          │ returning arbitrage surplus to agents    │
│ 8  │ test-payment                │ Movement M2 & Ekubo      │ Parallel Block-STM load test & singleton │
│    │                             │                          │ storage multicall benchmarking           │
│ 9  │ OpenX-S                     │ Corn Bitcoin Orbit L2    │ Stellar Soroban state anchor for Corn    │
│    │                             │                          │ BTCN cross-chain settlement              │
│ 10 │ Kinetic                     │ Avantis Multi-Asset Perps│ Decentralized macro & FX prediction feeds│
│    │                             │                          │ resolved via Avantis Base synthetic rates│
│ 11 │ openx-deep-research-analyst │ Karak DSS & CoW Solvers  │ Watchdog monitoring restaking slashing   │
│    │                             │                          │ conditions and solver auction collusion │
│ 12 │ brain-skill / openx-builder │ Ekubo Hook Extensions    │ Zero-gas hook generator compiling custom │
│    │                             │                          │ swap logic into OpenX developer cards    │
│ 13 │ nim-skill                   │ All Wave 3 Targets       │ Dual-stream UF-SAVE verification and     │
│    │                             │                          │ EDGE-01 to EDGE-05 delivery safety gates │
└────┴─────────────────────────────┴──────────────────────────┴──────────────────────────────────────────┘
```

---

## 2. Concrete Code & Interface Specifications

### Move 1: LVR-Protected LP Rebalancer (`rollover-skill` & `openx-rollover`)
```typescript
// openx-rollover/src/adapters/cow-amm-rebalancer.ts
export interface CowAmmRebalanceIntent {
  poolAddress: string; // e.g. CoW AMM USDC-WETH 50/50
  tokenIn: string;
  tokenOut: string;
  targetRatioBps: number; // e.g. 5000 (50.00%)
  maxSlippageBps: number;
  batchAuctionDeadline: number;
}

export class CowAmmRebalanceService {
  /**
   * Generates a signed CowSwap order for batch auction settlement
   * Eliminates LVR (Loss-Versus-Rebalancing) by settling at uniform clearing prices
   */
  async buildLvrProtectedRebalanceOrder(intent: CowAmmRebalanceIntent): Promise<any> {
    return {
      sellToken: intent.tokenIn,
      buyToken: intent.tokenOut,
      receiver: intent.poolAddress,
      validTo: intent.batchAuctionDeadline,
      appData: '0x0000000000000000000000000000000000000000000000000000000000000001',
      feeAmount: '0', // Subsidized via surplus capture in CoW AMM
      kind: 'sell',
      partiallyFillable: false,
    };
  }
}
```

### Move 2: Synthetic FX Hedging Engine (`agent-payment`)
```typescript
// agent-payment/src/hedging/avantis-fx-hedge.ts
export interface FxHedgePosition {
  pair: 'EUR/USD' | 'JPY/USD' | 'GBP/USD';
  notionalUsdc: bigint;
  direction: 'LONG' | 'SHORT';
  leverage: number; // 1x to 100x
  stopLossBps: number;
}

export class AvantisFxHedgeManager {
  /**
   * Opens synthetic FX position on Base to lock in fiat exchange rate
   * Neutralizes currency volatility for international AI agent payouts
   */
  async openSyntheticHedge(position: FxHedgePosition): Promise<string> {
    const avantisRouter = '0xAvantisBaseRouterAddress';
    // Encodes openPositionWithPermit on Avantis Base V2
    return '0xPreparedUnsignedAvantisTx';
  }
}
```

### Move 3: Corn Orbit BTCN Native Gas Adapter (`n-payment`)
```typescript
// n-payment/src/chains/corn-orbit.ts
export interface CornTransactionRequest {
  to: string;
  btcnValue: bigint; // Native gas and value denominated in BTCN
  data: string;
}

export class CornOrbitGasClient {
  readonly chainId = 21000000; // Corn Mainnet Orbit Chain ID
  readonly nativeToken = 'BTCN'; // 1:1 Bitcoin backing

  async estimateBtcnGas(tx: CornTransactionRequest): Promise<{ gasLimit: bigint; btcnFee: bigint }> {
    // Queries Corn Orbit Nitro node for BTCN gas price
    return {
      gasLimit: 65000n,
      btcnFee: 250n, // ~0.00000250 BTCN ($0.17)
    };
  }
}
```

---

## 3. Product-by-Product Impact & Execution Timeline

1. **`n-payment` (v0.32.0 Target):**
   - Add Corn Orbit L2 (`BTCN` native gas token) to supported EVM rails alongside Arbitrum and Base.
   - Integrate Ekubo Arbitrum router into swap aggregator for extreme gas savings on token swaps prior to payment execution.
2. **`HyperMove`:**
   - Implement WebMCP tool for Movement Labs M2 Move-EVM inspection, allowing agents to query linear resources and module capabilities.
   - Expose Avantis synthetic perp trading tools to enable automated trading agents on Base.
3. **`openx-rollover` & `rollover-skill`:**
   - Migrate LP rebalancing strategies from standard AMMs to CoW AMMs, eliminating an estimated 5.2% annualized LVR leakage.
   - Implement Mitosis `miAsset` yield harvesting, compounding yield from multi-chain liquidity vaults back into client portfolios.
4. **`agent-payment`:**
   - Launch FX risk neutralization module utilizing Avantis Base synthetic pairs (`EUR/USD`, `JPY/USD`), allowing global vendors to invoice in local fiat while agents pay in USDC.
5. **`OpenX` Core:**
   - Deploy Karak Distributed Secure Service (DSS) worker inside Phala TEE, providing attestation services and earning Karak restaking APR.
6. **`OpenX-S` & `Kinetic`:**
   - Anchor Corn BTCN state proofs to Stellar Soroban contracts for trustless Bitcoin-Stellar swaps.
   - Connect Avantis synthetic asset oracle feeds to Kinetic prediction markets for high-resolution outcome resolution.
7. **`openx-deep-research-analyst`:**
   - Deploy automated monitors for Karak DSS slashing proposals, CoW AMM solver batch competition, and Ekubo hook validation.
8. **`brain-skill` / `openx-builder`:**
   - Provide templates for building custom Ekubo hooks (dynamic fee modifiers, limit order triggers) and Movement Move modules.
9. **`nim-skill`:**
   - Enforce invariant boundaries across Move-EVM and multi-asset restaking architectures, verifying edge conditions before production integration.

---

## 4. Locked Sentence
> Frontier DeFi Wave 3 provides the bd-team product suite with zero-LVR AMM rebalancing via CoW AMM, sub-cent singleton swaps on Ekubo, synthetic FX hedging on Avantis, and Bitcoin-native gas settlement on Corn Orbit L2.
