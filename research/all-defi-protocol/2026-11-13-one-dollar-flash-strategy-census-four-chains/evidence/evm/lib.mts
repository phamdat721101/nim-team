import { createPublicClient, http, fallback } from 'viem';
export const RPC = {
  base: ['https://base-rpc.publicnode.com','https://mainnet.base.org','https://base.drpc.org'],
  arb: ['https://arb1.arbitrum.io/rpc','https://arbitrum-one-rpc.publicnode.com'],
};
export const client = (k: 'base'|'arb') => createPublicClient({ transport: fallback(RPC[k].map(u => http(u, { retryCount: 1, retryDelay: 400, timeout: 10000 }))) });
export const errors: any[] = [];
// chunked getLogs with split-on-error
export async function logs(c: any, params: any, from: bigint, to: bigint, step = 2000n): Promise<any[]> {
  const out: any[] = [];
  for (let s = from; s <= to; s += step) {
    const e = s + step - 1n > to ? to : s + step - 1n;
    try { out.push(...await c.getLogs({ ...params, fromBlock: s, toBlock: e })); }
    catch (err: any) {
      errors.push({ from: s.toString(), to: e.toString(), msg: String(err?.shortMessage || err?.message).slice(0, 160) });
      if (step > 100n) out.push(...await logs(c, params, s, e, step / 4n));
    }
  }
  return out;
}
export const j = (o: any) => JSON.stringify(o, (_, v) => typeof v === 'bigint' ? v.toString() : v, 1);
