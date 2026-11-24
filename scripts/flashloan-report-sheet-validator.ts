/**
 * Flashloan Agent Operational Report Sheet Validator.
 *
 * Validates operational report sheets produced by autonomous flash loan agents
 * against required invariant fields, metrics, and risk limits.
 */

export interface AgentReportSheetData {
  roundId: string;
  chain: 'sui-mainnet' | 'arbitrum-one';
  timestamp: string;
  blockOrCheckpoint: string;
  flashloanProvider: string;
  borrowAmountUsd: number;
  borrowAssets: Array<{ asset: string; amount: string; feeBps: number }>;
  strategyType: 'SINGLE_ASSET' | 'DUAL_COMBINED' | 'DYNAMIC_PARTITIONED' | 'MULTI_SPLIT' | 'TRIANGULAR_CROSS_PAIR' | 'STANDALONE_DYNAMIC_PARTITIONED' | 'PURE_LST_CROSS';
  candidateCorridors: string[];
  hopCount: number;
  intermediateAssets: string[];
  crossPairNonUsdc: boolean;
  preflightShieldStatus: 'PASSED' | 'SHIELDED_ABORT_PREVENTED' | 'FAILED';
  executionStatus: 'SIMULATED' | 'SUCCESS_ONCHAIN' | 'REVERTED';
  grossSpreadBps: number;
  grossProfitUsd: number;
  netGasCostUsd: number;
  netProfitUsd: number;
  settlementAsset: string;
  treasuryPreserved: boolean;
  txDigestOrHash?: string;
  prepaymentCheckTxCount?: number;
  ethSwappedToUsdc?: number;
}

export interface ValidationResult {
  valid: boolean;
  roundId: string;
  errors: string[];
  warnings: string[];
}

export function validateAgentReportSheet(sheet: AgentReportSheetData): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!sheet.roundId || typeof sheet.roundId !== 'string') {
    errors.push('INVALID_ROUND_ID: roundId is required');
  }

  if (!['sui-mainnet', 'arbitrum-one'].includes(sheet.chain)) {
    errors.push('INVALID_CHAIN: chain must be sui-mainnet or arbitrum-one');
  }

  if (sheet.borrowAmountUsd <= 0) {
    errors.push('INVALID_BORROW_AMOUNT: borrowAmountUsd must be positive');
  }

  if (sheet.borrowAmountUsd > 100_000 && !['DUAL_COMBINED', 'DYNAMIC_PARTITIONED', 'MULTI_SPLIT', 'STANDALONE_DYNAMIC_PARTITIONED', 'TRIANGULAR_CROSS_PAIR'].includes(sheet.strategyType)) {
    warnings.push('HIGH_BORROW_FIXED_SIZING: Borrow sizes > $100k should use dynamic partitioning or combined sizing');
  }

  if (sheet.hopCount < 2 || sheet.hopCount > 6) {
    errors.push('INVALID_HOP_COUNT: Hop count must be between 2 and 6');
  }

  if (sheet.hopCount > 3 && !sheet.candidateCorridors.some(c => c.includes('PEGGED') || c.includes('STABLE'))) {
    warnings.push('HIGH_HOP_FEE_RISK: Hop count > 3 on unpegged volatile assets compounds fee drag');
  }

  if (sheet.executionStatus === 'SUCCESS_ONCHAIN' && !sheet.txDigestOrHash) {
    errors.push('MISSING_TX_DIGEST: On-chain success must include txDigestOrHash');
  }

  if (!sheet.treasuryPreserved) {
    errors.push('CAPITAL_IMPAIRMENT: Treasury preservation invariant violated');
  }

  if (sheet.prepaymentCheckTxCount !== undefined && sheet.prepaymentCheckTxCount > 0) {
    errors.push('UNAUTHORIZED_PREPAYMENT_TX: Prepayment check transactions strictly forbidden');
  }

  if (sheet.ethSwappedToUsdc !== undefined && sheet.ethSwappedToUsdc > 0) {
    errors.push('UNAUTHORIZED_ETH_SWAP: Converting ETH to USDC strictly forbidden');
  }

  return {
    valid: errors.length === 0,
    roundId: sheet.roundId,
    errors,
    warnings
  };
}
