import { createPublicClient, http, parseUnits, getAddress } from 'viem';
import { arbitrum } from 'viem/chains';
import { DexArbitrageScanner as S } from '../../../../../scripts/lib/dex-arbitrage-scanner.js';
import { MULTI_SPLIT_EXECUTOR_ABI } from '../../../../../scripts/contracts/ArbitrumMultiSplitFlashExecutorArtifact.js';
const ac = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });
const s = new S(); const OP = getAddress('0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a');
let shown = 0;
for (let i = 0; i < 30 && shown < 3; i++) {
  const ao = await s.scanArbitrum(ac as any);
  for (const o of ao as any[]) {
    shown++;
    const params = { flashToken: o.flashToken, flashAmount: o.suggestedFlashAmount, minProfit: parseUnits('0.10', o.flashDecimals), hops: [
      { tokenIn: o.flashToken, tokenOut: o.intermediateToken, venue: o.buyVenueId, fee: o.buyFee, amountIn: o.suggestedFlashAmount },
      { tokenIn: o.intermediateToken, tokenOut: o.flashToken, venue: o.sellVenueId, fee: o.sellFee, amountIn: 0n }] };
    let r = 'SIM OK';
    try { await ac.simulateContract({ address: S.ARBITRUM_EXECUTOR, abi: MULTI_SPLIT_EXECUTOR_ABI as any, functionName: 'executeTriangularArbitrage', args: [params], account: OP }); }
    catch (e: any) { r = 'REVERT: ' + String(e?.shortMessage || e?.message).replace(/\s+/g, ' ').slice(0, 200); }
    console.log(o.pairName, 'spread', o.spreadBps, 'net', o.netBps, 'buy', o.buyVenueId, o.buyFee, 'sell', o.sellVenueId, o.sellFee, 'flash', String(o.suggestedFlashAmount), '=>', r);
  }
  if (!ao.length) process.stdout.write('.');
  await new Promise(r => setTimeout(r, 2000));
}
console.log('\ndone shown', shown);
