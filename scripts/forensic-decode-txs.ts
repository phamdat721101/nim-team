import { createPublicClient, http, formatUnits, formatEther, parseAbiItem, getAddress } from 'viem';
import { arbitrum, base } from 'viem/chains';

const arbClient = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });
const baseClient = createPublicClient({ chain: base, transport: http('https://mainnet.base.org') });

const ERC20_ABI = [
  {
    inputs: [{ name: 'account', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function'
  },
  {
    inputs: [],
    name: 'symbol',
    outputs: [{ name: '', type: 'string' }],
    stateMutability: 'view',
    type: 'function'
  },
  {
    inputs: [],
    name: 'decimals',
    outputs: [{ name: '', type: 'uint8' }],
    stateMutability: 'view',
    type: 'function'
  }
] as const;

async function decodeTransfers(client: any, receipt: any) {
  const transferTopic = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
  const logs = receipt.logs.filter((l: any) => l.topics[0] === transferTopic);
  const details = [];

  for (const log of logs) {
    const tokenAddr = log.address;
    const from = '0x' + log.topics[1].slice(26);
    const to = '0x' + log.topics[2].slice(26);
    const rawVal = BigInt(log.data);

    let symbol = 'UNKNOWN';
    let decimals = 18;
    try {
      symbol = await client.readContract({ address: tokenAddr, abi: ERC20_ABI, functionName: 'symbol' });
      decimals = await client.readContract({ address: tokenAddr, abi: ERC20_ABI, functionName: 'decimals' });
    } catch {}

    const amountFormatted = formatUnits(rawVal, decimals);
    details.push({ tokenAddr, symbol, from, to, amount: amountFormatted, rawVal });
  }
  return details;
}

async function inspectArbitrumTx(txHash: `0x${string}`) {
  console.log(`\n================================================================`);
  console.log(`FORENSIC DECODING ARBITRUM TX: ${txHash}`);
  console.log(`================================================================`);

  const receipt = await arbClient.getTransactionReceipt({ hash: txHash });
  const tx = await arbClient.getTransaction({ hash: txHash });
  const transfers = await decodeTransfers(arbClient, receipt);

  console.log(`Block: #${receipt.blockNumber} | Status: ${receipt.status.toUpperCase()}`);
  console.log(`Bot / Initiator: ${tx.from}`);
  console.log(`Contract:        ${tx.to}`);
  console.log(`Gas Cost:        ${formatEther(receipt.gasUsed * receipt.effectiveGasPrice)} ETH`);
  console.log(`Transfers (${transfers.length}):`);
  transfers.forEach((t, i) => {
    console.log(`  [${i + 1}] ${t.symbol.padEnd(8)}: ${t.amount} from ${t.from.slice(0, 10)}... to ${t.to.slice(0, 10)}...`);
  });
}

async function inspectBaseTx(txHash: `0x${string}`) {
  console.log(`\n================================================================`);
  console.log(`FORENSIC DECODING BASE TX: ${txHash}`);
  console.log(`================================================================`);

  const receipt = await baseClient.getTransactionReceipt({ hash: txHash });
  const tx = await baseClient.getTransaction({ hash: txHash });
  const transfers = await decodeTransfers(baseClient, receipt);

  console.log(`Block: #${receipt.blockNumber} | Status: ${receipt.status.toUpperCase()}`);
  console.log(`Bot / Initiator: ${tx.from}`);
  console.log(`Contract:        ${tx.to}`);
  console.log(`Gas Cost:        ${formatEther(receipt.gasUsed * receipt.effectiveGasPrice)} ETH`);
  console.log(`Transfers (${transfers.length}):`);
  transfers.forEach((t, i) => {
    console.log(`  [${i + 1}] ${t.symbol.padEnd(8)}: ${t.amount} from ${t.from.slice(0, 10)}... to ${t.to.slice(0, 10)}...`);
  });
}

async function main() {
  // Arbitrum One tx
  await inspectArbitrumTx('0xe0c0b5f6c55372c024eee6544e60db344e939a2a3a986e9f19d5b167bec41e7f');
  // Base txs
  await inspectBaseTx('0x23db289423b1138cec81d7dbf4145cfe69d7a9a2e7f09cd81c913cee925db6fb');
  await inspectBaseTx('0x1684fff4fb9ca05f5b374e38cbefc21b3c50902729b60a62f787dda50d4430ea');
}

main().catch(console.error);
