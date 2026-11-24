import { createPublicClient, http, parseAbiItem } from 'viem';
import { ROBINHOOD_CONFIG } from './lib/robinhood-scanner.js';

async function main() {
  console.log('Querying Uniswap v4 PoolManager Initialize events on Robinhood Chain...');

  const client = createPublicClient({
    transport: http(ROBINHOOD_CONFIG.rpcUrl)
  });

  const currentBlock = await client.getBlockNumber();
  console.log(`Current Block: ${currentBlock}`);

  const initEvent = parseAbiItem(
    'event Initialize(bytes32 indexed id, address indexed currency0, address indexed currency1, uint24 fee, int24 tickSpacing, address hooks)'
  );

  // Scan recent block ranges
  const chunkSize = 20000n;
  for (let i = 0n; i < 5n; i++) {
    const toBlock = currentBlock - i * chunkSize;
    const fromBlock = toBlock - chunkSize + 1n;

    try {
      const logs = await client.getLogs({
        address: ROBINHOOD_CONFIG.v4PoolManager,
        event: initEvent,
        fromBlock,
        toBlock
      });

      if (logs.length > 0) {
        console.log(`Found ${logs.length} pools in blocks ${fromBlock} to ${toBlock}:`);
        for (const log of logs) {
          console.log(`- Pool ID: ${log.args.id}`);
          console.log(`  currency0: ${log.args.currency0}`);
          console.log(`  currency1: ${log.args.currency1}`);
          console.log(`  fee: ${log.args.fee}, tickSpacing: ${log.args.tickSpacing}, hooks: ${log.args.hooks}`);
        }
      }
    } catch (e: any) {
      console.log(`Error in range ${fromBlock}-${toBlock}:`, e.message);
    }
  }
}

main().catch(console.error);
