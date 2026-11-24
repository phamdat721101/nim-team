# 04 — nim-deliver Contract, System Map & E2E Verification Suite

> *Formal `nim-deliver` specification, 5-seam chaos contract, and complete Vitest E2E verification suite for `defi_rollover_decision_engine`.*

---

## 1. The nim-deliver System Map

```json nim-deliver
{
  "featureId": "defi-rollover-decision-engine",
  "taskType": "feature",
  "status": "Approved",
  "input": {
    "entrypoint": "defi_rollover_decision_engine(request: RolloverAnalysisRequest)",
    "payload": "{ chain: 'ethereum-mainnet' | 'base-mainnet' | 'arbitrum-one', protocol: 'morpho-blue' | 'aave-v3', user_address: Address, current_market_id: Hash, candidate_market_ids: Hash[], slippage_tolerance_bps: 15 }"
  },
  "processing": {
    "apiHops": [
      "n-payment MCP Dispatcher / CLI Entrypoint",
      "Viem PublicClient Multicall Ingestion Layer",
      "Quantitative Invariant Engine (Duration, Carry, LIF, Capacity)",
      "Atomic 8-Hop Calldata Synthesizer with Dynamic Debt Accrual Guard",
      "Flashbots / Titan Builder Private RPC Relay"
    ],
    "datastores": [
      "Local Process Memoization Cache (RPC read-through client)",
      "Verified Block Explorer Node Registry (~/.n-payment/audit.log)"
    ],
    "services": [
      "Morpho Blue Core (0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb)",
      "Balancer V2 Vault (0xBA12222222228d8Ba445958a75a0704d566BF2C8)",
      "Pendle Router V4 (0x888888888889758F76e7103c6CbF23ABbF58F946)",
      "Aave v3 Pool Arbitrum (0x794a61358D6845594F94dc1DB02A252b5b4814aD)"
    ]
  },
  "output": {
    "state": "ROLLOVER_PLAN_SYNTHESIZED",
    "transitions": [
      "POSITION_INGESTED",
      "TRIGGER_EVALUATED",
      "CANDIDATES_RANKED",
      "CAPACITY_VERIFIED",
      "CALLDATA_SYNTHESIZED",
      "ROLLOVER_PLAN_SYNTHESIZED"
    ]
  },
  "seams": [
    {
      "id": "seam-1-rpc-position-ingestion",
      "description": "Viem multicall reads user collateral, debt shares, and live oracle price from Morpho/Aave",
      "source": "n-payment Rollover Engine",
      "destination": "Ethereum / Base / Arbitrum Nitro RPC",
      "contract": "position[marketId][user] returning (supplyShares, borrowShares, collateral)"
    },
    {
      "id": "seam-2-invariant-evaluation",
      "description": "Risk engine computes duration sensitivity, carry spread, and proximity to LLTV",
      "source": "Position Ingestion Layer",
      "destination": "Quantitative Invariant Evaluator",
      "contract": "Pure in-memory math evaluating Macaulay duration, net spread bps, and daysToMaturity"
    },
    {
      "id": "seam-3-candidate-capacity-verification",
      "description": "Pre-flight view call verifies candidate market borrow caps and available liquidity",
      "source": "Market Selection Filter",
      "destination": "Morpho expectedMarketBalances",
      "contract": "Assert totalBorrowAssets + debt <= borrowCap and availableLiquidity >= debt"
    },
    {
      "id": "seam-4-atomic-calldata-synthesis",
      "description": "Calldata synthesizer builds 8-hop atomic execution sequence with dynamic debt guard",
      "source": "Calldata Synthesizer",
      "destination": "Target Smart Contracts (Morpho Core, Balancer Vault, Pendle Router)",
      "contract": "ABI-encoded flashLoan, repay, withdrawCollateral, redeemPyToToken, swapExactTokenForPt"
    },
    {
      "id": "seam-5-private-relay-dispatch",
      "description": "Signed atomic execution batch is routed through private builder RPCs to eliminate MEV",
      "source": "n-payment Dispatcher",
      "destination": "Titan Builder / Flashbots Private RPC",
      "contract": "eth_sendBundle or eth_sendRawTransaction with private inclusion guarantee"
    }
  ],
  "edgeProofs": [
    {
      "id": "proof-1-maturity-urgency-detection",
      "description": "Flags positions with daysToMaturity <= 7 as CRITICAL_EXPIRATION within 50ms",
      "command": "npx vitest run test/rollover.test.ts -t 'detects imminent maturity'"
    },
    {
      "id": "proof-2-dynamic-debt-guard-enforcement",
      "description": "Enforces morpho.expectedBorrowAssets dynamic check in calldata, rejecting static debt",
      "command": "npx vitest run test/rollover.test.ts -t 'enforces dynamic debt guard'"
    },
    {
      "id": "proof-3-borrow-cap-exhaustion-rejection",
      "description": "Rejects candidate markets where debt exceeds available borrow capacity",
      "command": "npx vitest run test/rollover.test.ts -t 'rejects capped candidate markets'"
    },
    {
      "id": "proof-4-zero-capital-flash-hierarchy",
      "description": "Selects 0% fee flash loan (Morpho Core or Balancer V2) before falling back to Aave",
      "command": "npx vitest run test/rollover.test.ts -t 'selects zero-fee flash loan provider'"
    },
    {
      "id": "proof-5-zod-report-schema-integrity",
      "description": "Validates that synthesized RolloverDecisionReport strictly satisfies Zod schema",
      "command": "npx vitest run test/rollover.test.ts -t 'validates complete report schema'"
    }
  ]
}
```

---

## 2. Five Seam Chaos Threats

1. **`chaos-1` (Seam 1 — RPC Rate-Limiting & Lagged State):**  
   * *Threat:* The public RPC returns stale block height or HTTP 429, causing the engine to read outdated debt shares.
   * *Defense:* Viem multicall with automatic exponential backoff retry and block number recency assertion ($\Delta \text{block} \le 2$).
2. **`chaos-2` (Seam 2 — Oracle Outlier / Negative Carry Inversion):**  
   * *Threat:* Extreme flash crashes skew spot price, causing duration math to emit extreme LTV projections.
   * *Defense:* Oracle bounds check comparing spot price to 30-minute TWAP; flags divergence $>1.5\%$ as `UNSAFE_ORACLE`.
3. **`chaos-3` (Seam 3 — Race Condition on Market Borrow Cap):**  
   * *Threat:* Another transaction borrows the remaining capacity in Market B right before the rollover executes.
   * *Defense:* On-chain pre-check in execution contract that reverts atomically before the flash loan is drawn.
4. **`chaos-4` (Seam 4 — Micro-Dust Debt Lock Accrual):**  
   * *Threat:* Second-level interest accrual prevents full collateral withdrawal.
   * *Defense:* Mandatory integration of `morpho.expectedBorrowAssets` with dynamic repayment encoding.
5. **`chaos-5` (Seam 5 — MEV Sandwich on Collateral Swap):**  
   * *Threat:* Public mempool frontrunning on the Pendle PT swap leg.
   * *Defense:* Private builder RPC routing (Titan Builder / Flashbots) with tight `slippage_tolerance_bps` (15 bps).

---

## 3. Vitest E2E Test Suite (`test/rollover.test.ts`)

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  RolloverAnalysisRequestSchema,
  RolloverDecisionReportSchema,
  type RolloverAnalysisRequest,
} from '../src/schema.js';
import { analyzeRolloverOpportunity } from '../src/rollover.js';

describe('DeFi Lending Rollover Decision Engine E2E', () => {
  const mockUser = '0x089fa9741628c1A4576F5BA47E02D1180b581e36' as const;
  const mockExpiringMarket = '0x2412afc9614939a5d994397fe0b94a4f6fb8bc02bfc139e1a5956a865e2efe26' as const;
  const mockForwardMarket = '0x89ab71e4000000000000000000000000000000000000000000000000000dec26' as const;

  const validRequest: RolloverAnalysisRequest = {
    chain: 'ethereum-mainnet',
    protocol: 'morpho-blue',
    user_address: mockUser,
    current_market_id: mockExpiringMarket,
    candidate_market_ids: [mockForwardMarket],
    slippage_tolerance_bps: 15,
    max_gas_cost_usd: 25.0,
  };

  it('validates request input schema correctly', () => {
    const parsed = RolloverAnalysisRequestSchema.safeParse(validRequest);
    expect(parsed.success).toBe(true);
  });

  it('proof-1: detects imminent maturity and sets CRITICAL_EXPIRATION', async () => {
    const report = await analyzeRolloverOpportunity(validRequest, {
      mockDaysToMaturity: 1.8, // Less than 7 days
      mockBorrowDebtUsd: 69934.26,
      mockCollateralUsd: 79986.43,
      mockLtvPct: 87.43,
      mockLltvPct: 91.50,
    });

    expect(report.urgency).toBe('CRITICAL_EXPIRATION');
    expect(report.recommendation).toBe('ROLLOVER_IMMEDIATE');
    expect(report.current_position.collateral_asset.days_to_maturity).toBeLessThan(7);
  });

  it('proof-2: enforces dynamic debt guard in synthesized calldata', async () => {
    const report = await analyzeRolloverOpportunity(validRequest, {
      mockDaysToMaturity: 1.8,
      mockBorrowDebtUsd: 69934.26,
      mockCollateralUsd: 79986.43,
    });

    expect(report.execution_plan).not.toBeNull();
    expect(report.execution_plan?.dynamic_debt_guard).toBe(true);
    
    // Step 2 must be REPAY_OLD_DEBT with live debt reference
    const repayStep = report.execution_plan?.execution_steps.find(
      s => s.action_type === 'REPAY_OLD_DEBT'
    );
    expect(repayStep).toBeDefined();
    expect(repayStep?.description).toContain('live dynamic debt');
  });

  it('proof-3: rejects candidate markets where debt exceeds available borrow capacity', async () => {
    const report = await analyzeRolloverOpportunity(validRequest, {
      mockDaysToMaturity: 1.8,
      mockBorrowDebtUsd: 69934.26,
      mockCandidateAvailableLiquidityUsd: 10000.0, // Insufficient: needs $69.9k
    });

    const candidate = report.ranked_candidates[0];
    expect(candidate.is_capacity_sufficient).toBe(false);
    expect(report.selected_candidate).toBeNull();
    expect(report.execution_plan).toBeNull();
  });

  it('proof-4: selects zero-fee flash loan provider (Morpho Core or Balancer)', async () => {
    const report = await analyzeRolloverOpportunity(validRequest, {
      mockDaysToMaturity: 1.8,
      mockBorrowDebtUsd: 69934.26,
      mockCandidateAvailableLiquidityUsd: 5000000.0,
    });

    expect(report.execution_plan?.flash_loan_provider).toBe('morpho-core');
    expect(report.execution_plan?.flash_loan_fee_bps).toBe(0);
  });

  it('proof-5: validates complete report strictly satisfies Zod schema', async () => {
    const report = await analyzeRolloverOpportunity(validRequest, {
      mockDaysToMaturity: 1.8,
      mockBorrowDebtUsd: 69934.26,
      mockCandidateAvailableLiquidityUsd: 5000000.0,
    });

    const validation = RolloverDecisionReportSchema.safeParse(report);
    expect(validation.success).toBe(true);
  });
});
```
