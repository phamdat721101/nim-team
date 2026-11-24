import { formatEther } from 'viem';
import { initBaseOperatorContext, checkGasBalance, saveLiveState } from './lib/live-config.js';
import { BASE_FLASH_EXECUTOR_ABI, BASE_FLASH_EXECUTOR_BYTECODE } from './contracts/BaseFlashLoanLiquidationExecutorArtifact.js';

async function main() {
  console.log('================================================================================');
  console.log('       BASE MAINNET: DEPLOY LIVE FLASH LOAN LIQUIDATION EXECUTOR CONTRACT       ');
  console.log('================================================================================\n');

  const ctx = await initBaseOperatorContext();
  const operatorAddress = ctx.account.address;

  console.log(`[OPERATOR PROFILE]`);
  console.log(`  - Address: ${operatorAddress}`);
  console.log(`  - RPC URL: ${ctx.rpcUrl}`);
  console.log(`  - Treasury Vault / Profit Receiver: ${ctx.treasuryAddress}\n`);

  const gas = await checkGasBalance(ctx.publicClient, operatorAddress);
  console.log(`[GAS FEE AUDIT]`);
  console.log(`  - Current Base ETH Balance: ${gas.balanceEth.toFixed(6)} ETH`);
  console.log(`  - Base Gas Price:           ${gas.gasPriceGwei.toFixed(4)} Gwei`);

  if (gas.balanceEth < 0.0002) {
    console.error(`\n❌ [ERROR] Insufficient ETH balance on Base for deployment!`);
    process.exit(1);
  }

  console.log(`  - Status: ✅ Ready for deployment on Base Mainnet\n`);
  console.log(`[DEPLOYMENT BROADCAST]`);
  console.log(`  Deploying BaseFlashLoanLiquidationExecutor...`);

  const hash = await ctx.walletClient.deployContract({
    abi: BASE_FLASH_EXECUTOR_ABI,
    bytecode: BASE_FLASH_EXECUTOR_BYTECODE,
    args: [ctx.treasuryAddress]
  });

  console.log(`  - Broadcast Tx Hash: ${hash}`);
  console.log(`  - Waiting for Base Denim block inclusion...`);

  const receipt = await ctx.publicClient.waitForTransactionReceipt({ hash });

  if (receipt.status !== 'success') {
    console.error(`\n❌ Deployment transaction reverted! Hash: ${hash}`);
    process.exit(1);
  }

  const deployedAddress = receipt.contractAddress!;
  const gasUsed = receipt.gasUsed;
  const effectiveGasPrice = receipt.effectiveGasPrice || 1000000n;
  const deployCostWei = gasUsed * effectiveGasPrice;
  const deployCostEth = Number(formatEther(deployCostWei));

  console.log(`\n================================================================================`);
  console.log(`🎉 DEPLOYMENT SUCCESSFUL ON BASE MAINNET!`);
  console.log(`================================================================================`);
  console.log(`  - Contract Address:   ${deployedAddress}`);
  console.log(`  - Basescan Explorer:  https://basescan.org/address/${deployedAddress}`);
  console.log(`  - Transaction Hash:   https://basescan.org/tx/${hash}`);
  console.log(`  - Block Number:       #${receipt.blockNumber}`);
  console.log(`  - Gas Used:           ${gasUsed.toString()} units`);
  console.log(`  - Actual Deploy Cost: ${deployCostEth.toFixed(6)} ETH (~$${(deployCostEth * 2500).toFixed(4)} USD)`);

  // Persist address to state file
  saveLiveState({
    baseFlashExecutorAddress: deployedAddress,
    baseDeployTxHash: hash
  });

  console.log(`\n[STATE SAVED] Saved Base deployed address to scripts/.live-state.json`);
}

main().catch((err) => {
  console.error('\n❌ Fatal Base Deployment Error:', err.message || err);
  process.exit(1);
});
