import { createPublicClient, http, parseAbiItem, decodeEventLog } from 'viem';
import { base, arbitrum } from 'viem/chains';

const FILLED_V3_RELAY_ABI = [
  parseAbiItem('event FilledV3Relay(address inputToken, address outputToken, uint256 inputAmount, uint256 outputAmount, uint256 repaymentChainId, uint256 indexed originChainId, uint32 indexed depositId, uint32 fillDeadline, uint32 exclusivityDeadline, bytes32 exclusiveRelayer, address indexed relayer, (address recipient, address messageSender, bytes message) relayExecutionInfo)'),
  parseAbiItem('event FilledRelay(address inputToken, address outputToken, uint256 inputAmount, uint256 outputAmount, uint256 repaymentChainId, uint256 indexed originChainId, uint32 indexed depositId, uint32 fillDeadline, uint32 exclusivityDeadline, address exclusiveRelayer, address indexed relayer, (address recipient, bytes message) relayExecutionInfo)')
];

const TRANSFER_EVENT = parseAbiItem('event Transfer(address indexed from, address indexed to, uint256 value)');

async function inspectTx(client: any, txHash: `0x${string}`, chainName: string) {
  console.log(`\n================================================================================`);
  console.log(`   INSPECTING ${chainName.toUpperCase()} TX: ${txHash}`);
  console.log(`================================================================================`);

  const tx = await client.getTransaction({ hash: txHash });
  const receipt = await client.getTransactionReceipt({ hash: txHash });

  console.log(`From: ${tx.from}`);
  console.log(`To: ${tx.to}`);
  console.log(`Input Selector: ${tx.input.slice(0, 10)}`);
  console.log(`Gas Used: ${receipt.gasUsed} | Effective Gas Price: ${receipt.effectiveGasPrice}`);
  console.log(`Total Logs Emitted: ${receipt.logs.length}`);

  console.log('\n--- LOGS CHRONOLOGY ---');
  for (let i = 0; i < receipt.logs.length; i++) {
    const log = receipt.logs[i];
    let decoded: any = null;
    let label = 'Unknown Event';

    try {
      decoded = decodeEventLog({
        abi: FILLED_V3_RELAY_ABI,
        data: log.data,
        topics: log.topics
      });
      label = `Across FilledRelay (Deposit #${decoded.args.depositId})`;
    } catch {
      try {
        decoded = decodeEventLog({
          abi: [TRANSFER_EVENT],
          data: log.data,
          topics: log.topics
        });
        label = `ERC20 Transfer: from ${decoded.args.from.slice(0, 10)}... to ${decoded.args.to.slice(0, 10)}... val=${decoded.args.value}`;
      } catch {
        label = `Topic0: ${log.topics[0]?.slice(0, 18)}...`;
      }
    }

    console.log(`  [Log #${i}] Contract: ${log.address} | ${label}`);
    if (decoded && decoded.eventName.includes('Filled')) {
      console.log(`     -> InputAmount: ${decoded.args.inputAmount} | OutputAmount: ${decoded.args.outputAmount}`);
      console.log(`     -> Relayer: ${decoded.args.relayer} | ExclusiveRelayer: ${decoded.args.exclusiveRelayer}`);
      console.log(`     -> OriginChainId: ${decoded.args.originChainId} | RepaymentChainId: ${decoded.args.repaymentChainId}`);
    }
  }
}

async function run() {
  const baseClient = createPublicClient({ chain: base, transport: http('https://base-rpc.publicnode.com') });
  const arbClient = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

  // Base txs
  await inspectTx(baseClient, '0xd65355c4df9c6a28a0e4d5782559d1c61c1063c065045ab03b0248bb3d9498ab', 'base');
  await inspectTx(baseClient, '0x4dc26efe55a90ebc8a233bf3b0f05bd9840b8edfa2ce54529e7528cee6e1cd80', 'base');
  await inspectTx(baseClient, '0xd395311a8812dbe9ef644e77ddbab0513097ea2eae6640e5ad585b9d3082fb45', 'base');

  // Arb txs
  await inspectTx(arbClient, '0x634a7266b25d05560e14accce9c49af2b9f561193c4696e74109fd74cc1a35bc', 'arbitrum');
  await inspectTx(arbClient, '0x338293c66851db21444789983d362a840a864caf6be5fb8f2bd926032878ab49', 'arbitrum');
}

run().catch(console.error);
