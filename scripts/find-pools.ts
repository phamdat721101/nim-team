import { createPublicClient, http, getAddress, parseAbi } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });
const FACTORY_ABI = parseAbi([
  'function getPool(address tokenA, address tokenB, uint24 fee) external view returns (address)'
]);
const POOL_ABI = parseAbi([
  'function slot0() external view returns (uint160 sqrtPriceX96, int24 tick, uint16 observationIndex, uint16 observationCardinality, uint16 observationCardinalityNext, uint8 feeProtocol, bool unlocked)',
  'function liquidity() external view returns (uint128)'
]);

const UNI_FACTORY = getAddress('0x1F98431c8aD98523631AE4a59f267346ea31F984');
const PANCAKE_FACTORY = getAddress('0x0BFbCF9fa4f9C56B0F40a671Ad40E0805A091865');

const TOKENS = {
  USDC: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'),
  WBTC: getAddress('0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f'),
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'),
  weETH: getAddress('0x35751007a407ca6FEFfE80b3cB397736D2cf4dbe'),
  LINK: getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4')
};

async function inspectPairs() {
  console.log('--- Inspecting Uniswap v3 & PancakeSwap Pools ---');

  for (const [name, [tA, tB]] of Object.entries({
    'weETH/WETH': [TOKENS.weETH, TOKENS.WETH],
    'WBTC/USDC': [TOKENS.WBTC, TOKENS.USDC],
    'WBTC/WETH': [TOKENS.WBTC, TOKENS.WETH],
    'WETH/USDC': [TOKENS.WETH, TOKENS.USDC]
  })) {
    console.log(`\nPair: ${name}`);
    for (const fee of [100, 500, 3000, 10000]) {
      const uPool = await client.readContract({
        address: UNI_FACTORY,
        abi: FACTORY_ABI,
        functionName: 'getPool',
        args: [tA, tB, fee]
      });
      if (uPool !== '0x0000000000000000000000000000000000000000') {
        const liq = await client.readContract({ address: uPool, abi: POOL_ABI, functionName: 'liquidity' });
        console.log(`  Uni fee ${fee}: ${uPool} | Liq: ${liq}`);
      }

      const pPool = await client.readContract({
        address: PANCAKE_FACTORY,
        abi: FACTORY_ABI,
        functionName: 'getPool',
        args: [tA, tB, fee]
      }).catch(() => '0x0000000000000000000000000000000000000000');
      if (pPool !== '0x0000000000000000000000000000000000000000') {
        const liq = await client.readContract({ address: pPool, abi: POOL_ABI, functionName: 'liquidity' }).catch(() => 0n);
        console.log(`  Pancake fee ${fee}: ${pPool} | Liq: ${liq}`);
      }
    }
  }
}

inspectPairs().catch(console.error);
