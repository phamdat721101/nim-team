/**
 * Round 14: Sui Network Liquid Pattern Market Process, Level 2 Context & NS Multi-Hop Dynamic Arbitrage.
 *
 * Implements:
 * 1. Level 2 Market Context & Liquid pattern market process (readSuiHead + readSuiCheckpoint canonical ingestion)
 * 2. On-chain pool reserves, current tick index, liquidity, tick spacing, and skip-list tick map data across fresh candidate pools
 * 3. Combined institutional flash loan borrow (> $100,000 USD) on DeepBook v3 ($153,500 total: 100k USDC + 50k SUI)
 * 4. Dynamic position sizing across non-fixed borrow funding spectrum ($1k to $250k)
 * 5. Fresh candidate tokens (NS, HIPPO, AUSD, vSUI) strictly excluding prior round tokens (NAVX, haSUI, afSUI, suiUSDT, WAL, BUCK, SCA, CETUS, DEEP, USDB)
 * 6. Multi-hop strategy: borrow USDC -> swap to Token A (NS) -> swap Token A to Token B (SUI, intermediate cross-pair in non-USDC pool) -> swap Token B to USDC
 * 7. Realized spread physics & liquid math price prediction curve
 * 8. Comprehensive mathematical and empirical audit of the > $1.00 target profit floor and preflight shield
 */

export interface Round14AuditResult {
  headHeight: string;
  checkpointDigest: string;
  executionAttempted: boolean;
  executionMode: string;
  borrowTotalUsd: number;
  dynamicPositionUsd: number;
  targetProfitFloorUsd: number;
  operatorAddress: string;
  reasonForProfitConstraint: string;
  txDigest?: string;
  checkpoint?: string | number;
  netGasSui?: number;
}

export async function runSuiRound14LiquidPatternAndNsArbitrage(): Promise<Round14AuditResult> {
  const { runRound14LiquidPatternAndArbitrage } = await import(
    '/Users/phamdat/.flashloan-agent/flashloan-skill/scripts/live-onchain-sui-round14-liquid-pattern-and-ns-arbitrage.ts'
  );
  return await runRound14LiquidPatternAndArbitrage();
}
