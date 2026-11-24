import { initRobinhoodOperatorContext } from './lib/live-config.js';
import { parseAbiItem } from 'viem';

const POOL_MANAGER = '0x8366a39cc670b4001a1121b8f6a443a643e40951';
const SWAP_EVENT = parseAbiItem(
  'event Swap(bytes32 indexed id, address indexed sender, int128 amount0, int128 amount1, uint160 sqrtPriceX96, uint128 liquidity, int24 tick, uint24 fee)'
);

const poolNames: Record<string, string> = {
  '0xe1ae6a4c6ccc9f037389a8d50a4f577bde1a9fe01d85d88ecbbd39955ce53288': 'SPY/USDG 1bp',
  '0xe5923c8a8be481ec89a2ca784a2bbfa4235de6d88f92260fd66b660c4babf907': 'SPY/USDG 5bp',
  '0xfe2a80bb5618fd14984b92ca6d45bf5ba67443ddb1435e28b2e48df2fc1526cd': 'SPY/USDG 30bp',
  '0x8674c1c5544f3c9563565b5d4bd5916701d90b3559b072acf7cef5b4fc5b8dcd': 'SPY/USDG Dyn'
};

async function check() {
  const ctx = await initRobinhoodOperatorContext();
  const currentBlock = await ctx.publicClient.getBlockNumber();
  const fromBlock = currentBlock - 500n; // last ~50-100 seconds

  console.log(`Scanning Robinhood v4 Swaps from block ${fromBlock} to ${currentBlock}...`);

  const logs = await ctx.publicClient.getLogs({
    address: POOL_MANAGER,
    event: SWAP_EVENT,
    args: { id: Object.keys(poolNames) as any },
    fromBlock,
    toBlock: currentBlock
  });

  console.log(`Found ${logs.length} swaps in the last 500 blocks:`);

  const latestPoolPrices: Record<string, { price: number; feeBps: number; block: bigint }> = {};

  for (const log of logs) {
    const poolId = log.args.id!.toLowerCase();
    const name = poolNames[poolId] || poolId;
    const price = (Number(log.args.sqrtPriceX96!) / 2 ** 96) ** 2 * 1e12;
    const feeBps = Number(log.args.fee!) / 100;
    latestPoolPrices[name] = { price, feeBps, block: log.blockNumber };
  }

  console.log('\nLatest SPY Pool Prices:');
  for (const [name, data] of Object.entries(latestPoolPrices)) {
    console.log(`  ${name}: $${data.price.toFixed(4)} (Fee: ${data.feeBps} bps, Block: ${data.block})`);
  }

  // Calculate cluster dislocations
  const poolKeys = Object.keys(latestPoolPrices);
  for (let i = 0; i < poolKeys.length; i++) {
    for (let j = i + 1; j < poolKeys.length; j++) {
      const pA = latestPoolPrices[poolKeys[i]];
      const pB = latestPoolPrices[poolKeys[j]];
      const grossDislocationBps = Math.abs(Math.log(pA.price / pB.price)) * 10000;
      const combinedFeeBps = pA.feeBps + pB.feeBps;
      const netEdgeBps = grossDislocationBps - combinedFeeBps;
      console.log(`\nSpread ${poolKeys[i]} vs ${poolKeys[j]}:`);
      console.log(`  Gross Dislocation: ${grossDislocationBps.toFixed(2)} bps`);
      console.log(`  Combined Fees:     ${combinedFeeBps.toFixed(2)} bps`);
      console.log(`  Net Edge:          ${netEdgeBps > 0 ? '+' : ''}${netEdgeBps.toFixed(2)} bps (${netEdgeBps > 0 ? '🎯 ACTIONABLE' : 'Below fee band'})`);
    }
  }
}

check().catch(console.error);
