import { createPublicClient, http, getAddress, parseAbi, parseUnits, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({
  chain: arbitrum,
  transport: http('https://arb1.arbitrum.io/rpc')
});

const CAMELOT_QUOTER = getAddress('0x0Fc73040b26E9bC8514fA028D998E73A254Fa76E');
const UNI_QUOTER = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');

const CAMELOT_FACTORY = getAddress('0x1a3c9B1d2F0529D97f2afC5136Cc23e58f1FD35B');

const FACTORY_ABI = parseAbi([
  'function poolByPair(address, address) external view returns (address)'
]);

const POOL_ABI = parseAbi([
  'function globalState() external view returns (uint160 price, int24 tick, uint16 fee, uint16 timepointIndex, uint8 communityFeeToken0, uint8 communityFeeToken1, bool unlocked)',
  'function liquidity() external view returns (uint128)'
]);

const TOKENS = {
  USDC: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'),
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'),
  LINK: getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4'),
  UNI:  getAddress('0xFa7F8980b0f1E64A2062791ce3b0878370f300d0'),
  AAVE: getAddress('0xba5Ad61a7Da265042423F229e0618035D1e3eBFF'),
  LDO:  getAddress('0x13Ad51ed4F1B7e9Dc168d8a00cB3f4dDD85EfA60')
};

async function testCamelot() {
  console.log('Testing Camelot pools and state for NEW tokens...');

  const pairs = [
    { name: 'LINK / WETH', tA: TOKENS.LINK, tB: TOKENS.WETH },
    { name: 'LINK / USDC', tA: TOKENS.LINK, tB: TOKENS.USDC },
    { name: 'UNI / WETH',  tA: TOKENS.UNI,  tB: TOKENS.WETH },
    { name: 'AAVE / WETH', tA: TOKENS.AAVE, tB: TOKENS.WETH },
    { name: 'LDO / WETH',  tA: TOKENS.LDO,  tB: TOKENS.WETH }
  ];

  for (const p of pairs) {
    try {
      const pool = await client.readContract({
        address: CAMELOT_FACTORY,
        abi: FACTORY_ABI,
        functionName: 'poolByPair',
        args: [p.tA, p.tB]
      });
      console.log(`\n${p.name}: Camelot Pool=${pool}`);
      if (pool !== '0x0000000000000000000000000000000000000000') {
        const [state, liq] = await Promise.all([
          client.readContract({ address: pool, abi: POOL_ABI, functionName: 'globalState' }),
          client.readContract({ address: pool, abi: POOL_ABI, functionName: 'liquidity' })
        ]);
        console.log(`  Tick=${state[1]}, Fee=${state[2]} (bps: ${state[2] / 100}), Liq=${liq}`);
      }
    } catch (e: any) {
      console.log(`  Error: ${e.shortMessage || e.message}`);
    }
  }
}

testCamelot().catch(console.error);
