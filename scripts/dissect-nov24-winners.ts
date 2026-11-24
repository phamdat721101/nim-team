import { initBaseOperatorContext, initOperatorContext } from './lib/live-config.js';
import { formatUnits, formatEther, getAddress } from 'viem';

async function main() {
  const [baseCtx, arbCtx] = await Promise.all([
    initBaseOperatorContext(),
    initOperatorContext()
  ]);

  const txs = [
    {
      name: 'Base UniswapX Winner 0x225a38... (Tx 1)',
      chain: 'Base',
      client: baseCtx.publicClient,
      hash: '0x88ea8702f0553712d22d43f684b124ba7d00e1bdb07ea637b58a7d71f50f36e3' as `0x${string}`
    },
    {
      name: 'Base UniswapX Winner 0x302649... (Tx 2)',
      chain: 'Base',
      client: baseCtx.publicClient,
      hash: '0x483344383922c6dff6123cb2234e783bd2101e0a7333712216f3a0e38ce76ec9' as `0x${string}`
    },
    {
      name: 'Base UniswapX Winner 0x28aCF0... (Tx 3)',
      chain: 'Base',
      client: baseCtx.publicClient,
      hash: '0xf07518d17ebf1b547e1c551012ecf3a276955988c7d23e2fe4c005a59a8664fe' as `0x${string}`
    },
    {
      name: 'Arbitrum Aave v3 Whale Liquidation $1,619 USDC',
      chain: 'Arbitrum',
      client: arbCtx.publicClient,
      hash: '0x86688474573c9e3fc6b33c383f94480ddee18d191b0191e3ebed9aeff1724a43' as `0x${string}`
    }
  ];

  for (const item of txs) {
    console.log('='.repeat(90));
    console.log(`DISSECTION: ${item.name} on ${item.chain}`);
    console.log(`Hash: ${item.hash}`);
    console.log('='.repeat(90));

    const [tx, receipt] = await Promise.all([
      item.client.getTransaction({ hash: item.hash }),
      item.client.getTransactionReceipt({ hash: item.hash })
    ]);

    const gasWei = receipt.gasUsed * receipt.effectiveGasPrice;
    const gasEth = formatEther(gasWei);
    const gasUsd = Number(gasEth) * 1800; // conservative ETH $1800

    console.log(`Block: #${receipt.blockNumber} | TxIndex: ${receipt.transactionIndex}`);
    console.log(`From (EOA):    ${tx.from}`);
    console.log(`To (Target):   ${tx.to}`);
    console.log(`Gas Used:      ${receipt.gasUsed.toString()} (${formatUnits(receipt.effectiveGasPrice, 9)} gwei)`);
    console.log(`Gas Fee:       ${gasEth} ETH (~$${gasUsd.toFixed(4)} USD)`);
    console.log(`Selector:      ${tx.input.slice(0, 10)}`);

    console.log('\nTransfers & Key Events:');
    const TRANSFER = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
    for (let i = 0; i < receipt.logs.length; i++) {
      const l = receipt.logs[i];
      if (l.topics && l.topics[0] === TRANSFER && l.topics.length >= 3) {
        const from = '0x' + l.topics[1].slice(-40);
        const to = '0x' + l.topics[2].slice(-40);
        const val = BigInt(l.data || '0');
        console.log(`  [#${i}] Transfer on ${l.address} | ${from} -> ${to} | val: ${val.toString()}`);
      } else {
        console.log(`  [#${i}] Log on ${l.address} | Topic0: ${l.topics?.[0]?.slice(0, 20)}...`);
      }
    }
    console.log('\n');
  }
}

main().catch(console.error);
