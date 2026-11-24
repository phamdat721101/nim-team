import { createPublicClient, http, decodeEventLog } from 'viem';
import { arbitrum } from 'viem/chains';
import { MULTI_SPLIT_EXECUTOR_ABI } from './contracts/ArbitrumMultiSplitFlashExecutorArtifact.js';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });
const hash = '0xa27982015c84388c2e9a41993a937d5fa227ff76017ff6ea60ce1da10767733c';

async function inspect() {
  const receipt = await client.getTransactionReceipt({ hash });
  console.log('Status:    ', receipt.status);
  console.log('Block:     ', receipt.blockNumber);
  console.log('Gas Used:  ', receipt.gasUsed.toString());
  console.log('Logs Count:', receipt.logs.length);

  for (const log of receipt.logs) {
    try {
      const decoded = decodeEventLog({
        abi: MULTI_SPLIT_EXECUTOR_ABI,
        data: log.data,
        topics: log.topics
      });
      console.log('\n--- Decoded Event:', decoded.eventName, '---');
      console.log(JSON.stringify(decoded.args, (k, v) => typeof v === 'bigint' ? v.toString() : v, 2));
    } catch {}
  }
}
inspect().catch(console.error);
