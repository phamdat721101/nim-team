import { formatEther } from 'viem';
import fs from 'fs';
import path from 'path';
import {
  initBaseOperatorContext,
  initOperatorContext,
  checkGasBalance,
  saveLiveState
} from './lib/live-config.js';

async function main() {
  console.log('================================================================================');
  console.log('   BASE & ARBITRUM: DEPLOY LIVE UNISWAPX NATIVE CALLBACK + FLASH FILLER V2      ');
  console.log('================================================================================\n');

  const artifactPath = path.resolve(process.cwd(), '../contracts/out/UniswapXFlashFiller.sol/UniswapXFlashFiller.json');
  if (!fs.existsSync(artifactPath)) {
    throw new Error(`Artifact not found at: ${artifactPath}`);
  }

  const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));
  const abi = artifact.abi;
  const bytecode = artifact.bytecode.object as `0x${string}`;

  // 1. Deploy on Base Mainnet (Chain ID 8453)
  const baseCtx = await initBaseOperatorContext();
  const MORPHO_BASE = '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb';
  const WETH_BASE = '0x4200000000000000000000000000000000000006';

  const baseGas = await checkGasBalance(baseCtx.publicClient, baseCtx.account.address);
  console.log(`[BASE MAINNET PROFILE]`);
  console.log(`  - Operator: ${baseCtx.account.address}`);
  console.log(`  - Base ETH: ${baseGas.balanceEth.toFixed(6)} ETH (${baseGas.gasPriceGwei.toFixed(4)} gwei)`);

  const baseHash = await baseCtx.walletClient.deployContract({
    abi,
    bytecode,
    args: [MORPHO_BASE, WETH_BASE]
  });
  console.log(`  - Base Deploy Tx: ${baseHash}`);
  const baseReceipt = await baseCtx.publicClient.waitForTransactionReceipt({ hash: baseHash });
  if (baseReceipt.status !== 'success') {
    throw new Error(`Base deployment reverted: ${baseHash}`);
  }
  const baseAddress = baseReceipt.contractAddress!;
  const baseCostEth = Number(formatEther(baseReceipt.gasUsed * (baseReceipt.effectiveGasPrice || 1000000n)));
  console.log(`  - ✅ Base Deployed at: ${baseAddress} (Block #${baseReceipt.blockNumber}, Cost: ${baseCostEth.toFixed(6)} ETH)\n`);

  // 2. Deploy on Arbitrum One (Chain ID 42161)
  const arbCtx = await initOperatorContext();
  const MORPHO_ARB = '0x6c247b1F6182318877311737BaC0844bAa518F5e';
  const WETH_ARB = '0x82aF49447D8a07e3bd95BD0d56f35241523fBab1';

  const arbGas = await checkGasBalance(arbCtx.publicClient, arbCtx.account.address);
  console.log(`[ARBITRUM ONE PROFILE]`);
  console.log(`  - Operator: ${arbCtx.account.address}`);
  console.log(`  - Arb ETH:  ${arbGas.balanceEth.toFixed(6)} ETH (${arbGas.gasPriceGwei.toFixed(4)} gwei)`);

  const arbHash = await arbCtx.walletClient.deployContract({
    abi,
    bytecode,
    args: [MORPHO_ARB, WETH_ARB]
  });
  console.log(`  - Arb Deploy Tx:  ${arbHash}`);
  const arbReceipt = await arbCtx.publicClient.waitForTransactionReceipt({ hash: arbHash });
  if (arbReceipt.status !== 'success') {
    throw new Error(`Arbitrum deployment reverted: ${arbHash}`);
  }
  const arbAddress = arbReceipt.contractAddress!;
  const arbCostEth = Number(formatEther(arbReceipt.gasUsed * (arbReceipt.effectiveGasPrice || 10000000n)));
  console.log(`  - ✅ Arbitrum Deployed at: ${arbAddress} (Block #${arbReceipt.blockNumber}, Cost: ${arbCostEth.toFixed(6)} ETH)\n`);

  saveLiveState({
    uniswapXFlashFillerAddress: baseAddress,
    uniswapXFlashFillerDeployTx: baseHash,
    uniswapXFlashFillerArbAddress: arbAddress,
    uniswapXFlashFillerArbDeployTx: arbHash
  });

  console.log(`[STATE SAVED] Saved Base (${baseAddress}) & Arbitrum (${arbAddress}) to scripts/.live-state.json`);
}

main().catch((err) => {
  console.error('\n❌ Fatal Deployment Error:', err.message || err);
  process.exit(1);
});
