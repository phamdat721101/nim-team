import { formatEther } from 'viem';
import { initRobinhoodOperatorContext, checkGasBalance, loadLiveState, saveLiveState } from './lib/live-config.js';
import * as fs from 'node:fs';
import * as path from 'node:path';

const MORPHO_BLUE_ROBINHOOD = '0x83e87498c4b18c76ca4dd21f662580ecad28357f' as const;
const RH_V4_POOL_MANAGER = '0x8366a39cc670b4001a1121b8f6a443a643e40951' as const;

async function deployMorphoV4Executor() {
  console.log(`\n================================================================================`);
  console.log(`    DEPLOY MORPHO V4 ZERO-CAPITAL LIQUIDATION EXECUTOR ON ROBINHOOD            `);
  console.log(`================================================================================\n`);

  const ctx = await initRobinhoodOperatorContext();
  const operatorAddress = ctx.account.address;

  console.log(`[OPERATOR PROFILE]`);
  console.log(`  - Chain:   Robinhood (4663/49986)`);
  console.log(`  - Address: ${operatorAddress}`);
  console.log(`  - RPC:     ${ctx.rpcUrl}`);

  const gas = await checkGasBalance(ctx.publicClient, operatorAddress);
  console.log(`[GAS AUDIT]`);
  console.log(`  - Native Balance: ${gas.balanceEth.toFixed(6)} ETH`);
  console.log(`  - Gas Price:      ${gas.gasPriceGwei.toFixed(4)} Gwei`);

  if (gas.balanceEth < 0.0002) {
    throw new Error(`Insufficient native gas on Robinhood: ${gas.balanceEth} ETH`);
  }

  // Load Foundry artifact
  const artPath = path.resolve(process.cwd(), '../contracts/out/MorphoV4LiquidationExecutor.sol/MorphoV4LiquidationExecutor.json');
  if (!fs.existsSync(artPath)) {
    throw new Error(`Artifact not found at ${artPath}`);
  }

  const artifact = JSON.parse(fs.readFileSync(artPath, 'utf8'));
  const abi = artifact.abi;
  const bytecode = artifact.bytecode.object as `0x${string}`;

  console.log(`\n[BROADCASTING DEPLOYMENT]`);
  console.log(`  - Morpho Blue:  ${MORPHO_BLUE_ROBINHOOD}`);
  console.log(`  - Pool Manager: ${RH_V4_POOL_MANAGER}`);
  console.log(`  Broadcasting MorphoV4LiquidationExecutor.sol bytecode to Robinhood...`);

  const hash = await ctx.walletClient.deployContract({
    abi,
    bytecode,
    args: [MORPHO_BLUE_ROBINHOOD, RH_V4_POOL_MANAGER]
  });

  console.log(`  - Tx Hash: ${hash}`);
  console.log(`  - Waiting for confirmation...`);

  const receipt = await ctx.publicClient.waitForTransactionReceipt({ hash });
  if (receipt.status !== 'success') {
    throw new Error(`Deployment reverted on Robinhood! Hash: ${hash}`);
  }

  const deployedAddress = receipt.contractAddress!;
  const gasUsed = receipt.gasUsed;
  const effectiveGasPrice = receipt.effectiveGasPrice || 1000000n;
  const costEth = formatEther(gasUsed * effectiveGasPrice);

  console.log(`\n✅ [DEPLOYMENT SUCCESSFUL]`);
  console.log(`  - Contract Address: ${deployedAddress}`);
  console.log(`  - Block Number:     #${receipt.blockNumber}`);
  console.log(`  - Gas Consumed:     ${gasUsed} units (~${costEth} ETH)`);

  // Update live-state
  const state = loadLiveState();
  (state as any).robinhoodMorphoV4Executor = deployedAddress;
  (state as any).robinhoodMorphoV4DeployTx = hash;
  saveLiveState(state);

  console.log(`\n[STATE PERSISTED] Updated scripts/.live-state.json with robinhoodMorphoV4Executor.`);
  return deployedAddress;
}

deployMorphoV4Executor()
  .then(addr => {
    console.log(`\n[READY] Executor deployed at ${addr}. Ready for live zero-capital strikes.`);
    process.exit(0);
  })
  .catch(err => {
    console.error(`\n❌ [DEPLOYMENT FAILED]`, err);
    process.exit(1);
  });
