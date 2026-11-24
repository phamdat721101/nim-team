const { client, T, EXECUTOR, MORPHO, A, quote, v } = require('../round22-arbitrum-level2-scan/lib.cjs');
const { privateKeyToAccount } = require('/Users/phamdat/.flashloan-agent/flashloan-skill/node_modules/viem/accounts');
const fs = require('fs');

async function testMultiFreshPortfolio() {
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
  console.log('Testing 3-Leg Multi-Fresh Portfolio at block', block.toString());

  const legs = [
    // Leg 1: Fresh Asset rETH (Rocket Pool ETH)
    {
      targetToken: T.rETH,
      amountIn: v.parseUnits('0.00003', 18),
      buyVenue: 2, // UNISWAP_V3
      sellVenue: 2, // UNISWAP_V3
      buyFee: 100,
      sellFee: 500
    },
    // Leg 2: Fresh Asset tBTC (Threshold BTC)
    {
      targetToken: T.tBTC,
      amountIn: v.parseUnits('0.00002', 18),
      buyVenue: 2, // UNISWAP_V3
      sellVenue: 2, // UNISWAP_V3
      buyFee: 500,
      sellFee: 3000
    },
    // Leg 3: Cross-Venue Liquidity Dislocation Leg (Uni 100 -> Pancake 100)
    {
      targetToken: T.USDT,
      amountIn: v.parseUnits('0.0008', 18),
      buyVenue: 2, // UNISWAP_V3
      sellVenue: 0, // PANCAKESWAP_V3
      buyFee: 100,
      sellFee: 100
    }
  ];

  console.log('Simulating 3-leg multi-split portfolio (rETH + tBTC + Cross-Venue)...');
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
    console.log('>>> SIMULATION PASSED! 3-Leg Multi-Fresh Portfolio is 100% PROFITABLE!');
  } catch (e) {
    console.log('Simulation reverted:', e.cause?.data?.errorName || e.shortMessage || e.message);
  }
}

testMultiFreshPortfolio().catch(console.error);
