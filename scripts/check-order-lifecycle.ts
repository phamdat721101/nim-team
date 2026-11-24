import { initBaseOperatorContext } from './lib/live-config.js';
import { formatUnits, formatEther } from 'viem';

async function main() {
  const baseCtx = await initBaseOperatorContext();
  const client = baseCtx.publicClient;

  const txs = [
    { name: 'Fill of 0x15351bff', hash: '0x5609ecec9da028b2fecd9626ee8e0976a59a93a0b2a3cd4968c9194f7e6dd571' as `0x${string}` },
    { name: 'Fill of 0x66e7e904', hash: '0x7e871f9ceaa7abf43532d74b8cc9ef5888f850c118d22c81743f1e9d6e875e54' as `0x${string}` }
  ];

  for (const t of txs) {
    console.log('='.repeat(80));
    console.log(`Analyzing Exclusive Fill: ${t.name} (${t.hash})`);
    console.log('='.repeat(80));

    const [tx, receipt] = await Promise.all([
      client.getTransaction({ hash: t.hash }),
      client.getTransactionReceipt({ hash: t.hash })
    ]);

    const gasUsed = receipt.gasUsed;
    const gasPrice = receipt.effectiveGasPrice;
    const feeEth = formatEther(gasUsed * gasPrice);
    const gasCostUsd = Number(feeEth) * 3100;

    console.log(`Block: #${receipt.blockNumber}`);
    console.log(`EOA: ${tx.from}`);
    console.log(`Contract: ${tx.to}`);
    console.log(`Gas Used: ${gasUsed} (~$${gasCostUsd.toFixed(4)} USD)`);

    const TRANSFER_TOPIC = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
    console.log(`Token Transfers (${receipt.logs.filter(l => l.topics[0] === TRANSFER_TOPIC).length}):`);
    for (const l of receipt.logs) {
      if (l.topics && l.topics[0] === TRANSFER_TOPIC && l.topics.length >= 3) {
        const from = '0x' + l.topics[1].slice(-40);
        const to = '0x' + l.topics[2].slice(-40);
        const val = BigInt(l.data || '0');
        console.log(`  Token: ${l.address} | From: ${from.slice(0, 10)}... -> To: ${to.slice(0, 10)}... | Val: ${val.toString()}`);
      }
    }
  }
}

main().catch(console.error);
