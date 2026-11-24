import { createPublicClient, http, parseAbiItem, decodeEventLog, formatUnits } from 'viem';
import { base, arbitrum } from 'viem/chains';

const FILLED_TOPIC = '0x44b559f101f8fbcc8a0ea43fa91a05a729a5ea6e14a7c75aa750374690137208';
const BASE_SPOKE_POOL = '0x09aea4b2242abc8bb4bb78d537a67a245a7bec64' as const;
const ARB_SPOKE_POOL = '0xe35e9842fceaca96570b734083f4a58e8f7c5f2a' as const;

const FLASH_TOPICS = new Set([
  '0x0d34572f33d0607a8362f6b505ad08b5becace215b5fb503a047a3398fe3e134', // Balancer Vault
  '0xef530e2f203bd44e613633e380f503059ee69e120802676486014b0368a6cab3', // Aave v3
  '0x328d44747eb481a804a91917fbf7b02c0b741029c29d0f419d8544e4b5be2d12', // Morpho Blue
  '0xbdbdb717b491055745087580b0de842114634c9c42fb93d145c7378da34315cc', // Uniswap v3 Flash
  '0x631042c832b07824d2b9f333bc0872992f10da28ba4b7164f4b16d5b13b00f0a'  // DODO FlashLoan
]);

async function analyzeChain(client: any, spokePool: `0x${string}`, scanBlocks: bigint, chainName: string) {
  const head = await client.getBlockNumber();
  console.log(`\n================================================================================`);
  console.log(`   SCANNING ${chainName.toUpperCase()} SPOKEPOOL (Past ${scanBlocks} blocks, head #${head})`);
  console.log(`================================================================================`);

  const chunkSize = 2000n;
  const logs: any[] = [];
  for (let b = head - scanBlocks; b < head; b += chunkSize) {
    const to = b + chunkSize - 1n > head ? head : b + chunkSize - 1n;
    const l = await client.getLogs({
      address: spokePool,
      topics: [FILLED_TOPIC],
      fromBlock: b,
      toBlock: to
    }).catch((e: any) => { console.error(`Error chunk ${b}-${to}:`, e.message); return []; });
    logs.push(...l);
  }

  console.log(`Discovered ${logs.length} FilledRelay logs on ${chainName}.`);
  const uniqueTxs = Array.from(new Set(logs.map(l => l.transactionHash as `0x${string}`)));
  console.log(`Fetching receipts for ${uniqueTxs.length} unique fill txs in parallel...`);

  const receipts: any[] = [];
  const batchSize = 15;
  for (let i = 0; i < uniqueTxs.length; i += batchSize) {
    const chunk = uniqueTxs.slice(i, i + batchSize);
    const rBatch = await Promise.all(chunk.map(h => client.getTransactionReceipt({ hash: h }).catch(() => null)));
    for (const r of rBatch) {
      if (r) receipts.push(r);
    }
  }

  console.log(`Successfully fetched ${receipts.length} receipts.`);

  const relayerTally: Record<string, { fills: number; flashCount: number; gasTotal: bigint; contracts: Set<string> }> = {};
  const flashTxs: any[] = [];

  for (const r of receipts) {
    const to = (r.to || 'contract-creation').toLowerCase();
    const from = r.from.toLowerCase();
    const key = to === spokePool.toLowerCase() ? `direct-eoa:${from}` : `contract:${to}`;

    if (!relayerTally[key]) {
      relayerTally[key] = { fills: 0, flashCount: 0, gasTotal: 0n, contracts: new Set() };
    }
    relayerTally[key].fills++;
    relayerTally[key].gasTotal += r.gasUsed;

    let hasFlash = false;
    for (const l of r.logs) {
      relayerTally[key].contracts.add(l.address.toLowerCase());
      const top = l.topics[0]?.toLowerCase();
      if (FLASH_TOPICS.has(top)) {
        hasFlash = true;
        flashTxs.push({
          txHash: r.transactionHash,
          block: r.blockNumber,
          gasUsed: r.gasUsed,
          flashEmitter: l.address,
          relayerContract: to,
          eoa: from
        });
      }
    }
    if (hasFlash) {
      relayerTally[key].flashCount++;
    }
  }

  console.log(`\n--- ${chainName.toUpperCase()} RELAYER ARCHITECTURES & FILL COUNTS ---`);
  const sorted = Object.entries(relayerTally).sort((a, b) => b[1].fills - a[1].fills);
  for (const [r, stat] of sorted) {
    console.log(`  ${r}: ${stat.fills} fills | Flash Fills: ${stat.flashCount} | Avg Gas: ${Number(stat.gasTotal / BigInt(stat.fills))} | Contracts Touched: ${stat.contracts.size}`);
  }

  console.log(`\n--- FLASH-FUNDED RELAY FILLS ON ${chainName.toUpperCase()} ---`);
  console.log(`Total Flash-Funded Fills Found: ${flashTxs.length}`);
  for (const f of flashTxs) {
    console.log(`  🔥 Tx: ${f.txHash} | Blk: ${f.block} | Gas: ${f.gasUsed} | Flash Emitter: ${f.flashEmitter} | Contract: ${f.relayerContract} | EOA: ${f.eoa}`);
  }

  return { totalFills: logs.length, flashTxs };
}

async function run() {
  const baseClient = createPublicClient({ chain: base, transport: http('https://base-rpc.publicnode.com') });
  const arbClient = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

  const baseRes = await analyzeChain(baseClient, BASE_SPOKE_POOL, 10000n, 'base');
  const arbRes = await analyzeChain(arbClient, ARB_SPOKE_POOL, 20000n, 'arbitrum');

  console.log('\n================================================================================');
  console.log('   FORENSICS COMPLETE                                                           ');
  console.log(`   Base Fills: ${baseRes.totalFills} (${baseRes.flashTxs.length} flash-funded)  `);
  console.log(`   Arb Fills:  ${arbRes.totalFills} (${arbRes.flashTxs.length} flash-funded)   `);
  console.log('================================================================================');
}

run().catch(console.error);
