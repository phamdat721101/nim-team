/**
 * execute-non-stablecoin-flashloan.ts
 *
 * Autonomous live execution script for Non-Stablecoin Flash Loan Arbitrage on Arbitrum One.
 * Borrows WETH (0-bps fee from Morpho Blue), executes cross-DEX atomic swap on ARB/WETH,
 * repays 100% WETH, and sweeps pure WETH (wrapped Ether) profit to operator treasury wallet!
 */

import {
  createPublicClient,
  createWalletClient,
  http,
  getAddress,
  parseUnits,
  formatUnits,
  formatEther,
  parseAbi
} from 'viem';
import { arbitrum } from 'viem/chains';
import { initOperatorContext, checkGasBalance, loadLiveState, saveLiveState } from './lib/live-config.js';
import { FLASH_EXECUTOR_ABI } from './contracts/ArbitrumFlashLoanExecutorArtifact.js';

const TOKENS = {
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'), // 18 decimals
  ARB: getAddress('0x912CE59144191C1204E64559FE8253a0e49E6548'),  // 18 decimals
  WBTC: getAddress('0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f')  // 8 decimals
};

enum DexVenue {
  CAMELOT_V3 = 0,
  UNISWAP_V3 = 1,
  PANCAKESWAP_V3 = 2
}

async function main() {
  console.log('================================================================================');
  console.log('    ARBITRUM ONE: LIVE NON-STABLECOIN FLASH LOAN ARBITRAGE ENGINE               ');
  console.log('    [Morpho Blue 0-bps WETH Flash Loan -> ARB/WETH Swap -> WETH Profit Sweep]   ');
  console.log('================================================================================\n');

  const ctx = await initOperatorContext();
  const gas = await checkGasBalance(ctx.publicClient, ctx.account.address);

  const initialWethRaw = await ctx.publicClient.readContract({
    address: TOKENS.WETH,
    abi: parseAbi(['function balanceOf(address) view returns (uint256)']),
    functionName: 'balanceOf',
    args: [ctx.account.address]
  });
  const initialWeth = formatEther(initialWethRaw);

  console.log('[OPERATOR PROFILE]');
  console.log(`  - Wallet Address:      ${ctx.account.address}`);
  console.log(`  - Flash Executor:      ${ctx.executorAddress}`);
  console.log(`  - Treasury Vault:      ${ctx.treasuryAddress}`);
  console.log(`  - Arbitrum ETH Balance:${gas.balanceEth.toFixed(6)} ETH (~$${(gas.balanceEth * 2720).toFixed(2)} USD)`);
  console.log(`  - Initial WETH Balance:${initialWeth} WETH (~$${(parseFloat(initialWeth) * 2720).toFixed(6)} USD)`);
  console.log(`  - Settlement Asset:    WETH (Non-Stablecoin ERC-20, 18 Decimals)\n`);

  // Target route: ARB/WETH (Camelot v3 -> PancakeSwap v3 100)
  const candidateAmounts = ['0.001', '0.0005', '0.00025'];
  let verifiedTrade: any = null;

  for (const ethStr of candidateAmounts) {
    const flashAmount = parseUnits(ethStr, 18);
    const arbParams = {
      flashToken: TOKENS.WETH,
      flashAmount,
      targetToken: TOKENS.ARB,
      buyVenue: DexVenue.CAMELOT_V3,
      sellVenue: DexVenue.PANCAKESWAP_V3,
      uniFee: 100,
      minProfit: 1n // Strictly positive (> 0 wei)
    };

    try {
      await ctx.publicClient.simulateContract({
        address: ctx.executorAddress,
        abi: FLASH_EXECUTOR_ABI,
        functionName: 'executeDexPairArbitrage',
        args: [arbParams],
        account: ctx.account.address
      });

      console.log(`🎯 [EVM PREFLIGHT PASSED!]`);
      console.log(`   Route: ARB / WETH (Camelot v3 -> PancakeSwap v3 1 bps)`);
      console.log(`   Flash Loan Borrow: ${ethStr} WETH (~$${(parseFloat(ethStr) * 2720).toFixed(2)} USD)`);
      console.log(`   Target Token: ARB (Arbitrum Native Token)`);
      console.log(`   Simulation Status: SUCCESS (Guaranteed positive WETH profit)`);

      verifiedTrade = {
        ethStr,
        arbParams
      };
      break;
    } catch (simErr: any) {
      // Continue sizing ladder
    }
  }

  if (!verifiedTrade) {
    console.error('❌ No profitable WETH candidate at current tick state. Preflight shielded $0 gas spent.');
    process.exit(1);
  }

  console.log('\n🚀 [BROADCASTING LIVE ON-CHAIN MAINNET FLASH LOAN TRANSACTION...]');
  const txHash = await ctx.walletClient.writeContract({
    address: ctx.executorAddress,
    abi: FLASH_EXECUTOR_ABI,
    functionName: 'executeDexPairArbitrage',
    args: [verifiedTrade.arbParams]
  });

  console.log(`  - Broadcast Hash: https://arbiscan.io/tx/${txHash}`);
  console.log(`  - Waiting for Nitro block confirmation...`);

  const receipt = await ctx.publicClient.waitForTransactionReceipt({ hash: txHash });

  if (receipt.status !== 'success') {
    console.error('❌ Transaction reverted on-chain!');
    process.exit(1);
  }

  console.log(`\n🎉 [TRANSACTION MINED SUCCESSFULLY ON ARBITRUM NITRO!]`);
  console.log(`  - Block Number: #${receipt.blockNumber}`);
  console.log(`  - Gas Used:     ${receipt.gasUsed.toString()} units`);
  const gasCostEth = Number(formatEther(receipt.gasUsed * receipt.effectiveGasPrice));
  console.log(`  - Gas Cost:     ${gasCostEth.toFixed(6)} ETH (~$${(gasCostEth * 2720).toFixed(4)} USD)`);

  // Query updated WETH balance
  const finalWethRaw = await ctx.publicClient.readContract({
    address: TOKENS.WETH,
    abi: parseAbi(['function balanceOf(address) view returns (uint256)']),
    functionName: 'balanceOf',
    args: [ctx.account.address]
  });
  const finalWeth = formatEther(finalWethRaw);
  const wethProfitCaptured = Number(finalWeth) - Number(initialWeth);
  const usdProfit = wethProfitCaptured * 2720;

  console.log(`\n💰 [ON-CHAIN NON-STABLECOIN PROFIT SWEPT TO OPERATOR WALLET]`);
  console.log(`  - Pre-trade WETH Balance:  ${initialWeth} WETH`);
  console.log(`  - Post-trade WETH Balance: ${finalWeth} WETH`);
  console.log(`  - Pure Net Profit Swept:   +${wethProfitCaptured.toFixed(12)} WETH (~+$${usdProfit.toFixed(6)} USD)!`);
  console.log(`  - Treasury Wallet:         ${ctx.treasuryAddress}`);

  const state = loadLiveState();
  saveLiveState({
    totalExecutions: (state.totalExecutions || 0) + 1,
    totalProfitUsd: (state.totalProfitUsd || 0) + usdProfit
  });

  console.log(`\n================================================================================`);
  console.log(`NON-STABLECOIN FLASH LOAN EXECUTION COMPLETE`);
  console.log(`================================================================================\n`);
}

main().catch((err) => {
  console.error('\n❌ Fatal Execution Error:', err.message || err);
  process.exit(1);
});
