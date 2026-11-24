import { createPublicClient, http, parseAbi } from 'viem';
import { base } from 'viem/chains';
import { initBaseOperatorContext } from './lib/live-config.js';

const client = createPublicClient({ chain: base, transport: http('https://mainnet.base.org') });
const ABI = parseAbi(['function owner() view returns (address)']);

async function check() {
  const ctx = await initBaseOperatorContext();
  const owner = await client.readContract({ address: ctx.executorAddress!, abi: ABI, functionName: 'owner' });
  console.log('Contract Address:', ctx.executorAddress);
  console.log('Contract Owner:  ', owner);
  console.log('Sender Address:  ', ctx.account.address);
  console.log('Match:           ', owner.toLowerCase() === ctx.account.address.toLowerCase());
}

check().catch(console.error);
