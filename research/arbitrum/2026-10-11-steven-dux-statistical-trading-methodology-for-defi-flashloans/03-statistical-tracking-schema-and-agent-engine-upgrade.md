# 03 — Statistical Telemetry Schema & Agent Engine Architecture

> **Data Engineering & Algorithmic Upgrade Protocol**  
> *Production Database Schema, Event-Driven Sentinel Architecture, and Closed-Form Sizing Optimization for Arbitrum One.*

---

## 1. The Statistical Telemetry Schema (JSONL Database Specification)

To replicate Steven Dux's rigorous spreadsheet tracking, the flashloan engine logs every on-chain observation into an append-only JSON Lines telemetry stream: `scripts/.scan-logs/statistical-telemetry.jsonl`.

### JSON Schema Definition:

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "FlashloanStatisticalTelemetryRecord",
  "type": "object",
  "properties": {
    "recordId": { "type": "string", "description": "Unique UUID for the observation" },
    "timestamp": { "type": "string", "format": "date-time" },
    "blockNumber": { "type": "integer" },
    "setupCategory": { 
      "type": "string", 
      "enum": ["WHALE_WAKE", "PEGGED_TRIANGULAR", "LIQUIDATION_CASCADE", "ASYMMETRIC_SPLIT", "QUIESCENT_POLL"] 
    },
    "catalystType": { 
      "type": "string", 
      "enum": ["WHALE_SWAP", "LIQUIDATION", "ORACLE_LAG", "RESTING_EQUILIBRIUM"] 
    },
    "routeTopology": {
      "type": "object",
      "properties": {
        "routeName": { "type": "string" },
        "tokenPath": { "type": "array", "items": { "type": "string" } },
        "venues": { "type": "array", "items": { "type": "string" } },
        "feeTiersBps": { "type": "array", "items": { "type": "number" } },
        "cumulativeFeeHurdleBps": { "type": "number" }
      },
      "required": ["routeName", "tokenPath", "venues", "cumulativeFeeHurdleBps"]
    },
    "marketState": {
      "type": "object",
      "properties": {
        "observedDislocationBps": { "type": "number" },
        "primaryPoolLiquidityUsd": { "type": "number" },
        "activeTick": { "type": "integer" },
        "gasPriceGwei": { "type": "number" }
      },
      "required": ["observedDislocationBps", "primaryPoolLiquidityUsd", "gasPriceGwei"]
    },
    "sizingSolver": {
      "type": "object",
      "properties": {
        "optimalBorrowUsd": { "type": "number" },
        "priceImpactBps": { "type": "number" },
        "expectedGrossOutputUsd": { "type": "number" },
        "expectedNetProfitUsd": { "type": "number" },
        "expectedNetMarginBps": { "type": "number" }
      },
      "required": ["optimalBorrowUsd", "priceImpactBps", "expectedNetProfitUsd"]
    },
    "simulationOutcome": {
      "type": "object",
      "properties": {
        "preflightAttempted": { "type": "boolean" },
        "simulationResult": { "type": "string", "enum": ["SUCCESS", "REVERT_INSUFFICIENT_PROFIT", "SKIPPED_BELOW_GATE"] },
        "gasEstimateUnits": { "type": "integer" },
        "estimatedGasCostUsd": { "type": "number" },
        "expectancyRatio": { "type": "number" }
      },
      "required": ["simulationResult", "expectancyRatio"]
    },
    "executionTelemetry": {
      "type": "object",
      "properties": {
        "broadcastAction": { "type": "string", "enum": ["BROADCASTED_LIVE", "SHIELD_ABORTED"] },
        "txHash": { "type": ["string", "null"] },
        "confirmedBlock": { "type": ["integer", "null"] },
        "actualNetProfitUsd": { "type": "number" },
        "capitalPreservedEth": { "type": "number" }
      },
      "required": ["broadcastAction", "capitalPreservedEth"]
    }
  },
  "required": ["recordId", "timestamp", "blockNumber", "setupCategory", "routeTopology", "marketState", "sizingSolver", "simulationOutcome", "executionTelemetry"]
}
```

---

## 2. Quantitative Expectancy Rules for Subsequent Agent Rounds

To guarantee positive expectancy across all future flashloan rounds, autonomous agents must adhere to three non-negotiable operational rules:

### Rule 1: The Dislocation Filter Gate (No Trading in Quiescent Chop)
- **Constraint**: Never trigger on-chain preflight simulation or contract execution during resting equilibrium unless:
  $$\Delta_{\text{dislocation}} \ge \text{Cumulative Fee Hurdle} + 5.0\text{ bps}$$
- **Example**:
  - For `wstETH` (Fee hurdle = 16.5 bps): Dislocation must be $\ge 21.5\text{ bps}$.
  - For `GMX` (Fee hurdle = 63.0 bps): Dislocation must be $\ge 68.0\text{ bps}$.
  - For `PENDLE` (Fee hurdle = 75.0 bps): Dislocation must be $\ge 80.0\text{ bps}$.
- If $\Delta_{\text{dislocation}} < \text{Hurdle}$, log the quiescent observation to telemetry and remain idle.

### Rule 2: Closed-Form Convex Sizing Optimization
- **Constraint**: Agents must not test arbitrary hardcoded borrow amounts ($100k, $50k).
- **Execution**: The agent computes the closed-form optimal borrow:
  $$\Delta x^* = \arg\max_{\Delta x} \left[ \Delta x \cdot (\Delta_{\text{spread}} - F) - \frac{\Delta x^2}{2 \cdot L \cdot \sqrt{P}} \right]$$
  If $\Delta x^* < \$25$, the pool depth cannot sustain the fee hurdle; the trade is discarded.

### Rule 3: The 5:1 Profit-to-Gas Expectancy Ratio
- **Constraint**: Sequencer transaction broadcast is strictly prohibited unless:
  $$\text{Expectancy Ratio} = \frac{\text{Net Simulated Profit (\USD)}}{\text{Estimated Gas Cost (\USD)}} \ge 5.0$$
- At a gas cost of $\$0.10$ USD (~150k gas at 0.02 Gwei + ETH = $2,500), the net profit must be $\ge \$0.50$ (and $\ge \$1.00$ per user invariant).

---

## 3. Production Architecture of the Statistical Engine

Below is the concrete TypeScript statistical expectancy engine designed for the `scripts/` runtime:

```typescript
// scripts/flashloan-statistical-expectancy-engine.ts
import { createPublicClient, http, parseUnits, formatUnits, getAddress } from 'viem';
import { arbitrum } from 'viem/chains';
import * as fs from 'fs';

interface DislocationObservation {
  setup: 'WHALE_WAKE' | 'PEGGED_TRIANGULAR' | 'LIQUIDATION_CASCADE' | 'ASYMMETRIC_SPLIT';
  targetToken: string;
  dislocationBps: number;
  feeHurdleBps: number;
  poolDepthUsd: number;
  gasPriceGwei: number;
}

export class StatisticalExpectancyEngine {
  private logPath = 'scripts/.scan-logs/statistical-telemetry.jsonl';

  public calculateOptimalSizing(obs: DislocationObservation): {
    optimalBorrowUsd: number;
    expectedNetProfitUsd: number;
    priceImpactBps: number;
    expectancyRatio: number;
    shouldExecute: boolean;
  } {
    const netSpreadBps = obs.dislocationBps - obs.feeHurdleBps;
    
    // Rule 1: No trading in chop
    if (netSpreadBps <= 0) {
      return { optimalBorrowUsd: 0, expectedNetProfitUsd: 0, priceImpactBps: 0, expectancyRatio: 0, shouldExecute: false };
    }

    // Liquidity scaling factor (empirical depth coefficient)
    // Price impact = (BorrowUsd / PoolDepthUsd) * 10,000 bps
    // Profit = BorrowUsd * (netSpreadBps - (BorrowUsd / PoolDepthUsd) * 10,000) / 10,000
    // dProfit/dBorrow = netSpreadBps/10,000 - 2 * BorrowUsd / (PoolDepthUsd) = 0
    const optimalBorrowUsd = (netSpreadBps * obs.poolDepthUsd) / 20000;
    
    const priceImpactBps = (optimalBorrowUsd / obs.poolDepthUsd) * 10000;
    const netMarginBps = netSpreadBps - priceImpactBps;
    const expectedNetProfitUsd = (optimalBorrowUsd * netMarginBps) / 10000;

    const estimatedGasUsd = (150000n * parseUnits(obs.gasPriceGwei.toString(), 9) * 2500n) / 10n**18n;
    const gasUsd = Number(estimatedGasUsd) || 0.10;
    const expectancyRatio = expectedNetProfitUsd / gasUsd;

    // Rule 3: 5:1 Profit-to-Gas Ratio & Profit >= $1.00 USD
    const shouldExecute = expectedNetProfitUsd >= 1.0 && expectancyRatio >= 5.0 && priceImpactBps < 100;

    return {
      optimalBorrowUsd: Math.round(optimalBorrowUsd),
      expectedNetProfitUsd: Number(expectedNetProfitUsd.toFixed(2)),
      priceImpactBps: Number(priceImpactBps.toFixed(1)),
      expectancyRatio: Number(expectancyRatio.toFixed(1)),
      shouldExecute
    };
  }

  public logObservation(record: any): void {
    if (!fs.existsSync('scripts/.scan-logs')) {
      fs.mkdirSync('scripts/.scan-logs', { recursive: true });
    }
    fs.appendFileSync(this.logPath, JSON.stringify(record) + '\n');
  }
}
```
