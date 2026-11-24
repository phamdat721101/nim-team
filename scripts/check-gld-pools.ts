import { createPublicClient, http, getAddress, parseAbi } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const GLD_D = getAddress('0xBE8e3f4d5BD6eE0175359982Cc91DAfa3cf72502');
const USDC = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const WETH = getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1');

const UNI_FACTORY = getAddress('0x1F98431c8aD98523631AE4a59f267346ea31F984');
const FACTORY_ABI = parseAbi(['function getPool(address, address, uint24) external view returns (address)']);
const POOL_ABI = parseAbi([
  'function slot0() external view returns (uint160 sqrtPriceX96, int24 tick, uint16 observationIndex, uint16 observationCardinality, uint16 observationCardinalityNext, uint8 feeProtocol, bool unlocked)',
  'function liquidity() external view returns (uint128)'
]);

async function main() {
  console.log('Checking pools for Dinari gld.d on Arbitrum One...');
  for (const fee of [100, 500, 3000, 10000]) {
    const pUsdc = await client.readContract({ address: UNI_FACTORY, abi: FACTORY_ABI, functionName: 'getPool', args: [GLD_D, USDC, fee] });
    if (pUsdc !== '0x0000000000000000000000000000000000000000') {
      const [slot0, liq] = await Promise.all([
        client.readContract({ address: pUsdc, abi: POOL_ABI, functionName: 'slot0' }),
        client.readContract({ address: pUsdc, abi: POOL_ABI, functionName: 'liquidity' })
      ]);
      console.log(`[Uni v3 GLD.d/USDC] Fee: ${fee} | Pool: ${pUsdc} | Tick: ${slot0[1]} | Liquidity: ${liq.toString()}`);
    }

    const pWeth = await client.readContract({ address: UNI_FACTORY, abi: FACTORY_ABI, functionName: 'getPool', args: [GLD_D, WETH, fee] });
    if (pWeth !== '0x0000000000000000000000000000000000000000') {
      const [slot0, liq] = await Promise.all([
        client.readContract({ address: pWeth, abi: POOL_ABI, functionName: 'slot0' }),
        client.readContract({ address: pWeth, abi: POOL_ABI, functionName: 'liquidity' })
      ]);
      console.log(`[Uni v3 GLD.d/WETH] Fee: ${fee} | Pool: ${pWeth} | Tick: ${slot0[1]} | Liquidity: ${liq.toString()}`);
    }
  }
}

main().catch(console.error);
