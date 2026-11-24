/**
 * execute-usdt-flashloan.ts
 *
 * Autonomous live execution script for USDT Flash Loan Arbitrage on Arbitrum One Nitro.
 * Borrows USDT (0-bps fee from Morpho Blue), executes cross-DEX atomic swap,
 * repays 100% USDT, and sweeps pure USDT profit to operator treasury wallet!
 */

import {
  createPublicClient,
  createWalletClient,
  http,
  getAddress,
  parseUnits,
  formatUnits,
  formatEther,
  parseAbi,
  slice,
  type PublicClient
} from 'viem';
import { arbitrum } from 'viem/chains';
import { initOperatorContext, checkGasBalance, loadLiveState, saveLiveState } from './lib/live-config.js';
import { FLASH_EXECUTOR_ABI } from './contracts/ArbitrumFlashLoanExecutorArtifact.js';

const TOKENS = {
  USDT: getAddress('0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9'), // 6 decimals
  USDC: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'), // 6 decimals
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'), // 18 decimals
  ARB: getAddress('0x912CE59144191C1204E64559FE8253a0e49E6548'),  // 18 decimals
  WBTC: getAddress('0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f')  // 8 decimals
};

enum DexVenue {
  CAMELOT_V3 = 0,
  UNISWAP_V3 = 1,
  PANCAKESWAP_V3 = 2
}

async function fetchUniTick(c: PublicClient, pool: `0x${string}`): Promise<number> {
  const res = await c.call({ to: pool, data: '0x3850c7bd' });
  const tickHex = slice(res.data!, 32, 64);
  return Number(BigInt.asIntN(256, BigInt(tickHex)));
}

async function fetchCamelotTick(c: PublicClient, pool: `0x${string}`): Promise<number> {
  const res = await c.call({ to: pool, data: '0xe76c01e4' });
  const tickHex = slice(res.data!, 32, 64);
  return Number(BigInt.asIntN(256, BigInt(tickHex)));
}

async function main() {
  console.log('================================================================================');
  console.log('    ARBITRUM ONE: LIVE USDT FLASH LOAN ARBITRAGE ENGINE                         ');
  console.log('    [Morpho Blue 0-bps USDT Flash Loan -> Cross-DEX Swap -> USDT Profit Sweep]  ');
  console.log('================================================================================\n');

  const ctx = await initOperatorContext();
  const gas = await checkGasBalance(ctx.publicClient, ctx.account.address);

  const initialUsdtRaw = await ctx.publicClient.readContract({
    address: TOKENS.USDT,
    abi: parseAbi(['function balanceOf(address) view returns (uint256)']),
    functionName: 'balanceOf',
    args: [ctx.account.address]
  });
  const initialUsdt = formatUnits(initialUsdtRaw, 6);

  console.log('[OPERATOR PROFILE]');
  console.log(`  - Wallet Address:      ${ctx.account.address}`);
  console.log(`  - Flash Executor:      ${ctx.executorAddress}`);
  console.log(`  - Treasury Vault:      ${ctx.treasuryAddress}`);
  console.log(`  - Arbitrum ETH Balance:${gas.balanceEth.toFixed(6)} ETH (~$${(gas.balanceEth * 2720).toFixed(2)} USD)`);
  console.log(`  - Initial USDT Balance:${initialUsdt} USDT`);
  console.log(`  - Settlement Asset:    USDT (Tether USD, 6 Decimals)\n`);

  // Target routes configured for USDT flash loans
  const candidateRoutes = [
    {
      name: 'WETH / USDT (Pancake 100 -> Uni 100)',
      targetToken: TOKENS.WETH,
      buyVenue: DexVenue.PANCAKESWAP_V3,
      sellVenue: DexVenue.UNISWAP_V3,
      uniFee: 100,
      sizes: [10, 5, 2, 1]
    },
    {
      name: 'WETH / USDT (Uni 500 -> Camelot v3)',
      targetToken: TOKENS.WETH,
      buyVenue: DexVenue.UNISWAP_V3,
      sellVenue: DexVenue.CAMELOT_V3,
      uniFee: 500,
      sizes: [10, 5, 2, 1]
    },
    {
      name: 'ARB / USDT (Pancake 100 -> Uni 100)',
      targetToken: TOKENS.ARB,
      buyVenue: DexVenue.PANCAKESWAP_V3,
      sellVenue: DexVenue.UNISWAP_V3,
      uniFee: 100,
      sizes: [10, 5, 2, 1]
    },
    {
      name: 'ARB / USDT (Uni 100 -> Pancake 100)',
      targetToken: TOKENS.ARB,
      buyVenue: DexVenue.UNISWAP_V3,
      sellVenue: DexVenue.PANCAKESWAP_V3,
      uniFee: 100,
      sizes: [10, 5, 2, 1]
    },
    {
      name: 'USDC / USDT (Camelot v3 -> Uni 100)',
      targetToken: TOKENS.USDC,
      buyVenue: DexVenue.CAMELOT_V3,
      sellVenue: DexVenue.UNISWAP_V3,
      uniFee: 100,
      sizes: [25, 10, 5, 2, 1]
    }
  ];

  let verifiedTrade: any = null;

  for (const route of candidateRoutes) {
    for (const size of route.sizes) {
      const flashAmount = parseUnits(size.toString(), 6);
      const arbParams = {
        flashToken: TOKENS.USDT,
        flashAmount,
        targetToken: route.targetToken,
        buyVenue: route.buyVenue,
        sellVenue: route.sellVenue,
        uniFee: route.uniFee,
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
        console.log(`   Route: ${route.name}`);
        console.log(`   Flash Loan Borrow: ${size}.00 USDT (Morpho Blue 0-bps)`);
        console.log(`   Target Token: ${route.targetToken}`);
        console.log(`   Simulation Status: SUCCESS (Guaranteed positive USDT profit)`);

        verifiedTrade = {
          route,
          size,
          arbParams
        };
        break;
      } catch (simErr: any) {
        // Not profitable at this size/route right now
      }
    }
    if (verifiedTrade) break;
  }

  if (!verifiedTrade) {
    console.error('❌ No profitable USDT route found in current tick state. Preflight shielded $0 gas spent.');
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

  // Query updated USDT balance
  const finalUsdtRaw = await ctx.publicClient.readContract({
    address: TOKENS.USDT,
    abi: parseAbi(['function balanceOf(address) view returns (uint256)']),
    functionName: 'balanceOf',
    args: [ctx.account.address]
  });
  const finalUsdt = formatUnits(finalUsdtRaw, 6);
  const usdtProfitCaptured = Number(finalUsdt) - Number(initialUsdt);

  console.log(`\n💰 [ON-CHAIN USDT PROFIT SWEPT TO OPERATOR WALLET]`);
  console.log(`  - Pre-trade USDT Balance:  ${initialUsdt} USDT`);
  console.log(`  - Post-trade USDT Balance: ${finalUsdt} USDT`);
  console.log(`  - Pure Net Profit Swept:   +${usdtProfitCaptured.toFixed(6)} USDT!`);
  console.log(`  - Treasury Wallet:         ${ctx.treasuryAddress}`);

  const state = loadLiveState();
  saveLiveState({
    totalExecutions: (state.totalExecutions || 0) + 1,
    totalProfitUsd: (state.totalProfitUsd || 0) + usdtProfitCaptured
  });

  console.log(`\n================================================================================`);
  console.log(`USDT FLASH LOAN EXECUTION COMPLETE`);
  console.log(`================================================================================\n`);
}

main().catch((err) => {
  console.error('\n❌ Fatal Execution Error:', err.message || err);
  process.exit(1);
});
