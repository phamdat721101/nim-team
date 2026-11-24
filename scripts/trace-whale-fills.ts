import { initBaseOperatorContext, initOperatorContext } from './lib/live-config.js';
import { formatUnits, formatEther, getAddress } from 'viem';

async function main() {
  const [baseCtx, arbCtx] = await Promise.all([
    initBaseOperatorContext(),
    initOperatorContext()
  ]);

  const cases = [
    {
      name: 'Arbitrum Pro Filler 0x302649... (+$170.71)',
      chain: 'Arbitrum',
      client: arbCtx.publicClient,
      txHash: '0x7f95a602ac28ea1b06616c47400b43b222a07f4ab6f34e2b09a87e8bed86371d' as `0x${string}`
    },
    {
      name: 'Base Pro Filler 0xCB0C3e... (+$853k Notional Fill)',
      chain: 'Base',
      client: baseCtx.publicClient,
      txHash: '0x6a932e14ac74dac39c10902a4d59581282ed1fbf2087fb5878e20743c4c4e046' as `0x${string}`
    }
  ];

  for (const c of cases) {
    console.log('='.repeat(90));
    console.log(`FORENSIC TRACE: ${c.name}`);
    console.log(`TxHash: ${c.txHash}`);
    console.log('='.repeat(90));

    const [tx, receipt] = await Promise.all([
      c.client.getTransaction({ hash: c.txHash }),
      c.client.getTransactionReceipt({ hash: c.txHash })
    ]);

    const gasUsed = receipt.gasUsed;
    const gasPrice = receipt.effectiveGasPrice;
    const feeWei = gasUsed * gasPrice;
    const feeEth = formatEther(feeWei);

    console.log(`Block: #${receipt.blockNumber}`);
    console.log(`From (EOA):              ${tx.from}`);
    console.log(`To (Contract Invoked):   ${tx.to}`);
    console.log(`Gas Used:                ${gasUsed.toString()}`);
    console.log(`Gas Price:               ${formatUnits(gasPrice, 9)} gwei`);
    console.log(`Total Tx Cost:           ${feeEth} ETH (~$${(Number(feeEth) * 1800).toFixed(4)} USD)`);

    console.log(`\nEvent Logs (${receipt.logs.length} total events):`);
    const transferTopic = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
    for (let i = 0; i < receipt.logs.length; i++) {
      const l = receipt.logs[i];
      if (l.topics && l.topics[0] === transferTopic) {
        const token = l.address;
        const from = '0x' + l.topics[1]?.slice(-40);
        const to = '0x' + l.topics[2]?.slice(-40);
        const val = BigInt(l.data || '0');
        console.log(`  [Log #${i}] Transfer: Token ${token} | From: ${from} -> To: ${to} | Value: ${val.toString()}`);
      } else {
        console.log(`  [Log #${i}] Event: Address ${l.address} | Topic0: ${l.topics?.[0]?.slice(0, 18)}...`);
      }
    }
  }
}

main().catch(console.error);
