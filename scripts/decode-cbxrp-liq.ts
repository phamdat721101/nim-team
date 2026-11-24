import { createPublicClient, http, formatEther, formatUnits, parseAbiItem } from 'viem';
import { base } from 'viem/chains';

const client = createPublicClient({ chain: base, transport: http('https://mainnet.base.org') });

const hash = '0xf973bd69542856a82972ad65b0a72eadde7e565bf4c9f7bf344264b02794a68c';

async function decodeFlow() {
  const [tx, receipt] = await Promise.all([
    client.getTransaction({ hash }),
    client.getTransactionReceipt({ hash })
  ]);

  console.log('=== FULL DECONSTRUCTION OF WINNING BASE LIQUIDATION TODAY ===');
  console.log('Tx Hash:', hash);
  console.log('Time: 2026-11-17 06:20:39 UTC');
  console.log('Block:', receipt.blockNumber);
  console.log('Liquidator EOA:', tx.from);
  console.log('Bot Contract:', tx.to);
  console.log('Gas Used:', receipt.gasUsed.toString(), 'units');
  const gasCostEth = formatEther(receipt.gasUsed * (receipt.effectiveGasPrice || 0n));
  console.log('Gas Cost Paid:', gasCostEth, 'ETH (~$' + (Number(gasCostEth) * 3100).toFixed(2) + ' USD)');

  console.log('\nDecoded Logs:');
  for (const log of receipt.logs) {
    if (log.topics[0] === '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef') {
      const from = '0x' + log.topics[1]?.slice(26);
      const to = '0x' + log.topics[2]?.slice(26);
      const val = BigInt(log.data);
      console.log(`  [TRANSFER] Token ${log.address} | ${from} -> ${to} | Val: ${val.toString()}`);
    } else if (log.topics[0] === '0x5d5def464f661d3fec7a9ebdf36966940aa38eead109eb3e4f18f5be05106424') {
      console.log(`  [MORPHO LIQUIDATE EVENT] Address: ${log.address} | Data: ${log.data}`);
    } else if (log.topics[0] === '0x0d3648bd0f6ba80134a33ba9275ac585d9d315f0ad8355cddefde31afa28d0e9') {
      console.log(`  [MORPHO FLASHLOAN EVENT]`);
    } else {
      console.log(`  [LOG] Contract: ${log.address} | Topic0: ${log.topics[0]}`);
    }
  }
}

decodeFlow().catch(console.error);
