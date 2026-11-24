import { createPublicClient, http, parseUnits, formatEther, formatUnits, getAddress } from 'viem';
import { arbitrum } from 'viem/chains';
import { initOperatorContext } from './lib/live-config.js';
import { FLASH_EXECUTOR_ABI } from './contracts/ArbitrumFlashLoanExecutorArtifact.js';

const TOKENS = {
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'),
  ARB: getAddress('0x912CE59144191C1204E64559FE8253a0e49E6548')
};

async function main() {
  const ctx = await initOperatorContext();
  const executor = ctx.executorAddress;
  console.log('Broadcasting live flash loan trade for ARB/WETH on Arbitrum One...');
  console.log('Executor Address:', executor);
  console.log('Operator Wallet: ', ctx.account.address);

  const arbParams = {
    flashToken: TOKENS.WETH,
    flashAmount: parseUnits('0.0005', 18),
    targetToken: TOKENS.ARB,
    buyVenue: 2, // PANCAKESWAP_V3
    sellVenue: 0, // CAMELOT_V3
    uniFee: 100,
    minProfit: 1n
  };

  // 1. Simulate first
  console.log('Running preflight simulation...');
  await ctx.publicClient.simulateContract({
    address: executor,
    abi: FLASH_EXECUTOR_ABI,
    functionName: 'executeDexPairArbitrage',
    args: [arbParams],
    account: ctx.account.address
  });
  console.log('✅ Simulation verified! Broadcasting to sequencer...');

  // 2. Broadcast
  const txHash = await ctx.walletClient.writeContract({
    address: executor,
    abi: FLASH_EXECUTOR_ABI,
    functionName: 'executeDexPairArbitrage',
    args: [arbParams]
  });

  console.log(`🚀 Transaction Broadcast: https://arbiscan.io/tx/${txHash}`);
  console.log('Waiting for block confirmation...');

  const receipt = await ctx.publicClient.waitForTransactionReceipt({ hash: txHash });
  console.log(`\n🎉 TRANSACTION MINED! Status: ${receipt.status}`);
  console.log(`- Block Number: #${receipt.blockNumber}`);
  console.log(`- Gas Used:     ${receipt.gasUsed.toString()} units`);
  const gasCostEth = Number(formatEther(receipt.gasUsed * receipt.effectiveGasPrice));
  console.log(`- Gas Cost:     ${gasCostEth.toFixed(6)} ETH (~$${(gasCostEth * 2720).toFixed(4)} USD)`);

  const wethBal = await ctx.publicClient.readContract({
    address: TOKENS.WETH,
    abi: [{ type: 'function', name: 'balanceOf', inputs: [{ name: 'account', type: 'address' }], outputs: [{ name: '', type: 'uint256' }], stateMutability: 'view' }],
    functionName: 'balanceOf',
    args: [ctx.account.address]
  });
  console.log(`- Operator WETH Balance: ${formatUnits(wethBal, 18)} WETH (raw: ${wethBal.toString()})`);
}

main().catch(console.error);
