import { createPublicClient, http, parseAbi, formatUnits } from 'viem';
import { base } from 'viem/chains';

const NPM_ABI = parseAbi([
  'function positions(uint256 tokenId) view returns (uint96 nonce, address operator, address token0, address token1, int24 tickSpacing, int24 tickLower, int24 tickUpper, uint128 liquidity, uint256 feeGrowthInside0LastX128, uint256 feeGrowthInside1LastX128, uint128 tokensOwed0, uint128 tokensOwed1)',
]);

const POOL_ABI = parseAbi([
  'function slot0() view returns (uint160 sqrtPriceX96, int24 tick, uint16 observationIndex, uint16 observationCardinality, uint16 observationCardinalityNext, bool unlocked)'
]);

async function checkPool() {
  const client = createPublicClient({
    chain: base,
    transport: http('https://mainnet.base.org')
  });

  const poolAddr = '0x2a430bebd2082d8e05d56d64dede8944279bbc24';
  const npmAddr = '0x4857DB576eE0e45F10525eC59527BfD10beeC60b';
  const tokenId = 2255092n;

  const [pos, slot0] = await Promise.all([
    client.readContract({ address: npmAddr, abi: NPM_ABI, functionName: 'positions', args: [tokenId] }),
    client.readContract({ address: poolAddr, abi: POOL_ABI, functionName: 'slot0' })
  ]);

  const tick = slot0[1];
  const sqrtPriceX96 = slot0[0];
  const tickLower = pos[5];
  const tickUpper = pos[6];
  const liquidity = pos[7];

  console.log('Aerodrome Slipstream USDC/WETH Pool:');
  console.log('  Current Tick:', tick);
  console.log('  Position Tick Lower:', tickLower);
  console.log('  Position Tick Upper:', tickUpper);
  console.log('  Position Liquidity:', liquidity.toString());

  // Note: in this pool, token0 is WETH (18 decimals), token1 is USDC (6 decimals)
  // Price = (token1 / 10^6) / (token0 / 10^18) = (1.0001^tick) * 10^12
  const price = (1.0001 ** tick) * 1e12;
  console.log('  Current Pool ETH Price in USDC:', price.toFixed(2));
  console.log('  Range Lower Price:', ((1.0001 ** tickLower) * 1e12).toFixed(2));
  console.log('  Range Upper Price:', ((1.0001 ** tickUpper) * 1e12).toFixed(2));

  if (tick < tickLower) {
    console.log('  Position Status: 100% WETH (Out of range below)');
  } else if (tick > tickUpper) {
    console.log('  Position Status: 100% USDC (Out of range above)');
  } else {
    console.log('  Position Status: Active In-Range (Mix of WETH + USDC)');
  }
}

checkPool();
