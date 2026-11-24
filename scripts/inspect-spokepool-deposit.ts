import { initOperatorContext } from './lib/live-config.js';
import { getAddress, decodeFunctionData, parseAbi } from 'viem';

async function main() {
  const res = await fetch('https://api.openchain.xyz/signature-database/v1/lookup?function=0x582e3889&error=0x582e3889');
  const data = await res.json();
  console.log('OpenChain results:', JSON.stringify(data, null, 2));
}

main().catch(console.error);








