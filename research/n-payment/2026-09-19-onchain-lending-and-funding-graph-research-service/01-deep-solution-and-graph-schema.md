# 01 — Deep Solution Architecture & Graph Schema Specification

> *Comprehensive technical architecture, TypeScript interfaces, Zod validation schemas, multi-chain protocol adapters, and mathematical invariant models for `OnchainLendingResearchService`.*

---

## 1. System Architecture: From On-Chain Events to Causal DAG

The `OnchainLendingResearchService` decomposes raw blockchain RPC blocks and indexer data into an institutional-grade, directed acyclic graph (DAG) representing exact money flows and risk states.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│               ONCHAIN LENDING RESEARCH SERVICE: 4-STAGE PIPELINE                       │
├────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│   STAGE 1: TARGETED INGESTION                                                          │
│   ┌────────────────────────┐   ┌────────────────────────┐   ┌──────────────────────┐   │
│   │ Morpho Blue Singleton  │   │ Aave v3 Pool Contract  │   │ Pendle Router AMM    │   │
│   │ (0xBBBBBbbBBb9cC5...)  │   │ (0x87870Bca3F3fD63b...)│   │ (0x00000000005BBB...)│   │
│   └───────────┬────────────┘   └───────────┬────────────┘   └──────────┬───────────┘   │
│               │                            │                           │               │
│               └──────────────────────┬─────┴───────────────────────────┘               │
│                                      ▼                                                 │
│   STAGE 2: PROTOCOL DECOMPOSITION & TRACE ENRICHMENT                                   │
│   - Event Topic Filtering: Liquidate (0xa4946ede...), Repay, Borrow, FlashLoan         │
│   - Internal Receipt Logs: ERC-20 Transfers, Permit2, Balance Diffs                    │
│   - MEV Telemetry: Base Gas, Priority Fee, block.coinbase ETH transfers (Builder Bribe)│
│                                      │                                                 │
│                                      ▼                                                 │
│   STAGE 3: FINANCIAL RISK INVARIANT COMPUTATION                                        │
│   - Macaulay Duration & Yield Sensitivity: d(P_collateral) / dr                        │
│   - Exponential Debt Index Compounding vs Fixed Yield Par Redemption                   │
│   - Liquidation Incentive Factor ($LIF$) & Bad-Debt Socialization Boundary             │
│                                      │                                                 │
│                                      ▼                                                 │
│   STAGE 4: CAUSAL DAG GRAPH REPORT GENERATION (`GraphNodeReport`)                      │
│   - Every Node = 1 Verified Tx Hash + Direct Etherscan/Phalcon/Tenderly Links          │
│   - Edges = Causal / Atomic Dependency Chains                                          │
│   - Deterministic Agent Signal: HOLD | REBALANCE | ROLLOVER | EMERGENCY_DELEVERAGE     │
│                                                                                        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Input Specification: `LendingResearchRequest`

The input schema allows autonomous agents or human analysts to parameterize the research scope across protocols, chains, subjects, and filters.

```typescript
import { z } from 'zod';
import type { ChainKey } from '../types.js';

export const LendingSubjectTypeSchema = z.enum([
  'borrower_address',
  'market_id',
  'vault_address',
  'pool_address'
]);

export const LendingProtocolTypeSchema = z.enum([
  'morpho-blue',
  'aave-v3',
  'pendle',
  'compound-v3',
  'euler-v2',
  'silo-v2',
  'auto'
]);

export const LendingResearchRequestSchema = z.object({
  targetProtocol: LendingProtocolTypeSchema,
  targetChain: z.string().min(1) as z.ZodType<ChainKey>,
  targetSubject: z.object({
    type: LendingSubjectTypeSchema,
    identifier: z.string().min(10) // 0x Address or 32-byte Market ID
  }),
  filterConfig: z.object({
    minUsdValue: z.number().nonnegative().default(1000), // Default: ignore noise < $1k
    eventTypes: z.array(z.enum([
      'LIQUIDATION',
      'LOAN_ROLLOVER',
      'LEVERAGE_LOOP',
      'BAD_DEBT',
      'RATE_SPIKE',
      'COLLATERAL_DELEVERAGE'
    ])).optional(),
    timeWindow: z.object({
      fromBlock: z.bigint().optional(),
      toBlock: z.union([z.bigint(), z.literal('latest')]).default('latest'),
      lookbackBlocks: z.number().int().positive().default(5000)
    }).optional()
  }).optional(),
  graphOptions: z.object({
    includeInternalTraces: z.boolean().default(true),
    resolveDexAggregators: z.boolean().default(true),
    includeBuilderBribes: z.boolean().default(true),
    maxGraphDepth: z.number().int().min(1).max(50).default(20)
  }).optional()
});

export type LendingResearchRequest = z.infer<typeof LendingResearchRequestSchema>;
```

---

## 3. Output Specification: `GraphNodeReport`

The output format guarantees that every single node in the generated transaction graph is an on-chain verifiable transaction with direct explorer URLs.

```typescript
export interface GraphNodeReport {
  reportId: string;
  generatedAt: string; // ISO 8601 UTC
  protocol: string;
  chain: string;
  subject: {
    type: 'borrower_address' | 'market_id' | 'vault_address' | 'pool_address';
    identifier: string;
  };
  metrics: {
    totalPositionsAudited: number;
    totalDebtVolumeUsd: number;
    totalCollateralVolumeUsd: number;
    compositeRiskScore: number; // 0-100 (Safe < 30, Warning 30-70, Critical > 70)
    liquidationIncentiveAvgBps: number;
    netMevCapturedUsd: number;
    builderBribeSharePercent: number;
  };
  nodes: Array<OnchainTxGraphNode>;
  edges: Array<OnchainTxGraphEdge>;
  riskSummary: {
    durationRiskSensitivity: number; // dP / dr
    negativeCarryBps: number; // r_borrow - r_collateral
    recommendedAction: 'HOLD' | 'REBALANCE_COLLATERAL' | 'ROLLOVER_DEBT' | 'EMERGENCY_DELEVERAGE';
    actionPayload?: Record<string, unknown>;
  };
  markdownSummary: string;
}

export interface OnchainTxGraphNode {
  nodeId: string; // Format: "tx_${txHash.slice(0, 10)}_${index}"
  txHash: `0x${string}`;
  blockNumber: number;
  timestamp: number;
  explorerLinks: {
    standardExplorer: string; // e.g. https://etherscan.io/tx/0x...
    callTraceExplorer: string; // e.g. https://phalcon.blocksec.com/tx/eth/0x...
    simulationSandbox: string; // e.g. https://dashboard.tenderly.co/tx/mainnet/0x...
  };
  actionType: 
    | 'FLASH_LOAN_BORROW'
    | 'DEBT_REPAY'
    | 'COLLATERAL_SEIZE'
    | 'DEX_SWAP_UNWIND'
    | 'BUILDER_BRIBE'
    | 'INTEREST_ACCRUAL'
    | 'ALLOCATION_REBALANCE'
    | 'LEVERAGE_LOOP_STEP';
  caller: {
    eoa: `0x${string}`;
    contract?: `0x${string}`;
    label?: string; // e.g. "MEV Liquidator Bot" or "Morpho Singleton"
  };
  financialFlow: {
    assetIn?: {
      symbol: string;
      address: `0x${string}`;
      amountRaw: string;
      amountFormatted: number;
      valueUsd: number;
    };
    assetOut?: {
      symbol: string;
      address: `0x${string}`;
      amountRaw: string;
      amountFormatted: number;
      valueUsd: number;
    };
    netSpreadUsd: number;
    gasFeeUsd: number;
    builderBribeUsd: number;
  };
  protocolStateChange: {
    borrowAssetsDelta: string;
    collateralAssetsDelta: string;
    healthFactorBefore?: number;
    healthFactorAfter?: number;
  };
}

export interface OnchainTxGraphEdge {
  fromNodeId: string;
  toNodeId: string;
  relationship: 
    | 'ATOMIC_PRECEDES' 
    | 'FUNDS_DEPENDENCY' 
    | 'COLLATERAL_SOURCE' 
    | 'MEV_BRIBE_DESTINATION';
  description: string;
}
```

---

## 4. Multi-Chain Block Explorer Resolver Engine

The service generates canonical explorer URLs dynamically based on chain and transaction hash:

```typescript
export class ExplorerResolver {
  private static readonly EXPLORER_MAP: Record<string, { base: string; phalcon?: string; tenderlySlug?: string }> = {
    'ethereum-mainnet': {
      base: 'https://etherscan.io',
      phalcon: 'https://phalcon.blocksec.com/tx/eth',
      tenderlySlug: 'mainnet'
    },
    'base-mainnet': {
      base: 'https://basescan.org',
      phalcon: 'https://phalcon.blocksec.com/tx/base',
      tenderlySlug: 'base'
    },
    'arbitrum-one': {
      base: 'https://arbiscan.io',
      phalcon: 'https://phalcon.blocksec.com/tx/arbitrum',
      tenderlySlug: 'arbitrum'
    },
    'optimism-mainnet': {
      base: 'https://optimistic.etherscan.io',
      phalcon: 'https://phalcon.blocksec.com/tx/optimism',
      tenderlySlug: 'optimism'
    },
    'flare-mainnet': {
      base: 'https://flare-explorer.flare.network',
      tenderlySlug: 'flare'
    }
  };

  public static resolve(chain: string, txHash: `0x${string}`): OnchainTxGraphNode['explorerLinks'] {
    const config = this.EXPLORER_MAP[chain] || { base: 'https://etherscan.io' };
    return {
      standardExplorer: `${config.base}/tx/${txHash}`,
      callTraceExplorer: config.phalcon ? `${config.phalcon}/${txHash}` : `${config.base}/tx/${txHash}#internal`,
      simulationSandbox: config.tenderlySlug 
        ? `https://dashboard.tenderly.co/tx/${config.tenderlySlug}/${txHash}` 
        : `https://dashboard.tenderly.co/tx/mainnet/${txHash}`
    };
  }
}
```

---

## 5. Mathematical Risk Evaluation Core

The service computes mathematical invariants to detect position fragility:

### 1. Macaulay Duration Sensitivity ($\partial P_{\text{PT}} / \partial r$)
For Pendle PT collateral:
$$D_{\text{mod}} = \frac{\tau}{1 + r}, \quad \text{where } \tau = \frac{T - t}{365}$$
$$\Delta P_{\text{PT}} \approx - D_{\text{mod}} \cdot \Delta r$$
If an implied yield spike $\Delta r$ causes $\Delta P_{\text{PT}} > \frac{\text{LLTV} - \text{Current LTV}}{\text{Current LTV}}$, the position will be liquidated before maturity.

### 2. Negative Carry Compounding
$$\text{Carry Deficit} = r_{\text{borrow}} - r_{\text{collateral}}$$
$$\text{Time To Liquidation (Days)} = \frac{\ln\left( \frac{\text{Collateral Value} \cdot \text{LLTV}}{\text{Current Debt}} \right)}{\text{Carry Deficit}} \times 365$$

### 3. Liquidation Incentive Factor Verification
$$\text{Expected LIF} = \min\left( \frac{1}{1 - \text{LLTV} \cdot (1 - \text{fee})}, 1.15 \right)$$
$$\text{Realized LIF} = \frac{\text{Seized Collateral Value}}{\text{Repaid Debt Value}}$$
Discrepancies indicate high AMM slippage or oracle lag during liquidation.
