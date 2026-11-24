import { formatEther, formatUnits } from 'viem';
import { initOperatorContext, checkGasBalance, saveLiveState } from './lib/live-config.js';
import { FLASH_EXECUTOR_ABI, FLASH_EXECUTOR_BYTECODE } from './contracts/ArbitrumFlashLoanExecutorArtifact.js';

async function main() {
  console.log('================================================================================');
  console.log('       ARBITRUM ONE: DEPLOY LIVE FLASH LOAN EXECUTOR CONTRACT                   ');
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

  if (gas.balanceEth < 0.0002) {
    console.error(`\n❌ [ERROR] Insufficient ETH balance for deployment!`);
    console.error(`  - Found: ${gas.balanceEth.toFixed(6)} ETH`);
    console.error(`  - Required: ~0.0003 ETH (~$0.80 USD)`);
    console.error(`  - Please fund ${operatorAddress} on Arbitrum One.`);
    process.exit(1);
  }

  console.log(`  - Status: ✅ Ready for deployment (Gas estimate: ~0.000030 ETH / ~$0.08 USD)\n`);

  console.log(`[DEPLOYMENT BROADCAST]`);
  console.log(`  Deploying ArbitrumFlashLoanExecutor...`);

  const hash = await ctx.walletClient.deployContract({
    abi: FLASH_EXECUTOR_ABI,
    bytecode: FLASH_EXECUTOR_BYTECODE,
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
  console.log(`  - Actual Deploy Cost: ${deployCostEth.toFixed(6)} ETH (~$${(deployCostEth * 2650).toFixed(4)} USD)`);

  // Persist address to state file
  saveLiveState({
    flashExecutorAddress: deployedAddress,
    deployTxHash: hash
  });

  console.log(`\n[STATE SAVED]`);
  console.log(`  Saved deployed address to scripts/.live-state.json`);
  console.log(`  You can now run: npx tsx scripts/run-live-flashloan-engine.ts --simulate-arb`);
  console.log(`================================================================================\n`);
}

main().catch((err) => {
  console.error('\n❌ Fatal Deployment Error:', err.message || err);
  process.exit(1);
});
