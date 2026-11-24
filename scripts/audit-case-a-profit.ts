import { createPublicClient, http, formatUnits, formatEther, getAddress } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({
  chain: arbitrum,
  transport: http('https://arb1.arbitrum.io/rpc')
});

async function auditCaseA() {
  const hash = '0x35cb3647a7ac1017636bef5f3896ab4f258a92443ed66d5343bcd4a3443db5a2';
  const receipt = await client.getTransactionReceipt({ hash });
  const tx = await client.getTransaction({ hash });

  console.log('--- TRANSACTION METRICS ---');
  console.log('Hash:           https://arbiscan.io/tx/' + hash);
  console.log('Block Number:   #' + receipt.blockNumber);
  console.log('From (Sender):  ' + tx.from);
  console.log('To (Contract):  ' + tx.to);
  console.log('Gas Used:       ' + receipt.gasUsed.toString() + ' units');
  console.log('Gas Price:      ' + formatUnits(receipt.effectiveGasPrice, 9) + ' Gwei');

  const gasFeeEth = receipt.gasUsed * receipt.effectiveGasPrice;
  const gasFeeEthFormatted = formatEther(gasFeeEth);
  const ethPrice = 2720;
  const gasFeeUsd = Number(gasFeeEthFormatted) * ethPrice;
  console.log(`Gas Cost:       ${gasFeeEthFormatted} ETH (~$${gasFeeUsd.toFixed(4)} USD)`);

  console.log('\n--- TOKEN BALANCE DELTAS ---');
  const transferTopic = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
  const transfers = receipt.logs.filter(l => l.topics[0] === transferTopic);

  const ERC20_ABI = [
    { inputs: [], name: 'symbol', outputs: [{ name: '', type: 'string' }], stateMutability: 'view', type: 'function' },
    { inputs: [], name: 'decimals', outputs: [{ name: '', type: 'uint8' }], stateMutability: 'view', type: 'function' }
  ];

  const deltas: Record<string, Record<string, { delta: bigint; decimals: number; symbol: string }>> = {};

  for (const l of transfers) {
    const token = l.address;
    let symbol = 'UNKNOWN';
    let decimals = 18;
    try {
      symbol = await client.readContract({ address: token, abi: ERC20_ABI, functionName: 'symbol' });
      decimals = await client.readContract({ address: token, abi: ERC20_ABI, functionName: 'decimals' });
    } catch {}

    const from = '0x' + l.topics[1].slice(26);
    const to = '0x' + l.topics[2].slice(26);
    const val = BigInt(l.data);

    if (!deltas[from]) deltas[from] = {};
    if (!deltas[from][token]) deltas[from][token] = { delta: 0n, decimals, symbol };
    deltas[from][token].delta -= val;

    if (!deltas[to]) deltas[to] = {};
    if (!deltas[to][token]) deltas[to][token] = { delta: 0n, decimals, symbol };
    deltas[to][token].delta += val;
  }

  for (const [addr, tokens] of Object.entries(deltas)) {
    console.log(`\nAddress: ${addr}`);
    for (const [tokenAddr, info] of Object.entries(tokens)) {
      if (info.delta !== 0n) {
        const sign = info.delta > 0n ? '+' : '';
        console.log(`  ${info.symbol.padEnd(10)}: ${sign}${formatUnits(info.delta, info.decimals)}`);
      }
    }
  }

  // Also check if any ETH balance changed for the sender
  console.log('\n--- CALLDATA & FUNCTION ---');
  console.log('Method ID: ' + tx.input.slice(0, 10));
}

auditCaseA().catch(console.error);
