import { createPublicClient, getAddress, parseUnits, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';
import { initOperatorContext } from './lib/live-config.js';
import { MULTI_SPLIT_EXECUTOR_ABI } from './contracts/ArbitrumMultiSplitFlashExecutorArtifact.js';

const EXECUTOR_ADDRESS = getAddress('0xb1aac2079c52fd31e038ec348505a0f55859d60f');
const USDC  = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const UNI   = getAddress('0xFa7F8980b0f1E64A2062791cc3b0871572f1f7f0');
const AAVE  = getAddress('0xba5DdD1f9d7F570dc94a51479a000E3BCE967196');

enum DexVenue {
  PANCAKESWAP_V3 = 0,
  CAMELOT_V3 = 1,
  UNISWAP_V3 = 2
}

async function testSim(minProfitUsd: number, hop1AmountUsd: number) {
  const ctx = await initOperatorContext();
  const operator = ctx.account.address;
  const flashAmount = parseUnits('50000', 6); // 50,000 USDC
  const minProfit = parseUnits(minProfitUsd.toString(), 6);
  const hop1Amount = parseUnits(hop1AmountUsd.toString(), 6);

  console.log(`\n----------------------------------------------------------------`);
  console.log(`Simulating 50,000 USDC Flash Loan Multi-Hop Arbitrage:`);
  console.log(`  - Flash Loan: 50,000 USDC from Morpho Blue (0% fee)`);
  console.log(`  - Intermediate Pair: UNI <-> AAVE (strictly non-USDC, non-old tokens)`);
  console.log(`  - Trade Sizing: $${hop1AmountUsd} USDC`);
  console.log(`  - Min Profit Required: $${minProfitUsd} USDC`);
  console.log(`----------------------------------------------------------------`);

  const hops = [
    {
      tokenIn: USDC,
      tokenOut: UNI,
      venue: DexVenue.UNISWAP_V3,
      fee: 3000,
      amountIn: hop1Amount
    },
    {
      tokenIn: UNI,
      tokenOut: AAVE,
      venue: DexVenue.UNISWAP_V3,
      fee: 3000,
      amountIn: 0n // Dynamic balance unwinding
    },
    {
      tokenIn: AAVE,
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
  console.log(' AUDITING 50,000 USDC FLASH LOAN MULTI-HOP ON-CHAIN SIMULATION (FRESH TOKENS)  ');
  console.log('================================================================================');

  // Case 1: Requirement minProfit = $100 on $50,000 full swap
  await testSim(100, 50000);

  // Case 2: Requirement minProfit = $100 on $1 swap
  await testSim(100, 1);

  // Case 3: Break-even minProfit = $0 on $1 swap
  await testSim(0, 1);
}

main().catch(console.error);
