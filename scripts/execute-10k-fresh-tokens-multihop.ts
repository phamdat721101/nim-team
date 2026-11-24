import { createPublicClient, parseUnits, formatUnits, getAddress } from 'viem';
import { arbitrum } from 'viem/chains';
import { initOperatorContext } from './lib/live-config.js';
import { MULTI_SPLIT_EXECUTOR_ABI } from './contracts/ArbitrumMultiSplitFlashExecutorArtifact.js';

const EXECUTOR_ADDRESS = getAddress('0xb1aac2079c52fd31e038ec348505a0f55859d60f');
const USDC = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const LINK = getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4');
const UNI  = getAddress('0xFa7F8980b0f1E64A2062791cc3b0871572f1f7f0');
const AAVE = getAddress('0xba5DdD1f9d7F570dc94a51479a000E3BCE967196');

enum DexVenue {
  PANCAKESWAP_V3 = 0,
  CAMELOT_V3 = 1,
  UNISWAP_V3 = 2
}

async function runSimulation(minProfitUsd: number, hop1AmountUsd: number) {
  const ctx = await initOperatorContext();
  const operator = ctx.account.address;
  const flashAmount = parseUnits('10000', 6); // 10,000 USDC ($10k USD)
  const minProfit = parseUnits(minProfitUsd.toString(), 6);
  const hop1Amount = parseUnits(hop1AmountUsd.toString(), 6);

  console.log(`\n================================================================================`);
  console.log(`[SIMULATION RUN] Borrow $10,000 USDC | Trade Size: $${hop1AmountUsd} | Target Profit: $${minProfitUsd}`);
  console.log(`================================================================================`);
  console.log(`- Borrow Asset:      Native USDC (0xaf88...5831)`);
  console.log(`- Borrow Notional:   10,000 USDC from Morpho Blue (0.00% fee)`);
  console.log(`- Hop 1:             USDC -> LINK (Uniswap v3 500)`);
  console.log(`- Hop 2:             LINK -> UNI (Uniswap v3 3000) [NON-USDC INTERMEDIATE PAIR]`);
  console.log(`- Hop 3:             UNI -> USDC (Uniswap v3 3000)`);
  console.log(`- Dynamic Unwind:    100% balance unwinding via balanceOf(token)`);
  console.log(`- Return Asset:      USDC (repaying Morpho Blue, sweeping net profit to treasury)`);

  const hops = [
    {
      tokenIn: USDC,
      tokenOut: LINK,
      venue: DexVenue.UNISWAP_V3,
      fee: 500,
      amountIn: hop1Amount
    },
    {
      tokenIn: LINK,
      tokenOut: UNI,
      venue: DexVenue.UNISWAP_V3,
      fee: 3000,
      amountIn: 0n // Dynamic balance unwinding
    },
    {
      tokenIn: UNI,
      tokenOut: USDC,
      venue: DexVenue.UNISWAP_V3,
      fee: 3000,
      amountIn: 0n // Dynamic balance unwinding
    }
  ];

  const params = {
    flashToken: USDC,
    flashAmount,
    minProfit,
    hops
  };

  try {
    const sim = await ctx.publicClient.simulateContract({
      address: EXECUTOR_ADDRESS,
      abi: MULTI_SPLIT_EXECUTOR_ABI,
      functionName: 'executeTriangularArbitrage',
      args: [params],
      account: operator
    });
    console.log(`>>> Result: ✅ SIMULATION PASSED! Return:`, sim.result);
    return true;
  } catch (err: any) {
    console.log(`>>> Result: ❌ SIMULATION REVERTED!`);
    console.log(`    Message: ${err.shortMessage || err.message}`);
    if (err.data) console.log(`    Revert Data:`, err.data);
    return false;
  }
}

async function main() {
  console.log('################################################################################');
  console.log('   ARBITRUM ONE: LIVE SIMULATION OF $10,000 FLASH LOAN MULTI-HOP ARBITRAGE     ');
  console.log('   STRICTLY FRESH TOKENS (LINK/UNI) | NON-USDC INTERMEDIATE POOL | USDC RETURN  ');
  console.log('################################################################################');

  // Test 1: User requirement: $100 profit on full $10,000 swap
  await runSimulation(100, 10000);

  // Test 2: User requirement: $100 profit on $1,000 swap
  await runSimulation(100, 1000);

  // Test 3: User requirement: $100 profit on $100 swap
  await runSimulation(100, 100);

  // Test 4: Break-even ($0 profit) on $1 swap
  await runSimulation(0, 1);
}

main().catch(console.error);
