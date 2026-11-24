import { createPublicClient, http, parseAbiItem, formatEther, formatUnits } from 'viem';
import { base } from 'viem/chains';

const client = createPublicClient({ chain: base, transport: http('https://mainnet.base.org') });

const TRANSFER_EVENT = parseAbiItem('event Transfer(address indexed from, address indexed to, uint256 value)');

const sampleTxs = [
  '0x2b9af48653ded9f962528f22ca35fcbf7e0099f6c820cd407f45701e5200be70',
  '0x994c1933f12ebc89e5d6399056ea5b5fb55789f6eee7afe411a5c32c9c687370',
  '0x13b2a909406cf3837a2310dc415ebf74b4285d163bbd626a3af813831aa05e00',
  '0x3c28a8d2a62425a07a5d330235401109bc68312f371b861183f9cebafa2364df',
  '0xa81be61aa46b72bdc5f1eb344888e266f7e40cab9c6798d57fefd36c2d57ee93'
];

async function analyzeTxs() {
  console.log('=== DETAILED ON-CHAIN RECONSTRUCTION OF FLASH LOAN ARBITRAGE TRANSACTIONS TODAY ===\n');

  for (const hash of sampleTxs) {
    try {
      const [tx, receipt] = await Promise.all([
        client.getTransaction({ hash: hash as `0x${string}` }),
        client.getTransactionReceipt({ hash: hash as `0x${string}` })
      ]);

      console.log('--------------------------------------------------------------------------------');
      console.log(`Tx Hash: ${hash}`);
      console.log(`  Block: #${receipt.blockNumber} | Status: ${receipt.status === 'success' ? '✅ SUCCESS' : '❌ REVERTED'}`);
      console.log(`  From (Retail/EOA): ${tx.from}`);
      console.log(`  To (Contract):      ${tx.to}`);
      console.log(`  Gas Used:          ${receipt.gasUsed.toString()} units`);
      const gasFeeEth = formatEther(receipt.gasUsed * (receipt.effectiveGasPrice || 0n));
      console.log(`  Gas Cost:          ${gasFeeEth} ETH (~$${(Number(gasFeeEth) * 3100).toFixed(4)} USD)`);

      // Decode all token transfers
      console.log(`  Token Transfers:`);
      for (const log of receipt.logs) {
        if (log.topics[0] === '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef') {
          // Transfer event
          const from = '0x' + log.topics[1]?.slice(26);
          const to = '0x' + log.topics[2]?.slice(26);
          const val = BigInt(log.data);
          console.log(`    Token ${log.address}: ${from} -> ${to} | Val: ${val.toString()}`);
        }
      }
    } catch (e: any) {
      console.log(`Error analyzing ${hash}:`, e.message);
    }
  }
}

analyzeTxs().catch(console.error);
