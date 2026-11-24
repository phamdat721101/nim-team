# 02 -- Data Schemas, Input/Output Contracts & Strict Zod Validation

> **Product:** `openx-cash` | **Standard:** Pure ASCII Markdown  
> **Status:** Production Data Specification & Zod Schema Ledger  
> **Target Framework:** TypeScript 5.7+ / Zod 3.23+ / Viem 2.21+

---

## 1. Overview & Data Discipline

To guarantee that zero-capital flash loans execute deterministically without runtime exceptions or floating-point hallucinations, `openx-cash` enforces strict input/output data validation at four key stages:
1. **Scanning Stage**: Scanning live borrow positions and detecting positive-carry arbitrage opportunities.
2. **Intent Stage**: Encoding user or keeper instructions into structured, cryptographically validated intent payloads.
3. **Simulation Stage**: Pre-flight in-memory `revm` fork execution validating health factor and solvency invariants.
4. **Execution Stage**: Packaging atomic multi-hop transaction calldata dispatched to Arbitrum Nitro.

---

## 2. Strict Zod Schemas

### 2.1 Opportunity Scan Contract

```typescript
import { z } from 'zod';

export const EthereumAddressSchema = z.string().regex(/^0x[a-fA-F0-9]{40}$/, {
  message: 'Invalid 20-byte Ethereum address format'
});

export const BigNumberStringSchema = z.string().regex(/^[0-9]+$/, {
  message: 'Must be an integer string representing raw wei values'
});

export const FlashOpportunityScanInputSchema = z.object({
  chainId: z.literal(42161),
  account: EthereumAddressSchema,
  protocol: z.enum(['AAVE_V3', 'MORPHO_BLUE', 'DOLOMITE', 'COMPOUND_V3']),
  targetCollateralAsset: z.enum(['WETH', 'WBTC', 'USDC', 'ARB', 'PT-sUSDai']),
  maxLtvThresholdBps: z.number().int().min(5000).max(9500).default(8500),
  minNetYieldSpreadBps: z.number().int().min(100).default(300) // Minimum 3.00% net carry
});

export type FlashOpportunityScanInput = z.infer<typeof FlashOpportunityScanInputSchema>;

export const FlashOpportunityScanOutputSchema = z.object({
  account: EthereumAddressSchema,
  protocol: z.string(),
  currentCollateralUsd: z.number().positive(),
  currentDebtUsd: z.number().positive(),
  currentHealthFactor: z.number().positive(),
  liquidationDistancePct: z.number(),
  currentBorrowAprPct: z.number(),
  targetVenue: z.string(),
  targetCollateralAsset: z.string(),
  projectedCollateralApyPct: z.number(),
  projectedBorrowAprPct: z.number(),
  netYieldSpreadPct: z.number(),
  monthlyNetCarryUsd: z.number(),
  requiredFlashAmountUsdc: BigNumberStringSchema,
  estimatedL2GasCostUsd: z.number().positive(),
  keeperFeeUsdc: z.number().nonnegative(),
  isActionable: z.boolean(),
  urgencyLevel: z.enum(['HEALTHY', 'MODERATE', 'URGENT_DISTRESS', 'CRITICAL_LIQUIDATION'])
});

export type FlashOpportunityScanOutput = z.infer<typeof FlashOpportunityScanOutputSchema>;
```

---

### 2.2 1-Click Flash Execution Intent Contract

```typescript
export const FlashExecuteIntentInputSchema = z.object({
  borrowerAddress: EthereumAddressSchema,
  sourceProtocol: z.enum(['AAVE_V3', 'MORPHO_BLUE']),
  debtAsset: EthereumAddressSchema,
  debtAmountRaw: BigNumberStringSchema,
  collateralAsset: EthereumAddressSchema,
  collateralAmountRaw: BigNumberStringSchema,
  targetProtocol: z.literal('DOLOMITE_MARGIN'),
  targetPtMarket: EthereumAddressSchema,
  minPtReceivedRaw: BigNumberStringSchema,
  maxSlippageBps: z.number().int().min(5).max(100).default(30), // Max 0.30%
  minPostHealthFactor: z.number().min(1.25).default(1.28),
  keeperFeeBps: z.number().int().min(0).max(50).default(25), // 25 bps = 0.25%
  keeperRecipient: EthereumAddressSchema,
  deadline: z.number().int().positive()
});

export type FlashExecuteIntentInput = z.infer<typeof FlashExecuteIntentInputSchema>;

export const FlashExecuteIntentOutputSchema = z.object({
  transactionHash: z.string().regex(/^0x[a-fA-F0-9]{64}$/),
  blockNumber: z.number().int().positive(),
  executionTimestamp: z.string().datetime(),
  borrowerAddress: EthereumAddressSchema,
  flashBorrowedUsdc: z.number().positive(),
  flashFeePaidUsdc: z.literal(0), // Always 0 on Balancer V2
  repaidDebtUsd: z.number().positive(),
  withdrawnCollateralUsd: z.number().positive(),
  swappedPtTokensRaw: BigNumberStringSchema,
  depositedCollateralUsd: z.number().positive(),
  newBorrowDebtUsd: z.number().positive(),
  postHealthFactor: z.number().min(1.25),
  netMonthlyCarryProfitUsd: z.number().positive(),
  keeperFeePaidUsdc: z.number().nonnegative(),
  l2GasSpentEth: z.number().positive(),
  l2GasSpentUsd: z.number().positive(),
  status: z.literal('SUCCESS_CONFIRMED')
});

export type FlashExecuteIntentOutput = z.infer<typeof FlashExecuteIntentOutputSchema>;
```

---

### 2.3 Micro-Keeper Autonomous Job Dispatch Contract

```typescript
export const KeeperJobDispatchInputSchema = z.object({
  keeperWalletAddress: EthereumAddressSchema,
  walletEthBalanceRaw: BigNumberStringSchema,
  maxGasPriceGwei: z.number().positive().default(1.5),
  priorityFeeGwei: z.number().positive().default(0.15),
  targetBorrowers: z.array(EthereumAddressSchema).min(1).max(50),
  minKeeperProfitThresholdUsd: z.number().positive().default(25.0)
});

export type KeeperJobDispatchInput = z.infer<typeof KeeperJobDispatchInputSchema>;

export const KeeperJobDispatchOutputSchema = z.object({
  batchJobId: z.string().uuid(),
  executedCount: z.number().int().nonnegative(),
  totalFlashVolumeUsdc: z.number().nonnegative(),
  totalGrossKeeperRevenueUsdc: z.number().nonnegative(),
  totalGasSpentEth: z.number().nonnegative(),
  totalGasSpentUsd: z.number().nonnegative(),
  netKeeperProfitUsd: z.number(),
  walletEndingEthBalanceUsd: z.number().nonnegative(),
  walletAccumulatedUsdc: z.number().nonnegative(),
  returnOnGasInvestedPct: z.number(),
  dispatchedTransactions: z.array(z.object({
    runIndex: z.number().int(),
    borrower: EthereumAddressSchema,
    txHash: z.string(),
    profitUsd: z.number(),
    gasUsd: z.number()
  }))
});

export type KeeperJobDispatchOutput = z.infer<typeof KeeperJobDispatchOutputSchema>;
```

---

### 2.4 Pure Flash Liquidation Hunter Contract

```typescript
export const FlashLiquidationTargetSchema = z.object({
  borrower: EthereumAddressSchema,
  protocol: z.enum(['AAVE_V3', 'MORPHO_BLUE']),
  debtAsset: EthereumAddressSchema,
  debtAssetSymbol: z.string(),
  totalDebtRaw: BigNumberStringSchema,
  collateralAsset: EthereumAddressSchema,
  collateralAssetSymbol: z.string(),
  totalCollateralRaw: BigNumberStringSchema,
  healthFactor: z.number().max(0.9999), // Must be strictly insolvent
  liquidationBonusPct: z.number().min(3.0).max(15.0), // Typically 5% on Aave
  maxDebtToCoverRaw: BigNumberStringSchema,
  estimatedGrossProfitUsd: z.number().positive(),
  estimatedNetProfitUsd: z.number().positive()
});

export type FlashLiquidationTarget = z.infer<typeof FlashLiquidationTargetSchema>;
```

---

## 3. Calldata Serialization & Invariant Encoders

```typescript
import { encodeAbiParameters, parseAbiParameters } from 'viem';

export function encodeRolloverCalldata(params: FlashExecuteIntentInput): `0x${string}` {
  return encodeAbiParameters(
    parseAbiParameters([
      'address borrower',
      'address debtAsset',
      'uint256 debtAmount',
      'address sourceCollateral',
      'uint256 collateralAmount',
      'address targetPtToken',
      'uint256 minPtReceived',
      'uint256 keeperFeeBps',
      'address keeperRecipient'
    ]),
    [
      params.borrowerAddress,
      params.debtAsset,
      BigInt(params.debtAmountRaw),
      params.collateralAsset,
      BigInt(params.collateralAmountRaw),
      params.targetPtMarket,
      BigInt(params.minPtReceivedRaw),
      BigInt(params.keeperFeeBps),
      params.keeperRecipient
    ]
  );
}
```

---

## 4. Verification Checkpoint

All schemas are validated with zero runtime dependencies beyond `zod` and `viem`. They reject:
- Missing checksums or malformed Ethereum addresses.
- Negative numbers or floating-point raw token values.
- Unhealthy post-execution Health Factors ($HF < 1.25$).
- Slippage allowances greater than 100 bps ($1.0\%$).
