import { createWalletClient, createPublicClient, http, parseAbi } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { base } from 'viem/chains';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'url';
import * as dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MORPHO_BLUE = '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb';

async function main() {
  const pk = process.env.OPERATOR_PRIVATE_KEY || process.env.PRIVATE_KEY;
  if (!pk) throw new Error('OPERATOR_PRIVATE_KEY not set');

  const account = privateKeyToAccount((pk.startsWith('0x') ? pk : `0x${pk}`) as `0x${string}`);
  const rpcUrl = process.env.BASE_RPC_URL || 'https://base-rpc.publicnode.com';

  console.log(`Deploying MorphoVaultLiquidationExecutor on Base...`);
  console.log(`Operator: ${account.address}`);
  console.log(`Morpho Blue: ${MORPHO_BLUE}`);

  const publicClient = createPublicClient({ chain: base, transport: http(rpcUrl) });
  const walletClient = createWalletClient({ chain: base, transport: http(rpcUrl), account });

  const artifactPath = path.resolve(__dirname, '../contracts/out/MorphoVaultLiquidationExecutor.sol/MorphoVaultLiquidationExecutor.json');
  const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));

  const deployHash = await walletClient.deployContract({
    abi: artifact.abi,
    bytecode: artifact.bytecode.object as `0x${string}`,
    args: [MORPHO_BLUE]
  });

  console.log(`Deployment transaction broadcasted: ${deployHash}`);
  const receipt = await publicClient.waitForTransactionReceipt({ hash: deployHash });
  console.log(`✅ MorphoVaultLiquidationExecutor deployed at: ${receipt.contractAddress}`);
  console.log(`Block Number: ${receipt.blockNumber} | Gas Used: ${receipt.gasUsed}`);

  // Update .live-state.json
  const statePath = path.resolve(__dirname, '.live-state.json');
  let state: any = {};
  if (fs.existsSync(statePath)) {
    state = JSON.parse(fs.readFileSync(statePath, 'utf8'));
  }
  state.baseMorphoVaultExecutorAddress = receipt.contractAddress;
  state.baseMorphoVaultDeployTx = deployHash;
  fs.writeFileSync(statePath, JSON.stringify(state, null, 2), 'utf8');
  console.log(`Updated scripts/.live-state.json with baseMorphoVaultExecutorAddress.`);
}

main().catch(err => {
  console.error('Deployment error:', err);
  process.exit(1);
});
