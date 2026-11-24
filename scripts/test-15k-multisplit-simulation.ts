import { createPublicClient, getAddress, parseUnits, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';
import { initOperatorContext } from './lib/live-config.js';
import { MULTI_SPLIT_EXECUTOR_ABI } from './contracts/ArbitrumMultiSplitFlashExecutorArtifact.js';

const EXECUTOR_ADDRESS = getAddress('0xb1aac2079c52fd31e038ec348505a0f55859d60f');
const USDC = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const WETH = getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1');
const WBTC = getAddress('0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f');
const USDT = getAddress('0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9');
const LINK = getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4');
const UNI  = getAddress('0xFa7F8980b0f1E64A2062791cc3b0871572f1f7f0');

enum DexVenue {
  PANCAKESWAP_V3 = 0,
  CAMELOT_V3 = 1,
  UNISWAP_V3 = 2
}

async function testMultiSplit(minProfitUsd: number, splitSizePerLegUsd: number) {
  const ctx = await initOperatorContext();
  const operator = ctx.account.address;
  const flashAmount = parseUnits('15000', 6); // 15,000 USDC borrow
  const minProfit = parseUnits(minProfitUsd.toString(), 6);
  const amountPerLeg = parseUnits(splitSizePerLegUsd.toString(), 6);

  console.log(`\n================================================================================`);
  console.log(`Simulating 15,000 USDC Flash Loan with Multi-Pool Split Across 3 Venues:`);
  console.log(`  - Flash Amount:     15,000 USDC from Morpho Blue (0% fee)`);
  console.log(`  - Split Leg Size:   $${splitSizePerLegUsd} USDC per leg`);
  console.log(`  - Target Profit:    $${minProfitUsd} USDC`);
  console.log(`  - Total Split Legs: 3 distinct parallel legs (Convex multi-pool execution)`);
  console.log(`================================================================================`);

  // Multi-split legs designed to minimize slippage across multiple pools:
  const legs = [
    {
      targetToken: USDT,
      amountIn: amountPerLeg,
      buyVenue: DexVenue.PANCAKESWAP_V3,
      sellVenue: DexVenue.UNISWAP_V3,
      buyFee: 100,
      sellFee: 100
    },
    {
      targetToken: WETH,
      amountIn: amountPerLeg,
      buyVenue: DexVenue.PANCAKESWAP_V3,
      sellVenue: DexVenue.UNISWAP_V3,
      buyFee: 100,
      sellFee: 100
    },
    {
      targetToken: LINK,
      amountIn: amountPerLeg,
      buyVenue: DexVenue.UNISWAP_V3,
      sellVenue: DexVenue.CAMELOT_V3,
      buyFee: 500,
      sellFee: 0
    }
  ];

  const params = {
    flashToken: USDC,
    flashAmount,
    minProfit,
    legs
  };

  try {
    const sim = await ctx.publicClient.simulateContract({
      address: EXECUTOR_ADDRESS,
      abi: MULTI_SPLIT_EXECUTOR_ABI,
      functionName: 'executeMultiSplitPairArbitrage',
      args: [params],
      account: operator
    });
    console.log(`>>> Result: ✅ SIMULATION PASSED! Return:`, sim.result);
    return true;
  } catch (err: any) {
    console.log(`>>> Result: ❌ SIMULATION REVERTED!`);
    console.log(`    Message: ${err.shortMessage || err.message}`);
    if (err.data) console.log(`    Data:`, err.data);
    return false;
  }
}

async function main() {
  console.log('################################################################################');
  console.log('    ARBITRUM ONE: LIVE SIMULATION OF $15,000 MULTI-POOL CONVEX SPLIT ARBITRAGE  ');
  console.log('################################################################################');

  // Test 1: $15,000 borrow split into $5,000 per leg, target profit = $1.00
  await testMultiSplit(1, 5000);

  // Test 2: $15,000 borrow split into $1,000 per leg, target profit = $1.00
  await testMultiSplit(1, 1000);

  // Test 3: $15,000 borrow split into $100 per leg, target profit = $1.00
  await testMultiSplit(1, 100);

  // Test 4: $15,000 borrow split into $1 per leg, target profit = $0.00 (Break-even)
  await testMultiSplit(0, 1);
}

main().catch(console.error);
