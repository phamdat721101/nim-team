/**
 * Oracle-switch watcher for primary/backup wrapper oracles (event-time lane).
 *
 * Why: on 2026-11-14 about $559M of near-line Morpho debt (USDe/USDC on Base,
 * USDe/USDG on Robinhood) sat behind wrapper oracles whose primary is a fixed 1.0
 * price and whose backup is a market feed. When primary and backup deviate by more
 * than `deviationThreshold`, anyone can `challenge()`; after `challengeTimelockDuration`
 * the backup becomes current and every position reprices at once. The switch time
 * is public, so the race is "be ready at a known block", not "outbid an auction".
 *
 * This module only reads and plans. It never sends `challenge()`, `acceptChallenge()`
 * or liquidations; the executor does that behind an explicit owner-approved flag.
 */
import { type Address, type PublicClient, parseAbi } from 'viem';

const WRAPPER_ABI = parseAbi([
  'function price() view returns (uint256)',
  'function primaryPrice() view returns (uint256)',
  'function backupPrice() view returns (uint256)',
  'function getDeviation() view returns (uint256)',
  'function deviationThreshold() view returns (uint256)',
  'function isDeviant() view returns (bool)',
  'function isChallenged() view returns (bool)',
  'function canAcceptChallenge() view returns (bool)',
  'function challengeExpiresAt() view returns (uint256)',
  'function challengeTimelockDuration() view returns (uint256)',
]);

export interface WrappedPosition {
  borrower: Address;
  debtUsd: number;
  /** Current HF priced with the primary (current) oracle. */
  hf: number;
}

export type SwitchStage = 'calm' | 'deviant' | 'challenged' | 'switchable';

export interface SwitchPlan {
  oracle: Address;
  stage: SwitchStage;
  deviationPct: number;
  thresholdPct: number;
  /** backupPrice / primaryPrice: the multiplier every collateral value gets on a switch. */
  switchRatio: number;
  timelockSec: number;
  /** Unix seconds when acceptChallenge() becomes possible (0 if not challenged). */
  switchableAt: number;
  liquidatableAfterSwitch: WrappedPosition[];
  liquidatableDebtUsd: number;
  /** Price drop (vs primary) that would make the most fragile position liquidatable. */
  dropToFirstLiquidationPct: number;
}

async function read<T>(client: PublicClient, address: Address, functionName: string): Promise<T> {
  return client.readContract({ address, abi: WRAPPER_ABI, functionName: functionName as any }) as Promise<T>;
}

/** Pure part, exported for tests: which positions break at a given switch ratio. */
export function positionsBrokenBy(ratio: number, positions: WrappedPosition[]): WrappedPosition[] {
  // HF scales linearly with collateral price when the loan asset price is unchanged.
  return positions.filter(p => p.hf * ratio < 1).sort((a, b) => b.debtUsd - a.debtUsd);
}

export async function planOracleSwitch(
  client: PublicClient,
  oracle: Address,
  positions: WrappedPosition[],
): Promise<SwitchPlan> {
  const [primary, backup, deviation, threshold, deviant, challenged, canAccept, expiresAt, timelock] = await Promise.all([
    read<bigint>(client, oracle, 'primaryPrice'),
    read<bigint>(client, oracle, 'backupPrice'),
    read<bigint>(client, oracle, 'getDeviation'),
    read<bigint>(client, oracle, 'deviationThreshold'),
    read<boolean>(client, oracle, 'isDeviant'),
    read<boolean>(client, oracle, 'isChallenged'),
    read<boolean>(client, oracle, 'canAcceptChallenge'),
    read<bigint>(client, oracle, 'challengeExpiresAt'),
    read<bigint>(client, oracle, 'challengeTimelockDuration'),
  ]);

  const ratio = primary > 0n ? Number((backup * 1_000_000n) / primary) / 1_000_000 : 1;
  const stage: SwitchStage = canAccept ? 'switchable' : challenged ? 'challenged' : deviant ? 'deviant' : 'calm';
  const broken = positionsBrokenBy(ratio, positions);
  const minHf = positions.reduce((m, p) => Math.min(m, p.hf), Infinity);

  return {
    oracle,
    stage,
    deviationPct: Number(deviation) / 1e16,
    thresholdPct: Number(threshold) / 1e16,
    switchRatio: ratio,
    timelockSec: Number(timelock),
    switchableAt: Number(expiresAt),
    liquidatableAfterSwitch: broken,
    liquidatableDebtUsd: broken.reduce((s, p) => s + p.debtUsd, 0),
    dropToFirstLiquidationPct: Number.isFinite(minHf) ? Math.max(0, (1 - 1 / minHf) * 100) : NaN,
  };
}
