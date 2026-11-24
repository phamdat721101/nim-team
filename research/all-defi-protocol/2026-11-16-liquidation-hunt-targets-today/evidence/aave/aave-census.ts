import { createPublicClient, http, parseAbi, decodeEventLog, type Address } from 'viem';
import * as fs from 'node:fs';
const MC = '0xcA11bde05977b3631167028862bE2a173976CA11' as Address;
const CH: Record<string, { rpc: string; span: bigint; pap: Address; bt: number }> = {
  base: { rpc: 'https://base-rpc.publicnode.com', span: 50000n, pap: '0xe20fCBdBfFC4Dd138cE8b2E6FBb6CB49777ad64D', bt: 0.2 },
  arbitrum: { rpc: 'https://arb1.arbitrum.io/rpc', span: 100000n, pap: '0xa97684ead0e402dC232d5A977953DF7ECBaB3CDb', bt: 0.2898 },
  ethereum: { rpc: 'https://rpc.mevblocker.io', span: 9000n, pap: '0x2f39d218133AFaB8F2B819B1066c7E434Ad94E9e', bt: 12.04 },
};
const LIQ_DAYS = 7, BORROW_DAYS = Number(process.env.BORROW_DAYS || 30);
const papAbi = parseAbi(['function getPool() view returns (address)', 'function getPoolDataProvider() view returns (address)', 'function getPriceOracle() view returns (address)']);
const poolAbi = parseAbi(['function getReservesList() view returns (address[])', 'function getUserAccountData(address) view returns (uint256,uint256,uint256,uint256,uint256,uint256)']);
const dpAbi = parseAbi(['function getReserveConfigurationData(address) view returns (uint256,uint256,uint256,uint256,uint256,bool,bool,bool,bool,bool)',
  'function getUserReserveData(address,address) view returns (uint256,uint256,uint256,uint256,uint256,uint256,uint256,uint40,bool)']);
const orAbi = parseAbi(['function getAssetPrice(address) view returns (uint256)']);
const ercAbi = parseAbi(['function symbol() view returns (string)']);
const evAbi = parseAbi([
  'event LiquidationCall(address indexed collateralAsset, address indexed debtAsset, address indexed user, uint256 debtToCover, uint256 liquidatedCollateralAmount, address liquidator, bool receiveAToken)',
  'event Borrow(address indexed reserve, address user, address indexed onBehalfOf, uint256 amount, uint8 interestRateMode, uint256 borrowRate, uint16 indexed referralCode)']);
const T_LIQ = '0xe413a321e8681d831f4dbccbca790d2952b56f977908e45be37335533e005286';
const T_BOR = '0xb3d084820fb1a9decffb176436bd02558d15fac9b0ddfed8c465bc7359d7dce0';

async function pool<T>(n: number, jobs: (() => Promise<T>)[]) { const out: T[] = []; let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < jobs.length) { const k = i++; out[k] = await jobs[k](); } })); return out; }
async function retry<T>(f: () => Promise<T>, t = 4): Promise<T> { for (let a = 0; ; a++) { try { return await f(); } catch (e) { if (a >= t) throw e; await new Promise(r => setTimeout(r, 800 * (a + 1))); } } }

async function run(name: string) {
  const c = CH[name]; const t0 = Date.now();
  const cl = createPublicClient({ transport: http(c.rpc, { timeout: 60000 }) });
  const [poolA, dp, orc] = await Promise.all(['getPool', 'getPoolDataProvider', 'getPriceOracle'].map(f => cl.readContract({ address: c.pap, abi: papAbi, functionName: f as any }))) as Address[];
  const reserves = await cl.readContract({ address: poolA, abi: poolAbi, functionName: 'getReservesList' }) as Address[];
  const meta = await cl.multicall({ multicallAddress: MC, allowFailure: true, contracts: reserves.flatMap(r => [
    { address: r, abi: ercAbi, functionName: 'symbol' }, { address: dp, abi: dpAbi, functionName: 'getReserveConfigurationData', args: [r] },
    { address: orc, abi: orAbi, functionName: 'getAssetPrice', args: [r] }] as any) });
  const R: Record<string, any> = {};
  reserves.forEach((r, i) => { const cfg: any = meta[i * 3 + 1].result; R[r.toLowerCase()] = { sym: meta[i * 3].result ?? r.slice(0, 8), dec: Number(cfg?.[0] ?? 18n), lt: Number(cfg?.[2] ?? 0n) / 1e4, bonus: Number(cfg?.[3] ?? 10000n) / 1e4 - 1, price: Number(meta[i * 3 + 2].result ?? 0n) / 1e8 }; });
  const head = await cl.getBlockNumber();
  const from = head - BigInt(Math.floor(BORROW_DAYS * 86400 / c.bt)); const liqFrom = head - BigInt(Math.floor(LIQ_DAYS * 86400 / c.bt));
  const ranges: [bigint, bigint][] = []; for (let b = from; b <= head; b += c.span) ranges.push([b, b + c.span - 1n > head ? head : b + c.span - 1n]);
  const logsArr = await pool(name === 'base' ? 6 : 4, ranges.map(([a, b]) => () => retry(() => cl.request({ method: 'eth_getLogs', params: [{ address: poolA, topics: [[T_LIQ, T_BOR]], fromBlock: '0x' + a.toString(16), toBlock: '0x' + b.toString(16) }] } as any)) as Promise<any[]>));
  const logs = logsArr.flat(); const users = new Set<string>(); const liqs: any[] = [];
  for (const l of logs) { const d: any = decodeEventLog({ abi: evAbi, data: l.data, topics: l.topics });
    if (d.eventName === 'Borrow') users.add(d.args.onBehalfOf.toLowerCase());
    else { users.add(d.args.user.toLowerCase()); if (BigInt(l.blockNumber) >= liqFrom) { const ca = R[d.args.collateralAsset.toLowerCase()] || {}, da = R[d.args.debtAsset.toLowerCase()] || {};
      const rep = Number(d.args.debtToCover) / 10 ** (da.dec ?? 18) * (da.price ?? 0), seized = Number(d.args.liquidatedCollateralAmount) / 10 ** (ca.dec ?? 18) * (ca.price ?? 0);
      liqs.push({ chain: name, block: Number(BigInt(l.blockNumber)), ageH: Number(head - BigInt(l.blockNumber)) * c.bt / 3600, tx: l.transactionHash, user: d.args.user, liquidator: d.args.liquidator, coll: ca.sym, debt: da.sym, repaidUsd: rep, seizedUsd: seized, bonusUsd: seized - rep }); } } }
  const U = [...users]; const acct: any[] = [];
  for (let i = 0; i < U.length; i += 400) { const res = await retry(() => cl.multicall({ multicallAddress: MC, allowFailure: true, contracts: U.slice(i, i + 400).map(u => ({ address: poolA, abi: poolAbi, functionName: 'getUserAccountData', args: [u] })) as any })); acct.push(...res); }
  const risky: any[] = [];
  U.forEach((u, i) => { const r: any = acct[i].result; if (!r) return; const debt = Number(r[1]) / 1e8; const hf = Number(r[5]) / 1e18; if (debt >= 1 && hf <= 1.10) risky.push({ user: u, hf, debtUsd: debt, collUsd: Number(r[0]) / 1e8 }); });
  const rk = Object.keys(R);
  for (let i = 0; i < risky.length; i += 15) { const batch = risky.slice(i, i + 15);
    const res = await retry(() => cl.multicall({ multicallAddress: MC, allowFailure: true, contracts: batch.flatMap(p => rk.map(a => ({ address: dp, abi: dpAbi, functionName: 'getUserReserveData', args: [a, p.user] }))) as any }));
    batch.forEach((p, j) => { p.coll = []; p.debts = []; rk.forEach((a, k) => { const x: any = res[j * rk.length + k].result; if (!x) return; const m = R[a];
      const cu = Number(x[0]) / 10 ** m.dec * m.price, du = (Number(x[1]) + Number(x[2])) / 10 ** m.dec * m.price;
      if (cu > 0.01 && x[8]) p.coll.push({ sym: m.sym, usd: cu, lt: m.lt, bonus: m.bonus }); if (du > 0.01) p.debts.push({ sym: m.sym, usd: du }); }); }); }
  console.error(`[${name}] reserves=${reserves.length} logRanges=${ranges.length} logs=${logs.length} borrowers=${U.length} liq7d=${liqs.length} risky<=1.10=${risky.length} ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  return { chain: name, head: Number(head), reserves: R, borrowers: U.length, liqs, risky };
}
const chains = (process.env.CHAINS || 'base,arbitrum,ethereum').split(',');
const out = await Promise.all(chains.map(n => run(n).catch(e => ({ chain: n, error: String(e).slice(0, 400) }))));
fs.writeFileSync(new URL('./aave-raw.json', import.meta.url), JSON.stringify(out));
for (const o of out as any[]) if (o.error) console.error(o.chain, 'ERROR', o.error.slice(-250));
