// Spark PSM3 (Base + Arbitrum): previewSwapExactIn for USDC<->sUSDS and USDC<->USDS vs best DEX route (ParaSwap, PSM excluded).
import { clients, para, safe, bps, j, erc20, type Chain } from './lib.mts';
import { parseAbi } from 'viem';
import { writeFileSync } from 'fs';
const psmAbi = parseAbi(['function previewSwapExactIn(address,address,uint256) view returns (uint256)', 'function rateProvider() view returns (address)', 'function pocket() view returns (address)', 'function totalAssets() view returns (uint256)', 'function usdc() view returns (address)', 'function usds() view returns (address)', 'function susds() view returns (address)']);
const rpAbi = parseAbi(['function getConversionRate() view returns (uint256)']);
const M: Record<Chain, any> = {
  base: { psm: '0x1601843c5E9bC251A3272907010AFa41Fa18347E', usdc: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', usds: '0x820C137fa70C8691f0e44Dc420a5e53c168921Dc', susds: '0x5875eEE11Cf8398102FdAd704C9E96607675467a' },
  arb: { psm: '0x2B05F8e1cACC6974fD79A673a341Fe1f58d27266', usdc: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831', usds: '0x6491c05A82219b8D1479057361ff1654749b876b', susds: '0xdDb46999F8891663a8F2828d25298f70416d7610' },
};
const out: any = {};
for (const ch of ['base', 'arb'] as Chain[]) {
  const c = clients[ch]; const m = M[ch]; const P = m.psm;
  const [u, s, ss, rp, pocket, ta] = await Promise.all(['usdc', 'usds', 'susds', 'rateProvider', 'pocket', 'totalAssets'].map(f => safe(c.readContract({ address: P, abi: psmAbi, functionName: f as any }))));
  const rate = typeof rp === 'string' && !rp.startsWith('ERR') ? await safe(c.readContract({ address: rp as any, abi: rpAbi, functionName: 'getConversionRate' })) : null;
  const bal = async (tok: string, who: string) => safe(c.readContract({ address: tok as any, abi: erc20, functionName: 'balanceOf', args: [who as any] }));
  const liq = { usdcInPocket: String(await bal(m.usdc, pocket as string)), usdsInPsm: String(await bal(m.usds, P)), susdsInPsm: String(await bal(m.susds, P)) };
  const r: any = { psm: P, wiring: { usdc: u, usds: s, susds: ss, rateProvider: rp, pocket, totalAssets: String(ta) }, conversionRate1e27: String(rate), liquidity: liq, legs: [] };
  console.log(ch, 'wiring ok?', String(u).toLowerCase() === m.usdc.toLowerCase(), String(ss).toLowerCase() === m.susds.toLowerCase(), 'rate', rate, liq);
  for (const usd of [1000, 10000]) {
    for (const [inK, outK, inD, outD] of [['usdc', 'susds', 6, 18], ['susds', 'usdc', 18, 6], ['usdc', 'usds', 6, 18], ['usds', 'usdc', 18, 6]] as const) {
      // input amount sized to ~usd
      let amtIn = BigInt(usd) * 10n ** BigInt(inD);
      if (inK === 'susds' && typeof rate === 'bigint') amtIn = amtIn * 10n ** 27n / rate;
      const psmOut = await safe(c.readContract({ address: P, abi: psmAbi, functionName: 'previewSwapExactIn', args: [m[inK], m[outK], amtIn] }));
      const dex: any = await para(ch, m[inK], inD, m[outK], outD, amtIn, 'SparkPsm');
      const leg: any = { usd, pair: `${inK}->${outK}`, amountIn: amtIn, psmOut, dexOut: dex.amountOut ?? null, dexRoute: dex.route ?? dex.err, dexGasUSD: dex.gasCostUSD };
      if (typeof psmOut === 'bigint' && dex.amountOut) leg.dexVsPsmBps = bps(Number(dex.amountOut), Number(psmOut));
      r.legs.push(leg); console.log(ch, usd, leg.pair, 'psm', psmOut, 'dex', dex.amountOut ?? dex.err, 'gap(dex vs psm) bps', leg.dexVsPsmBps, (dex.route || []).join(','));
    }
  }
  out[ch] = r;
}
writeFileSync('psm.json', j(out));
