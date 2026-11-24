import { createPublicClient, http, type Address } from 'viem';
import { base, arbitrum } from 'viem/chains';

const BASE_SPOKE_POOL = '0x09aea4b2242abc8bb4bb78d537a67a245a7bec64' as const;
const ARB_SPOKE_POOL = '0xe35e9842fceaca96570b734083f4a58e8f7c5f2a' as const;

async function run() {
  const baseClient = createPublicClient({ 
    chain: base, 
    transport: http('https://base-rpc.publicnode.com') 
  });
  const arbClient = createPublicClient({ 
    chain: arbitrum, 
    transport: http('https://arb1.arbitrum.io/rpc') 
  });

  const [baseHead, arbHead] = await Promise.all([
    baseClient.getBlockNumber(),
    arbClient.getBlockNumber()
  ]);

  console.log(`Base Head: #${baseHead} | Arb Head: #${arbHead}`);

  // Scan past 1,000 blocks on Base
  console.log('\n--- Scanning Base SpokePool (past 1,500 blocks) ---');
  const baseLogs = await baseClient.getLogs({
    address: BASE_SPOKE_POOL,
    fromBlock: baseHead - 1500n,
    toBlock: baseHead
  });

  console.log(`Found ${baseLogs.length} total logs emitted by Base SpokePool.`);
  const topicCounts: Record<string, number> = {};
  for (const l of baseLogs) {
    const t0 = l.topics[0] || 'no-topic';
    topicCounts[t0] = (topicCounts[t0] || 0) + 1;
  }
  console.log('Topic distribution:', topicCounts);

  // Group by txHash
  const baseTxs = Array.from(new Set(baseLogs.map(l => l.transactionHash)));
  console.log(`Unique txs: ${baseTxs.length}`);

  for (const txHash of baseTxs.slice(0, 10)) {
    const tx = await baseClient.getTransaction({ hash: txHash }).catch(() => null);
    const receipt = await baseClient.getTransactionReceipt({ hash: txHash }).catch(() => null);
    if (!tx || !receipt) continue;

    console.log(`\nTx: ${txHash}`);
    console.log(`  From: ${tx.from} | To: ${tx.to} | GasUsed: ${receipt.gasUsed} | Status: ${receipt.status}`);
    console.log(`  Selector: ${tx.input.slice(0, 10)}`);
    
    // Check all logs in this tx to see what contracts were called
    const logAddresses = receipt.logs.map(l => l.address.toLowerCase());
    console.log(`  Contracts involved (${receipt.logs.length} logs):`, Array.from(new Set(logAddresses)));
  }

  // Scan past 2,000 blocks on Arbitrum
  console.log('\n--- Scanning Arbitrum SpokePool (past 2,500 blocks) ---');
  const arbLogs = await arbClient.getLogs({
    address: ARB_SPOKE_POOL,
    fromBlock: arbHead - 2500n,
    toBlock: arbHead
  });

  console.log(`Found ${arbLogs.length} total logs emitted by Arb SpokePool.`);
  const arbTopicCounts: Record<string, number> = {};
  for (const l of arbLogs) {
    const t0 = l.topics[0] || 'no-topic';
    arbTopicCounts[t0] = (arbTopicCounts[t0] || 0) + 1;
  }
  console.log('Arb Topic distribution:', arbTopicCounts);

  const arbTxs = Array.from(new Set(arbLogs.map(l => l.transactionHash)));
  console.log(`Unique txs on Arb: ${arbTxs.length}`);

  for (const txHash of arbTxs.slice(0, 10)) {
    const tx = await arbClient.getTransaction({ hash: txHash }).catch(() => null);
    const receipt = await arbClient.getTransactionReceipt({ hash: txHash }).catch(() => null);
    if (!tx || !receipt) continue;

    console.log(`\nArb Tx: ${txHash}`);
    console.log(`  From: ${tx.from} | To: ${tx.to} | GasUsed: ${receipt.gasUsed} | Status: ${receipt.status}`);
    console.log(`  Selector: ${tx.input.slice(0, 10)}`);
    const logAddresses = receipt.logs.map(l => l.address.toLowerCase());
    console.log(`  Contracts involved (${receipt.logs.length} logs):`, Array.from(new Set(logAddresses)));
  }
}

run().catch(console.error);
