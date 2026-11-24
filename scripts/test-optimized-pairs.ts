import { createPublicClient, http, getAddress, parseAbi, parseUnits, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const POOL_ABI = parseAbi([
  'function slot0() external view returns (uint160 sqrtPriceX96, int24 tick, uint16 observationIndex, uint16 observationCardinality, uint16 observationCardinalityNext, uint8 feeProtocol, bool unlocked)',
  'function liquidity() external view returns (uint128)'
]);

const CAMELOT_POOL_ABI = parseAbi([
  'function globalState() external view returns (uint160 price, int24 tick, uint16 feeZto, uint16 feeOtz, uint16 timepointIndex, uint8 communityFeeToken0, uint8 communityFeeToken1, bool unlocked)',
  'function liquidity() external view returns (uint128)'
]);

async function checkOptimizedPairs() {
  console.log('=== Checking Real Deep-Liquidity Pairs ===\n');

  // 1. wstETH / WETH (Uni 100 vs Camelot)
  const uniWstEth = getAddress('0x35218a1cbaC5Bbc3E57fd9Bd38219D37571b3537');
  const camelotWstEth = getAddress('0xdEb89DE4bb6ecf5BFeD581EB049308b52d9b2Da7');
  const [uWstS0, cWstS0] = await Promise.all([
    client.readContract({ address: uniWstEth, abi: POOL_ABI, functionName: 'slot0' }),
    client.readContract({ address: camelotWstEth, abi: CAMELOT_POOL_ABI, functionName: 'globalState' })
  ]);
  const uTick = uWstS0[1];
  const cTick = cWstS0[1];
  const tickDiff = Math.abs(uTick - cTick);
  const spreadBps = tickDiff; // 1 tick ~= 1 bps for small tick differences
  console.log(`1. wstETH / WETH:`);
  console.log(`   Uni 100 Tick: ${uTick} | Camelot Tick: ${cTick}`);
  console.log(`   Raw Tick Diff: ${tickDiff} ticks (~${spreadBps.toFixed(1)} bps)`);
  console.log(`   Fee Friction: ~1.5 bps (Uni 1.0 bps + Camelot 0.5 bps)`);
  console.log(`   Net Nominal: ${(spreadBps - 1.5).toFixed(1)} bps\n`);

  // 2. WETH / USDC (Uni 100 vs Pancake 100 vs Camelot)
  const uniWethUsdc100 = getAddress('0x6f38e884725a116C9C7fBF208e79FE8828a2595F');
  const panWethUsdc100 = getAddress('0x7fCDC35463E3770c2fB992716Cd070B63540b947');
  const [uWethS0, pWethS0] = await Promise.all([
    client.readContract({ address: uniWethUsdc100, abi: POOL_ABI, functionName: 'slot0' }),
    client.readContract({ address: panWethUsdc100, abi: POOL_ABI, functionName: 'slot0' })
  ]);
  const uWethTick = uWethS0[1];
  const pWethTick = pWethS0[1];
  const wethDiff = Math.abs(uWethTick - pWethTick);
  console.log(`2. WETH / USDC (Fee 100 Uni vs Pancake):`);
  console.log(`   Uni 100 Tick: ${uWethTick} | Pancake 100 Tick: ${pWethTick}`);
  console.log(`   Raw Tick Diff: ${wethDiff} ticks (~${wethDiff.toFixed(1)} bps)`);
  console.log(`   Fee Friction: 2.0 bps (1 bps + 1 bps)`);
  console.log(`   Net Nominal: ${(wethDiff - 2.0).toFixed(1)} bps\n`);

  // 3. USDC / USDT (Uni 100 vs Pancake 100 vs Camelot)
  const uniUsdcUsdt100 = getAddress('0xbE3aD6a5669Dc0B8b12FeBC03608860C31E2eef6');
  const panUsdcUsdt100 = getAddress('0x7e928afb59f5dE9D2f4d162f754C6eB40c88aA8E');
  const camUsdcUsdt = getAddress('0xa17aFCAb059F3C6751F5B64347b5a503C3291868');
  const [uUsdcS0, pUsdcS0, cUsdcS0] = await Promise.all([
    client.readContract({ address: uniUsdcUsdt100, abi: POOL_ABI, functionName: 'slot0' }),
    client.readContract({ address: panUsdcUsdt100, abi: POOL_ABI, functionName: 'slot0' }),
    client.readContract({ address: camUsdcUsdt, abi: CAMELOT_POOL_ABI, functionName: 'globalState' })
  ]);
  console.log(`3. USDC / USDT:`);
  console.log(`   Uni 100 Tick: ${uUsdcS0[1]} | Pancake 100 Tick: ${pUsdcS0[1]} | Camelot Tick: ${cUsdcS0[1]}`);
  console.log(`   Fee Friction: 1.25 bps - 2.0 bps\n`);

  // 4. WBTC / WETH (Uni 500 vs Pancake 500)
  const uniWbtcWeth500 = getAddress('0x2f5e87C9312fa29aed5c179E456625D79015299c');
  const panWbtcWeth500 = getAddress('0x54076C901D4fDF76C1fA1F77FAFC3FC1022ADBE5');
  const [uBtcS0, pBtcS0] = await Promise.all([
    client.readContract({ address: uniWbtcWeth500, abi: POOL_ABI, functionName: 'slot0' }),
    client.readContract({ address: panWbtcWeth500, abi: POOL_ABI, functionName: 'slot0' })
  ]);
  const btcDiff = Math.abs(uBtcS0[1] - pBtcS0[1]);
  console.log(`4. WBTC / WETH (Fee 500 Uni vs Pancake):`);
  console.log(`   Uni 500 Tick: ${uBtcS0[1]} | Pancake 500 Tick: ${pBtcS0[1]}`);
  console.log(`   Raw Tick Diff: ${btcDiff} ticks (~${btcDiff.toFixed(1)} bps)`);
  console.log(`   Fee Friction: 10.0 bps (5 bps + 5 bps)`);
  console.log(`   Net Nominal: ${(btcDiff - 10.0).toFixed(1)} bps\n`);
}

checkOptimizedPairs().catch(console.error);
