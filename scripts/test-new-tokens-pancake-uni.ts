import { createPublicClient, http, getAddress, parseAbi, parseUnits, formatUnits } from 'viem';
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
  wstETH: getAddress('0x5979D7b546E38E414F7E9822514be443A4800529')
};

async function main() {
  console.log('Testing pools on PancakeSwap v3 and Uniswap v3 for NEW tokens...');
  
  const pairs = [
    { name: 'WBTC / WETH', tA: TOKENS.WBTC, tB: TOKENS.WETH, fees: [500, 3000] },
    { name: 'LINK / WETH', tA: TOKENS.LINK, tB: TOKENS.WETH, fees: [3000] },
    { name: 'DAI / USDC',  tA: TOKENS.DAI,  tB: TOKENS.USDC, fees: [100, 500] },
    { name: 'wstETH / WETH', tA: TOKENS.wstETH, tB: TOKENS.WETH, fees: [100] }
  ];

  for (const pair of pairs) {
    for (const fee of pair.fees) {
      const [uniPool, panPool] = await Promise.all([
        client.readContract({ address: UNI_FACTORY, abi: FACTORY_ABI, functionName: 'getPool', args: [pair.tA, pair.tB, fee] }),
        client.readContract({ address: PANCAKE_FACTORY, abi: FACTORY_ABI, functionName: 'getPool', args: [pair.tA, pair.tB, fee] })
      ]);

      console.log(`\nPair ${pair.name} (Fee: ${fee / 100} bps):`);
      console.log(`  Uniswap Pool:     ${uniPool}`);
      console.log(`  PancakeSwap Pool: ${panPool}`);

      if (uniPool !== '0x0000000000000000000000000000000000000000') {
        const [uSlot, uLiq] = await Promise.all([
          client.readContract({ address: uniPool, abi: POOL_ABI, functionName: 'slot0' }),
          client.readContract({ address: uniPool, abi: POOL_ABI, functionName: 'liquidity' })
        ]);
        console.log(`    Uniswap:     Tick=${uSlot[1]}, Liq=${uLiq}`);
      }
      if (panPool !== '0x0000000000000000000000000000000000000000') {
        const [pSlot, pLiq] = await Promise.all([
          client.readContract({ address: panPool, abi: POOL_ABI, functionName: 'slot0' }),
          client.readContract({ address: panPool, abi: POOL_ABI, functionName: 'liquidity' })
        ]);
        console.log(`    PancakeSwap: Tick=${pSlot[1]}, Liq=${pLiq}`);
      }
    }
  }
}

main().catch(console.error);
