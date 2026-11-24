import { createPublicClient, http, formatUnits, formatEther, getAddress } from 'viem';
import { arbitrum, base } from 'viem/chains';

const arbClient = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });
const baseClient = createPublicClient({ chain: base, transport: http('https://mainnet.base.org') });

const ERC20_ABI = [
  { inputs: [], name: 'symbol', outputs: [{ name: '', type: 'string' }], stateMutability: 'view', type: 'function' },
  { inputs: [], name: 'decimals', outputs: [{ name: '', type: 'uint8' }], stateMutability: 'view', type: 'function' }
];

async function inspectLiquidation(client: any, hash: `0x${string}`, chainName: string) {
  console.log(`\n================================================================`);
  console.log(`INSPECTING ${chainName.toUpperCase()} LIQUIDATION: ${hash}`);
  console.log(`================================================================`);

  const receipt = await client.getTransactionReceipt({ hash });
  const tx = await client.getTransaction({ hash });

  console.log(`Block: #${receipt.blockNumber} | Status: ${receipt.status.toUpperCase()}`);
  console.log(`Bot Initiator: ${tx.from}`);
  console.log(`Contract:      ${tx.to}`);
  console.log(`Gas Used:      ${receipt.gasUsed.toString()} units`);
  const gasEth = formatEther(receipt.gasUsed * receipt.effectiveGasPrice);
  console.log(`Gas Cost:      ${gasEth} ETH (~$${(Number(gasEth) * 2720).toFixed(4)} USD)`);

  const transferTopic = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
  const transfers = receipt.logs.filter((l: any) => l.topics[0] === transferTopic);

  console.log(`Transfers (${transfers.length}):`);
  for (let i = 0; i < transfers.length; i++) {
    const l = transfers[i];
    const token = l.address;
    let symbol = 'UNKNOWN';
    let decimals = 18;
    try {
      symbol = await client.readContract({ address: token, abi: ERC20_ABI, functionName: 'symbol' });
      decimals = await client.readContract({ address: token, abi: ERC20_ABI, functionName: 'decimals' });
    } catch {}
    const from = '0x' + l.topics[1].slice(26);
    const to = '0x' + l.topics[2].slice(26);
    const amt = formatUnits(BigInt(l.data), decimals);
    console.log(`  [${i + 1}] ${symbol.padEnd(8)}: ${amt.padEnd(16)} from ${from.slice(0, 10)}... to ${to.slice(0, 10)}...`);
  }
}

async function main() {
  await inspectLiquidation(arbClient, '0x2a72af867d1f706232a62c4ce773aa2dfb1a467c6d5f60a177c222bbf8de02ee', 'Arbitrum One');
  await inspectLiquidation(baseClient, '0x229ab24b38d825c4e58e01cf6c4a9b38dafaf96df8f6a531693e0e023f6d812f', 'Base');
}

main().catch(console.error);
