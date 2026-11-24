import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { initBaseOperatorContext, loadLiveState, saveLiveState } from './lib/live-config.ts';
import { formatEther } from 'viem';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function deploy() {
  console.log('='.repeat(80));
  console.log('   DEPLOYING BASE AAVE FLASH LOAN LIQUIDATION EXECUTOR TO BASE MAINNET   ');
  console.log('='.repeat(80));

  const baseCtx = await initBaseOperatorContext();
  const balance = await baseCtx.publicClient.getBalance({ address: baseCtx.account.address });
  console.log('Deployer Address:', baseCtx.account.address);
  console.log('Current Balance :', formatEther(balance), 'ETH');

  if (balance === 0n) {
    throw new Error('Deployer wallet has zero balance on Base!');
  }

  const artifactPath = path.resolve(__dirname, '../contracts/out/BaseAaveFlashLoanExecutor.sol/BaseAaveFlashLoanExecutor.json');
  if (!fs.existsSync(artifactPath)) {
    throw new Error(`Artifact not found at ${artifactPath}`);
  }

  const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));
  const abi = artifact.abi;
  const bytecode = artifact.bytecode.object as `0x${string}`;

  console.log('Deploying with constructor arg treasury =', baseCtx.account.address);
  const hash = await baseCtx.walletClient.deployContract({
    abi,
    bytecode,
    args: [baseCtx.account.address]
  });

  console.log('Deployment Tx Hash:', hash);
  console.log('Waiting for transaction confirmation on Base...');

  const receipt = await baseCtx.publicClient.waitForTransactionReceipt({ hash });
  const contractAddress = receipt.contractAddress;

  if (!contractAddress) {
    throw new Error('Failed to retrieve deployed contract address!');
  }

  console.log('🎉 [DEPLOY SUCCESS] BaseAaveFlashLoanExecutor Address:', contractAddress);
  console.log('Gas Used:', receipt.gasUsed.toString(), '| Effective Gas Price:', receipt.effectiveGasPrice.toString());

  // Save to .live-state.json
  const state = loadLiveState();
  (state as any).baseAaveFlashExecutorAddress = contractAddress;
  (state as any).baseAaveDeployTxHash = hash;
  saveLiveState(state);

  console.log('Updated .live-state.json with baseAaveFlashExecutorAddress');
}

deploy().catch(err => {
  console.error('[DEPLOY ERROR]', err);
  process.exit(1);
});
