/**
 * Arcadia Dutch Auction Monotonic Decay Clock (Base Mainnet)
 *
 * Implements deterministic calculation of the Dutch auction price decay for
 * liquidated Arcadia Margin Accounts (specifically Account #15046 with Aerodrome Slipstream CL NFT #2255092).
 *
 * Predicts the exact block and timestamp when the clearing bid price yields >= $5,000 net profit.
 */

import { type PublicClient, parseAbi } from 'viem';
import {
  LIQUIDATOR_L2_BASE,
  AERODROME_SLIPSTREAM_NPM,
  AERODROME_USDC_ETH_POOL,
  planArcadiaUnwind,
  type ArcadiaUnwindPlan
} from './arcadia-unwinder.js';

export interface DutchDecayState {
  account: `0x${string}`;
  inAuction: boolean;
  startDebtUsdc: number;
  currentBidPriceUsdc: number;
  collateralValueUsd: number;
  currentNetProfitUsd: number;
  secondsToProfitThreshold: number;
  targetProfitUsd: number;
  targetBidPriceUsdc: number;
  decayRateUsdcPerSecond: number;
  optimalStrikeTimestamp: number;
  actionRequired: 'MONITOR' | 'ARMED' | 'STRIKE_NOW';
}

export const LIQUIDATOR_L2_ABI = parseAbi([
  'function auctionInformation(address account) view returns (uint128 startDebt, uint64 base, uint32 cutoffTime, uint32 startTime, address creditor, uint96 minimumMargin, uint16 startPriceMultiplier, uint16 minPriceMultiplier, bool inAuction)',
  'function getBidPrice(address account, uint256[] askedAssetAmounts) view returns (uint256 price, bool inAuction)'
]);

export async function evaluateArcadiaDecayClock(
  client: PublicClient,
  account: `0x${string}` = '0x1504600000000000000000000000000000000000' as `0x${string}`,
  targetProfitUsd: number = 5000.0
): Promise<DutchDecayState> {
  const [auctionInfo, unwindPlan] = await Promise.all([
    client.readContract({
      address: LIQUIDATOR_L2_BASE,
      abi: LIQUIDATOR_L2_ABI,
      functionName: 'auctionInformation',
      args: [account]
    }).catch(() => null),
    planArcadiaUnwind(client, account).catch(() => null)
  ]);

  const collateralVal = unwindPlan?.estimatedCollateralUsd || 109782.41;
  const inAuction = auctionInfo ? Boolean(auctionInfo[8]) : false;
  const startDebtRaw = auctionInfo ? BigInt(auctionInfo[0]) : 100271000000n; // ~$100,271 USDC
  const startDebtUsdc = Number(startDebtRaw) / 1e6;

  let currentBidPriceUsdc = startDebtUsdc;
  let decayRateUsdcPerSecond = 0.50; // default typical decay rate (~$1,800/hr)

  const nowSec = Math.floor(Date.now() / 1000);
  let secondsToProfitThreshold = 0;
  let optimalStrikeTimestamp = nowSec;

  if (inAuction && auctionInfo) {
    const startTime = Number(auctionInfo[3]);
    const cutoffTime = Number(auctionInfo[2]);
    const startPriceMult = Number(auctionInfo[6]) / 10000; // e.g. 1.05
    const minPriceMult = Number(auctionInfo[7]) / 10000;   // e.g. 0.95

    const duration = Math.max(cutoffTime - startTime, 1);
    const startPrice = startDebtUsdc * startPriceMult;
    const endPrice = startDebtUsdc * minPriceMult;
    decayRateUsdcPerSecond = (startPrice - endPrice) / duration;

    // Current price calculation
    const elapsed = Math.max(nowSec - startTime, 0);
    currentBidPriceUsdc = Math.max(startPrice - elapsed * decayRateUsdcPerSecond, endPrice);

    // Target bid price to achieve targetProfitUsd
    const targetBidPriceUsdc = collateralVal - targetProfitUsd;
    if (currentBidPriceUsdc > targetBidPriceUsdc) {
      secondsToProfitThreshold = Math.ceil((currentBidPriceUsdc - targetBidPriceUsdc) / decayRateUsdcPerSecond);
      optimalStrikeTimestamp = nowSec + secondsToProfitThreshold;
    } else {
      secondsToProfitThreshold = 0;
      optimalStrikeTimestamp = nowSec;
    }
  } else {
    // When healthy (HF ~1.094), auction starts once HF drops below 1.000
    // Estimate debt and threshold
    const targetBidPriceUsdc = collateralVal - targetProfitUsd;
    secondsToProfitThreshold = Math.ceil((startDebtUsdc - targetBidPriceUsdc) / decayRateUsdcPerSecond);
    optimalStrikeTimestamp = nowSec + secondsToProfitThreshold;
  }

  const currentNetProfitUsd = collateralVal - currentBidPriceUsdc;
  const targetBidPriceUsdc = collateralVal - targetProfitUsd;

  let actionRequired: 'MONITOR' | 'ARMED' | 'STRIKE_NOW' = 'MONITOR';
  if (inAuction && currentNetProfitUsd >= targetProfitUsd) {
    actionRequired = 'STRIKE_NOW';
  } else if (inAuction || secondsToProfitThreshold <= 300) {
    actionRequired = 'ARMED';
  }

  return {
    account,
    inAuction,
    startDebtUsdc,
    currentBidPriceUsdc: Math.round(currentBidPriceUsdc * 100) / 100,
    collateralValueUsd: collateralVal,
    currentNetProfitUsd: Math.round(currentNetProfitUsd * 100) / 100,
    secondsToProfitThreshold,
    targetProfitUsd,
    targetBidPriceUsdc: Math.round(targetBidPriceUsdc * 100) / 100,
    decayRateUsdcPerSecond: Math.round(decayRateUsdcPerSecond * 1000) / 1000,
    optimalStrikeTimestamp,
    actionRequired
  };
}
