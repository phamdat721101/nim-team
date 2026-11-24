import { createPublicClient, http, parseAbi } from 'viem';
import { ROBINHOOD_CONFIG } from './lib/robinhood-scanner.js';
import { initRobinhoodOperatorContext } from './lib/live-config.js';

async function main() {
  const rhCtx = await initRobinhoodOperatorContext();
  const client = rhCtx.publicClient;

  // Let's check CreateMarket events on Morpho Blue on Robinhood Chain
  // Morpho Blue event: CreateMarket(Id indexed id, MarketParams marketParams)
  // topic0: 0xac4b653...
  console.log('--- Scanning Morpho Blue on Robinhood Chain for Active Markets ---');

  const blockNum = await client.getBlockNumber();
  const fromBlock = blockNum - 50000n; // scan last 50k blocks

  try {
    const logs = await client.getLogs({
      address: ROBINHOOD_CONFIG.morphoBlue,
      fromBlock,
      toBlock: blockNum
    });
    console.log(`Found ${logs.length} Morpho Blue events in the last 50,000 blocks.`);
    for (const log of logs.slice(0, 5)) {
      console.log(`  Event: Block #${log.blockNumber} | Topic0: ${log.topics[0]}`);
    }
  } catch (e: any) {
    console.log('getLogs error:', e.message);
  }
}

main().catch(console.error);
