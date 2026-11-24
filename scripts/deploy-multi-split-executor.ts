import { formatEther } from 'viem';
import { initOperatorContext, checkGasBalance, saveLiveState } from './lib/live-config.js';
import { MULTI_SPLIT_EXECUTOR_ABI, MULTI_SPLIT_EXECUTOR_BYTECODE } from './contracts/ArbitrumMultiSplitFlashExecutorArtifact.js';

async function main() {
  console.log('================================================================================');
  console.log('       ARBITRUM ONE: DEPLOY MULTI-SPLIT FLASH LOAN EXECUTOR CONTRACT             ');
  console.log('================================================================================\n');

  const ctx = await initOperatorContext();
  const operatorAddress = ctx.account.address;

  console.log(`[OPERATOR PROFILE]`);
  console.log(`  - Address: ${operatorAddress}`);
  console.log(`  - RPC URL: ${ctx.rpcUrl}`);
  console.log(`  - Treasury Vault / Profit Receiver: ${ctx.treasuryAddress}\n`);

  const gas = await checkGasBalance(ctx.publicClient, operatorAddress);
  console.log(`[GAS FEE AUDIT]`);
  console.log(`  - Current ETH Balance: ${gas.balanceEth.toFixed(6)} ETH`);
  console.log(`  - Arbitrum Gas Price:  ${gas.gasPriceGwei.toFixed(4)} Gwei`);

  if (gas.balanceEth < 0.0003) {
    console.error(`\n❌ [ERROR] Insufficient ETH balance for deployment!`);
    process.exit(1);
  }

  console.log(`  - Status: ✅ Ready for deployment\n`);
  console.log(`[DEPLOYMENT BROADCAST]`);
  console.log(`  Deploying ArbitrumMultiSplitFlashExecutor...`);

  const hash = await ctx.walletClient.deployContract({
    abi: MULTI_SPLIT_EXECUTOR_ABI,
    bytecode: MULTI_SPLIT_EXECUTOR_BYTECODE,
    args: [ctx.treasuryAddress]
  });

  console.log(`  - Broadcast Tx Hash: ${hash}`);
  console.log(`  - Waiting for Arbitrum Nitro block inclusion...`);

  const receipt = await ctx.publicClient.waitForTransactionReceipt({ hash });

  if (receipt.status !== 'success') {
    console.error(`\n❌ Deployment transaction reverted! Hash: ${hash}`);
    process.exit(1);
  }

  const deployedAddress = receipt.contractAddress!;
  const gasUsed = receipt.gasUsed;
  const effectiveGasPrice = receipt.effectiveGasPrice;
  const deployCostWei = gasUsed * effectiveGasPrice;
  const deployCostEth = Number(formatEther(deployCostWei));

  console.log(`\n================================================================================`);
  console.log(`🎉 DEPLOYMENT SUCCESSFUL!`);
  console.log(`================================================================================`);
  console.log(`  - Contract Address:   ${deployedAddress}`);
  console.log(`  - Arbiscan Explorer:  https://arbiscan.io/address/${deployedAddress}`);
  console.log(`  - Transaction Hash:   https://arbiscan.io/tx/${hash}`);
  console.log(`  - Block Number:       #${receipt.blockNumber}`);
  console.log(`  - Gas Used:           ${gasUsed.toString()} units`);
  console.log(`  - Actual Deploy Cost: ${deployCostEth.toFixed(6)} ETH (~$${(deployCostEth * 2500).toFixed(4)} USD)`);

  // Persist address to state file
  saveLiveState({
    flashExecutorAddress: deployedAddress,
    deployTxHash: hash
  });

  console.log(`\n[STATE SAVED] Saved deployed address to scripts/.live-state.json`);
}

main().catch((err) => {
  console.error('\n❌ Fatal Deployment Error:', err.message || err);
  process.exit(1);
});
