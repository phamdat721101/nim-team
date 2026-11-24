const { client, T, EXECUTOR, A, quote, v } = require('../round22-arbitrum-level2-scan/lib.cjs');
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
  console.log('Testing fresh asset simulations at block', block.toString());

  const freshTokens = [
    { name: 'rETH', addr: T.rETH, buyFee: 100, sellFee: 500, buyV: 2, sellV: 2 },
    { name: 'rETH-rev', addr: T.rETH, buyFee: 500, sellFee: 100, buyV: 2, sellV: 2 },
    { name: 'tBTC', addr: T.tBTC, buyFee: 500, sellFee: 3000, buyV: 2, sellV: 2 },
    { name: 'tBTC-rev', addr: T.tBTC, buyFee: 3000, sellFee: 500, buyV: 2, sellV: 2 },
    { name: 'cbETH', addr: T.cbETH, buyFee: 100, sellFee: 3000, buyV: 2, sellV: 2 },
    { name: 'ZRO', addr: T.ZRO, buyFee: 3000, sellFee: 0, buyV: 2, sellV: 1 },
    { name: 'ZRO-rev', addr: T.ZRO, buyFee: 0, sellFee: 3000, buyV: 1, sellV: 2 }
  ];

  for (const t of freshTokens) {
    for (const amt of ['0.00001', '0.0001', '0.001']) {
      const inAmt = v.parseUnits(amt, 18);
      try {
        await client.simulateContract({
          address: EXECUTOR,
          abi: A.executor,
          functionName: 'executeMultiSplitPairArbitrage',
          args: [{
            flashToken: T.WETH,
            flashAmount: v.parseUnits('45', 18),
            minProfit: 1n,
            legs: [{
              targetToken: t.addr,
              amountIn: inAmt,
              buyVenue: t.buyV,
              sellVenue: t.sellV,
              buyFee: t.buyFee,
              sellFee: t.sellFee
            }]
          }],
          account
        });
        console.log(`[PASS!] ${t.name} with ${amt} WETH!`);
      } catch (e) {
        // console.log(`${t.name} ${amt} WETH: ${e.cause?.data?.errorName || 'Revert'}`);
      }
    }
  }
}

main().catch(console.error);
