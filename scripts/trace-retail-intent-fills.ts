import { initBaseOperatorContext, initOperatorContext } from './lib/live-config.js';
import { formatUnits, formatEther } from 'viem';

async function main() {
  const [baseCtx, arbCtx] = await Promise.all([
    initBaseOperatorContext(),
    initOperatorContext()
  ]);

  const target = {
    name: 'Retail Searcher 0xdeadc0de... (+$84.34 on Base)',
    chain: 'Base',
    client: baseCtx.publicClient,
    hash: '0x82153bfa04c67e28aab93781c221c2adcfc57e466efff15b25f4665e258b5cc9' as `0x${string}`
  };

  const [tx, receipt] = await Promise.all([
    target.client.getTransaction({ hash: target.hash }),
    target.client.getTransactionReceipt({ hash: target.hash })
  ]);

  console.log('='.repeat(90));
  console.log(`FORENSIC DISSECTION: ${target.name}`);
  console.log(`TxHash: ${target.hash}`);
  console.log('='.repeat(90));

  console.log(`Block: #${receipt.blockNumber}`);
  console.log(`EOA: ${tx.from}`);
  console.log(`Contract: ${tx.to}`);
  console.log(`Input Calldata Method Selector: ${tx.input.slice(0, 10)}`);
  console.log(`Calldata Length: ${tx.input.length} chars`);
  console.log(`Gas Used: ${receipt.gasUsed} (~$${(Number(formatEther(receipt.gasUsed * receipt.effectiveGasPrice)) * 3100).toFixed(4)} USD)`);

  console.log('\nAll Logs in Order:');
  const TRANSFER_TOPIC = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
  for (let i = 0; i < receipt.logs.length; i++) {
    const l = receipt.logs[i];
    if (l.topics && l.topics[0] === TRANSFER_TOPIC && l.topics.length >= 3) {
      const from = '0x' + l.topics[1].slice(-40);
      const to = '0x' + l.topics[2].slice(-40);
      const val = BigInt(l.data || '0');
      console.log(`  [Log #${i}] Transfer on ${l.address} | From: ${from} -> To: ${to} | Val: ${val.toString()}`);
    } else {
      console.log(`  [Log #${i}] Event on ${l.address} | Topic0: ${l.topics?.[0]}`);
    }
  }
}

main().catch(console.error);
