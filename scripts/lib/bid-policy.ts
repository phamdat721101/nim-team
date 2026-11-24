/**
 * Bid policy for public liquidation races (Base priority-fee ordering).
 *
 * Why: the sentinel sends with the wallet's default priority fee and `minProfit: 0n`.
 * On Base, ordering inside a block follows priority fee, so a liquidation worth $X
 * should bid a share of X, and must never be sent at a loss.
 *
 * Pure functions, no I/O, no dependencies beyond bigint math.
 */

export interface BidInput {
  /** Expected gross profit of the liquidation, in native wei (ETH on Base/Arbitrum). */
  expectedProfitWei: bigint;
  /** Estimated gas units for the tx (from simulation or estimateGas). */
  gasUnits: bigint;
  /** Current base fee per gas, wei. */
  baseFeeWei: bigint;
  /** Share of expected profit to bid as priority fee, in bps (default 3000 = 30%). */
  shareBps?: number;
  /** Floor and cap for the priority fee per gas, wei. */
  minPriorityWei?: bigint;
  maxPriorityWei?: bigint;
  /** Minimum net profit to accept after all gas, wei (default 0 = break-even). */
  minNetWei?: bigint;
}

export interface BidDecision {
  viable: boolean;
  maxPriorityFeePerGas: bigint;
  maxFeePerGas: bigint;
  gasCostWei: bigint;
  netAfterGasWei: bigint;
  reason: string;
}

const BPS = 10_000n;

export function computePriorityBid(input: BidInput): BidDecision {
  const {
    expectedProfitWei,
    gasUnits,
    baseFeeWei,
    shareBps = 3000,
    minPriorityWei = 1_000_000n,          // 0.001 gwei
    maxPriorityWei = 2_000_000_000_000n,  // 2,000 gwei safety cap
    minNetWei = 0n,
  } = input;

  if (gasUnits <= 0n) {
    return { viable: false, maxPriorityFeePerGas: 0n, maxFeePerGas: 0n, gasCostWei: 0n, netAfterGasWei: 0n, reason: 'gasUnits must be > 0' };
  }
  if (shareBps < 0 || shareBps > 9_500) {
    return { viable: false, maxPriorityFeePerGas: 0n, maxFeePerGas: 0n, gasCostWei: 0n, netAfterGasWei: 0n, reason: 'shareBps out of range (0-9500)' };
  }

  const baseCost = baseFeeWei * gasUnits;
  const budget = expectedProfitWei - baseCost;
  if (budget <= 0n) {
    return { viable: false, maxPriorityFeePerGas: 0n, maxFeePerGas: baseFeeWei, gasCostWei: baseCost, netAfterGasWei: budget, reason: 'profit does not cover base fee' };
  }

  let priority = (budget * BigInt(shareBps)) / BPS / gasUnits;
  if (priority < minPriorityWei) priority = minPriorityWei;
  if (priority > maxPriorityWei) priority = maxPriorityWei;

  const gasCost = (baseFeeWei + priority) * gasUnits;
  const net = expectedProfitWei - gasCost;
  const viable = net > minNetWei;
  return {
    viable,
    maxPriorityFeePerGas: priority,
    // 2x base fee headroom so a base-fee bump between simulate and send doesn't stall the tx.
    maxFeePerGas: baseFeeWei * 2n + priority,
    gasCostWei: gasCost,
    netAfterGasWei: net,
    reason: viable ? 'ok' : 'net after gas below minimum',
  };
}

/**
 * On-chain profit floor for the executor's `minProfit` (loan-token units).
 * Keep a safety share of the simulated profit so a price move between simulate
 * and inclusion reverts instead of losing money.
 */
export function minProfitFloor(simulatedProfitLoanUnits: bigint, keepBps = 5000): bigint {
  if (simulatedProfitLoanUnits <= 0n) return 0n;
  if (keepBps <= 0) return 0n;
  if (keepBps >= 10_000) return simulatedProfitLoanUnits;
  return (simulatedProfitLoanUnits * BigInt(keepBps)) / BPS;
}
