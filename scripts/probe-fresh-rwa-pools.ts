import { createPublicClient, http, getAddress, parseAbi, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const PENDLE_MARKET_SUSDAI = getAddress('0xcbf629c8d396b1261f81f55175afa010e94787d8');
const PENDLE_MARKET_ABI = parseAbi([
  'function readState(address router) external view returns (int256 totalPt, int256 totalSy, int256 totalLp, address treasury, int256 scalarRoot, int256 expiry, int256 lnFeeRate, int256 reserveFeePercent, int256 lastLnImpliedRate)',
  'function _storage() external view returns (int128 totalPt, int128 totalSy, uint96 lastLnImpliedRate, uint16 observationIndex, uint16 observationCardinality)'
]);

const UNI_FACTORY = getAddress('0x1F98431c8aD98523631AE4a59f267346ea31F984');
const FACTORY_ABI = parseAbi(['function getPool(address, address, uint24) external view returns (address)']);
const POOL_ABI = parseAbi([
  'function slot0() external view returns (uint160 sqrtPriceX96, int24 tick, uint16 observationIndex, uint16 observationCardinality, uint16 observationCardinalityNext, uint8 feeProtocol, bool unlocked)',
  'function liquidity() external view returns (uint128)'
]);

const USDC = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const WETH = getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1');

// Test OpenEden TBILL
const TBILL = getAddress('0xdd50C053C096CB04A3e3362E2b622529EC5f2e8a');

async function main() {
  console.log('Testing fresh RWA assets on Arbitrum One...');
  try {
    const pendleState = await client.readContract({
      address: PENDLE_MARKET_SUSDAI,
      abi: PENDLE_MARKET_ABI,
      functionName: 'readState',
      args: ['0x0000000000000000000000000000000000000000']
    });
    console.log('Pendle sUSDai Market:');
    console.log('  Total PT:', pendleState[0].toString());
    console.log('  Total SY:', pendleState[1].toString());
    console.log('  Total LP:', pendleState[2].toString());
    console.log('  Expiry:', new Date(Number(pendleState[5]) * 1000).toISOString());
  } catch (e: any) {
    console.log('Pendle error:', e.message);
  }

  // Check TBILL pool
  for (const fee of [100, 500, 3000]) {
    const pool = await client.readContract({
      address: UNI_FACTORY,
      abi: FACTORY_ABI,
      functionName: 'getPool',
      args: [TBILL, USDC, fee]
    });
    if (pool && pool !== '0x0000000000000000000000000000000000000000') {
      const liq = await client.readContract({ address: pool, abi: POOL_ABI, functionName: 'liquidity' });
      console.log(`TBILL/USDC Pool (Fee ${fee}): ${pool} | Liquidity: ${liq}`);
    }
  }
}

main().catch(console.error);
