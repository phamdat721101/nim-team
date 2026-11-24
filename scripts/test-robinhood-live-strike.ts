import { createPublicClient, http, formatEther } from 'viem';
import { ROBINHOOD_CONFIG } from './lib/robinhood-scanner.js';
import { initRobinhoodOperatorContext } from './lib/live-config.js';

async function main() {
  const ctx = await initRobinhoodOperatorContext();
  const client = ctx.publicClient;

  console.log('=== ROBINHOOD CHAIN LIVE EXECUTION PROBE ===');
  console.log('Operator Address:', ctx.account.address);
  
  const bal = await client.getBalance({ address: ctx.account.address });
  console.log('ETH Gas Balance:', formatEther(bal), 'ETH');

  const [codeExecutor, codePoolManager, codeMorpho] = await Promise.all([
    client.getCode({ address: ROBINHOOD_CONFIG.portableExecutor }),
    client.getCode({ address: ROBINHOOD_CONFIG.v4PoolManager }),
    client.getCode({ address: ROBINHOOD_CONFIG.morphoBlue })
  ]);

  console.log('PortableExecutor (0xba1b...) Code Size:', codeExecutor ? codeExecutor.length : 0);
  console.log('V4 PoolManager   (0x8366...) Code Size:', codePoolManager ? codePoolManager.length : 0);
  console.log('Morpho Blue      (0x9D53...) Code Size:', codeMorpho ? codeMorpho.length : 0);
}

main().catch(console.error);
