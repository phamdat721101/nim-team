const { client, T, EXECUTOR, MORPHO, A, quote, v } = require('./lib.cjs');
const { privateKeyToAccount } = require('/Users/phamdat/.flashloan-agent/flashloan-skill/node_modules/viem/accounts');
const fs = require('fs');

async function main() {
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
  console.log('Current block:', block.toString(), 'Operator:', account.address);

  // Test 1: Check PancakeSwap v3 -> Camelot v3 with 0.001 WETH dynamic leg
  console.log('\n--- Checking 0.001 WETH Dynamic Leg on WETH -> USDT (Pancake 100) -> WETH (Camelot) ---');
  const inAmt = v.parseUnits('0.001', 18);
  const usdtOut = await quote('pancake', T.WETH, T.USDT, 100, inAmt, block);
  console.log('0.001 WETH -> USDT (pancake 100):', usdtOut ? v.formatUnits(usdtOut, 6) : 'null');
  if (usdtOut) {
    const wethBack = await quote('camelot', T.USDT, T.WETH, 0, usdtOut, block);
    console.log('USDT -> WETH (camelot):', wethBack ? v.formatUnits(wethBack, 18) : 'null');
    if (wethBack) {
      const profit = wethBack - inAmt;
      console.log('Quoted Net Profit:', profit.toString(), 'wei (', v.formatUnits(profit, 18), 'WETH )');
    }
  }

  // Test 2: Simulate on contract ArbitrumMultiSplitFlashExecutor
  console.log('\n--- Simulating executeMultiSplitPairArbitrage on Contract ---');
  const flashAmount = v.parseUnits('45', 18); // 45 WETH > $100k
  const params = {
    flashToken: T.WETH,
    flashAmount: flashAmount,
    minProfit: 1n, // > 0 profit requirement
    legs: [
      {
        targetToken: T.USDT,
        amountIn: inAmt,
        buyVenue: 0, // PANCAKESWAP_V3
        sellVenue: 1, // CAMELOT_V3
        buyFee: 100,
        sellFee: 0 // Camelot dynamic fee
      }
    ]
  };

  try {
    const sim = await client.simulateContract({
      address: EXECUTOR,
      abi: A.executor,
      functionName: 'executeMultiSplitPairArbitrage',
      args: [params],
      account
    });
    console.log('Simulation PASSED! Result:', sim.result);
  } catch (e) {
    console.log('Simulation REVERTED:');
    if (e.cause?.data) {
      console.log('Error data:', e.cause.data);
    } else {
      console.log('Error message:', e.shortMessage || e.message);
    }
  }
}

main().catch(console.error);
