import { createPublicClient, http, parseAbiItem, decodeEventLog } from 'viem';
import { base, arbitrum } from 'viem/chains';

const FILLED_TOPIC = '0x44b559f101f8fbcc8a0ea43fa91a05a729a5ea6e14a7c75aa750374690137208';
const BASE_SPOKE_POOL = '0x09aea4b2242abc8bb4bb78d537a67a245a7bec64' as const;
const ARB_SPOKE_POOL = '0xe35e9842fceaca96570b734083f4a58e8f7c5f2a' as const;

async function run() {
  const baseClient = createPublicClient({ chain: base, transport: http('https://base-rpc.publicnode.com') });
  const arbClient = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

  const [baseHead, arbHead] = await Promise.all([baseClient.getBlockNumber(), arbClient.getBlockNumber()]);

  console.log('Fetching logs with FILLED_TOPIC on Base (past 3,000 blocks)...');
  const baseLogs = await baseClient.getLogs({
    address: BASE_SPOKE_POOL,
    topics: [FILLED_TOPIC],
    fromBlock: baseHead - 3000n,
    toBlock: baseHead
  });

  console.log(`Found ${baseLogs.length} FilledRelay logs on Base.`);
  for (const l of baseLogs.slice(-10)) {
    const tx = await baseClient.getTransaction({ hash: l.transactionHash });
    const receipt = await baseClient.getTransactionReceipt({ hash: l.transactionHash });
    console.log(`\nBase Fill Tx: ${l.transactionHash}`);
    console.log(`  From: ${tx.from} | To: ${tx.to} | Selector: ${tx.input.slice(0, 10)} | Gas: ${receipt.gasUsed}`);
    console.log(`  All contracts in tx (${receipt.logs.length} logs):`, Array.from(new Set(receipt.logs.map((x: any) => x.address.toLowerCase()))));
    // Check if flashloan topic exists in any log
    for (const rLog of receipt.logs) {
      const top = rLog.topics[0]?.toLowerCase();
      if (top === '0x0d34572f33d0607a8362f6b505ad08b5becace215b5fb503a047a3398fe3e134' || // Balancer
          top === '0xef530e2f203bd44e613633e380f503059ee69e120802676486014b0368a6cab3' || // Aave
          top === '0x328d44747eb481a804a91917fbf7b02c0b741029c29d0f419d8544e4b5be2d12' || // Morpho
          top === '0xbdbdb717b491055745087580b0de842114634c9c42fb93d145c7378da34315cc'    // Uni v3
      ) {
        console.log(`  🔥 FLASHLOAN DETECTED in tx ${l.transactionHash} from emitter ${rLog.address}!`);
      }
    }
  }

  console.log('\nFetching logs with FILLED_TOPIC on Arbitrum (past 5,000 blocks)...');
  const arbLogs = await arbClient.getLogs({
    address: ARB_SPOKE_POOL,
    topics: [FILLED_TOPIC],
    fromBlock: arbHead - 5000n,
    toBlock: arbHead
  });

  console.log(`Found ${arbLogs.length} FilledRelay logs on Arbitrum.`);
  for (const l of arbLogs.slice(-10)) {
    const tx = await arbClient.getTransaction({ hash: l.transactionHash });
    const receipt = await arbClient.getTransactionReceipt({ hash: l.transactionHash });
    console.log(`\nArb Fill Tx: ${l.transactionHash}`);
    console.log(`  From: ${tx.from} | To: ${tx.to} | Selector: ${tx.input.slice(0, 10)} | Gas: ${receipt.gasUsed}`);
    console.log(`  All contracts in tx (${receipt.logs.length} logs):`, Array.from(new Set(receipt.logs.map((x: any) => x.address.toLowerCase()))));
    for (const rLog of receipt.logs) {
      const top = rLog.topics[0]?.toLowerCase();
      if (top === '0x0d34572f33d0607a8362f6b505ad08b5becace215b5fb503a047a3398fe3e134' ||
          top === '0xef530e2f203bd44e613633e380f503059ee69e120802676486014b0368a6cab3' ||
          top === '0x328d44747eb481a804a91917fbf7b02c0b741029c29d0f419d8544e4b5be2d12' ||
          top === '0xbdbdb717b491055745087580b0de842114634c9c42fb93d145c7378da34315cc'
      ) {
        console.log(`  🔥 FLASHLOAN DETECTED in tx ${l.transactionHash} from emitter ${rLog.address}!`);
      }
    }
  }
}

run().catch(console.error);
