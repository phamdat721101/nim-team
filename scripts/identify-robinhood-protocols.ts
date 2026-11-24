import { createPublicClient, http, parseAbi } from 'viem';
import { ROBINHOOD_CONFIG } from './lib/robinhood-scanner.js';
import { initRobinhoodOperatorContext } from './lib/live-config.js';

async function main() {
  const rhCtx = await initRobinhoodOperatorContext();
  const client = rhCtx.publicClient;

  const topAddresses: `0x${string}`[] = [
    '0xc33acc93942105c57602e59e8e448c20ba718a85',
    '0x520ed467860d840ec6ca20f1dacb9c0fa5168aa7',
    '0x29d8d0a5c38716ebb4ae1786a46cf0ab74d480db',
    '0x7dec8663bc55f3419a130fac7a7209b959ed8d90',
    '0x278d858f05b94576c1e6f73285886876ff6ef8d2',
    '0x1da00622b51c37bf321bed40659f56adfa79f828',
    '0xd703ec4a9839b5a3f4dbba95210509fa74c19f6f',
    '0x12b6c6e2a460dd1e453318525b92c63ef76cc426',
    '0x00000000000000000000000000000000000a4b05'
  ];

  const GENERIC_ABI = parseAbi([
    'function name() view returns (string)',
    'function symbol() view returns (string)',
    'function owner() view returns (address)',
    'function factory() view returns (address)',
    'function router() view returns (address)'
  ]);

  console.log('\n--- Inspecting Transaction Methods Sent to These Contracts ---');
  const blockNum = await client.getBlockNumber();
  for (let b = blockNum; b > blockNum - 15n; b--) {
    const block = await client.getBlock({ blockNumber: b, includeTransactions: true });
    for (const tx of block.transactions) {
      if (typeof tx !== 'string' && tx.to && topAddresses.includes(tx.to.toLowerCase() as `0x${string}`)) {
        const selector = tx.input.slice(0, 10);
        console.log(`Block #${b} -> To: ${tx.to} | Selector: ${selector} | Value: ${tx.value} | InputLen: ${tx.input.length}`);
      }
    }
  }
}

main().catch(console.error);
