import { createPublicClient, http, parseAbiItem, formatEther, formatUnits } from 'viem';
import { base } from 'viem/chains';

const client = createPublicClient({ chain: base, transport: http('https://mainnet.base.org') });

const MORPHO_BLUE = '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb';
const FLASH_EVENT = parseAbiItem('event FlashLoan(address indexed caller, address indexed token, uint256 assets)');
const TRANSFER_EVENT = parseAbiItem('event Transfer(address indexed from, address indexed to, uint256 value)');

async function scanRecentRetail() {
  const head = await client.getBlockNumber();
  console.log(`Scanning Base past 500 blocks from #${head - 500n} to #${head}...`);
  const logs = await client.getLogs({
    address: MORPHO_BLUE,
    event: FLASH_EVENT,
    fromBlock: head - 500n,
    toBlock: head
  }).catch(() => []);

  console.log(`Found ${logs.length} Morpho Blue flash loans in last ~16 minutes!`);
  const txHashes = Array.from(new Set(logs.map(l => l.transactionHash))).slice(0, 5);

  for (const hash of txHashes) {
    try {
      const [tx, receipt] = await Promise.all([
        client.getTransaction({ hash: hash as `0x${string}` }),
        client.getTransactionReceipt({ hash: hash as `0x${string}` })
      ]);
      const gasFeeEth = formatEther(receipt.gasUsed * (receipt.effectiveGasPrice || 0n));
      console.log('----------------------------------------------------------------');
      console.log('Flash Tx:', hash);
      console.log('  From (Caller EOA):', tx.from);
      console.log('  To (Bot Contract):', tx.to);
      console.log('  Gas Fee:', gasFeeEth, 'ETH (~$' + (Number(gasFeeEth) * 3100).toFixed(4) + ' USD)');
      console.log('  Total Logs/Events:', receipt.logs.length);
    } catch {}
  }
}

scanRecentRetail().catch(console.error);
