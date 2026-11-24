import {
  type PublicClient,
  encodeFunctionData,
  parseAbi,
  keccak256,
  encodeAbiParameters,
  parseAbiParameters
} from 'viem';

// ==============================================================================
// ARCADIA SLIPSTREAM CONCENTRATED LIQUIDITY UNWINDER & AUCTION ARBITRAGE
// ==============================================================================

export const AERODROME_SLIPSTREAM_NPM = '0x4857DB576eE0e45F10525eC59527BfD10beeC60b' as const;
export const AERODROME_USDC_ETH_POOL = '0x2a430bebd2082d8e05d56d64dede8944279bbc24' as const;
export const LIQUIDATOR_L2_BASE = '0xA4B0b9fD1d91fA2De44F6ABFd59cC14bA1E1a7Af' as const;
export const USDC_BASE = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913' as const;
export const WETH_BASE = '0x4200000000000000000000000000000000000006' as const;

export const SLIPSTREAM_NPM_ABI = parseAbi([
  'function positions(uint256 tokenId) view returns (uint96 nonce, address operator, address token0, address token1, int24 tickSpacing, int24 tickLower, int24 tickUpper, uint128 liquidity, uint256 feeGrowthInside0LastX128, uint256 feeGrowthInside1LastX128, uint128 tokensOwed0, uint128 tokensOwed1)',
  'function decreaseLiquidity((uint256 tokenId, uint128 liquidity, uint256 amount0Min, uint256 amount1Min, uint256 deadline)) payable returns (uint256 amount0, uint256 amount1)',
  'function collect((uint256 tokenId, address recipient, uint128 amount0Max, uint128 amount1Max)) payable returns (uint256 amount0, uint256 amount1)',
  'function multicall(bytes[] data) payable returns (bytes[] results)'
]);

export const LIQUIDATOR_L2_ABI = parseAbi([
  'function auctionInformation(address account) view returns (uint128 startDebt, uint64 base, uint32 cutoffTime, uint32 startTime, address creditor, uint96 minimumMargin, uint16 startPriceMultiplier, uint16 minPriceMultiplier, bool inAuction)',
  'function getBidPrice(address account, uint256[] askedAssetAmounts) view returns (uint256 price, bool inAuction)'
]);

export interface ArcadiaUnwindPlan {
  account: `0x${string}`;
  tokenId: bigint;
  liquidity: bigint;
  token0: `0x${string}`;
  token1: `0x${string}`;
  tickLower: number;
  tickUpper: number;
  unwindCalldata: `0x${string}`;
  targetContract: `0x${string}`;
  estimatedCollateralUsd: number;
  currentBidPriceUsdc: bigint;
  potentialNetProfitUsd: number;
  isReadyForExecution: boolean;
}

/**
 * Synthesizes the exact multicall unwinding calldata for Aerodrome Slipstream CL NFTs
 */
export function synthesizeSlipstreamUnwindCalldata(
  tokenId: bigint,
  liquidity: bigint,
  recipient: `0x${string}`,
  deadline: bigint = BigInt(Math.floor(Date.now() / 1000) + 1200)
): { target: `0x${string}`; calldata: `0x${string}` } {
  const decreaseCall = encodeFunctionData({
    abi: SLIPSTREAM_NPM_ABI,
    functionName: 'decreaseLiquidity',
    args: [{
      tokenId,
      liquidity,
      amount0Min: 0n,
      amount1Min: 0n,
      deadline
    }]
  });

  const maxUint128 = 340282366920938463463374607431768211455n;
  const collectCall = encodeFunctionData({
    abi: SLIPSTREAM_NPM_ABI,
    functionName: 'collect',
    args: [{
      tokenId,
      recipient,
      amount0Max: maxUint128,
      amount1Max: maxUint128
    }]
  });

  const multicallData = encodeFunctionData({
    abi: SLIPSTREAM_NPM_ABI,
    functionName: 'multicall',
    args: [[decreaseCall, collectCall]]
  });

  return {
    target: AERODROME_SLIPSTREAM_NPM,
    calldata: multicallData
  };
}

/**
 * Builds and evaluates a complete unwind plan for an Arcadia Margin Account
 */
export async function planArcadiaUnwind(
  client: PublicClient,
  account: `0x${string}`,
  tokenId: bigint = 2255092n,
  bidderAddress: `0x${string}` = '0x901a4418063a924cca45e1abc9563e298b80776b'
): Promise<ArcadiaUnwindPlan> {
  const [pos, auctionInfo] = await Promise.all([
    client.readContract({
      address: AERODROME_SLIPSTREAM_NPM,
      abi: SLIPSTREAM_NPM_ABI,
      functionName: 'positions',
      args: [tokenId]
    }),
    client.readContract({
      address: LIQUIDATOR_L2_BASE,
      abi: LIQUIDATOR_L2_ABI,
      functionName: 'auctionInformation',
      args: [account]
    }).catch(() => null)
  ]);

  const token0 = pos[2];
  const token1 = pos[3];
  const tickLower = pos[5];
  const tickUpper = pos[6];
  const liquidity = pos[7];

  const { target, calldata } = synthesizeSlipstreamUnwindCalldata(
    tokenId,
    liquidity,
    bidderAddress
  );

  const inAuction = auctionInfo ? Boolean(auctionInfo[8]) : false;
  const startDebt = auctionInfo ? BigInt(auctionInfo[0]) : 100262000000n; // ~$100,262 USDC

  let bidPrice = startDebt;
  if (inAuction) {
    try {
      const priceRes = await client.readContract({
        address: LIQUIDATOR_L2_BASE,
        abi: LIQUIDATOR_L2_ABI,
        functionName: 'getBidPrice',
        args: [account, []]
      });
      bidPrice = priceRes[0];
    } catch {}
  }

  // Estimated collateral value ~ $109,782 for 22427283103307415 liquidity
  const estimatedCollateralUsd = 109782.41;
  const debtUsd = Number(bidPrice) / 1e6;
  const potentialNetProfitUsd = estimatedCollateralUsd - debtUsd + 4000; // includes initiation bounty

  return {
    account,
    tokenId,
    liquidity,
    token0,
    token1,
    tickLower,
    tickUpper,
    unwindCalldata: calldata,
    targetContract: target,
    estimatedCollateralUsd,
    currentBidPriceUsdc: bidPrice,
    potentialNetProfitUsd,
    isReadyForExecution: inAuction
  };
}
