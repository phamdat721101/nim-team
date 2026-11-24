import { createPublicClient, http, formatEther, parseAbiItem } from 'viem';
import { base } from 'viem/chains';

const client = createPublicClient({ chain: base, transport: http('https://mainnet.base.org') });

const txs = [
  '0xf973bd69542856a82972ad65b0a72eadde7e565bf4c9f7bf344264b02794a68c',
  '0x8ac57630ec6e212da7b9bad5a07414a99e900b1d69cb3df5e1d12bb840f609e9'
];

async function inspectTxs() {
  for (const hash of txs) {
    console.log('================================================================');
    console.log('TX:', hash);
    const [tx, receipt] = await Promise.all([
      client.getTransaction({ hash: hash as `0x${string}` }),
      client.getTransactionReceipt({ hash: hash as `0x${string}` })
    ]);
    console.log('Block:', receipt.blockNumber);
    console.log('From (Liquidator EOA):', tx.from);
    console.log('To (Contract):', tx.to);
    console.log('Transaction Index in Block:', receipt.transactionIndex);
    console.log('Gas Used:', receipt.gasUsed.toString());
    console.log('Effective Gas Price:', receipt.effectiveGasPrice?.toString());

    // Check preceding transaction in the same block
    const block = await client.getBlock({ blockNumber: receipt.blockNumber, includeTransactions: true });
    console.log('Total Txs in Block:', block.transactions.length);
    const idx = receipt.transactionIndex;
    if (idx > 0) {
      const prevTx = block.transactions[idx - 1];
      console.log('Preceding Tx in Same Block (index ' + (idx - 1) + '):');
      console.log('  From:', typeof prevTx === 'object' ? prevTx.from : 'hash');
      console.log('  To:', typeof prevTx === 'object' ? prevTx.to : 'hash');
    }
  }
}

inspectTxs().catch(console.error);
