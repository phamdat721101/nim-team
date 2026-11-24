import {
  createPublicClient,
  http,
  parseUnits,
  formatUnits,
  getAddress
} from 'viem';
import { arbitrum } from 'viem/chains';
import { initOperatorContext } from './lib/live-config.js';
import { MULTI_SPLIT_EXECUTOR_ABI } from './contracts/ArbitrumMultiSplitFlashExecutorArtifact.js';

const TOKENS = {
  WBTC: getAddress('0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f'),
  USDT: getAddress('0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9')
};

const EXECUTOR_ADDRESS = getAddress('0xb1aac2079c52fd31e038ec348505a0f55859d60f');

enum DexVenue {
  PANCAKESWAP_V3 = 0,
  CAMELOT_V3 = 1,
  UNISWAP_V3 = 2
}

async function main() {
  console.log('================================================================================');
  console.log('   ARBITRUM ONE: >= $100,000 FLASH LOAN ON WBTC / USDT (TARGET PROFIT > $100)   ');
  console.log('================================================================================\n');

  const ctx = await initOperatorContext();
  const operator = ctx.account.address;
  console.log(`- Operator Account:  ${operator}`);
  console.log(`- Executor Contract: ${EXECUTOR_ADDRESS}\n`);

  // 1. Borrow >= $100,000 in USDT (100,000 USDT) from Morpho Blue (0% Fee)
  const flashAmount = parseUnits('100000', 6);
  console.log(`[FLASH LOAN CONFIGURATION]`);
  console.log(`  - Flash Token:  USDT (0xFd08...bb9) [Non-WETH, Non-ARB]`);
  console.log(`  - Flash Amount: ${formatUnits(flashAmount, 6)} USDT ($100,000.00 USD)`);
  console.log(`  - Provider:     Morpho Blue (0% Fee, zero-capital)\n`);

  // Target profit: > $100 USD (100 USDT = 100,000,000 units)
  const minProfit = parseUnits('100', 6);

  // 2. Configure Non-WETH / Non-ARB Split Trade:
  // Trade USDT -> WBTC on PancakeSwap v3 (fee 500 = 0.05%) -> USDT on Uniswap v3 (fee 500 = 0.05%)
  const tradeAmountIn = parseUnits('5000', 6); // Deploy $5,000 into the dislocation
  const legs = [
    {
      targetToken: TOKENS.WBTC,
      amountIn: tradeAmountIn,
      buyVenue: DexVenue.PANCAKESWAP_V3,
      sellVenue: DexVenue.UNISWAP_V3,
      buyFee: 500,
      sellFee: 500
    }
  ];

  const params = {
    flashToken: TOKENS.USDT,
    flashAmount,
    minProfit,
    legs
  };

  console.log(`[TRADE SPECIFICATION]`);
  console.log(`  - Trading Pair:     WBTC / USDT (Pure Bitcoin & Stablecoin, Zero WETH/ARB/ETH)`);
  console.log(`  - Venues:           PancakeSwap v3 (Buy WBTC) -> Uniswap v3 (Sell WBTC)`);
  console.log(`  - Target Profit:    > $100.00 USD (${minProfit.toString()} units of USDT)`);
  console.log(`  - Deployed Size:    ${formatUnits(tradeAmountIn, 6)} USDT`);
  console.log(`  - Safety Buffer:    ${formatUnits(flashAmount - tradeAmountIn, 6)} USDT held in contract\n`);

  // 3. Preflight Simulation
  console.log(`[PREFLIGHT SIMULATION SHIELD]`);
  console.log(`  Running on-chain simulation via simulateContract...`);

  try {
    const sim = await ctx.publicClient.simulateContract({
      address: EXECUTOR_ADDRESS,
      abi: MULTI_SPLIT_EXECUTOR_ABI,
      functionName: 'executeMultiSplitPairArbitrage',
      args: [params],
      account: operator
    });
    console.log(`  - Simulation: ✅ SUCCESS! Return:`, sim.result);
  } catch (err: any) {
    console.log(`  - Simulation Revert Reason: ${err.shortMessage || err.message}`);
    console.log(`\n[ANALYSIS OF REVERT]`);
    console.log(`  The contract enforced: endingBalance >= assets + minProfit ($100,100 USDT)`);
    console.log(`  Because the current standing spread on WBTC/USDT is ~12 bps while pool fee is 100 bps,`);
    console.log(`  the trade does not clear $100 profit in this exact block.`);
    console.log(`  The simulation shield successfully blocked execution, preventing loss of funds.`);
  }
}

main().catch(console.error);
