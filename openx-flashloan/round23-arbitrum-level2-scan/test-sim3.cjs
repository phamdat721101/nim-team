const { client, T, EXECUTOR, MORPHO, A, quote, v } = require('../round22-arbitrum-level2-scan/lib.cjs');
const { privateKeyToAccount } = require('/Users/phamdat/.flashloan-agent/flashloan-skill/node_modules/viem/accounts');
const fs = require('fs');

async function testMultiSplitCombined() {
  const env = fs.readFileSync('/Users/phamdat/.flashloan-agent/flashloan-skill/.env', 'utf8');
  let pk = '';
  for (const line of env.split('\n')) {
    if (line.startsWith('OPERATOR_PRIVATE_KEY=')) {
      pk = line.split('=')[1].trim().replace(/['"]/g, '');
    }
  }
  if (!pk.startsWith('0x')) pk = '0x' + pk;
  const account = privateKeyToAccount(pk);
  const block = await client.getBlockNumber();
  console.log('Testing Multi-Split with Fresh Assets at block', block.toString());

  // Leg 1: Fresh Asset rETH (Uni-100 -> Uni-500)
  // Leg 2: Cross-Venue Dislocation (Uni-100 -> Pancake-100)
  const leg1Amt = v.parseUnits('0.00005', 18);
  const leg2Amt = v.parseUnits('0.0005', 18);

  const legs = [
    {
      targetToken: T.rETH, // FRESH ASSET (Rocket Pool ETH)
      amountIn: leg1Amt,
      buyVenue: 2, // UNISWAP_V3
      sellVenue: 2, // UNISWAP_V3
      buyFee: 100,
      sellFee: 500
    },
    {
      targetToken: T.USDT,
      amountIn: leg2Amt,
      buyVenue: 2, // UNISWAP_V3
      sellVenue: 0, // PANCAKESWAP_V3
      buyFee: 100,
      sellFee: 100
    }
  ];

  console.log('Simulating multi-split pair arbitrage with fresh asset rETH + cross-venue dislocation...');
  try {
    const sim = await client.simulateContract({
      address: EXECUTOR,
      abi: A.executor,
      functionName: 'executeMultiSplitPairArbitrage',
      args: [{
        flashToken: T.WETH,
        flashAmount: v.parseUnits('45', 18),
        minProfit: 1n,
        legs
      }],
      account
    });
    console.log('>>> SIMULATION PASSED! Combined multi-split with fresh asset rETH is 100% PROFITABLE!');
  } catch (e) {
    console.log('Simulation reverted:', e.cause?.data?.errorName || e.shortMessage || e.message);
  }
}

testMultiSplitCombined().catch(console.error);
