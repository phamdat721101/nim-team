import '../defi-workspace/mcp-server/src/sim/install.ts'; // defi-workspace execution mode (SIMULATE by default) — must stay first
import { createPublicClient, createWalletClient, http, formatUnits, parseAbi } from 'viem';
import { base } from 'viem/chains';
import { spawn } from 'child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MORPHO = '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb';
const YO_USD = '0x0000000f2eB9f69274678c76222B35eEc7588a65';
const USDC = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';
const ORACLE = '0x77f59C5C09e7ABEF6991B456170930324FE36222';
const IRM = '0x46415998764C29aB2a25CbeA6254146D50D22687';
const LLTV = 915000000000000000n;
const TARGET_BORROWER = '0x88f301A50D4dc21a98B6b6fb4dbcAbdd82797379'; // Debt ~$156.91, HF 1.000185
const OPERATOR = '0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a';

const erc20Abi = parseAbi([
  'function balanceOf(address) view returns (uint256)',
  'function transfer(address,uint256) returns (bool)'
]);

const executorAbi = parseAbi([
  'function liquidate((address loanToken, address collateralToken, address oracle, address irm, uint256 lltv) marketParams, address borrower, uint256 seizedAssets, uint256 repaidShares, uint256 minProfit) external returns (uint256 profit)'
]);

async function main() {
  console.log('--- TESTING ZERO-CAPITAL ACCRUAL LIQUIDATION ON BASE ANVIL FORK ---');

  const anvil = spawn('anvil', [
    '--fork-url', 'https://base-rpc.publicnode.com',
    '--port', '8555',
    '--silent'
  ]);

  await new Promise(r => setTimeout(r, 2500));

  try {
    const forkClient = createPublicClient({
      chain: base,
      transport: http('http://127.0.0.1:8555')
    });

    const forkWallet = createWalletClient({
      chain: base,
      transport: http('http://127.0.0.1:8555')
    });

    console.log('Anvil fork running on Base block:', (await forkClient.getBlockNumber()).toString());

    // Impersonate operator
    await forkClient.request({
      method: 'anvil_impersonateAccount',
      params: [OPERATOR]
    });

    // Fund operator with 5 ETH for gas
    await forkClient.request({
      method: 'anvil_setBalance',
      params: [OPERATOR, '0x4563918244F40000']
    });

    // Read compiled bytecode
    const artifactPath = path.resolve(__dirname, '../contracts/out/MorphoVaultLiquidationExecutor.sol/MorphoVaultLiquidationExecutor.json');
    const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));
    const bytecode = artifact.bytecode.object as `0x${string}`;

    // Deploy MorphoVaultLiquidationExecutor with constructor args: [MORPHO]
    console.log('Deploying MorphoVaultLiquidationExecutor on fork...');
    const deployHash = await forkWallet.deployContract({
      abi: artifact.abi,
      bytecode,
      args: [MORPHO],
      account: OPERATOR
    });

    const receipt = await forkClient.waitForTransactionReceipt({ hash: deployHash });
    const executorAddress = receipt.contractAddress!;
    console.log('Deployed Executor Address on Fork:', executorAddress);

    // Initial operator USDC balance
    const usdcBefore = await forkClient.readContract({
      address: USDC,
      abi: erc20Abi,
      functionName: 'balanceOf',
      args: [OPERATOR]
    });
    console.log(`Operator Initial USDC Balance: ${formatUnits(usdcBefore, 6)} USDC`);

    // Warp timestamp by 10 hours (36,000 seconds) so interest accrues on Morpho Blue
    console.log('Advancing fork time by +10 hours (36,000s) to trigger interest accrual...');
    await forkClient.request({
      method: 'evm_increaseTime',
      params: [36000]
    });
    await forkClient.request({
      method: 'evm_mine',
      params: []
    });

    const marketParams = {
      loanToken: USDC,
      collateralToken: YO_USD,
      oracle: ORACLE,
      irm: IRM,
      lltv: LLTV
    };

    // Simulate zero-capital liquidation call
    console.log('Simulating zero-capital liquidation via MorphoVaultLiquidationExecutor...');
    const seizedShares = 50_000_000n; // 50 yoUSD shares (~$53.60)
    
    const sim = await forkClient.simulateContract({
      address: executorAddress,
      abi: executorAbi,
      functionName: 'liquidate',
      args: [marketParams, TARGET_BORROWER, seizedShares, 0n, 0n],
      account: OPERATOR
    });

    console.log(`✅ [SIMULATION SUCCESSFUL] Expected Profit: ${formatUnits(sim.result, 6)} USDC`);

    // Execute on-chain transaction on fork
    const txHash = await forkWallet.writeContract({
      address: executorAddress,
      abi: executorAbi,
      functionName: 'liquidate',
      args: [marketParams, TARGET_BORROWER, seizedShares, 0n, 0n],
      account: OPERATOR
    });

    const txReceipt = await forkClient.waitForTransactionReceipt({ hash: txHash });
    console.log(`🚀 [TRANSACTION MINED] Gas Used: ${txReceipt.gasUsed} | TxHash: ${txHash}`);

    // Check final operator USDC balance
    const usdcAfter = await forkClient.readContract({
      address: USDC,
      abi: erc20Abi,
      functionName: 'balanceOf',
      args: [OPERATOR]
    });

    const netProfitUsdc = usdcAfter - usdcBefore;
    console.log(`Operator Final USDC Balance: ${formatUnits(usdcAfter, 6)} USDC`);
    console.log(`🎉 Pure Net Profit Captured: +${formatUnits(netProfitUsdc, 6)} USDC`);

    // Verify executor has 0 lingering balances
    const execUsdc = await forkClient.readContract({ address: USDC, abi: erc20Abi, functionName: 'balanceOf', args: [executorAddress] });
    const execYo = await forkClient.readContract({ address: YO_USD, abi: erc20Abi, functionName: 'balanceOf', args: [executorAddress] });
    console.log(`Executor Lingering USDC: ${execUsdc} | Lingering yoUSD: ${execYo}`);

    if (netProfitUsdc > 0n && execUsdc === 0n && execYo === 0n) {
      console.log('🏆 PROOF VERIFIED: ZERO-CAPITAL ACCRUAL LIQUIDATION IS 100% OPERATIONAL!');
    }
  } finally {
    anvil.kill();
  }
}

main().catch(err => {
  console.error('Test Failed:', err);
  process.exit(1);
});
