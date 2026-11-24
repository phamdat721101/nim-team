import { createPublicClient, http } from 'viem';
import { ROBINHOOD_CONFIG, scanRobinhoodRadar } from './lib/robinhood-scanner.js';

const client = createPublicClient({
  transport: http(ROBINHOOD_CONFIG.rpcUrl)
});

async function main() {
  const radar = await scanRobinhoodRadar(client, '0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a');
  console.log(`Connected to Robinhood Chain at Block #${radar.blockNumber}`);
  console.log(`Morpho USDG 0% Flash Liquidity: $${radar.morphoState.usdgFlashLiquidityUsd.toLocaleString()} USDG`);
  console.log('Pool Reserves:', JSON.stringify(radar.poolReserves, null, 2));
}

main();
