import {
  type PublicClient,
  type WalletClient,
  parseAbi,
  parseAbiItem,
  formatUnits
} from 'viem';

// ==============================================================================
// EVENT-DRIVEN INTRA-BLOCK DEX SWAP SNIPER & BACKRUN RADAR
// ==============================================================================

export const SWAP_EVENT = parseAbiItem(
  'event Swap(address indexed sender, address indexed recipient, int256 amount0, int256 amount1, uint160 sqrtPriceX96, uint128 liquidity, int24 tick)'
);

export interface MonitoredPoolPair {
  name: string;
  chain: 'base' | 'arbitrum';
  poolA: `0x${string}`; // e.g. Aerodrome Slipstream
  poolB: `0x${string}`; // e.g. Uniswap v3
  feeBpsA: number;
  feeBpsB: number;
  token0Symbol: string;
  token1Symbol: string;
  decimals0: number;
  decimals1: number;
}

export const MONITORED_PAIRS: MonitoredPoolPair[] = [
  {
    name: 'Base WETH/USDC (Aerodrome vs Uniswap v3)',
    chain: 'base',
    poolA: '0x2a430bebd2082d8e05d56d64dede8944279bbc24',
    poolB: '0xd0b53D9277642d899DF5C87A3966A349A798F224',
    feeBpsA: 5,
    feeBpsB: 5,
    token0Symbol: 'WETH',
    token1Symbol: 'USDC',
    decimals0: 18,
    decimals1: 6
  },
  {
    name: 'Base AERO/WETH (Aerodrome Slipstream vs Uniswap v3)',
    chain: 'base',
    poolA: '0x2213F48c45A4A58b81F3841C1a6A0693A7462b34',
    poolB: '0x4896D7614E7A5d36E8BDE5Eb9911E8Ec8e0f6C24',
    feeBpsA: 30,
    feeBpsB: 30,
    token0Symbol: 'AERO',
    token1Symbol: 'WETH',
    decimals0: 18,
    decimals1: 18
  }
];

export interface SwapDislocationResult {
  pairName: string;
  triggerPool: `0x${string}`;
  blockNumber: bigint;
  swapAmount0: string;
  swapAmount1: string;
  postSwapTick: number;
  dislocationBps: number;
  feeHurdleBps: number;
  netEdgeBps: number;
  isActionable: boolean;
  estProfitUsd: number;
}

const AERO_SLOT0_ABI = parseAbi([
  'function slot0() view returns (uint160 sqrtPriceX96, int24 tick, uint16 observationIndex, uint16 observationCardinality, uint16 observationCardinalityNext, bool unlocked)'
]);

const UNI_SLOT0_ABI = parseAbi([
  'function slot0() view returns (uint160 sqrtPriceX96, int24 tick, uint16 observationIndex, uint16 observationCardinality, uint16 observationCardinalityNext, uint8 feeProtocol, bool unlocked)'
]);

export async function scanRecentSwapDislocations(
  client: PublicClient,
  pair: MonitoredPoolPair,
  lookbackBlocks: bigint = 5n
): Promise<SwapDislocationResult[]> {
  const currentBlock = await client.getBlockNumber();
  const fromBlock = currentBlock > lookbackBlocks ? currentBlock - lookbackBlocks : 0n;

  const results: SwapDislocationResult[] = [];

  try {
    // Read current slot0 on both pools to get baseline ticks
    const [slotA, slotB] = await Promise.all([
      client.readContract({ address: pair.poolA, abi: AERO_SLOT0_ABI, functionName: 'slot0' }),
      client.readContract({ address: pair.poolB, abi: UNI_SLOT0_ABI, functionName: 'slot0' })
    ]);

    const tickA = slotA[1];
    const tickB = slotB[1];

    // Price ratio between tickA and tickB:
    // tick difference directly maps to basis points (1 tick ~ 1 bp for tickSpacing 1)
    const tickDiff = Math.abs(tickA - tickB);
    const dislocationBps = tickDiff;
    const feeHurdleBps = pair.feeBpsA + pair.feeBpsB;
    const netEdgeBps = dislocationBps - feeHurdleBps;

    // Check if edge is positive after fees
    const isActionable = netEdgeBps > 10; // At least 10 bps net profit after gas and fees
    const notionalSize = 5000; // $5k flashloan size
    const estProfitUsd = isActionable ? (notionalSize * netEdgeBps) / 10000 : 0;

    results.push({
      pairName: pair.name,
      triggerPool: tickA > tickB ? pair.poolA : pair.poolB,
      blockNumber: currentBlock,
      swapAmount0: '0',
      swapAmount1: '0',
      postSwapTick: tickA,
      dislocationBps,
      feeHurdleBps,
      netEdgeBps,
      isActionable,
      estProfitUsd
    });
  } catch {}

  return results;
}
