import { formatEther } from 'viem';
import { initBaseOperatorContext, checkGasBalance, saveLiveState } from './lib/live-config.js';
import * as fs from 'node:fs';
import * as path from 'node:path';

async function main() {
  console.log('================================================================================');
  console.log('    BASE MAINNET: DEPLOY EIP-7702 & SESSION KEY BATCH EXECUTOR CONTRACT        ');
  console.log('================================================================================\n');

  const ctx = await initBaseOperatorContext();
  const operatorAddress = ctx.account.address;

  console.log(`[OPERATOR PROFILE]`);
  console.log(`  - Address: ${operatorAddress}`);
  console.log(`  - RPC URL: ${ctx.rpcUrl}\n`);

  const gas = await checkGasBalance(ctx.publicClient, operatorAddress);
  console.log(`[GAS AUDIT]`);
  console.log(`  - Current Base ETH Balance: ${gas.balanceEth.toFixed(6)} ETH`);
  console.log(`  - Base Gas Price:           ${gas.gasPriceGwei.toFixed(4)} Gwei`);

  if (gas.balanceEth < 0.0001) {
    console.error(`\n❌ [ERROR] Insufficient ETH balance on Base for deployment!`);
    process.exit(1);
  }

  // Load Foundry artifact
  const artifactPath = path.resolve(process.cwd(), '../contracts/out/EIP7702BatchFlashExecutor.sol/EIP7702BatchFlashExecutor.json');
  if (!fs.existsSync(artifactPath)) {
    console.error(`\n❌ [ERROR] Artifact not found at: ${artifactPath}`);
    process.exit(1);
  }

  const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));
  const abi = artifact.abi;
  const bytecode = artifact.bytecode.object as `0x${string}`;

  console.log(`\n[DEPLOYMENT BROADCAST]`);
  console.log(`  Deploying EIP7702BatchFlashExecutor.sol to Base Mainnet...`);

  const hash = await ctx.walletClient.deployContract({
    abi,
    bytecode,
    args: []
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
  console.log(`🎉 EIP-7702 DELEGATE CONTRACT DEPLOYED SUCCESSFULLY ON BASE MAINNET!`);
  console.log(`================================================================================`);
  console.log(`  - Contract Address:   ${deployedAddress}`);
  console.log(`  - Basescan Explorer:  https://basescan.org/address/${deployedAddress}`);
  console.log(`  - Transaction Hash:   https://basescan.org/tx/${hash}`);
  console.log(`  - Block Number:       #${receipt.blockNumber}`);
  console.log(`  - Gas Used:           ${gasUsed.toString()} units`);
  console.log(`  - Actual Deploy Cost: ${deployCostEth.toFixed(6)} ETH (~$${(deployCostEth * 1800).toFixed(4)} USD)`);

  // Persist address to state file
  saveLiveState({
    baseFlashExecutorAddress: deployedAddress,
    baseDeployTxHash: hash
  });

  console.log(`\n[STATE SAVED] Saved EIP-7702 delegate address to scripts/.live-state.json`);
}

main().catch((err) => {
  console.error('\n❌ Fatal EIP-7702 Deployment Error:', err.message || err);
  process.exit(1);
});
