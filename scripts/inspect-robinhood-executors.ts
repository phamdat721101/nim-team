import { createPublicClient, http } from 'viem';
import { ROBINHOOD_CONFIG } from './lib/robinhood-scanner.js';

const client = createPublicClient({
  transport: http(ROBINHOOD_CONFIG.rpcUrl)
});

async function main() {
  const [codePortable, codeMulti] = await Promise.all([
    client.getBytecode({ address: ROBINHOOD_CONFIG.portableExecutor }),
    client.getBytecode({ address: ROBINHOOD_CONFIG.multiVenueExecutor })
  ]);
  
  console.log(`Portable Executor (${ROBINHOOD_CONFIG.portableExecutor}): Bytecode length = ${codePortable?.length || 0}`);
  console.log(`Multi-Venue Executor (${ROBINHOOD_CONFIG.multiVenueExecutor}): Bytecode length = ${codeMulti?.length || 0}`);
}

main().catch(console.error);
