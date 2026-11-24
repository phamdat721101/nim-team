# 02 — Input, Output & Effective Data Schemas

> **Product:** `openx-rollover` | **Standard:** Pure ASCII Markdown  
> **Target Toolchain:** TypeScript 5.7+, Zod 3.23+, Stylus SDK 0.10+, alloy-sol-types 0.8+  

---

## 1. Executive Data Architecture

To ensure flawless interoperability between off-chain keeper sentinels, autonomous AI agents, and on-chain Arbitrum Stylus contracts, `openx-rollover` enforces strict, typed data schemas across all interfaces:

```
Off-Chain JSON Intent ---> Zod Validation ---> Stylus WASM ABI Call ---> Revert-with-Data Telemetry ---> Agent Response
```

---

## 2. Off-Chain Zod Validation Schemas

### 2.1 Rollover Request & Intent Schema

```typescript
import { z } from 'zod';

export const RolloverIntentSchema = z.object({
  chainId: z.literal(421614).or(z.literal(42161)),
  borrower: z.string().regex(/^0x[a-fA-F0-9]{40}$/, 'Invalid Ethereum address'),
  debtAsset: z.string().regex(/^0x[a-fA-F0-9]{40}$/, 'Invalid Debt Token address'),
  debtAmount: z.string().regex(/^\d+$/, 'Debt amount must be an unsigned integer string'),
  collateralAsset: z.string().regex(/^0x[a-fA-F0-9]{40}$/, 'Invalid Collateral Token address'),
  collateralAmount: z.string().regex(/^\d+$/, 'Collateral amount must be an unsigned integer string'),
  minPtOut: z.string().regex(/^\d+$/, 'Minimum PT output must be an unsigned integer string'),
  targetHealthFactorWad: z.string().regex(/^\d+$/, 'Target HF must be 18-decimal Wad string')
    .refine((val) => BigInt(val) >= 1_250_000_000_000_000_000n, {
      message: 'Target Health Factor must be >= 1.2500 Wad',
    }),
  maxSlippageBps: z.number().int().min(1).max(300), // Max 3.00%
  simulateOnly: z.boolean().default(true),
  executionDeadline: z.number().int().positive(),
});

export type RolloverIntent = z.infer<typeof RolloverIntentSchema>;
```

### 2.2 Simulation Output Schema

```typescript
export const SimulationOutputSchema = z.object({
  success: z.boolean(),
  borrower: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
  preHealthFactor: z.number().positive(),
  postHealthFactor: z.number().positive(),
  healthFactorDelta: z.number().positive(),
  flashLoanRequiredUsd: z.number().nonnegative(),
  debtRepaidUsd: z.number().nonnegative(),
  collateralExtractedUsd: z.number().nonnegative(),
  ptUnitsMinted: z.number().positive(),
  newDebtDrawnUsd: z.number().nonnegative(),
  netEquityPreservedUsd: z.number().positive(),
  gasConsumedUnits: z.number().int().positive(),
  estimatedGasCostUsd: z.number().positive(),
  dragRatioBps: z.number().nonnegative(),
  canExecute: z.boolean(),
  revertReason: z.string().nullable().default(null),
});

export type SimulationOutput = z.infer<typeof SimulationOutputSchema>;
```

---

## 3. On-Chain Solidity & Stylus ABI Interfaces

### 3.1 Custom Solidity Errors

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

interface IFlashRolloverSimulatorGuardErrors {
    /// @notice Deliberate revert in simulation mode carrying full execution telemetry
    error SimulationRevert(
        bool success,
        uint256 preHealthFactor,
        uint256 postHealthFactor,
        uint256 flashLoanAmount,
        uint256 newDebtDrawn,
        uint256 netEquityPreserved,
        uint256 gasConsumed
    );

    /// @notice Revert if caller is not the authorized Balancer Vault during callback
    error UnauthorizedCaller();

    /// @notice Revert if post-rollover health factor drops below safety floor
    error InvariantBreachHealthFactor(
        uint256 actualHf,
        uint256 requiredHf
    );

    /// @notice Revert if swap slippage exceeds acceptable tolerance
    error SlippageExceeded(
        uint256 actualPtOut,
        uint256 minPtOut
    );

    /// @notice Revert if keeper max gas limit is exceeded
    error GasCeilingExceeded(
        uint256 gasUsed,
        uint256 gasLimit
    );
}
```

### 3.2 Stylus Rust Callback Context ABI Struct

```rust
use alloy_sol_types::sol;

sol! {
    struct RolloverCallbackContext {
        address borrower;
        address debt_asset;
        address collateral_asset;
        uint256 min_pt_out;
        uint256 target_hf_wad;
        bool simulate_only;
        uint256 pre_health_factor;
        uint64 gas_start_snapshot;
    }
}
```

---

## 4. REST & JSON-RPC API Payload Contracts

### 4.1 `POST /api/v1/rollover/simulate`

**Request Payload:**
```json
{
  "chainId": 421614,
  "borrower": "0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d",
  "debtAsset": "0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d",
  "debtAmount": "79303480000",
  "collateralAsset": "0x980B62Da83eFf3D4576C647993b0c1D7faf17c73",
  "collateralAmount": "38450000000000000000",
  "minPtOut": "100576930000000000000000",
  "targetHealthFactorWad": "1280000000000000000",
  "maxSlippageBps": 30,
  "simulateOnly": true,
  "executionDeadline": 1790476800
}
```

**Response Payload (Status: 200 OK):**
```json
{
  "success": true,
  "data": {
    "borrower": "0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d",
    "preHealthFactor": 1.0566,
    "postHealthFactor": 1.2800,
    "healthFactorDelta": 0.2234,
    "flashLoanRequiredUsd": 79303.48,
    "debtRepaidUsd": 79303.48,
    "collateralExtractedUsd": 99872.79,
    "ptUnitsMinted": 100576.93,
    "newDebtDrawnUsd": 65541.52,
    "netEquityPreservedUsd": 34331.27,
    "gasConsumedUnits": 248190,
    "estimatedGasCostUsd": 0.0094,
    "dragRatioBps": 23.7,
    "canExecute": true,
    "acceptanceGates": {
      "minHealthFactorPassed": true,
      "dragRatioPassed": true,
      "netPnlPassed": true
    }
  }
}
```

### 4.2 `POST /api/v1/rollover/execute`

**Request Payload:**
Identical to simulation request with `"simulateOnly": false`.

**Response Payload (Status: 200 OK):**
```json
{
  "success": true,
  "data": {
    "transactionHash": "0x4b78912e9a2f91c98471...c384a",
    "blockNumber": 509254683,
    "status": "MINED_SUCCESS",
    "effectiveGasPriceGwei": 0.0201,
    "gasUsed": 248190,
    "borrower": "0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d",
    "finalHealthFactor": 1.2800,
    "keeperRewardUsd": 395.57
  }
}
```
