import { createPublicClient, http, getAddress, parseUnits, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';
import { initOperatorContext } from './lib/live-config.js';
import { MULTI_SPLIT_EXECUTOR_ABI } from './contracts/ArbitrumMultiSplitFlashExecutorArtifact.js';

const EXECUTOR_ADDRESS = getAddress('0xb1aac2079c52fd31e038ec348505a0f55859d60f');
const USDC = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const DAI = getAddress('0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1');
const USDCe = getAddress('0xFF970A61A04b1cA14834A43f5dE4533eBDDB5CC8');

enum DexVenue {
  PANCAKESWAP_V3 = 0,
  CAMELOT_V3 = 1,
  UNISWAP_V3 = 2
}

async function testSim(minProfitUSDC: number) {
  const ctx = await initOperatorContext();
  const operator = ctx.account.address;
  const flashAmount = parseUnits('50000', 6); // 50,000 USDC ($50k USD)
  const minProfit = parseUnits(minProfitUSDC.toString(), 6);

  console.log(`\nTesting Simulation with minProfit = $${minProfitUSDC} (${minProfit} units):`);

  // Multi-split legs across new tokens (DAI and USDCe)
  const legs = [
    {
      targetToken: DAI,
      amountIn: parseUnits('1', 6), // 1 USDC micro-test
      buyVenue: DexVenue.CAMELOT_V3,
      sellVenue: DexVenue.UNISWAP_V3,
      buyFee: 0,
      sellFee: 100
    },
    {
      targetToken: USDCe,
      amountIn: parseUnits('1', 6), // 1 USDC micro-test
      buyVenue: DexVenue.CAMELOT_V3,
      sellVenue: DexVenue.UNISWAP_V3,
      buyFee: 0,
      sellFee: 100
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
    console.log('✅ Simulation SUCCESS!', sim.result);
    return true;
  } catch (err: any) {
    console.log('❌ Simulation REVERTED:', err.shortMessage || err.message);
    if (err.data) console.log('Revert data:', err.data);
    if (err.cause) console.log('Cause:', err.cause);
    return false;
  }
}

async function main() {
  console.log('================================================================================');
  console.log('      AUDITING ON-CHAIN SIMULATION SHIELD FOR 50,000 USDC FLASH LOAN            ');
  console.log('================================================================================');

  // Test 1: minProfit = $100 (User requirement)
  await testSim(100);

  // Test 2: minProfit = $10
  await testSim(10);

  // Test 3: minProfit = $0 (Break-even)
  await testSim(0);
}

main().catch(console.error);
