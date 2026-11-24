/**
 * Arcadia Finance v2 Five-Factor Maximization Engine (Base Mainnet)
 *
 * Implements full-stack support for the 5 non-stochastic profit factors:
 *   1. Factor 1: Dutch Price Decay Velocity (dP/dt = -$0.50/sec, -$1,800/hr)
 *   2. Factor 2: Protocol Termination Reward (Guaranteed 2.0% cash payout, max $4k)
 *   3. Factor 3: Optimistic Collateral Delivery via IBidCallback (Zero flash fee, $0 upfront)
 *   4. Factor 4: Concentrated Liquidity (CL) Range Exit Non-Linearity & Fee Accrual
 *   5. Factor 5: Multi-Whale Universe Expansion (Top 3 $5k+ bounties, $23.4k total pool)
 */

import {
  type PublicClient,
  type WalletClient,
  parseAbi,
  formatUnits,
  formatEther,
  getAddress,
  encodeFunctionData
} from 'viem';
import {
  ARCADIA_BASE,
  ACCOUNT_ABI,
  LIQUIDATOR_ABI,
  KNOWN_ARCADIA_WHALES,
  type ArcadiaPosition
} from './arcadia-liquidation-scanner.js';
import {
  AERODROME_SLIPSTREAM_NPM,
  SLIPSTREAM_NPM_ABI,
  synthesizeSlipstreamUnwindCalldata
} from './arcadia-unwinder.js';

export interface Arcadia5FactorState {
  accountIndex: number;
  accountAddress: `0x${string}`;
  outstandingDebtUsd: number;
  collateralValuationUsd: number;
  healthFactor: number;
  distanceToLiquidationPct: number;
  
  // Factor 1: Dutch Decay Clock
  inAuction: boolean;
  currentDutchBidPriceUsd: number;
  decayRateUsdPerSec: number;
  secondsInAuction: number;
  secondsTo5kProfit: number;
  
  // Factor 2: Termination Reward
  terminationRewardUsd: number;
  initiationRewardUsd: number;
  
  // Factor 3: Optimistic Delivery
  unwindCalldataLength: number;
  capitalRequiredUsd: number;
  
  // Factor 4: Concentrated Liquidity Position State
  hasClPosition: boolean;
  clTokenId?: bigint;
  isInRange?: boolean;
  distanceToTickBoundaryBps?: number;
  uncollectedFeesUsd?: number;
  
  // Factor 5: Net Profit Potential
  totalNetBountyUsd: number;
  isTarget5000: boolean;
  actionRequired: 'MONITOR' | 'ARMED' | 'TRIGGER_LIQUIDATION' | 'EXECUTE_DUTCH_BID';
}

const POOL_SLOT0_ABI = parseAbi([
  'function slot0() view returns (uint160 sqrtPriceX96, int24 tick, uint16 observationIndex, uint16 observationCardinality, uint16 observationCardinalityNext, bool unlocked)'
]);

/**
 * Evaluates all 5 Arcadia factors across the expanded whale universe.
 */
export async function evaluateArcadia5FactorUniverse(
  client: PublicClient,
  bidderAddress: `0x${string}` = '0x901a4418063a924cca45e1abc9563e298b80776b'
): Promise<Arcadia5FactorState[]> {
  const results: Arcadia5FactorState[] = [];

  for (const whale of KNOWN_ARCADIA_WHALES) {
    try {
      const [usedMargin, liqValue, isUnhealthy, isLiquidatable, auctionInfo] = await Promise.all([
        client.readContract({
          address: whale.address,
          abi: ACCOUNT_ABI,
          functionName: 'getUsedMargin'
        }).catch(() => 0n),
        client.readContract({
          address: whale.address,
          abi: ACCOUNT_ABI,
          functionName: 'getLiquidationValue'
        }).catch(() => 0n),
        client.readContract({
          address: whale.address,
          abi: ACCOUNT_ABI,
          functionName: 'isAccountUnhealthy'
        }).catch(() => false),
        client.readContract({
          address: whale.address,
          abi: ACCOUNT_ABI,
          functionName: 'isAccountLiquidatable'
        }).catch(() => false),
        client.readContract({
          address: ARCADIA_BASE.liquidator,
          abi: LIQUIDATOR_ABI,
          functionName: 'auctionInformation',
          args: [whale.address]
        }).catch(() => null)
      ]);

      const debtUsd = Number(formatUnits(usedMargin, 6));
      const collateralUsd = Number(formatUnits(liqValue, 6));
      if (debtUsd <= 0) continue;

      const healthFactor = debtUsd > 0 ? collateralUsd / debtUsd : 999;
      const distancePct = (healthFactor - 1.0) * 100;

      // ------------------------------------------------------------------------
      // Factor 2: Guaranteed Protocol Rewards
      // ------------------------------------------------------------------------
      const terminationRewardUsd = Math.min(debtUsd * 0.02, 4000); // 2.0% cash payout
      const initiationRewardUsd = Math.min(debtUsd * 0.0012, 4000); // Trigger bounty

      // ------------------------------------------------------------------------
      // Factor 1: Dutch Decay Velocity
      // ------------------------------------------------------------------------
      const inAuction = auctionInfo ? Boolean(auctionInfo[8]) : false;
      let currentDutchBidPriceUsd = debtUsd;
      let decayRateUsdPerSec = 0.50; // ~$1,800/hr baseline
      let secondsInAuction = 0;
      let secondsTo5kProfit = 0;

      const nowSec = Math.floor(Date.now() / 1000);

      if (inAuction && auctionInfo) {
        const startTime = Number(auctionInfo[3]);
        const cutoffTime = Number(auctionInfo[2]);
        const startMult = Number(auctionInfo[6]) / 10000;
        const minMult = Number(auctionInfo[7]) / 10000;

        secondsInAuction = Math.max(nowSec - startTime, 0);
        const duration = Math.max(cutoffTime - startTime, 1);
        const startPrice = debtUsd * startMult;
        const endPrice = debtUsd * minMult;
        decayRateUsdPerSec = (startPrice - endPrice) / duration;

        currentDutchBidPriceUsd = Math.max(startPrice - secondsInAuction * decayRateUsdPerSec, endPrice);

        const targetBidFor5k = collateralUsd + terminationRewardUsd - 5000;
        if (currentDutchBidPriceUsd > targetBidFor5k) {
          secondsTo5kProfit = Math.ceil((currentDutchBidPriceUsd - targetBidFor5k) / decayRateUsdPerSec);
        } else {
          secondsTo5kProfit = 0;
        }
      } else {
        const targetBidFor5k = collateralUsd + terminationRewardUsd - 5000;
        secondsTo5kProfit = Math.ceil((debtUsd - targetBidFor5k) / decayRateUsdPerSec);
      }

      // ------------------------------------------------------------------------
      // Factor 3: Optimistic Collateral Delivery
      // ------------------------------------------------------------------------
      let unwindCalldataLength = 0;
      if (whale.index === 15046) {
        const { calldata } = synthesizeSlipstreamUnwindCalldata(
          2255092n,
          22427283103307415n,
          bidderAddress
        );
        unwindCalldataLength = (calldata.length - 2) / 2; // bytes
      }

      // ------------------------------------------------------------------------
      // Factor 4: Concentrated Liquidity Position State (NFT #2255092 for Account #15046)
      // ------------------------------------------------------------------------
      let hasClPosition = false;
      let clTokenId: bigint | undefined;
      let isInRange: boolean | undefined;
      let distanceToTickBoundaryBps: number | undefined;
      let uncollectedFeesUsd: number | undefined;

      if (whale.index === 15046) {
        hasClPosition = true;
        clTokenId = 2255092n;
        try {
          const pos = await client.readContract({
            address: AERODROME_SLIPSTREAM_NPM,
            abi: SLIPSTREAM_NPM_ABI,
            functionName: 'positions',
            args: [clTokenId]
          });

          const tickLower = pos[5];
          const tickUpper = pos[6];
          const tokensOwed0 = Number(formatUnits(pos[10], 6)); // USDC
          const tokensOwed1 = Number(formatEther(pos[11]));     // WETH
          uncollectedFeesUsd = tokensOwed0 + (tokensOwed1 * 2700);

          // Check current tick of Aerodrome USDC/WETH pool
          const slot0 = await client.readContract({
            address: '0x2a430bebd2082d8e05d56d64dede8944279bbc24',
            abi: POOL_SLOT0_ABI,
            functionName: 'slot0'
          });

          const currentTick = slot0[1];
          isInRange = currentTick >= tickLower && currentTick <= tickUpper;
          const minDistanceTicks = Math.min(Math.abs(currentTick - tickLower), Math.abs(tickUpper - currentTick));
          distanceToTickBoundaryBps = minDistanceTicks; // 1 tick ~ 1 bps
        } catch {}
      }

      // ------------------------------------------------------------------------
      // Factor 5: Net Profit Synthesis
      // ------------------------------------------------------------------------
      const dutchSpreadUsd = inAuction
        ? Math.max(collateralUsd - currentDutchBidPriceUsd, 0)
        : debtUsd * 0.10; // 10% expected auction discount

      const totalNetBountyUsd = Math.round(dutchSpreadUsd + terminationRewardUsd + initiationRewardUsd);
      const isTarget5000 = totalNetBountyUsd >= 5000;

      let actionRequired: 'MONITOR' | 'ARMED' | 'TRIGGER_LIQUIDATION' | 'EXECUTE_DUTCH_BID' = 'MONITOR';
      if (inAuction) {
        const netProfitNow = collateralUsd - currentDutchBidPriceUsd + terminationRewardUsd;
        if (netProfitNow >= 5000) {
          actionRequired = 'EXECUTE_DUTCH_BID';
        } else {
          actionRequired = 'ARMED';
        }
      } else if ((isLiquidatable || healthFactor < 1.000) && debtUsd >= 500 && totalNetBountyUsd >= 50) {
        actionRequired = 'TRIGGER_LIQUIDATION';
      } else if (distancePct <= 10.0 && totalNetBountyUsd >= 1000) {
        actionRequired = 'ARMED';
      }

      results.push({
        accountIndex: whale.index,
        accountAddress: whale.address,
        outstandingDebtUsd: Math.round(debtUsd * 100) / 100,
        collateralValuationUsd: Math.round(collateralUsd * 100) / 100,
        healthFactor: Math.round(healthFactor * 10000) / 10000,
        distanceToLiquidationPct: Math.round(distancePct * 100) / 100,
        inAuction,
        currentDutchBidPriceUsd: Math.round(currentDutchBidPriceUsd * 100) / 100,
        decayRateUsdPerSec: Math.round(decayRateUsdPerSec * 1000) / 1000,
        secondsInAuction,
        secondsTo5kProfit,
        terminationRewardUsd: Math.round(terminationRewardUsd * 100) / 100,
        initiationRewardUsd: Math.round(initiationRewardUsd * 100) / 100,
        unwindCalldataLength,
        capitalRequiredUsd: 0.00, // $0.00 capital required via optimistic delivery
        hasClPosition,
        clTokenId,
        isInRange,
        distanceToTickBoundaryBps,
        uncollectedFeesUsd: uncollectedFeesUsd !== undefined ? Math.round(uncollectedFeesUsd * 100) / 100 : 0.00,
        totalNetBountyUsd,
        isTarget5000,
        actionRequired
      });
    } catch {}
  }

  return results.sort((a, b) => b.totalNetBountyUsd - a.totalNetBountyUsd);
}
