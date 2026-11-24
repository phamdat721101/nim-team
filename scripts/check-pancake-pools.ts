import { createPublicClient, http, getAddress, parseAbi } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({
  chain: arbitrum,
  transport: http('https://arb1.arbitrum.io/rpc')
});

const PANCAKE_FACTORY = getAddress('0x0BFbCF9fa4f9C56B0F40a671Ad40E0805A091865');
const UNI_FACTORY = getAddress('0x1F98431c8aD98523631AE4a59f267346ea31F984');

const FACTORY_ABI = parseAbi([
  'function getPool(address, address, uint24) external view returns (address)'
]);

const POOL_ABI = parseAbi([
  'function slot0() external view returns (uint160 sqrtPriceX96, int24 tick, uint16, uint16, uint16, uint8, bool)',
  'function liquidity() external view returns (uint128)'
]);

const TOKENS = {
  USDC: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'),
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'),
  WBTC: getAddress('0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f'),
  LINK: getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4'),
  DAI:  getAddress('0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1'),
  GMX:  getAddress('0xfc5A1A6EB0ba36a27756daA07932672338464976')
};

async function check() {
  const list = [
    { name: 'WETH / USDC', tA: TOKENS.WETH, tB: TOKENS.USDC, fee: 500 },
    { name: 'WETH / USDC', tA: TOKENS.WETH, tB: TOKENS.USDC, fee: 100 },
    { name: 'WBTC / USDC', tA: TOKENS.WBTC, tB: TOKENS.USDC, fee: 500 },
    { name: 'LINK / USDC', tA: TOKENS.LINK, tB: TOKENS.USDC, fee: 500 },
    { name: 'LINK / WETH', tA: TOKENS.LINK, tB: TOKENS.WETH, fee: 500 },
    { name: 'GMX / WETH',  tA: TOKENS.GMX,  tB: TOKENS.WETH, fee: 3000 }
  ];

  for (const item of list) {
    const [uni, pan] = await Promise.all([
      client.readContract({ address: UNI_FACTORY, abi: FACTORY_ABI, functionName: 'getPool', args: [item.tA, item.tB, item.fee] }),
      client.readContract({ address: PANCAKE_FACTORY, abi: FACTORY_ABI, functionName: 'getPool', args: [item.tA, item.tB, item.fee] })
    ]);
    console.log(`\n${item.name} (${item.fee / 100} bps):`);
    console.log(`  Uni: ${uni}`);
    console.log(`  Pan: ${pan}`);
    if (pan !== '0x0000000000000000000000000000000000000000') {
      const [s, l] = await Promise.all([
        client.readContract({ address: pan, abi: POOL_ABI, functionName: 'slot0' }),
        client.readContract({ address: pan, abi: POOL_ABI, functionName: 'liquidity' })
      ]);
      console.log(`    Pan tick=${s[1]}, liq=${l}`);
    }
  }
}

check().catch(console.error);
