// Pattern 7 (mint/redeem peg arb), read-only. Spark PSM3 (zero-fee USDC<->USDS<->sUSDS at the rate provider) vs the best
// DEX route from the ParaSwap prices API with SparkPsm excluded (public, no key, token addresses only). Round trips both directions.
import { createPublicClient, http, parseAbi } from '../../../../../scripts/node_modules/viem/_esm/index.js';
import fs from 'node:fs';
const CH: Record<string, any> = {
  base: { rpc: 'https://base-rpc.publicnode.com', psm: '0x1601843c5E9bC251A3272907010AFa41Fa18347E', USDC: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', USDS: '0x820C137fa70C8691f0e44Dc420a5e53c168921Dc', sUSDS: '0x5875eEE11Cf8398102FdAd704C9E96607675467a' },
  arbitrum: { rpc: 'https://arbitrum-one-rpc.publicnode.com', psm: '0x2B05F8e1cACC6974fD79A673a341Fe1f58d27266', USDC: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831', USDS: '0x6491c05A82219b8D1479057361ff1654749b876b', sUSDS: '0xdDb46999F8891663a8F2828d25298f70416d7610' } };
const psmAbi = parseAbi(['function previewSwapExactIn(address assetIn, address assetOut, uint256 amountIn) view returns (uint256)']);
const erc = parseAbi(['function balanceOf(address) view returns (uint256)']);
const NET: Record<string, number> = { base: 8453, arbitrum: 42161 };
async function kyber(chain: string, tin: string, tout: string, amt: bigint) { // DEX-only best route (ParaSwap prices API, Spark PSM excluded)
  const dec = (t: string) => (t.toLowerCase() === CH[chain].USDC.toLowerCase() ? 6 : 18);
  const u = `https://api.paraswap.io/prices?srcToken=${tin}&destToken=${tout}&amount=${amt}&srcDecimals=${dec(tin)}&destDecimals=${dec(tout)}&side=SELL&network=${NET[chain]}&version=6.2&excludeDEXS=SparkPsm`;
  for (let i = 0; i < 3; i++) { const r = await fetch(u); if (r.ok) { const j: any = await r.json(); const s = j?.priceRoute; if (s) return { out: BigInt(s.destAmount), gasUsd: Number(s.gasCostUSD) }; }
    await new Promise(r => setTimeout(r, 1500)); } return null; }
const rows: any[] = [];
for (let it = 0; it < 2; it++) { for (const [name, k] of Object.entries(CH)) { const c = createPublicClient({ transport: http(k.rpc) });
  const psm = (a: string, b: string, x: bigint) => c.readContract({ address: k.psm, abi: psmAbi, functionName: 'previewSwapExactIn', args: [a, b, x] }) as Promise<bigint>;
  if (it === 0) { const bal: any = {}; for (const t of ['USDC', 'USDS', 'sUSDS']) bal[t] = Number(await c.readContract({ address: k[t], abi: erc, functionName: 'balanceOf', args: [k.psm] })) / (t === 'USDC' ? 1e6 : 1e18);
    console.log(JSON.stringify({ chain: name, psmBalances: Object.fromEntries(Object.entries(bal).map(([a, v]: any) => [a, Math.round(v)])) })); }
  for (const X of ['USDS', 'sUSDS']) for (const usd of [100, 1000, 10000]) { const amt = BigInt(usd) * 1_000_000n;
    try { const x1 = await psm(k.USDC, k[X], amt); const kq = await kyber(name, k[X], k.USDC, x1);           // A: PSM in, DEX out
      const kb = await kyber(name, k.USDC, k[X], amt); const u2 = kb ? await psm(k[X], k.USDC, kb.out) : null; // B: DEX in, PSM out
      const r = { t: new Date().toISOString(), chain: name, asset: X, usd,
        psmIn_dexOut: kq ? +(Number(kq.out) / 1e6 - usd).toFixed(4) : null, psmIn_dexOut_gasUsd: kq?.gasUsd,
        dexIn_psmOut: u2 !== null ? +(Number(u2) / 1e6 - usd).toFixed(4) : null, dexIn_psmOut_gasUsd: kb?.gasUsd };
      rows.push(r); console.log(JSON.stringify(r)); } catch (e: any) { console.log('ERR', name, X, usd, e.shortMessage ?? e.message); }
    await new Promise(r => setTimeout(r, 400)); } }
  if (it < 1) await new Promise(r => setTimeout(r, 20000)); }
fs.writeFileSync(new URL('peg-psm3.json', import.meta.url), JSON.stringify(rows, null, 1));
const pos = rows.filter(r => (r.psmIn_dexOut ?? -1) > 0 || (r.dexIn_psmOut ?? -1) > 0);
console.log(JSON.stringify({ samples: rows.length, positiveBeforeGas: pos.length, best: rows.flatMap(r => [{ k: `${r.chain} ${r.asset} $${r.usd} PSM->DEX`, v: r.psmIn_dexOut }, { k: `${r.chain} ${r.asset} $${r.usd} DEX->PSM`, v: r.dexIn_psmOut }]).filter(x => x.v !== null).sort((a, b) => b.v - a.v).slice(0, 6) }));
