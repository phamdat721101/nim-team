import { createPublicClient, getAddress, parseUnits, formatUnits } from 'viem';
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

async function testSim(minProfitUsd: number, hop1AmountUsd: number) {
  const ctx = await initOperatorContext();
  const operator = ctx.account.address;
  const flashAmount = parseUnits('10000', 6); // 10,000 USDC
  const minProfit = parseUnits(minProfitUsd.toString(), 6);
  const hop1Amount = parseUnits(hop1AmountUsd.toString(), 6);

  console.log(`\n--------------------------------------------------------------------------------`);
  console.log(`Simulating 10,000 USDC Multi-Hop Flash Loan Arbitrage via WETH <-> WBTC:`);
  console.log(`  - Flash Loan: 10,000 USDC from Morpho Blue (0% fee)`);
  console.log(`  - Hop 1: USDC -> WETH (Uni v3 500) | Amount: $${hop1AmountUsd}`);
  console.log(`  - Hop 2: WETH -> WBTC (Uni v3 500) [NON-USDC INTERMEDIATE PAIR]`);
  console.log(`  - Hop 3: WBTC -> USDC (Uni v3 500)`);
  console.log(`  - Min Profit Required: $${minProfitUsd} USDC`);
  console.log(`--------------------------------------------------------------------------------`);

  const hops = [
    {
      tokenIn: USDC,
      tokenOut: WETH,
      venue: DexVenue.UNISWAP_V3,
      fee: 500,
      amountIn: hop1Amount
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
    console.log('✅ Simulation PASSED! Return:', sim.result);
    return true;
  } catch (err: any) {
    console.log('❌ Simulation REVERTED:', err.shortMessage || err.message);
    if (err.data) console.log('Revert data:', err.data);
    return false;
  }
}

async function main() {
  console.log('================================================================================');
  console.log('       ON-CHAIN SIMULATION: 10,000 USDC MULTI-HOP (WETH <-> WBTC)              ');
  console.log('================================================================================');

  // Case 1: Requirement minProfit = $100 on $10,000 full swap
  await testSim(100, 10000);

  // Case 2: Requirement minProfit = $100 on $1,000 swap
  await testSim(100, 1000);

  // Case 3: Requirement minProfit = $0 (Break-even) on $10,000 swap
  await testSim(0, 10000);
}

main().catch(console.error);
