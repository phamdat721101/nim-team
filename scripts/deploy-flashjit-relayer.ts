import { formatEther } from 'viem';
import { initOperatorContext, initBaseOperatorContext, initRobinhoodOperatorContext, checkGasBalance, loadLiveState, saveLiveState } from './lib/live-config.js';
import * as fs from 'node:fs';
import * as path from 'node:path';

async function deployOnChain(chainName: 'arbitrum' | 'base' | 'robinhood') {
  console.log(`\n================================================================================`);
  console.log(`    DEPLOY FLASHJIT-7702 RELAYER DELEGATE ON ${chainName.toUpperCase()}         `);
  console.log(`================================================================================\n`);

  const ctx = chainName === 'arbitrum' 
    ? await initOperatorContext() 
    : (chainName === 'base' ? await initBaseOperatorContext() : await initRobinhoodOperatorContext());
  const operatorAddress = ctx.account.address;

  console.log(`[OPERATOR PROFILE]`);
  console.log(`  - Chain:   ${chainName}`);
  console.log(`  - Address: ${operatorAddress}`);
  console.log(`  - RPC:     ${ctx.rpcUrl}`);

  const gas = await checkGasBalance(ctx.publicClient, operatorAddress);
  console.log(`[GAS AUDIT]`);
  console.log(`  - Native Balance: ${gas.balanceEth.toFixed(6)} ETH`);
  console.log(`  - Gas Price:      ${gas.gasPriceGwei.toFixed(4)} Gwei`);

  if (gas.balanceEth < 0.0001) {
    throw new Error(`Insufficient native gas on ${chainName}: ${gas.balanceEth} ETH`);
  }

  // Load Foundry artifact
  const artPath = path.resolve(process.cwd(), '../contracts/out/FlashJITRelayer7702.sol/FlashJITRelayer7702.json');
  if (!fs.existsSync(artPath)) {
    throw new Error(`Artifact not found at ${artPath}`);
  }

  const artifact = JSON.parse(fs.readFileSync(artPath, 'utf8'));
  const abi = artifact.abi;
  const bytecode = artifact.bytecode.object as `0x${string}`;

  console.log(`\n[BROADCASTING DEPLOYMENT]`);
  console.log(`  Broadcasting FlashJITRelayer7702.sol bytecode to ${chainName}...`);

  const hash = await ctx.walletClient.deployContract({
    abi,
    bytecode,
    args: []
  });

  console.log(`  - Tx Hash: ${hash}`);
  console.log(`  - Waiting for confirmation...`);

  const receipt = await ctx.publicClient.waitForTransactionReceipt({ hash });
  if (receipt.status !== 'success') {
    throw new Error(`Deployment reverted on ${chainName}! Hash: ${hash}`);
  }

  const deployedAddress = receipt.contractAddress!;
  const gasUsed = receipt.gasUsed;
  const effectiveGasPrice = receipt.effectiveGasPrice || 1000000n;
  const costEth = formatEther(gasUsed * effectiveGasPrice);

  console.log(`\n🎉 DEPLOYMENT SUCCESSFUL ON ${chainName.toUpperCase()}!`);
  console.log(`  - Address:  ${deployedAddress}`);
  console.log(`  - Tx Hash:  ${hash}`);
  console.log(`  - Block:    #${receipt.blockNumber}`);
  console.log(`  - Gas Used: ${gasUsed} (${costEth} ETH)`);

  // Update live state
  const state = loadLiveState();
  if (chainName === 'arbitrum') {
    state.flashJitRelayerArbitrum = deployedAddress;
    state.flashJitRelayerArbitrumDeployTx = hash;
  } else if (chainName === 'base') {
    state.flashJitRelayerBase = deployedAddress;
    state.flashJitRelayerBaseDeployTx = hash;
  } else if (chainName === 'robinhood') {
    (state as any).flashJitRelayerRobinhood = deployedAddress;
    (state as any).flashJitRelayerRobinhoodDeployTx = hash;
  }
  saveLiveState(state);

  return deployedAddress;
}

async function main() {
  const targetChain = (process.argv[2] || 'arbitrum').toLowerCase() as 'arbitrum' | 'base' | 'robinhood';
  await deployOnChain(targetChain);
}

main().catch(err => {
  console.error('[DEPLOYMENT ERROR]', err);
  process.exit(1);
});
