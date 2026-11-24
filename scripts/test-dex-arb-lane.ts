import { createPublicClient, http, getAddress, parseAbi, parseUnits, formatUnits } from 'viem';
import { base, arbitrum } from 'viem/chains';

const POOL_ABI = parseAbi([
  'function slot0() external view returns (uint160 sqrtPriceX96, int24 tick, uint16 observationIndex, uint16 observationCardinality, uint16 observationCardinalityNext, uint8 feeProtocol, bool unlocked)',
  'function liquidity() external view returns (uint128)'
]);

const CAMELOT_POOL_ABI = parseAbi([
  'function globalState() external view returns (uint160 price, int24 tick, uint16 feeZto, uint16 feeOtz, uint16 timepointIndex, uint8 communityFeeToken0, uint8 communityFeeToken1, bool unlocked)'
]);

const AERO_POOL_ABI = parseAbi([
  'function getReserves() external view returns (uint256 reserve0, uint256 reserve1, uint256 blockTimestampLast)',
  'function token0() external view returns (address)',
  'function token1() external view returns (address)'
]);

async function main() {
  console.log('=== TESTING DEX-TO-DEX ARBITRAGE SCANNER (BASE & ARBITRUM) ===\n');

  const baseClient = createPublicClient({ chain: base, transport: http('https://mainnet.base.org') });
  const arbClient = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

  // 1. Arbitrum: wstETH/WETH (Uni v3 fee 100 vs Camelot)
  const uniWstEthArb = getAddress('0x35218a1cbaC5Bbc3E57fd9Bd38219D37571b3537');
  const camelotWstEthArb = getAddress('0xdEb89DE4bb6ecf5BFeD581EB049308b52d9b2Da7');

  const [uWstS0, cWstS0] = await Promise.all([
    arbClient.readContract({ address: uniWstEthArb, abi: POOL_ABI, functionName: 'slot0' }),
    arbClient.readContract({ address: camelotWstEthArb, abi: CAMELOT_POOL_ABI, functionName: 'globalState' })
  ]);

  const tickDiffArb = Math.abs(uWstS0[1] - cWstS0[1]);
  console.log(`[Arbitrum wstETH/WETH]`);
  console.log(`- Uni v3 Tick: ${uWstS0[1]} | Camelot Tick: ${cWstS0[1]} | Spread: ${tickDiffArb} ticks (~${tickDiffArb} bps)`);

  // 2. Base: WETH/USDC (Uni v3 fee 500 vs Aerodrome)
  const uniWethUsdcBase = getAddress('0xd0b53D9277642d899DF5C87A3966A349A798F224'); // Uni v3 500
  const aeroWethUsdcBase = getAddress('0xcF77a3Ba9A5CA399B7c97c74d54e5b1Beb874E43'); // Aerodrome Router

  const uWethBaseS0 = await baseClient.readContract({
    address: uniWethUsdcBase,
    abi: POOL_ABI,
    functionName: 'slot0'
  });
  console.log(`\n[Base WETH/USDC]`);
  console.log(`- Uni v3 Fee 500 Tick: ${uWethBaseS0[1]}`);
  console.log(`- SqrtPriceX96: ${uWethBaseS0[0].toString()}`);
}

main().catch(console.error);
