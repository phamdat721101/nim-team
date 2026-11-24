import { createPublicClient, http, formatEther } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

async function analyze() {
  const hash = '0x5e861553ae37f093d0e99bf284a0896b743f35d2d873d477d00a6e0b27df8207';
  const [tx, receipt] = await Promise.all([
    client.getTransaction({ hash }),
    client.getTransactionReceipt({ hash })
  ]);

  console.log(`Arbitrum Tx: ${hash}`);
  console.log(`  From (Retail EOA): ${tx.from}`);
  console.log(`  To (Contract):      ${tx.to}`);
  console.log(`  Gas Used:          ${receipt.gasUsed.toString()}`);
  console.log(`  Effective Gas Price: ${receipt.effectiveGasPrice?.toString()} wei`);
  const cost = formatEther(receipt.gasUsed * (receipt.effectiveGasPrice || 0n));
  console.log(`  Gas Cost:          ${cost} ETH (~$${(Number(cost) * 3100).toFixed(4)} USD)`);

  console.log(`  Transfers:`);
  for (const log of receipt.logs) {
    if (log.topics[0] === '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef') {
      const from = '0x' + log.topics[1]?.slice(26);
      const to = '0x' + log.topics[2]?.slice(26);
      const val = BigInt(log.data);
      console.log(`    Token ${log.address}: ${from} -> ${to} | Val: ${val.toString()}`);
    }
  }
}

analyze().catch(console.error);
