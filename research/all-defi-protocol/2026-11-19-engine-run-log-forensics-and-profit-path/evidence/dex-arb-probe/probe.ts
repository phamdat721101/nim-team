// READ-ONLY probe: scan + simulate (never writes). Mirrors executeBase/ArbOpportunity params.
import { createPublicClient, http, parseUnits, getAddress } from 'viem';
import { base, arbitrum } from 'viem/chains';
import { DexArbitrageScanner } from '../../../../../scripts/lib/dex-arbitrage-scanner.js';
import { BASE_FLASH_EXECUTOR_ABI } from '../../../../../scripts/contracts/BaseFlashLoanLiquidationExecutorArtifact.js';
import { MULTI_SPLIT_EXECUTOR_ABI } from '../../../../../scripts/contracts/ArbitrumMultiSplitFlashExecutorArtifact.js';
const OP = getAddress('0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a');
const bc = createPublicClient({ chain: base, transport: http('https://base-rpc.publicnode.com') });
const ac = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });
const s = new DexArbitrageScanner();
const seen = new Map<string, number>();
for (let round = 0; round < 25; round++) {
  const [bo, ao] = await Promise.all([s.scanBase(bc as any), s.scanArbitrum(ac as any)]);
  for (const o of [...bo, ...ao]) {
    const isBase = bo.includes(o);
    const params = { flashToken: o.flashToken, flashAmount: o.suggestedFlashAmount, minProfit: parseUnits('0.10', o.flashDecimals), hops: [
      { tokenIn: o.flashToken, tokenOut: (o as any).intermediateToken, venue: (o as any).buyVenueId, fee: (o as any).buyFee, amountIn: o.suggestedFlashAmount },
      { tokenIn: (o as any).intermediateToken, tokenOut: o.flashToken, venue: (o as any).sellVenueId, fee: (o as any).sellFee, amountIn: 0n } ] };
    let res = 'SIM OK';
    try { await (isBase ? bc : ac).simulateContract({ address: isBase ? DexArbitrageScanner.BASE_EXECUTOR : DexArbitrageScanner.ARBITRUM_EXECUTOR, abi: (isBase ? BASE_FLASH_EXECUTOR_ABI : MULTI_SPLIT_EXECUTOR_ABI) as any, functionName: 'executeTriangularArbitrage', args: [params], account: OP }); }
    catch (e: any) { res = 'REVERT: ' + (e?.shortMessage || e?.message || '').replace(/\s+/g,' ').slice(0, 160); }
    console.log(res);
    console.log(`${isBase?'BASE':'ARB'} ${o.pairName} spread=${o.spreadBps.toFixed(2)} friction=${o.feeFrictionBps} net=${o.netBps.toFixed(2)} buyVenue=${o.buyVenueId} sellVenue=${o.sellVenueId} flash=${o.suggestedFlashAmount}`);
  }
  if (false) {
    const code = await Promise.all([bc.getCode({ address: DexArbitrageScanner.BASE_EXECUTOR }), ac.getCode({ address: DexArbitrageScanner.ARBITRUM_EXECUTOR })]);
    console.log('executor code bytes base/arb:', (code[0]?.length||2)/2-1, (code[1]?.length||2)/2-1);
    const fns = (abi: any[]) => abi.filter(x => x.type === 'function').map(x => x.name).join(',');
    console.log('BASE ABI fns:', fns(BASE_FLASH_EXECUTOR_ABI as any)); console.log('ARB ABI fns:', fns(MULTI_SPLIT_EXECUTOR_ABI as any));
  }
  await new Promise(r => setTimeout(r, 2000));
}
