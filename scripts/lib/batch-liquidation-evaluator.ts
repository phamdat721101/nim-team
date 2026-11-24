/**
 * BATCH LIQUIDATION EVALUATOR & SVR BID CALCULATOR
 *
 * Implements:
 *   1. Multi-borrower grouping by marketId for small positions ($50 - $2,500).
 *   2. Chainlink SVR 80/20 surplus auction bidding calculation (docs/svr-prd.md).
 *   3. Aggregated flashloan sizing and DEX swap cost amortization.
 *   4. Base Denim sub-block execution planning (< 200ms).
 */

import { parseEther, type Address } from 'viem';
import { MonitoredBorrower } from './shadow-ledger.js';

export interface BatchCandidate {
  marketId: `0x${string}`;
  chainId: number;
  chainName: string;
  collateralToken: `0x${string}`;
  collateralSymbol: string;
  loanToken: `0x${string}`;
  loanSymbol: string;
  oracleAddress: `0x${string}`;
  oracleClass: 'svr' | 'push' | 'fixed' | 'exchange-rate' | 'custom';
  targets: Array<{
    userAddress: `0x${string}`;
    debtUsd: number;
    collateralUsd: number;
    hf: number;
    repaidShares?: bigint;
    seizedAssets?: bigint;
  }>;
  totalDebtUsd: number;
  totalCollateralUsd: number;
  grossBonusUsd: number;
  estimatedDexCostUsd: number;
  l2GasCostUsd: number;
  surplusUsd: number;
  builderBidWei: bigint;
  builderBidUsd: number;
  netTakeHomeProfitUsd: number;
  isSvrPrivateAuction: boolean;
}

export function computeBonusRateForLltv(lltvBigIntStr: string): number {
  try {
    const lltvNum = Number(BigInt(lltvBigIntStr)) / 1e18;
    const lif = Math.min(1.15, 1 / (0.3 * lltvNum + 0.7));
    return Math.max(0.02, lif - 1.0);
  } catch {
    return 0.05; // Fallback to standard 5% bonus
  }
}

/**
 * Scans a list of borrowers, groups near-insolvent retail positions by marketId,
 * and compiles batch liquidation candidates.
 */
export function evaluateBatchOpportunities(
  borrowers: MonitoredBorrower[],
  oracleClassLookup: (oracleAddr: string) => 'svr' | 'push' | 'fixed' | 'exchange-rate' | 'custom' = () => 'push',
  options: {
    maxHfThreshold?: number;
    minPositionDebtUsd?: number;
    maxPositionDebtUsd?: number;
    minBatchSurplusUsd?: number;
    ethPriceUsd?: number;
  } = {}
): BatchCandidate[] {
  const maxHf = options.maxHfThreshold ?? 1.0025; // 25 bps buffer
  const minDebt = options.minPositionDebtUsd ?? 20.0;
  const maxDebt = options.maxPositionDebtUsd ?? 5000.0;
  const minSurplus = options.minBatchSurplusUsd ?? 1.0;
  const ethPrice = options.ethPriceUsd ?? 1886.0;

  // 1. Group eligible borrowers by marketId
  const marketMap = new Map<string, MonitoredBorrower[]>();
  for (const b of borrowers) {
    if (b.lastUpdatedHf <= maxHf && b.lastDebtUsd >= minDebt && b.lastDebtUsd <= maxDebt) {
      const list = marketMap.get(b.marketId) || [];
      list.push(b);
      marketMap.set(b.marketId, list);
    }
  }

  const results: BatchCandidate[] = [];

  // 2. Evaluate each market cluster
  for (const [marketId, cluster] of marketMap.entries()) {
    if (cluster.length === 0) continue;

    const rep = cluster[0];
    const totalDebtUsd = cluster.reduce((sum, b) => sum + (b.lastDebtUsd || 0), 0);
    const totalCollateralUsd = cluster.reduce((sum, b) => sum + (b.lastCollateralUsd || 0), 0);

    const bonusRate = computeBonusRateForLltv(rep.lltv);
    const grossBonusUsd = totalDebtUsd * bonusRate;

    // Fixed swap fee + slippage (0.10% total on Aero Slipstream)
    const estimatedDexCostUsd = totalDebtUsd * 0.0010 + 0.10;
    // Base L2 gas: single batch multicall execution (~0.000018 ETH = ~$0.034)
    const l2GasCostUsd = 0.034;

    const surplusUsd = grossBonusUsd - estimatedDexCostUsd - l2GasCostUsd;
    if (surplusUsd < minSurplus) continue;

    const oracleKind = oracleClassLookup(rep.oracleAddress);
    const isSvr = oracleKind === 'svr';

    // In SVR auction: bid 80% to block.coinbase, retain 20%
    // In Open Lane (Denim 200ms): retain 90%, bid 10% priority fee
    const bidFraction = isSvr ? 0.80 : 0.15;
    const builderBidUsd = surplusUsd * bidFraction;
    const netTakeHomeProfitUsd = surplusUsd - builderBidUsd;

    const builderBidEth = builderBidUsd / ethPrice;
    const builderBidWei = parseEther(builderBidEth.toFixed(18));

    results.push({
      marketId: marketId as `0x${string}`,
      chainId: rep.chainId,
      chainName: rep.chainName,
      collateralToken: rep.collateralToken,
      collateralSymbol: rep.collateralSymbol,
      loanToken: rep.loanToken,
      loanSymbol: rep.loanSymbol,
      oracleAddress: rep.oracleAddress,
      oracleClass: oracleKind,
      targets: cluster.map(b => ({
        userAddress: b.userAddress,
        debtUsd: b.lastDebtUsd,
        collateralUsd: b.lastCollateralUsd,
        hf: b.lastUpdatedHf
      })),
      totalDebtUsd,
      totalCollateralUsd,
      grossBonusUsd,
      estimatedDexCostUsd,
      l2GasCostUsd,
      surplusUsd,
      builderBidWei,
      builderBidUsd,
      netTakeHomeProfitUsd,
      isSvrPrivateAuction: isSvr
    });
  }

  // Sort by net take-home profit descending
  return results.sort((a, b) => b.netTakeHomeProfitUsd - a.netTakeHomeProfitUsd);
}
