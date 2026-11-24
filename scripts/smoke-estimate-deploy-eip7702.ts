import { formatEther } from 'viem';
import { initBaseOperatorContext } from './lib/live-config.js';
import * as fs from 'node:fs';
import * as path from 'node:path';

async function main() {
  const ctx = await initBaseOperatorContext();
  const artifactPath = path.resolve(process.cwd(), '../contracts/out/EIP7702BatchFlashExecutor.sol/EIP7702BatchFlashExecutor.json');
  const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));
  const abi = artifact.abi;
  const bytecode = artifact.bytecode.object as `0x${string}`;

  const gasPrice = await ctx.publicClient.getGasPrice();
  const estimatedGas = await ctx.publicClient.estimateGas({
    account: ctx.account,
    data: bytecode
  });

  const costWei = estimatedGas * gasPrice;
  const costEth = Number(formatEther(costWei));

  console.log(`[DEPLOY PREFLIGHT AUDIT]`);
  console.log(`  - Target Contract:     EIP7702BatchFlashExecutor.sol`);
  console.log(`  - Deployer Address:    ${ctx.account.address}`);
  console.log(`  - Gas Estimate:        ${estimatedGas.toString()} gas units`);
  console.log(`  - Current Gas Price:   ${Number(gasPrice) / 1e9} Gwei`);
  console.log(`  - Total Deploy Cost:   ${costEth.toFixed(7)} ETH (~$${(costEth * 1780).toFixed(4)} USD)`);
  console.log(`  - Status:              PREFLIGHT VERIFIED (Ready to broadcast upon approval)`);
}

main().catch(console.error);
