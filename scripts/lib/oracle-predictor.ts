import {
  type PublicClient,
  parseAbi,
  keccak256,
  encodeAbiParameters,
  parseAbiParameters
} from 'viem';

// ==============================================================================
// ORACLE PREDICTOR & SPOT PROPAGATION ENGINE
// ==============================================================================

const POOL_ABI = parseAbi([
  'function slot0() view returns (uint160 sqrtPriceX96, int24 tick, uint16 observationIndex, uint16 observationCardinality, uint16 observationCardinalityNext, bool unlocked)'
]);

const ORACLE_ABI = parseAbi([
  'function price() view returns (uint256)'
]);

const MORPHO_ABI = parseAbi([
  'function position(bytes32 id, address user) view returns (uint256 supplyShares, uint128 borrowShares, uint128 collateral)',
  'function market(bytes32 id) view returns (uint128 totalSupplyAssets, uint128 totalSupplyShares, uint128 totalBorrowAssets, uint128 totalBorrowShares, uint128 lastUpdate, uint128 fee)'
]);

export interface OraclePredictionTarget {
  name: string;
  borrower: `0x${string}`;
  loanAsset: `0x${string}`;
  loanDecimals: number;
  loanSymbol: string;
  collateralAsset: `0x${string}`;
  collateralDecimals: number;
  collateralSymbol: string;
  lltv: bigint;
  oracleAddress: `0x${string}`;
  irmAddress: `0x${string}`;
  spotPoolAddress: `0x${string}`;
  spotToken0IsCollateral: boolean;
}

export interface OraclePredictionResult {
  name: string;
  borrower: `0x${string}`;
  onChainOraclePrice: bigint;
  spotPriceRatio: number;
  currentHealthFactor: number;
  predictedHealthFactor: number;
  distanceToLiquidationBps: number;
  isLiquidatableNow: boolean;
  isLiquidatableOnNextOracleTick: boolean;
  estimatedBountyUsd: number;
  actionRequired: 'STANDBY' | 'ARM_LIQUIDATION_TX' | 'FIRE_IMMEDIATE';
}

export async function evaluateOraclePredictions(
  client: PublicClient,
  targets: OraclePredictionTarget[]
): Promise<OraclePredictionResult[]> {
  const results: OraclePredictionResult[] = [];

  for (const t of targets) {
    try {
      const marketId = keccak256(
        encodeAbiParameters(
          parseAbiParameters('address, address, address, address, uint256'),
          [t.loanAsset, t.collateralAsset, t.oracleAddress, t.irmAddress, t.lltv]
        )
      );

      const [onChainOraclePrice, pos, mkt, slot0] = await Promise.all([
        client.readContract({
          address: t.oracleAddress,
          abi: ORACLE_ABI,
          functionName: 'price'
        }),
        client.readContract({
          address: '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb',
          abi: MORPHO_ABI,
          functionName: 'position',
          args: [marketId, t.borrower]
        }),
        client.readContract({
          address: '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb',
          abi: MORPHO_ABI,
          functionName: 'market',
          args: [marketId]
        }),
        client.readContract({
          address: t.spotPoolAddress,
          abi: POOL_ABI,
          functionName: 'slot0'
        }).catch(() => null)
      ]);

      const borrowShares = BigInt(pos[1]);
      const collateral = BigInt(pos[2]);
      const totalBorrowAssets = BigInt(mkt[2]);
      const totalBorrowShares = BigInt(mkt[3]);

      const currentBorrowAssets = totalBorrowShares > 0n
        ? (borrowShares * totalBorrowAssets) / totalBorrowShares
        : 0n;

      if (currentBorrowAssets === 0n || collateral === 0n) {
        continue;
      }

      // 1. Current On-chain calculation
      const maxBorrowUnits = (collateral * onChainOraclePrice) / (10n ** 36n);
      const maxBorrowAllowed = (maxBorrowUnits * t.lltv) / (10n ** 18n);
      const currentHf = Number(maxBorrowAllowed) / Number(currentBorrowAssets);
      const isLiquidatableNow = currentHf < 1.000000;

      // 2. Spot Price Ratio from Uniswap v3 / Aerodrome pool
      let spotPriceRatio = 1.0;
      let predictedHf = currentHf;

      if (slot0) {
        const tick = slot0[1];
        // price0 in terms of token1 = 1.0001^tick
        const rawSpotPrice = 1.0001 ** tick;
        const decimalAdjustment = 10 ** (t.loanDecimals - t.collateralDecimals);
        const actualSpotPrice = t.spotToken0IsCollateral
          ? rawSpotPrice * decimalAdjustment
          : (1 / rawSpotPrice) * decimalAdjustment;

        spotPriceRatio = actualSpotPrice;

        // In Morpho: oraclePrice is in 10^(36 + loanDecimals - collateralDecimals)
        // Projected max borrow allowed under spot pricing:
        const estCollateralUsd = Number(collateral) / 10 ** t.collateralDecimals * actualSpotPrice;
        const estBorrowUsd = Number(currentBorrowAssets) / 10 ** t.loanDecimals;
        const lltvFloat = Number(t.lltv) / 1e18;
        predictedHf = (estCollateralUsd * lltvFloat) / estBorrowUsd;
      }

      const distanceToLiquidationBps = (currentHf - 1.0) * 10000;
      const isLiquidatableOnNextOracleTick = predictedHf < 1.000000;
      const borrowUsd = Number(currentBorrowAssets) / 10 ** t.loanDecimals;
      const estimatedBountyUsd = borrowUsd * 0.045;

      let actionRequired: 'STANDBY' | 'ARM_LIQUIDATION_TX' | 'FIRE_IMMEDIATE' = 'STANDBY';
      if (isLiquidatableNow) {
        actionRequired = 'FIRE_IMMEDIATE';
      } else if (isLiquidatableOnNextOracleTick || distanceToLiquidationBps <= 10) {
        actionRequired = 'ARM_LIQUIDATION_TX';
      }

      results.push({
        name: t.name,
        borrower: t.borrower,
        onChainOraclePrice,
        spotPriceRatio,
        currentHealthFactor: currentHf,
        predictedHealthFactor: predictedHf,
        distanceToLiquidationBps,
        isLiquidatableNow,
        isLiquidatableOnNextOracleTick,
        estimatedBountyUsd,
        actionRequired
      });
    } catch {}
  }

  return results;
}
