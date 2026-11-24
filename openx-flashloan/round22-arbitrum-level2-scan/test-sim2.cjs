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

  // Test across amounts
  for (const amt of ['0.00005', '0.0001', '0.0002', '0.0005', '0.001']) {
    const inAmt = v.parseUnits(amt, 18);
    const usdt = await quote('uni', T.WETH, T.USDT, 100, inAmt, block);
    if (!usdt) continue;
    const wethBack = await quote('pancake', T.USDT, T.WETH, 100, usdt, block);
    if (!wethBack) continue;
    const diff = wethBack - inAmt;
    console.log(`Amt: ${amt} WETH | In: ${v.formatUnits(inAmt, 18)} -> Out: ${v.formatUnits(wethBack, 18)} | Net: ${diff > 0n ? '+' : ''}${v.formatUnits(diff, 18)} (${(Number(diff) * 10000 / Number(inAmt)).toFixed(2)} bps)`);

    if (diff > 0n) {
      console.log('Testing simulation on contract...');
      try {
        const sim = await client.simulateContract({
          address: EXECUTOR,
          abi: A.executor,
          functionName: 'executeMultiSplitPairArbitrage',
          args: [{
            flashToken: T.WETH,
            flashAmount: v.parseUnits('45', 18),
            minProfit: 1n,
            legs: [{
              targetToken: T.USDT,
              amountIn: inAmt,
              buyVenue: 2, // UNISWAP_V3
              sellVenue: 0, // PANCAKESWAP_V3
              buyFee: 100,
              sellFee: 100
            }]
          }],
          account
        });
        console.log(`>>> SUCCESS ON CONTRACT SIMULATION with size ${amt} WETH! Result:`, sim.result);
      } catch (e) {
        console.log(`>>> Contract revert for ${amt} WETH:`, e.cause?.data?.errorName || e.shortMessage || e.message);
      }
    }
  }
}

main().catch(console.error);
