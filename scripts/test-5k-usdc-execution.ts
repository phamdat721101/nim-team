import { createPublicClient, parseUnits, formatUnits, getAddress } from 'viem';
import { arbitrum } from 'viem/chains';
import { initOperatorContext } from './lib/live-config.js';
import { MULTI_SPLIT_EXECUTOR_ABI } from './contracts/ArbitrumMultiSplitFlashExecutorArtifact.js';

const EXECUTOR_ADDRESS = getAddress('0xb1aac2079c52fd31e038ec348505a0f55859d60f');
const USDC = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const WETH = getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1');
const WBTC = getAddress('0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f');

enum DexVenue {
  PANCAKESWAP_V3 = 0,
  CAMELOT_V3 = 1,
  UNISWAP_V3 = 2
}

async function testSim(minProfitUsd: number, swapAmountUsd: number) {
  const ctx = await initOperatorContext();
  const operator = ctx.account.address;
  const flashAmount = parseUnits('5000', 6); // 5,000 USDC borrow
  const minProfit = parseUnits(minProfitUsd.toString(), 6);
  const amountIn = parseUnits(swapAmountUsd.toString(), 6);

  console.log(`\n--------------------------------------------------------------------------------`);
  console.log(`Testing 5,000 USDC Morpho Blue Flash Loan Simulation:`);
  console.log(`  - Flash Amount:     5,000 USDC`);
  console.log(`  - Swap Size:        $${swapAmountUsd} USDC`);
  console.log(`  - Target Profit:    $${minProfitUsd} USDC`);
  console.log(`  - Multi-Hop Route:  USDC -> WETH -> WBTC -> USDC (Intermediate non-USDC pair)`);
  console.log(`--------------------------------------------------------------------------------`);

  const hops = [
    {
      tokenIn: USDC,
      tokenOut: WETH,
      venue: DexVenue.UNISWAP_V3,
      fee: 500,
      amountIn
    },
    {
      tokenIn: WETH,
      tokenOut: WBTC,
      venue: DexVenue.UNISWAP_V3,
      fee: 500,
      amountIn: 0n // Dynamic balance unwinding
    },
    {
      tokenIn: WBTC,
      tokenOut: USDC,
      venue: DexVenue.UNISWAP_V3,
      fee: 500,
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
    return false;
  }
}

async function main() {
  console.log('################################################################################');
  console.log('   ARBITRUM ONE: LIVE SIMULATION OF $5,000 FLASH LOAN MULTI-HOP ARBITRAGE      ');
  console.log('################################################################################');

  // Test 1: User requirement: minProfit = $1.00 on full $5,000 swap
  await testSim(1, 5000);

  // Test 2: User requirement: minProfit = $1.00 on $500 swap
  await testSim(1, 500);

  // Test 3: Break-even (minProfit = $0) on $5,000 swap
  await testSim(0, 5000);
}

main().catch(console.error);
