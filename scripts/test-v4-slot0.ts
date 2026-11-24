import { initRobinhoodOperatorContext } from './lib/live-config.js';
import { parseAbi } from 'viem';

const POOL_MANAGER = '0x8366a39cc670b4001a1121b8f6a443a643e40951';
const PM_ABI = parseAbi([
  'function getSlot0(bytes32 id) external view returns (uint160 sqrtPriceX96, int24 tick, uint24 protocolFee, uint24 lpFee)'
]);

async function check() {
  const ctx = await initRobinhoodOperatorContext();
  const poolIds = [
    { name: 'SPY/USDG 1bp', id: '0xe1ae6a4c6ccc9f037389a8d50a4f577bde1a9fe01d85d88ecbbd39955ce53288' },
    { name: 'SPY/USDG 5bp', id: '0xe5923c8a8be481ec89a2ca784a2bbfa4235de6d88f92260fd66b660c4babf907' },
    { name: 'SPY/USDG 30bp', id: '0xfe2a80bb5618fd14984b92ca6d45bf5ba67443ddb1435e28b2e48df2fc1526cd' },
    { name: 'SPY/USDG Dyn', id: '0x8674c1c5544f3c9563565b5d4bd5916701d90b3559b072acf7cef5b4fc5b8dcd' }
  ];

  for (const p of poolIds) {
    try {
      const slot0 = await ctx.publicClient.readContract({
        address: POOL_MANAGER,
        abi: PM_ABI,
        functionName: 'getSlot0',
        args: [p.id as `0x${string}`]
      });
      const price = (Number(slot0[0]) / 2 ** 96) ** 2 * 1e12;
      console.log(`Pool ${p.name}: SqrtPriceX96=${slot0[0]} Price=$${price.toFixed(4)} Tick=${slot0[1]} LP Fee=${slot0[3]}`);
    } catch (e: any) {
      console.log(`Pool ${p.name} failed:`, e.message);
    }
  }
}

check().catch(console.error);
