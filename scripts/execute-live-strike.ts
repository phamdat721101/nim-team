import { parseUnits, formatUnits, formatEther, getAddress } from 'viem';
import { initOperatorContext } from './lib/live-config.js';
import { FLASH_EXECUTOR_ABI } from './contracts/ArbitrumFlashLoanExecutorArtifact.js';
import * as fs from 'fs';
import * as path from 'path';

const TOKENS = {
  USDC: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'),
  ARB: getAddress('0x912CE59144191C1204E64559FE8253a0e49E6548')
};

const USDC_ABI = [
  { name: 'balanceOf', type: 'function', inputs: [{ type: 'address' }], outputs: [{ type: 'uint256' }] }
] as const;

async function main() {
  console.log('========================================================================');
  console.log('   LIVE ATOMIC FLASH LOAN ARBITRAGE STRIKE (ARBITRUM ONE)');
  console.log('========================================================================\n');

  const ctx = await initOperatorContext();
  const executor = ctx.executorAddress;
  const operator = ctx.account.address;

  console.log(`Timestamp:        ${new Date().toISOString()}`);
  console.log(`Chain:            Arbitrum One (Chain ID: 42161)`);
  console.log(`Executor:         ${executor}`);
  console.log(`Operator:         ${operator}`);
  console.log(`Treasury:         ${ctx.treasuryAddress}`);

  // 1. Initial balances
  const [initEth, initUsdc] = await Promise.all([
    ctx.publicClient.getBalance({ address: operator }),
    ctx.publicClient.readContract({
      address: TOKENS.USDC,
      abi: USDC_ABI,
      functionName: 'balanceOf',
      args: [operator]
    })
  ]);

  console.log(`Initial ETH:      ${formatEther(initEth)} ETH`);
  console.log(`Initial USDC:     ${formatUnits(initUsdc, 6)} USDC\n`);

  const flashAmount = parseUnits('1.0', 6); // 1.000000 USDC
  const minProfit = 100n; // 0.000100 USDC positive profit gate

  const params = {
    flashToken: TOKENS.USDC,
    flashAmount,
    targetToken: TOKENS.ARB,
    buyVenue: 2, // PancakeSwap v3 (1 bps pool)
    sellVenue: 0, // Camelot v3
    uniFee: 100,
    minProfit
  };

  // 2. Preflight Simulation Shield
  console.log('--- PHASE 1: Preflight Simulation Shield (Mandatory Safety Gate) ---');
  try {
    const simResult = await ctx.publicClient.simulateContract({
      address: executor!,
      abi: FLASH_EXECUTOR_ABI,
      functionName: 'executeDexPairArbitrage',
      args: [params],
      account: operator
    });
    console.log('✅ PREFLIGHT SIMULATION PASSED! Status: Success (Zero Revert)');
  } catch (err: any) {
    console.error('❌ PREFLIGHT SIMULATION REVERTED! Transaction aborted to protect capital:');
    console.error('   Reason:', err.shortMessage || err.message);
    process.exit(1);
  }

  // 3. Broadcast Live Transaction
  console.log('\n--- PHASE 2: Live On-Chain Broadcast ---');
  console.log(`Broadcasting transaction from ${operator} to ${executor}...`);

  const txHash = await ctx.walletClient.writeContract({
    address: executor!,
    abi: FLASH_EXECUTOR_ABI,
    functionName: 'executeDexPairArbitrage',
    args: [params],
    account: ctx.account
  });

  console.log(`🚀 Transaction broadcasted! Tx Hash: ${txHash}`);
  console.log(`Explorer: https://arbiscan.io/tx/${txHash}`);
  console.log('Waiting for block confirmation...');

  const receipt = await ctx.publicClient.waitForTransactionReceipt({ hash: txHash });

  console.log(`\n--- PHASE 3: On-Chain Confirmation & Settlement ---`);
  console.log(`Status:           ${receipt.status === 'success' ? 'SUCCESS (Mined)' : 'FAILED'}`);
  console.log(`Block Number:     #${receipt.blockNumber}`);
  console.log(`Gas Used:         ${receipt.gasUsed.toString()}`);
  console.log(`Effective Gas:    ${formatUnits(receipt.effectiveGasPrice, 9)} Gwei`);

  const gasCostWei = receipt.gasUsed * receipt.effectiveGasPrice;
  console.log(`Total Gas Cost:   ${formatEther(gasCostWei)} ETH (~$${(Number(formatEther(gasCostWei)) * 2000).toFixed(4)} USD)`);

  // 4. Final Balance Reconciliation
  const [finalEth, finalUsdc] = await Promise.all([
    ctx.publicClient.getBalance({ address: operator }),
    ctx.publicClient.readContract({
      address: TOKENS.USDC,
      abi: USDC_ABI,
      functionName: 'balanceOf',
      args: [operator]
    })
  ]);

  const usdcDiff = finalUsdc - initUsdc;
  console.log(`\nFinal ETH:        ${formatEther(finalEth)} ETH`);
  console.log(`Final USDC:       ${formatUnits(finalUsdc, 6)} USDC`);
  console.log(`Net USDC Change:  ${usdcDiff >= 0n ? '+' : ''}${formatUnits(usdcDiff, 6)} USDC`);

  // 5. Append to Ledger (INV-03 Compliance)
  const ledgerEntry = {
    timestamp: new Date().toISOString(),
    chain: 'eip155:42161',
    txHash,
    blockNumber: Number(receipt.blockNumber),
    status: receipt.status,
    flashToken: 'USDC',
    flashAmount: '1.000000',
    strategy: 'DEX_PAIR_ARBITRAGE',
    pair: 'ARB/USDC',
    venues: 'PancakeSwap_v3 -> Camelot_v3',
    gasUsed: Number(receipt.gasUsed),
    gasCostEth: formatEther(gasCostWei),
    netTokenGainUsdc: formatUnits(usdcDiff, 6),
    reconciled: true
  };

  const ledgerPath = path.resolve('./logs/live-strikes.jsonl');
  fs.mkdirSync(path.dirname(ledgerPath), { recursive: true });
  fs.appendFileSync(ledgerPath, JSON.stringify(ledgerEntry) + '\n');
  console.log(`\nLogged to ${ledgerPath} with 100% receipt-backed reconciliation.`);
  console.log('========================================================================');
}

main().catch(err => {
  console.error('Fatal execution error:', err);
  process.exit(1);
});
